# dev-env-doctor

Check whether a local development environment is ready.

[![CI](https://github.com/chuzu/dev-env-doctor/actions/workflows/ci.yml/badge.svg)](https://github.com/chuzu/dev-env-doctor/actions/workflows/ci.yml)

## Why

After cloning a project, users often miss Node.js, npm, Docker, `.env`, or a free port. `dev-env-doctor` gives a clear checklist.

## Install

```bash
npm install -g dev-env-doctor
```

## Usage

```bash
dev-env-doctor
dev-env-doctor --dir ./my-project
dev-env-doctor --env .env.local
dev-env-doctor --port 3000 --port 8080
dev-env-doctor --json
dev-env-doctor --strict
```

## Checks

- required Node.js
- required npm
- optional pnpm/yarn
- optional Python3/Docker
- env file existence
- whether ports are free

Use `--strict` to treat optional missing tools as failures.

## Demo

See [docs/DEMO.md](docs/DEMO.md) for a quick hands-on example.

## Development

```bash
npm run check
```

## License

MIT
