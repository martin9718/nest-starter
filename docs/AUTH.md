# Authentication & authorization

How nest-starter authenticates requests (tokens) and authorizes them (roles &
permissions). Both are **shared infrastructure** under
`src/shared/infrastructure/auth/`, consumed by every module via guards — not a
module you create per the [Module Creation Guide](./MODULE_CREATION_GUIDE.md).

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

## Roles & permissions

The **`roles`** module shows how authorization is assigned. The model is RBAC
resolved **at login** (no per-request DB lookup — auth stays stateless):

- A **role** (`roles` table) stores a `name` + an **array of permission codes**
  (`permissions text[]`), each code belonging to the in-code `PERMISSIONS`
  catalog. Codes are validated against `PERMISSION_CODES` when a role is
  created/updated, so the DB never holds an unknown code.
- A **user** points to a role via a nullable `role_id` FK
  (`ON DELETE SET NULL`). Assigning is just setting `roleId` on create/update
  user; the use-case validates the role exists (reusing `RoleNotFoundError`).
- At **login**, `LoginUseCase` loads the user's role and copies
  `role.permissions` into the JWT `permissions` claim. The `PermissionsGuard`
  then reads that claim per request — no DB hit.
- The coarse `UserRole` enum (`admin`/`user`) is **only** for the admin
  **bypass** (admin skips all permission checks); granular access comes from the
  role. An admin needs no `roleId`.

> Direct per-user permissions (overriding the role) are intentionally **not**
> modeled. If ever needed, add a `users.extra_permissions text[]` column and
> union it with `role.permissions` at login — no rework of the above.

## Protecting an endpoint

Guard with `@UseGuards(JwtAuthGuard, PermissionsGuard)` + `@Permissions(...)` and
inject the caller with `@User()`. There is no `@Public()` — public endpoints
simply omit the guards. See any controller in the `users` module for the shape.
