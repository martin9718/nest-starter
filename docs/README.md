# Documentation

Reference docs for the nest-starter boilerplate. Start with the project
[README](../README.md) for setup; come here for how things are built.

| Doc                                                 | What it covers                                                                                                                                                             |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Module Creation Guide](./MODULE_CREATION_GUIDE.md) | Hexagonal architecture, folder layout, and the step-by-step recipe for adding a feature module — plus rules, naming, and a checklist. The `users` module is the reference. |
| [Authentication & authorization](./AUTH.md)         | Login, access/refresh tokens, and the roles & permissions (RBAC) model.                                                                                                    |
| [File storage & uploads](./STORAGE.md)              | The `FileStorage` port, local/s3 adapters, and the file-upload endpoint pattern.                                                                                           |
| [Email](./EMAIL.md)                                 | The `Mailer` port, React Email templates, Nodemailer adapter, and Mailpit for local dev.                                                                                   |

> **Adding a cross-cutting subsystem** (email, cache, jobs…)? Give it its own
> `docs/<SUBSYSTEM>.md` and link it from this table and from the
> [Module Creation Guide](./MODULE_CREATION_GUIDE.md#related-subsystems) — keep
> the guide focused on creating modules.
