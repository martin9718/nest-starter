# Nest Starter

A NestJS boilerplate to bootstrap backend services with a consistent, reproducible setup.

Built with **NestJS 11**, **TypeScript**, and **pnpm** (pinned via Corepack).

---

## Tech stack

| Tool       | Version        | Notes                                   |
| ---------- | -------------- | --------------------------------------- |
| Node.js    | **24.x** (LTS) | Pinned in [`.nvmrc`](./.nvmrc)          |
| pnpm       | **10.31.0**    | Pinned via `packageManager` + Corepack  |
| NestJS     | **11.x**       | Compiled with `tsc` (default builder)   |
| TypeScript | **5.7.x**      | Strict-ish config (see `tsconfig.json`) |

---

## Prerequisites

You need **Node.js 24** and **pnpm**. We manage both through **nvm** and **Corepack** so everyone on the team runs the exact same versions.

### 1. Install nvm (if you don't have it)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
```

Restart your terminal afterwards. More info: https://github.com/nvm-sh/nvm

### 2. Use the right Node version

From the project root (`nest-starter/`):

```bash
nvm install   # reads .nvmrc → installs Node 24 if missing
nvm use       # switches this shell to Node 24
```

### 3. Enable Corepack

Corepack ships with Node, so you only need to turn it on:

```bash
corepack enable
```

That's it — you do **not** install pnpm manually. The `packageManager` field in
`package.json` tells Corepack to use **pnpm 10.31.0** automatically.

> Heads up: nvm isolates global tools per Node version. If you switch to a brand
> new Node version later, just run `corepack enable` once in it again.

---

## Getting started

```bash
# 1. install dependencies (uses pnpm-lock.yaml — reproducible install)
pnpm install

# 2. run in watch mode
pnpm run start:dev
```

The server starts on **http://localhost:3000** by default. Override the port with
the `PORT` environment variable.

---

## Available scripts

| Command                | What it does                              |
| ---------------------- | ----------------------------------------- |
| `pnpm run start`       | Run the app once                          |
| `pnpm run start:dev`   | Run in watch mode (auto-reload on change) |
| `pnpm run start:debug` | Watch mode with the debugger attached     |
| `pnpm run start:prod`  | Run the compiled build (`dist/`)          |
| `pnpm run build`       | Compile TypeScript to `dist/` with `tsc`  |
| `pnpm run lint`        | Lint and auto-fix with ESLint             |
| `pnpm run format`      | Format the code with Prettier             |
| `pnpm run test`        | Run unit tests (Jest)                     |
| `pnpm run test:e2e`    | Run end-to-end tests                      |
| `pnpm run test:cov`    | Run tests with a coverage report          |

---

## Project structure

```
nest-starter/
├── src/
│   ├── app.controller.ts        # example controller
│   ├── app.controller.spec.ts   # example unit test
│   ├── app.service.ts           # example provider
│   ├── app.module.ts            # root module
│   └── main.ts                  # application entry point
├── test/                        # e2e tests
├── .nvmrc                       # Node version pin
├── nest-cli.json                # Nest CLI config
├── tsconfig.json                # TypeScript config
└── package.json
```

---

## Notes

- **Builder:** the project compiles with `tsc` (the default). If builds ever feel
  slow, switching to the SWC builder is a one-line change (`nest build --builder swc`).
- **Reproducible installs:** always commit changes to `pnpm-lock.yaml`. Never mix
  package managers (no `npm install` / `yarn` here).
