const test = require('node:test');
const assert = require('node:assert/strict');
const { parseArgs, parsePort, render, hasFailure } = require('../src');

test('parse port and strict', () => {
  const opts = parseArgs(['--port', '8080', '--strict']);
  assert.deepEqual(opts.ports, [3000, 8080]);
  assert.equal(opts.strict, true);
});

test('invalid port is rejected', () => {
  assert.throws(() => parsePort('70000'), /Invalid port/);
  assert.throws(() => parseArgs(['--port']), /requires a value/);
});

test('render checks', () => {
  assert.match(render([{ name: 'Node.js', ok: true, detail: 'v20', required: true }]), /✅ Node.js/);
  assert.match(render([{ name: 'Docker', ok: false, detail: 'optional', required: false }]), /⚠️ Docker/);
});

test('hasFailure respects strict', () => {
  const checks = [{ name: 'Docker', ok: false, required: false }, { name: '.env', ok: true, required: true }];
  assert.equal(hasFailure(checks, false), false);
  assert.equal(hasFailure(checks, true), true);
});
