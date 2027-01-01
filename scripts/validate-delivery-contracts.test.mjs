import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const validator = fileURLToPath(new URL('./validate-delivery-contracts.mjs', import.meta.url));
const fixtures = fileURLToPath(new URL('../fixtures/multi-agent-delivery/', import.meta.url));

function check(t, change, expected) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'delivery-validator-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.cpSync(path.join(fixtures, 'artifacts'), path.join(root, 'artifacts'), { recursive: true });
  fs.mkdirSync(path.join(root, 'contracts'));
  const load = name => JSON.parse(fs.readFileSync(path.join(fixtures, name), 'utf8'));
  const tasks = load('tasks/valid-tasks.json');
  const state = load('states/manual-gated.json');
  const contract = load('contracts/valid-contract.json');
  change({ tasks, state, contract, root });
  for (const [name, data] of Object.entries({ 'tasks.json': tasks, 'state.json': state, 'contracts/ba.json': contract })) {
    fs.writeFileSync(path.join(root, name), JSON.stringify(data));
  }
  const result = spawnSync(process.execPath, [validator, root], { encoding: 'utf8' });
  assert.equal(result.status, expected, result.stderr || result.stdout);
}

test('ordered tasks may share write paths', t => check(t, ({ tasks }) => {
  tasks.tasks[1].allowed_paths = tasks.tasks[0].allowed_paths;
}, 0));

test('independent tasks cannot share write paths', t => check(t, ({ tasks }) => {
  tasks.tasks[2].allowed_paths = tasks.tasks[1].allowed_paths;
}, 1));

test('independent tasks cannot share resource locks', t => check(t, ({ tasks }) => {
  tasks.tasks[1].resource_locks = ['database'];
  tasks.tasks[2].resource_locks = ['database'];
}, 1));

test('DONE rejects mixed successful and failed verification', t => check(t, ({ contract }) => {
  contract.verification.commands.push({ cmd: 'failed-check', exit_code: 1 });
}, 1));

test('missing required artifact is rejected', t => check(t, ({ contract }) => {
  contract.artifacts[0].path = 'artifacts/missing.md';
}, 1));

test('modified artifact is rejected', t => check(t, ({ root }) => {
  fs.appendFileSync(path.join(root, 'artifacts/requirements.md'), 'changed');
}, 1));

test('unknown task owner is rejected', t => check(t, ({ tasks }) => {
  tasks.tasks[0].owner = 'unknown-role';
}, 1));
