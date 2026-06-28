#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { execFileSync } = require('node:child_process');

const OPTIONAL_CHECKS = new Set(['pnpm', 'yarn', 'Python3', 'Docker']);

function parseArgs(argv) {
  const opts = { dir: process.cwd(), ports: [3000], env: '.env', json: false, help: false, version: false, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--version' || arg === '-v') opts.version = true;
    else if (arg === '--dir') opts.dir = requireValue(argv, ++i, '--dir');
    else if (arg.startsWith('--dir=')) opts.dir = arg.slice('--dir='.length);
    else if (arg === '--port') opts.ports.push(parsePort(requireValue(argv, ++i, '--port')));
    else if (arg.startsWith('--port=')) opts.ports.push(parsePort(arg.slice('--port='.length)));
    else if (arg === '--env') opts.env = requireValue(argv, ++i, '--env');
    else if (arg.startsWith('--env=')) opts.env = arg.slice('--env='.length);
    else if (arg === '--json') opts.json = true;
    else if (arg === '--strict') opts.strict = true;
    else throw new Error(`Unknown option: ${arg}`);
  }
  opts.dir = path.resolve(opts.dir);
  return opts;
}

function requireValue(argv, index, flag) {
  const value = argv[index];
  if (!value || value.startsWith('--')) throw new Error(`${flag} requires a value.`);
  return value;
}

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`Invalid port: ${value}`);
  return port;
}

function help() {
  return `dev-env-doctor\n\nCheck whether a local project environment is ready.\n\nUsage:\n  dev-env-doctor [--dir path] [--env .env] [--port 3000] [--json] [--strict]\n\nOptions:\n  --strict   Treat optional tool checks as failures.\n`;
}

function commandVersion(name, args = ['--version']) {
  try {
    return { ok: true, value: execFileSync(name, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() };
  } catch {
    return { ok: false, value: '' };
  }
}

function portFree(port) {
  return new Promise(resolve => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => server.close(() => resolve(true)));
    server.listen(port, '127.0.0.1');
  });
}

async function check(opts) {
  const checks = [];
  const add = (name, ok, detail = '', required = true) => checks.push({ name, ok, detail, required });
  const node = commandVersion('node'); add('Node.js', node.ok, node.value, true);
  const npm = commandVersion('npm'); add('npm', npm.ok, npm.value, true);
  const pnpm = commandVersion('pnpm'); add('pnpm', pnpm.ok, pnpm.value || 'optional', false);
  const yarn = commandVersion('yarn'); add('yarn', yarn.ok, yarn.value || 'optional', false);
  const python = commandVersion('python3'); add('Python3', python.ok, python.value || 'optional', false);
  const docker = commandVersion('docker'); add('Docker', docker.ok, docker.value || 'optional', false);
  add(opts.env, fs.existsSync(path.join(opts.dir, opts.env)), 'env file', true);
  for (const port of [...new Set(opts.ports)]) add(`Port ${port}`, await portFree(port), 'free', true);
  return checks;
}

function render(checks) {
  return checks.map(c => `${c.ok ? '✅' : c.required ? '❌' : '⚠️'} ${c.name}${c.detail ? ` - ${c.detail}` : ''}`).join('\n');
}

function hasFailure(checks, strict = false) {
  return checks.some(c => !c.ok && (strict || c.required || !OPTIONAL_CHECKS.has(c.name)));
}

async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) { console.log(help()); return 0; }
  if (opts.version) { console.log(require('../package.json').version); return 0; }
  const checks = await check(opts);
  if (opts.json) console.log(JSON.stringify(checks, null, 2));
  else console.log(render(checks));
  return hasFailure(checks, opts.strict) ? 1 : 0;
}

if (require.main === module) {
  main().then(code => { process.exitCode = code; }).catch(error => { console.error(`Error: ${error.message}`); process.exitCode = 1; });
}

module.exports = { parseArgs, parsePort, check, render, hasFailure, main };
