# Authentication & authorization

How nest-starter authenticates requests (tokens) and authorizes them (RBAC with
per-user overrides). The **authentication** plumbing (token issuing/verifying,
guards) is shared infrastructure under `src/shared/infrastructure/auth/`. The
**authorization** model lives in three feature modules — `permissions`, `roles`,
and `access-control` — built per the
[Module Creation Guide](./MODULE_CREATION_GUIDE.md).

## Authentication & tokens

The **`auth`** module issues an auth session (`POST /auth/login` →
`{ user, accessToken, refreshToken }`). The `user` (a `UserResponse`) is
included so the client doesn't need a follow-up `/auth/me` after logging in:

- **Access token** — a short-lived JWT (`JWT_EXPIRES_IN`, default 15m). Carries
  the user's resolved permissions; verified per request by `JwtAuthGuard`
  **statelessly** (signature + expiry only, no DB). This is why a leaked access
  token is low-risk and why permission changes apply on the next login/refresh.
- **Refresh token** — a long-lived (`JWT_REFRESH_EXPIRES_IN_DAYS`, default 7),
  **stateful** credential to get a new access token without re-login. It is an
  **opaque random string** (`randomBytes`), stored only as a **SHA-256 hash**
  (`RefreshTokenHasher` port) in the `refresh_tokens` table — never as a JWT,
  never in plaintext. The plaintext is returned to the client once.

Flow:

- `POST /auth/refresh { refreshToken }` → looks the token up by hash, checks it
  is active (not expired, not revoked), **rotates** it (revokes the old, issues
  a fresh session), and re-resolves permissions so the new access token is
  current. It returns the same `{ user, accessToken, refreshToken }` shape, so
  the client also gets fresh user data on every refresh.
- `POST /auth/logout { refreshToken }` → revokes that token (idempotent). Both
  endpoints are public — the refresh token itself is the credential.
- **`AuthSessionService`** (an application service, not a use-case) centralizes
  "issue a session (user + access + refresh) for a user"; `LoginUseCase` and
  `RefreshTokenUseCase` both delegate to it so the logic lives in one place.

> This is the standard split: stateless access + revocable refresh. For
> instant revocation of access tokens too, add a denylist (e.g. Redis) — don't
> make `JwtAuthGuard` hit the DB per request.

**Disabled accounts.** A user has an `is_active` flag (toggle via
`PATCH /users/:id { isActive }`). Both `login` and `refresh` reject an inactive
account with `USER_INACTIVE` (403). Consistent with the stateless design, an
already-issued access token stays valid until it expires (~15m) — disabling
stops new logins and refreshes, not a live token.

## Authorization model (RBAC + overrides)

Full RBAC with per-user overrides, resolved **at login** (no per-request DB
lookup — auth stays stateless).

### The permission catalog is hybrid

The in-code `PERMISSIONS` const (`src/shared/infrastructure/auth/permissions/`)
is the **source of truth**: it's what `@Permissions(PERMISSIONS.USERS.WRITE)`
references (type-safe) and what the guard checks. The `permissions` **table** is
a **seeded mirror** of that catalog — it exists so the join tables can FK to it.

> **Adding a permission** = add it to the in-code catalog, then re-run the
> seeder so the table gets the new row. The DB can't have a permission the code
> doesn't check, so the code owns the list — the table just reflects it.

### The tables

- `permissions` — the catalog mirror (`code` unique + `display_name` +
  `description`).
- `roles` — `name`, `display_name`, `description`, `is_active`. A role groups
  permissions.
- `role_permissions` — which permissions a role has (M:N).
- `user_roles` — a user can have **many** roles (M:N).
- `user_permissions` — direct per-user **overrides**, each with an `effect`
  (`ALLOW` | `DENY`) and optional `reason`. The composite PK
  `(user_id, permission_id)` stops a permission from being both allowed and
  denied.

Both `roles` and `permissions` carry a nullable **`display_name`** — a
human-readable label (e.g. Spanish) for the front-end to show instead of the
machine `name`/`code`. The seeders fill it in.

### Effective permissions

Computed by `AccessControlRepository.resolveEffectivePermissions(userId)` (in the
`access-control` module) and copied into the JWT `permissions` claim at login:

```
effective = ( permissions of the user's ACTIVE roles  ∪  ALLOW overrides )
            − DENY overrides
```

Precedence: **DENY wins** over everything; otherwise a permission is granted if
any role or an ALLOW override provides it; **default-deny** (absent = denied).
Inactive roles (`is_active = false`) contribute nothing. Because the set lives in
the token, changes apply on the next login/refresh.

### Admin: a role, not a bypass

There is **no admin bypass** — the guard treats every user the same. The admin is
just a user assigned the seeded **`super-admin`** role, which holds **every**
permission. Removing the bypass means privilege requires an explicit, auditable
grant, not flipping one field.

> Trade-off: a new permission doesn't reach `super-admin` automatically — re-run
> the seeder (it grants the whole catalog to `super-admin`) after adding one.

The `users.role` enum (`admin`/`user`) is kept **only as a front-end label** (to
vary UI) and carries **no** authorization power.

## Managing access (endpoints)

Assignments are managed through the API (the `access-control` and `permissions`
modules). All require `roles:read`/`roles:write` — **not** `users:write`, so a
user-manager can't grant themselves privileges:

| Endpoint                                                  | Does                                   | Permission    |
| --------------------------------------------------------- | -------------------------------------- | ------------- |
| `GET /permissions`                                        | list the catalog (with `display_name`) | `roles:read`  |
| `GET /users/:id/roles`                                    | the user's roles                       | `roles:read`  |
| `POST /users/:id/roles` `{ roleId }`                      | assign a role (idempotent)             | `roles:write` |
| `DELETE /users/:id/roles/:roleId`                         | remove a role                          | `roles:write` |
| `GET /users/:id/permissions`                              | the user's direct overrides            | `roles:read`  |
| `POST /users/:id/permissions` `{ code, effect, reason? }` | upsert an ALLOW/DENY override          | `roles:write` |
| `DELETE /users/:id/permissions/:code`                     | remove an override                     | `roles:write` |
| `GET /users/:id/effective-permissions`                    | the resolved set (debug)               | `roles:read`  |

The **`super-admin`** role is protected: it can't be updated, deleted, or
assigned via the API (a `PROTECTED_ROLE` 403) — only the seeder manages it.

## Protecting an endpoint

Guard with `@UseGuards(JwtAuthGuard, PermissionsGuard)` + `@Permissions(...)` and
inject the caller with `@User()`. There is no `@Public()` — public endpoints
simply omit the guards. See any controller in the `users` module for the shape.
