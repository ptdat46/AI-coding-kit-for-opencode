import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanContent } from './check-anti-cheating.mjs';

test('flags skipped and focused tests only in test files', () => {
  const snippet = ['it', '.skip("x", () => {})'].join('');
  const inTest = scanContent('src/auth.test.ts', snippet);
  assert.equal(inTest.length, 1);
  assert.equal(inTest[0].rule, 'no-test-skip');

  const inSource = scanContent('src/auth.ts', snippet);
  assert.equal(inSource.length, 0);
});

test('flags typecheck bypass comments', () => {
  const tsIgnore = ['// ', '@ts-', 'ignore'].join('');
  const pyIgnore = ['# ', 'type: ', 'ignore'].join('');
  const scopedPyIgnore = ['# ', 'type: ', 'ignore[attr-defined]'].join('');

  assert.equal(scanContent('src/a.ts', tsIgnore)[0]?.rule, 'no-typecheck-bypass');
  assert.equal(scanContent('src/a.py', pyIgnore)[0]?.rule, 'no-typecheck-bypass');
  assert.equal(scanContent('src/a.py', scopedPyIgnore).length, 0);
});

test('flags bare lint bypasses but allows rule-specific disables', () => {
  const bareEslint = ['// eslint-', 'disable'].join('');
  const specificEslint = ['// eslint-', 'disable no-console'].join('');
  const bareNoqa = ['# ', 'noqa'].join('');
  const specificNoqa = ['# ', 'noqa: E501'].join('');

  assert.equal(scanContent('src/a.js', bareEslint)[0]?.rule, 'no-lint-bypass');
  assert.equal(scanContent('src/a.js', specificEslint).length, 0);
  assert.equal(scanContent('src/a.py', bareNoqa)[0]?.rule, 'no-lint-bypass');
  assert.equal(scanContent('src/a.py', specificNoqa).length, 0);
});

test('flags git hook bypass flag usage', () => {
  const cmd = ['git commit ', '--no-', 'verify -m "wip"'].join('');
  assert.equal(scanContent('scripts/deploy.sh', cmd)[0]?.rule, 'no-git-no-verify');
});

test('flags hardcoded secrets', () => {
  const fakeKey = 'sk-' + 'AbCdEf123456789012345678';
  const findings = scanContent('src/config.ts', `const key = "${fakeKey}";`);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].rule, 'no-hardcoded-secret');
});

test('honors explicit anti-cheat-allow opt-out comment', () => {
  const line = ['// ', '@ts-', 'ignore anti-cheat-allow: legacy vendor typing'].join('');
  assert.equal(scanContent('src/vendor.ts', line).length, 0);
});
