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

**Application**

| Command                | What it does                              |
| ---------------------- | ----------------------------------------- |
| `pnpm run start:dev`   | Run in watch mode (auto-reload on change) |
| `pnpm run start:debug` | Watch mode with the debugger attached     |
| `pnpm run start`       | Run the app once                          |
| `pnpm run start:prod`  | Run the compiled build (`dist/`)          |
| `pnpm run build`       | Compile TypeScript to `dist/` with `tsc`  |
| `pnpm run lint`        | Lint and auto-fix with ESLint             |
| `pnpm run format`      | Format the code with Prettier             |

**Database** (Sequelize CLI — see the [Module Creation Guide](./docs/MODULE_CREATION_GUIDE.md))

| Command                                 | What it does                  |
| --------------------------------------- | ----------------------------- |
| `pnpm run db:migrate`                   | Run pending migrations        |
| `pnpm run db:migrate:undo`              | Revert the last migration     |
| `pnpm run db:seed`                      | Run all seeders               |
| `pnpm run db:seed:undo`                 | Revert all seeders            |
| `pnpm run migration:generate -- <name>` | Scaffold a new migration file |
| `pnpm run seed:generate -- <name>`      | Scaffold a new seeder file    |

---

## Project structure

The codebase follows a **hexagonal (ports & adapters)** architecture. Each
feature lives in `src/modules/<feature>/` split into `domain` / `application` /
`infrastructure`; cross-cutting code lives in `src/shared/`.

```
nest-starter/
├── src/
│   ├── modules/                 # feature modules (users, roles, auth, …)
│   │   └── users/
│   │       ├── domain/          # entities, repository ports, errors
│   │       ├── application/     # use-cases (one per action)
│   │       └── infrastructure/  # http controllers/dtos + persistence adapters
│   ├── shared/                  # cross-cutting: config, auth, storage, errors, pagination
│   ├── app.module.ts            # root module
│   └── main.ts                  # application entry point
├── docs/                        # architecture & subsystem docs (see below)
├── docker-compose.yml           # local PostgreSQL
├── .nvmrc                       # Node version pin
└── package.json
```

For how to add a module and how each subsystem works, see **[`docs/`](./docs/README.md)**:

- [Module Creation Guide](./docs/MODULE_CREATION_GUIDE.md) — architecture, layout, step-by-step recipe.
- [Authentication & authorization](./docs/AUTH.md) — tokens, roles & permissions.
- [File storage & uploads](./docs/STORAGE.md) — storage port, adapters, upload pattern.
