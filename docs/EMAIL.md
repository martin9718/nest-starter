# Email

How nest-starter sends transactional email. Like storage, it's a **shared hexagonal
kernel** under `src/shared/`, not a module you create per the
[Module Creation Guide](./MODULE_CREATION_GUIDE.md). Templates are written with
[React Email](https://react.email) (`.tsx`) and sent over SMTP via Nodemailer.

## The `Mailer` port

The port lives in `src/shared/application/mail/mailer.ts`. It is **template-aware**:
the caller says _which_ email and _what_ data — never raw HTML or a subject.

```ts
abstract class Mailer {
  send<K extends keyof EmailTemplates>(input: { to: string; template: K; props: EmailTemplates[K] }): Promise<void>;
}
```

`EmailTemplates` (in `email-templates.ts`) is the catalog of what can be sent and
the props each email needs:

```ts
export interface EmailTemplates {
  welcome: { name: string };
}
```

Because `send` is generic over this map, the props are **type-checked against the
template**: `send({ template: 'welcome', props: { name } })` compiles;
a missing or wrong prop is a compile error. The application layer owns this
contract (_what_ exists); infrastructure owns _how_ each one looks.

## Templates & rendering

- **Components** — one `.tsx` per email in
  `src/shared/infrastructure/mail/templates/`, built from
  `@react-email/components` (which emit table-based, inline-styled HTML that
  survives real email clients).
- **Registry** — `template-registry.tsx` maps each template name to its
  `{ subject, render }`. The **subject lives here**, next to the template — not in
  `send()`. The registry type (`{ [K in keyof EmailTemplates]: ... }`) forces a
  registry entry for every template, so adding a template name that has no
  component is a compile error.
- **Adapter** — `NodemailerMailer` (`nodemailer.mailer.ts`) renders the component
  to HTML with `@react-email/render` and sends it with Nodemailer. It's
  instantiated by a `useFactory` in `MailModule`, the same env-selected-adapter
  pattern as `StorageModule` / `TokenService`.

`MailModule` exports the `Mailer` port; import it in any module that sends email.

> **JSX gotcha:** files containing JSX must be `.tsx`, and `tsconfig.json` sets
> `"jsx": "react-jsx"` (automatic runtime — do **not** `import React`). The
> `lint`/`format` scripts cover `{ts,tsx}`.

## Sending from a use-case

Email is sent **inline in the use-case, fire-and-forget**: a failed send must
never break the main operation. See `CreateUserUseCase`:

```ts
const created = await this.users.create(user);

try {
  await this.mailer.send({
    to: created.email,
    template: 'welcome',
    props: { name: created.name },
  });
} catch (error) {
  this.logger.warn(`Failed to send welcome email to ${created.email}`, ...);
}

return created.toResponse();
```

> For heavier flows you'd move this to a queue/event handler; the boilerplate
> keeps it inline on purpose. Swapping it out only touches the use-case — the
> `Mailer` port stays the same.

## Adding a new email

1. Add the entry to `EmailTemplates` (`name` + its props).
2. Create the component in `templates/<name>.tsx`.
3. Add `<name>: { subject, render }` to `TEMPLATE_REGISTRY`. (TypeScript won't
   compile until you do — steps 1 and 3 are kept in sync by the type.)
4. Call `mailer.send({ to, template: '<name>', props })` from a use-case.

## Configuration & local dev

Env vars (all have dev defaults that target Mailpit, so it works out of the box):

| Var                           | Default                      | Notes                                |
| ----------------------------- | ---------------------------- | ------------------------------------ |
| `MAIL_HOST`                   | `localhost`                  | SMTP host                            |
| `MAIL_PORT`                   | `1025`                       | SMTP port (Mailpit)                  |
| `MAIL_SECURE`                 | `false`                      | `true` for implicit TLS (port 465)   |
| `MAIL_USER` / `MAIL_PASSWORD` | _(empty)_                    | omit for auth-less SMTP like Mailpit |
| `MAIL_FROM`                   | `Nest Starter <no-reply@nest-starter.dev>` | default From header                  |

**[Mailpit](https://mailpit.axllent.org/)** runs via `docker-compose.yml` as a
local SMTP sink — it captures every email instead of delivering it:

```bash
docker compose up -d mailpit
# SMTP on :1025, web UI on http://localhost:8025
```

Create a user and the welcome email shows up in the Mailpit UI.
