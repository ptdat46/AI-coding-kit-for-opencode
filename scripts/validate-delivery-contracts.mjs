import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const runDirectory = process.argv[2];
const ROOT = path.resolve(runDirectory ?? 'fixtures/multi-agent-delivery');
const errors = [];
const fail = (message) => errors.push(message);
const readJson = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { fail(`${path.relative(process.cwd(), file)}: invalid JSON`); return null; }
};
const relative = (file) => path.relative(process.cwd(), file).replaceAll(path.sep, '/');
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const statuses = new Set(['PENDING', 'IN_PROGRESS', 'DONE', 'BLOCKED', 'FAILED', 'NEEDS_INFO', 'READY_FOR_REVIEW']);
const stateStatuses = new Set(['IN_PROGRESS', 'WAITING_APPROVAL', 'BLOCKED', 'NEEDS_INFO', 'FAILED', 'READY_FOR_REVIEW', 'DONE']);
const phases = new Set(['INTAKE', 'RESEARCH', 'ANALYSIS', 'ARCHITECTURE', 'PLAN', 'IMPLEMENTATION', 'INTEGRATION', 'QA', 'REVIEW', 'FINAL_VERIFICATION', 'READY_FOR_REVIEW', 'BLOCKED', 'NEEDS_INFO', 'FAILED']);
const approvalStatuses = new Set(['PENDING', 'APPROVED', 'REJECTED']);
const taskSchema = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../skills/delivery-templates/templates/tasks.schema.json', import.meta.url)), 'utf8'));
const taskProperties = taskSchema.$defs.task.properties;

function normalizeWritePath(value) {
  return value.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+$/, '') || '.';
}

function hasGlob(value) {
  return value.includes('*') || value.includes('?') || value.includes('[') || value.includes('{');
}

function globRegex(pattern) {
  let source = '^';
  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    if (char === '*' && pattern[index + 1] === '*') { source += '.*'; index += 1; }
    else if (char === '*') source += '[^/]*';
    else if (char === '?') source += '[^/]';
    else source += /[.+^$()|[\]{}]/.test(char) ? `\\${char}` : char;
  }
  return new RegExp(`${source}/?$`);
}

function pathPrefix(value) {
  const prefix = value.split(/[*?[{]/, 1)[0].replace(/\/+$/, '');
  return prefix || '.';
}

function pathsOverlap(left, right) {
  const a = normalizeWritePath(left);
  const b = normalizeWritePath(right);
  if (a === b || a === '.' || b === '.') return true;
  const aGlob = hasGlob(a);
  const bGlob = hasGlob(b);
  if (!aGlob && !bGlob) return a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
  if (aGlob && !bGlob) {
    const prefix = pathPrefix(a);
    return globRegex(a).test(b) || b === prefix || b.startsWith(`${prefix}/`);
  }
  if (!aGlob && bGlob) {
    const prefix = pathPrefix(b);
    return globRegex(b).test(a) || a === prefix || a.startsWith(`${prefix}/`);
  }
  const aPrefix = pathPrefix(a);
  const bPrefix = pathPrefix(b);
  return aPrefix === bPrefix || aPrefix.startsWith(`${bPrefix}/`) || bPrefix.startsWith(`${aPrefix}/`);
}

function validateContract(file, expectValid = true) {
  const value = readJson(file);
  if (!isObject(value)) { fail(`${relative(file)}: expected object`); return false; }
  const before = errors.length;
  const required = ['contract_version', 'run_id', 'work_item_id', 'producer', 'consumers', 'artifacts', 'status', 'verification', 'risks', 'questions', 'blocking_issues', 'produced_at'];
  for (const key of required) if (!(key in value)) fail(`${relative(file)}: missing contract field ${key}`);
  if (value.contract_version !== '1.0') fail(`${relative(file)}: unsupported contract version`);
  if (!nonEmptyString(value.run_id) || !nonEmptyString(value.work_item_id) || !nonEmptyString(value.producer)) fail(`${relative(file)}: invalid contract identity`);
  if (!Array.isArray(value.consumers) || value.consumers.some((x) => !nonEmptyString(x)) || new Set(value.consumers).size !== value.consumers.length) fail(`${relative(file)}: invalid consumers`);
  if (!statuses.has(value.status)) fail(`${relative(file)}: invalid contract status`);
  if (value.status === 'DONE' && (value.verification?.ran !== true || !Array.isArray(value.verification?.commands) || !value.verification.commands.length || !value.verification.commands.every((command) => isObject(command) && command.exit_code === 0) || value.blocking_issues?.length || value.questions?.length)) fail(`${relative(file)}: DONE contract requires successful verification and no unresolved blockers or questions`);
  if (value.status === 'BLOCKED' && (!Array.isArray(value.blocking_issues) || value.blocking_issues.length === 0)) fail(`${relative(file)}: BLOCKED contract requires blocking issues`);
  if (!isObject(value.verification) || typeof value.verification.ran !== 'boolean' || !Array.isArray(value.verification.commands)) fail(`${relative(file)}: invalid verification`);
  for (const command of Array.isArray(value.verification?.commands) ? value.verification.commands : []) if (!isObject(command) || !nonEmptyString(command.cmd) || !Number.isInteger(command.exit_code) || command.exit_code < 0) fail(`${relative(file)}: invalid verification command`);
  if (!Array.isArray(value.risks) || !Array.isArray(value.questions) || !Array.isArray(value.blocking_issues)) fail(`${relative(file)}: invalid risk/question/blocker lists`);
  if (!Array.isArray(value.artifacts)) fail(`${relative(file)}: artifacts must be an array`);
  for (const artifact of Array.isArray(value.artifacts) ? value.artifacts : []) {
    if (!isObject(artifact) || !nonEmptyString(artifact.path) || !nonEmptyString(artifact.type) || typeof artifact.required !== 'boolean' || !/^[a-f\d]{64}$/i.test(artifact.sha256 ?? '')) fail(`${relative(file)}: invalid artifact descriptor`);
    if (nonEmptyString(artifact?.path)) {
      const artifactFile = path.resolve(ROOT, artifact.path);
      if (!artifactFile.startsWith(`${ROOT}${path.sep}`)) fail(`${relative(file)}: unsafe artifact path ${artifact.path}`);
      else if (!fs.existsSync(artifactFile)) {
        if (artifact.required) fail(`${relative(file)}: missing artifact path ${artifact.path}`);
      }
      else if (!fs.realpathSync(artifactFile).startsWith(`${fs.realpathSync(ROOT)}${path.sep}`) || !fs.statSync(artifactFile).isFile()) fail(`${relative(file)}: unsafe artifact path ${artifact.path}`);
      else if (typeof artifact.sha256 === 'string' && crypto.createHash('sha256').update(fs.readFileSync(artifactFile)).digest('hex') !== artifact.sha256.toLowerCase()) fail(`${relative(file)}: artifact hash mismatch`);
    }
  }
  const valid = errors.length === before;
  if (expectValid !== valid) fail(`${relative(file)}: expected ${expectValid ? 'valid' : 'invalid'} fixture`);
  else if (!expectValid) errors.splice(before);
  return valid;
}

function validateTasks(file, expectValid = true) {
  const value = readJson(file);
  if (!isObject(value) || !Array.isArray(value.tasks) || value.tasks.some(task => !isObject(task))) { fail(`${relative(file)}: invalid tasks manifest`); return false; }
  const before = errors.length;
  if (!nonEmptyString(value.run_id) || !Array.isArray(value.tasks) || value.tasks.length === 0) fail(`${relative(file)}: invalid tasks manifest`);
  const ids = new Set();
  const taskMap = new Map();
  for (const task of value.tasks ?? []) {
    const required = ['id', 'role', 'owner', 'title', 'status', 'depends_on', 'input_artifacts', 'output_artifacts', 'parallel_group', 'allowed_paths', 'verification_cmd', 'risk_level', 'retry_count', 'max_retries', 'brief_path'];
    for (const key of required) if (!(key in task)) fail(`${relative(file)}: task missing ${key}`);
    if (!nonEmptyString(task.id) || ids.has(task.id)) fail(`${relative(file)}: duplicate task id`);
    ids.add(task.id); taskMap.set(task.id, task);
    if (!statuses.has(task.status) || !Array.isArray(task.depends_on) || !Array.isArray(task.allowed_paths) || !Array.isArray(task.input_artifacts) || !Array.isArray(task.output_artifacts)) fail(`${relative(file)}: invalid task ${task.id}`);
    if (!nonEmptyString(task.verification_cmd) || !nonEmptyString(task.brief_path)) fail(`${relative(file)}: task ${task.id} missing execution metadata`);
    if (!taskProperties.role.enum.includes(task.role) || !taskProperties.owner.enum.includes(task.owner) || !taskProperties.status.enum.includes(task.status) || !taskProperties.risk_level.enum.includes(task.risk_level)) fail(`${relative(file)}: invalid role, owner, status or risk for ${task.id}`);
    if (!Number.isInteger(task.retry_count) || !Number.isInteger(task.max_retries) || task.retry_count < 0 || task.max_retries < 0 || task.max_retries > 2 || task.retry_count > task.max_retries) fail(`${relative(file)}: invalid retry policy for ${task.id}`);
    if (task.resource_locks !== undefined && (!Array.isArray(task.resource_locks) || task.resource_locks.some(lock => !nonEmptyString(lock)) || new Set(task.resource_locks).size !== task.resource_locks.length)) fail(`${relative(file)}: invalid resource locks for ${task.id}`);
  }
  if (errors.length !== before) {
    if (!expectValid) errors.splice(before);
    return false;
  }
  for (const task of value.tasks ?? []) for (const dep of task.depends_on ?? []) if (!taskMap.has(dep)) fail(`${relative(file)}: ${task.id} has missing dependency ${dep}`);
  const visiting = new Set(); const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) { fail(`${relative(file)}: dependency cycle detected at ${id}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dep of taskMap.get(id)?.depends_on ?? []) if (taskMap.has(dep)) visit(dep);
    visiting.delete(id); visited.add(id);
  }
  for (const id of taskMap.keys()) visit(id);
  function dependsOn(id, dependency, seen = new Set()) {
    if (seen.has(id)) return false;
    seen.add(id);
    return (taskMap.get(id)?.depends_on ?? []).some(dep => dep === dependency || dependsOn(dep, dependency, seen));
  }
  const writes = [];
  for (const task of taskMap.values()) for (const other of taskMap.values()) {
    if (task.id >= other.id || dependsOn(task.id, other.id) || dependsOn(other.id, task.id)) continue;
    if (Array.isArray(task.resource_locks) && Array.isArray(other.resource_locks) && task.resource_locks.some(lock => other.resource_locks.includes(lock))) fail(`${relative(file)}: conflicting resource locks for ${task.id} and ${other.id}`);
  }
  for (const task of value.tasks ?? []) for (const writePath of task.allowed_paths ?? []) {
    if (!nonEmptyString(writePath)) {
      fail(`${relative(file)}: invalid write path for ${task.id}`);
      continue;
    }
    for (const prior of writes) if (prior.taskId !== task.id && !dependsOn(task.id, prior.taskId) && !dependsOn(prior.taskId, task.id) && pathsOverlap(prior.path, writePath)) fail(`${relative(file)}: unsafe overlapping write path ${writePath}`);
    writes.push({ taskId: task.id, path: writePath });
  }
  const valid = errors.length === before;
  if (expectValid !== valid) fail(`${relative(file)}: expected ${expectValid ? 'valid' : 'invalid'} fixture`);
  else if (!expectValid) errors.splice(before);
  return valid;
}

function validateState(file, expectValid = true) {
  const value = readJson(file);
  if (!value) return false;
  const before = errors.length;
  if (!nonEmptyString(value.run_id) || !['autonomous', 'manual'].includes(value.mode) || !phases.has(value.phase) || !stateStatuses.has(value.status)) fail(`${relative(file)}: invalid state identity`);
  const gates = value.approvals;
  if (!isObject(gates) || !['gate_1', 'gate_2', 'gate_3'].every((gate) => isObject(gates[gate]) && approvalStatuses.has(gates[gate].status))) fail(`${relative(file)}: invalid approval gates`);
  const gateStatuses = Object.values(gates ?? {}).map((gate) => gate?.status);
  if (value.status === 'WAITING_APPROVAL' && !gateStatuses.includes('PENDING')) fail(`${relative(file)}: approval-waiting state requires pending gate`);
  if (gates?.gate_2?.status === 'APPROVED' && gates?.gate_1?.status !== 'APPROVED') fail(`${relative(file)}: gate_2 requires approved gate_1`);
  if (gates?.gate_3?.status === 'APPROVED' && (gates?.gate_1?.status !== 'APPROVED' || gates?.gate_2?.status !== 'APPROVED')) fail(`${relative(file)}: gate_3 requires prior gates`);
  if (gateStatuses.includes('REJECTED') && !['BLOCKED', 'NEEDS_INFO'].includes(value.status)) fail(`${relative(file)}: rejected gate requires blocked or needs-info state`);
  if (value.phase === 'READY_FOR_REVIEW' && value.status !== 'READY_FOR_REVIEW') fail(`${relative(file)}: invalid READY_FOR_REVIEW transition`);
  if (value.phase === 'BLOCKED' && value.status !== 'BLOCKED') fail(`${relative(file)}: invalid BLOCKED transition`);
  if (value.phase === 'NEEDS_INFO' && value.status !== 'NEEDS_INFO') fail(`${relative(file)}: invalid NEEDS_INFO transition`);
  if (value.phase !== 'READY_FOR_REVIEW' && value.status === 'READY_FOR_REVIEW') fail(`${relative(file)}: READY_FOR_REVIEW status requires phase`);
  if (!isObject(value.autonomy_policy) || value.autonomy_policy.mode !== value.mode || value.autonomy_policy.allow_production_merge !== false || value.autonomy_policy.allow_production_deploy !== false) fail(`${relative(file)}: production safeguard violated`);
  if (value.autonomy_policy.allow_staging_deploy !== true && value.autonomy_policy.allow_staging_deploy !== false) fail(`${relative(file)}: invalid staging policy`);
  if (!Array.isArray(value.active_work_items) || !Array.isArray(value.blockers) || !Array.isArray(value.audit_events)) fail(`${relative(file)}: invalid state collections`);
  if (!isObject(value.retry_policy) || value.retry_policy.max_retries_per_task !== 2 || !isObject(value.task_retries)) fail(`${relative(file)}: invalid retry policy`);
  for (const count of Object.values(value.task_retries ?? {})) if (!Number.isInteger(count) || count < 0 || count > 2) fail(`${relative(file)}: retry count exceeds limit`);
  if (value.status === 'BLOCKED' && !(value.blockers ?? []).some((blocker) => blocker.status === 'OPEN')) fail(`${relative(file)}: BLOCKED state has no open blocker`);
  const valid = errors.length === before;
  if (expectValid !== valid) fail(`${relative(file)}: expected ${expectValid ? 'valid' : 'invalid'} fixture`);
  else if (!expectValid) errors.splice(before);
  return valid;
}

if (runDirectory) {
  validateTasks(path.join(ROOT, 'tasks.json'));
  validateState(path.join(ROOT, 'state.json'));
  const contracts = path.join(ROOT, 'contracts');
  const manifests = fs.existsSync(contracts) ? fs.readdirSync(contracts).filter(name => name.endsWith('.json')) : [];
  if (!manifests.length) console.warn('No handoff contracts found; only state and task manifests are checked. Handoff readiness is unverified.');
  for (const name of manifests) validateContract(path.join(contracts, name));
} else {
  for (const name of ['valid-contract.json', 'valid-contract-blocked.json']) validateContract(path.join(ROOT, 'contracts', name));
  for (const name of ['invalid-contract.json', 'invalid-done-verification.json']) validateContract(path.join(ROOT, 'invalid', name), false);
  validateTasks(path.join(ROOT, 'tasks', 'valid-tasks.json'));
  for (const name of ['missing-dependency.json', 'dependency-cycle.json', 'overlapping-writes.json', 'invalid-retry.json']) validateTasks(path.join(ROOT, 'invalid', name), false);
  for (const name of ['autonomous-ready.json', 'manual-gated.json', 'blocked.json']) validateState(path.join(ROOT, 'states', name));
  for (const name of ['invalid-gate-status.json', 'invalid-state-combination.json', 'production-safeguard.json']) validateState(path.join(ROOT, 'invalid', name), false);
}

if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(runDirectory ? 'Run manifests and available contracts validated.' : 'Delivery contract fixtures, DAG safety, state transitions, retry limits, and production safeguards validated.');
