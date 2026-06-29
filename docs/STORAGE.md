# File storage & uploads

How nest-starter stores files and handles uploads. Storage is a **shared hexagonal
kernel** under `src/shared/`, not a module you create per the
[Module Creation Guide](./MODULE_CREATION_GUIDE.md).

## The `FileStorage` port

The port `FileStorage` lives in `src/shared/application/storage/file-storage.ts`:

```ts
abstract class FileStorage {
  upload(buffer: Buffer, options?: UploadOptions): Promise<StoredFile>; // { key, url }
  delete(key: string): Promise<void>;
  getPublicUrl(key: string): string;
  keyFromUrl(url: string): string; // inverse of getPublicUrl
}
```

Two adapters in `src/shared/infrastructure/storage/` extend a shared
`BaseFileStorage` (which owns key generation `{folder}/{uuid}.{ext}` and
MIME→extension mapping):

- **`LocalFileStorage`** — writes under `LOCAL_STORAGE_PATH` with `node:fs`;
  public URL is `{LOCAL_STORAGE_URL}/{key}`. For dev/local.
- **`S3FileStorage`** — `@aws-sdk/client-s3` (PutObject/DeleteObject); public URL
  is `https://{bucket}.s3.{region}.amazonaws.com/{key}`.

`StorageModule` picks the adapter with a `useFactory` on `STORAGE_PROVIDER`
(`local` | `s3`) and **exports the `FileStorage` port** — exactly the
env-selected-adapter pattern used by `TokenService`. Import `StorageModule` in
any module that needs files and inject `FileStorage` (the port, never an
adapter). `storageConfig` is in the global `ConfigModule` `load` array so
`main.ts` can read it.

**Serving local files:** when `STORAGE_PROVIDER=local`, `main.ts` registers
`app.useStaticAssets(LOCAL_STORAGE_PATH, { prefix: '/storage/' })` (needs
`NestExpressApplication`). The `storage/` dir is git-ignored.

**Env (`s3` requires its vars via a Zod `.refine`):** `STORAGE_PROVIDER`,
`LOCAL_STORAGE_PATH`/`LOCAL_STORAGE_URL`, `AWS_REGION`/`AWS_S3_BUCKET`/
`AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`.

## File-upload endpoint pattern

See `POST /users/:id/avatar` (`update-user-avatar.controller.ts`):

- `@UseInterceptors(FileInterceptor('file'))` reads a single multipart `file`.
- `@UploadedFile(new ParseFilePipe({ validators: [...] }))` validates **before**
  the handler: `MaxFileSizeValidator` (5MB) + `FileTypeValidator`
  (`/^image\/(jpeg|png|webp)$/`). `FileTypeValidator` checks the real content
  (magic numbers), not just the declared MIME — a `.txt` renamed `.png` is
  rejected with 400.
- Swagger needs `@ApiConsumes('multipart/form-data')` + an `@ApiBody` schema
  with `file: { type: 'string', format: 'binary' }` (no DTO class for the body).
- The controller passes only `file.buffer` + `file.mimetype` to the use-case —
  `Express.Multer.File` stays in the HTTP layer.

**Replace semantics in the use-case** (`update-user-avatar.use-case.ts`):
capture the old URL → `storage.upload(buffer, { folder, contentType })` → set
the new URL on the entity and persist → if an old URL existed,
`storage.delete(storage.keyFromUrl(oldUrl))`. The entity stores the **full
URL** (not the key); `keyFromUrl` recovers the key for deletion.
