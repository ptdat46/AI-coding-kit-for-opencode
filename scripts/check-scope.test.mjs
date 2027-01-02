import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkScope } from './check-scope.mjs';

const scriptPath = fileURLToPath(new URL('./check-scope.mjs', import.meta.url));

test('allows exact files, directory prefixes, and globs', () => {
  const result = checkScope({
    files: ['src/app.ts', 'src/features/auth/login.ts', 'package.json'],
    allowedPaths: ['package.json', 'src/app.ts', 'src/features/**'],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.violations, []);
  assert.equal(result.checked.length, 3);
});

test('allows files under a directory prefix without trailing slash', () => {
  const result = checkScope({
    files: ['scripts/lib/path-match.mjs', 'scripts/verify.mjs'],
    allowedPaths: ['scripts'],
  });
  assert.equal(result.ok, true);
});

test('ignores .workspace/** by default', () => {
  const result = checkScope({
    files: ['.workspace/runs/r1/state.json', 'src/index.ts'],
    allowedPaths: ['src/**'],
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.checked, ['src/index.ts']);
});

test('rejects out-of-scope files', () => {
  const result = checkScope({
    files: ['src/index.ts', 'db/migrations/001.sql', 'README.md'],
    allowedPaths: ['src/**'],
  });
  assert.equal(result.ok, false);
  assert.deepEqual(result.violations, ['db/migrations/001.sql', 'README.md']);
});

test('reads allowed_paths from tasks.json via CLI', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-scope-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const tasksFile = path.join(root, 'tasks.json');
  fs.writeFileSync(
    tasksFile,
    JSON.stringify({
      run_id: 'r1',
      tasks: [
        { id: 'T-01', allowed_paths: ['src/auth/**', 'tests/auth.test.ts'] },
      ],
    })
  );

  const pass = spawnSync(
    process.execPath,
    [scriptPath, '--tasks', tasksFile, '--task', 'T-01', '--files', 'src/auth/service.ts,tests/auth.test.ts,.workspace/runs/r1/state.json'],
    { encoding: 'utf8' }
  );
  assert.equal(pass.status, 0, pass.stderr || pass.stdout);

  const fail = spawnSync(
    process.execPath,
    [scriptPath, '--tasks', tasksFile, '--task', 'T-01', '--files', 'src/auth/service.ts,src/billing/charge.ts'],
    { encoding: 'utf8' }
  );
  assert.equal(fail.status, 1);
  assert.match(fail.stderr, /src\/billing\/charge\.ts/);
});
