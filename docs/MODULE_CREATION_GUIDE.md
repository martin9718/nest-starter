# Module Creation Guide

How to add a feature module to nest-starter. The **`users`** module is the reference
implementation — when in doubt, copy its shape. The **`roles`** module is a
second example and the home of the permission-assignment model (see
[Roles & permission assignment](#roles--permission-assignment)).

## Architecture

Hexagonal (ports & adapters). Dependencies always point **inward**:

```
infrastructure ──▶ application ──▶ domain
        (adapters)     (use-cases)    (entities, ports, errors)
```

- **domain** knows nothing about NestJS, Sequelize, HTTP, or `application`.
- **application** depends only on `domain`.
- **infrastructure** implements the domain ports and wires HTTP/DB.
- **`src/shared/`** holds cross-cutting code reused by every module.

## Folder structure

```
src/modules/<module>/
  domain/
    <entity>.entity.ts            # immutable entity (private ctor + factories + toResponse)
    <entity>.repository.ts        # abstract port (the contract)
    errors/
      <something>.error.ts        # domain errors extending ApplicationError
    types/                          # any domain type without its own home
      find-all-<entities>-params.ts #   e.g. repo query params + SORTABLE_FIELDS
  application/
    <action>.use-case.ts          # one use-case per action
    dtos/
      <action>.dto.ts             # plain input DTOs (only when the input transforms)
  infrastructure/
    http/
      controllers/
        <action>.controller.ts    # one thin controller per action
      dtos/
        <action>.http-dto.ts      # request DTOs (class-validator + @ApiProperty)
        <entity>-response.dto.ts  # response DTOs (@ApiProperty only, for Swagger)
    persistence/
      models/
        <entity>.model.ts         # sequelize-typescript model(s) (grouped here)
      sequelize-<entity>.repository.ts  # adapter implementing the port
  <module>.module.ts
```

## Step by step (example: a `products` module)

### 1. Domain

**Entity** — immutable, private constructor, static factories, `toResponse`:

```ts
// domain/product.entity.ts
import { randomUUID } from 'node:crypto';

interface ProductProps {
  id: string;
  name: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}
export interface ProductResponse {
  id: string;
  name: string;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Product {
  private constructor(private readonly props: ProductProps) {}

  static create(input: { name: string; price: number }): Product {
    const now = new Date();
    return new Product({ id: randomUUID(), ...input, createdAt: now, updatedAt: now });
  }

  static fromPersistence(props: ProductProps): Product {
    return new Product(props);
  }

  update(changes: { name?: string; price?: number }): Product {
    return new Product({
      ...this.props,
      name: changes.name ?? this.props.name,
      price: changes.price ?? this.props.price,
      updatedAt: new Date(),
    });
  }

  get id(): string {
    return this.props.id;
  }
  get name(): string {
    return this.props.name;
  }
  get price(): number {
    return this.props.price;
  }
  // ...other getters used by the adapter mapper

  toResponse(): ProductResponse {
    return { id: this.props.id, name: this.props.name, price: this.props.price, createdAt: this.props.createdAt, updatedAt: this.props.updatedAt };
  }
}
```

**Query types** in `domain/types/` (never inline in the port — see rules):

```ts
// domain/types/find-all-products-params.ts
import { PaginationParams } from '../../../../shared/pagination/pagination-params';

export const PRODUCT_SORTABLE_FIELDS = ['name', 'price', 'createdAt'] as const;
export type ProductSortField = (typeof PRODUCT_SORTABLE_FIELDS)[number];

export interface FindAllProductsParams extends PaginationParams<ProductSortField> {
  search?: string;
}
```

**Repository port** — only the contract:

```ts
// domain/product.repository.ts
import { Paginated } from '../../../shared/pagination/paginated';
import { FindAllProductsParams } from './types/find-all-products-params';
import { Product } from './product.entity';

export abstract class ProductRepository {
  abstract create(product: Product): Promise<Product>; // returns the persisted entity
  abstract update(product: Product): Promise<void>;
  abstract findById(id: string): Promise<Product | null>;
  abstract findAll(params: FindAllProductsParams): Promise<Paginated<Product>>;
  abstract delete(id: string): Promise<void>;
}
```

**Domain errors** extend `ApplicationError` (`shared/errors/application.error.ts`):

```ts
// domain/errors/product-not-found.error.ts
import { HttpStatus } from '@nestjs/common';
import { ApplicationError } from '../../../../shared/errors/application.error';

export class ProductNotFoundError extends ApplicationError {
  readonly codeName = 'PRODUCT_NOT_FOUND';
  readonly status = HttpStatus.NOT_FOUND;
  constructor(id: string) {
    super(`Product with id "${id}" not found`);
  }
}
```

### 2. Application (one use-case per action)

```ts
// application/create-product.use-case.ts
import { Injectable } from '@nestjs/common';
import { Product, ProductResponse } from '../domain/product.entity';
import { ProductRepository } from '../domain/product.repository';
import { CreateProductDto } from './dtos/create-product.dto';

@Injectable()
export class CreateProductUseCase {
  constructor(private readonly products: ProductRepository) {}

  async execute(dto: CreateProductDto): Promise<ProductResponse> {
    const product = Product.create(dto);
    const created = await this.products.create(product);
    return created.toResponse();
  }
}
```

The **list** use-case takes the domain query type directly (it's a pass-through,
no transformation), so it needs **no** application DTO:

```ts
// application/list-products.use-case.ts
async execute(params: FindAllProductsParams): Promise<Paginated<ProductResponse>> {
  const result = await this.products.findAll(params);
  return { ...result, data: result.data.map((p) => p.toResponse()) };
}
```

### 3. Infrastructure

**Request DTO** (validated) + **query DTO** extending the pagination factory:

```ts
// infrastructure/http/dtos/list-products-query.http-dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { PRODUCT_SORTABLE_FIELDS } from '../../../domain/types/find-all-products-params';
import { PaginationQuery } from '../../../../../shared/infrastructure/http/dtos/pagination.http-dto';

export class ListProductsQueryHttpDto extends PaginationQuery(PRODUCT_SORTABLE_FIELDS) {
  @ApiPropertyOptional({ description: 'Search by name' })
  @IsOptional()
  @IsString()
  search?: string;
}
```

**Model** in `persistence/models/` — `underscored: true` maps camelCase
attributes to snake_case DB columns (`passwordHash` ↔ `password_hash`,
`createdAt` ↔ `created_at`). Table names are snake_case too (`order_items`).

```ts
// infrastructure/persistence/models/product.model.ts
@Table({ tableName: 'products', underscored: true })
export class ProductModel extends Model {
  @Column({ type: DataType.UUID, primaryKey: true })
  id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Column({ type: DataType.DECIMAL(12, 2), allowNull: false })
  price: number;

  @CreatedAt createdAt: Date; // column: created_at
  @UpdatedAt updatedAt: Date; // column: updated_at
}
```

**Adapter** with a private `toDomain` mapper:

```ts
// infrastructure/persistence/sequelize-product.repository.ts
@Injectable()
export class SequelizeProductRepository extends ProductRepository {
  constructor(@InjectModel(ProductModel) private readonly productModel: typeof ProductModel) {
    super();
  }

  async create(product: Product): Promise<Product> {
    const model = await this.productModel.create({ id: product.id, name: product.name, price: product.price });
    return this.toDomain(model); // return the persisted row (real timestamps/defaults)
  }

  async findAll({ page, limit, paginate, sortBy, sortOrder, search }: FindAllProductsParams): Promise<Paginated<Product>> {
    const where: WhereOptions = search ? { name: { [Op.iLike]: `%${search}%` } } : {};
    const order: Order = [[sortBy ?? 'createdAt', sortOrder ?? 'DESC']];
    const options: FindAndCountOptions = { where, order };
    if (paginate !== false) {
      options.offset = (page - 1) * limit;
      options.limit = limit;
    }
    const { rows, count } = await this.productModel.findAndCountAll(options);
    return { data: rows.map((m) => this.toDomain(m)), total: count, page, limit };
  }

  private toDomain(model: ProductModel): Product {
    /* Product.fromPersistence({...}) */
  }
}
```

**Controller** — thin, one per action, guards + permission + Swagger:

```ts
// infrastructure/http/controllers/create-product.controller.ts
@ApiTags('products')
@ApiBearerAuth()
@Controller('products')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class CreateProductController {
  constructor(private readonly createProduct: CreateProductUseCase) {}

  @Post()
  @Permissions(PERMISSIONS.PRODUCTS.WRITE)
  @ApiOperation({ summary: 'Create a product', description: '...' })
  @ApiCreatedResponse({ type: ProductResponseDto })
  @ApiErrorResponse(400, 'Validation failed')
  @ApiAuthErrorResponses()
  execute(@Body() dto: CreateProductHttpDto): Promise<ProductResponse> {
    return this.createProduct.execute(dto);
  }
}
```

For the list endpoint, document the response with `@ApiPaginatedResponse(ProductResponseDto)`.

### 4. Module wiring

```ts
// products.module.ts
@Module({
  imports: [SequelizeModule.forFeature([ProductModel]) /* , SecurityModule if hashing */],
  controllers: [CreateProductController, ListProductsController /* ...one per action */],
  providers: [{ provide: ProductRepository, useClass: SequelizeProductRepository }, CreateProductUseCase, ListProductsUseCase /* ...one per action */],
})
export class ProductsModule {}
```

Then register `ProductsModule` in `src/app.module.ts` `imports`.

### 5. Permissions

Add the module's permission codes to the central catalog
`src/shared/infrastructure/auth/permissions/permissions.constants.ts`. The
catalog lives **in code** (it is the single source of truth — type-safe, no
`permissions` table). The same file derives a flattened `PERMISSION_CODES`
array + a `PermissionCode` union from it:

```ts
export const PERMISSIONS = {
  USERS: { READ: 'users:read', WRITE: 'users:write' },
  PRODUCTS: { READ: 'products:read', WRITE: 'products:write' },
} as const;

type PermissionGroup = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type PermissionCode = PermissionGroup[keyof PermissionGroup];

export const PERMISSION_CODES = Object.values(PERMISSIONS).flatMap((group) => Object.values(group)) as PermissionCode[];
```

Use `PERMISSIONS.X.Y` on controllers (`@Permissions(...)`). Use
`PERMISSION_CODES` wherever a code must be **runtime-validated** — e.g. a DTO
that accepts codes: `@IsIn(PERMISSION_CODES, { each: true })`.

### 6. Database migration

The schema is owned by migrations (`synchronize` is always off). Generate one
with the CLI and fill in the table — columns are **snake_case** (matching the
model's `underscored: true`):

```bash
npm run migration:generate -- create-products-table
```

```js
// src/shared/infrastructure/database/migrations/<timestamp>-create-products-table.js
async up(queryInterface, Sequelize) {
  await queryInterface.createTable('products', {
    id: { type: Sequelize.UUID, primaryKey: true, allowNull: false },
    name: { type: Sequelize.STRING, allowNull: false },
    price: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
    created_at: { type: Sequelize.DATE, allowNull: false },
    updated_at: { type: Sequelize.DATE, allowNull: false },
  });
},
async down(queryInterface) {
  await queryInterface.dropTable('products');
  // also DROP TYPE the enum if the table has one (Postgres keeps it after dropTable)
}
```

Apply with `npm run db:migrate` (undo: `npm run db:migrate:undo`). Optional
seed data: `npm run seed:generate -- seed-products` → fill → `npm run db:seed`.

## Roles & permission assignment

The **`roles`** module is the second reference module and shows how authorization
is assigned. The model is RBAC resolved **at login** (no per-request DB lookup —
auth stays stateless):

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

## File storage & uploads

File storage is a **shared hexagonal kernel**, not a module. The port
`FileStorage` lives in `src/shared/application/storage/file-storage.ts`:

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

### File-upload endpoint pattern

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

## Rules & conventions

- **Dependency direction:** domain ← application ← infrastructure. Domain never
  imports from `application` or `infrastructure`.
- **One file per action:** one controller + one use-case per endpoint.
- **DI binding:** `{ provide: <AbstractRepo>, useClass: <SequelizeRepo> }`. Code
  depends on the abstract port, never the concrete class.
- **ORM never leaks into domain:** the adapter maps rows to entities with a
  private `toDomain`; models live in `infrastructure/persistence/models/`.
- **DB naming:** tables and columns are **snake_case**; models use
  `underscored: true` so camelCase attributes map to them automatically. No code
  outside the model/migration deals with snake_case.
- **Migrations own the schema:** `synchronize` is always off. Every table/column
  change ships as a sequelize-cli migration (generated with
  `npm run migration:generate`). Never edit the DB by hand or via auto-sync.
- **Repository write contract:** `create` returns the **persisted** entity
  (`model.create(...)` → `toDomain`); `update` returns `void`; `findAll` returns
  an assembled `Paginated<Entity>` (meta built in the repo, entities not responses).
- **Mapping to response happens in the use-case** (`entity.toResponse()`), never
  in the repository.
- **Errors:** expected business failures → a domain error extending
  `ApplicationError` (`codeName` + HTTP `status`); the global `AllExceptionsFilter`
  formats them. Unexpected anomalies / infra failures → throw a plain `Error`
  → 500 (logged). No try/catch in controllers.
- **Type extraction:** `domain/types/` is the home for **any** domain type that
  doesn't belong to its own file (the entity, port, or error) — repo query
  params/filters, value objects, unions, the `*_SORTABLE_FIELDS` const, etc. Keep
  them out of the port/repository file: importing a type from a file that also
  exports a runtime symbol couples consumers to that module (matters most for
  runtime consts that can't be erased with `import type`).
- **List inputs come from the domain** (`FindAll<Entities>Params`); no separate
  application DTO for list. `create`/`update` inputs DO get an
  `application/dtos/*.dto.ts` because they transform (e.g. password → hash).
- **Pagination** has three pieces, all reusable:
  - input (domain): `PaginationParams<SortUnion>` from `shared/pagination/`.
  - input (http): `extends PaginationQuery(SORTABLE_FIELDS)` — validates `sortBy`
    against the whitelist and documents it as an enum.
  - output: `Paginated<T>` + `@ApiPaginatedResponse(Model)` for Swagger.
  - The sortable fields have a **single source**: the `*_SORTABLE_FIELDS as const`
    in `domain/types/`.
- **Auth:** protect endpoints with `@UseGuards(JwtAuthGuard, PermissionsGuard)` +
  `@Permissions(...)`. There is no `@Public()` — public endpoints simply omit the
  guards. Inject the caller with `@User()`.
- **Array columns:** for a list-of-scalars column (e.g. permission codes) use
  `DataType.ARRAY(DataType.STRING)` on the model and `Sequelize.ARRAY(...)` in
  the migration (`defaultValue: []`). Postgres-native — no join table for simple
  value lists.
- **Cross-module dependency:** a module may depend on another module's **domain
  port** (e.g. users → `RoleRepository` to validate a `roleId`). Wire it by
  importing the other module (which `exports` its repo port) and injecting the
  port; validate existence in the use-case and **reuse the other module's domain
  error** (e.g. `RoleNotFoundError`). Keep it acyclic — depend in one direction
  only (users → roles, never back).
- **Application services:** the default is one use-case per action, but when
  several use-cases share non-trivial logic, extract a plain `@Injectable()`
  **application service** (e.g. `AuthSessionService`) instead of duplicating or
  cross-calling use-cases. It depends only on ports, same as a use-case.
- **Secrets at rest:** never store a credential in plaintext. Passwords →
  bcrypt (`PasswordHasher`). High-entropy opaque tokens (refresh tokens) →
  SHA-256 (`RefreshTokenHasher`) so the column stays indexable for lookup;
  bcrypt's per-hash salt would prevent the lookup and isn't needed for random
  high-entropy values.
- **`import type` gotcha:** a type used in a decorated signature (e.g.
  `@User() user: AuthenticatedUser`, or `@Inject(x) cfg: ConfigType<...>`) MUST
  be imported with `import type` (`isolatedModules` + `emitDecoratorMetadata`).

## Naming conventions

| Kind              | Pattern                            | Example                           |
| ----------------- | ---------------------------------- | --------------------------------- |
| Entity            | `<entity>.entity.ts`               | `product.entity.ts`               |
| Repository port   | `<entity>.repository.ts`           | `product.repository.ts`           |
| Sequelize adapter | `sequelize-<entity>.repository.ts` | `sequelize-product.repository.ts` |
| Sequelize model   | `<entity>.model.ts`                | `product.model.ts`                |
| Use-case          | `<action>.use-case.ts`             | `create-product.use-case.ts`      |
| Controller        | `<action>.controller.ts`           | `create-product.controller.ts`    |
| Request DTO       | `<action>.http-dto.ts`             | `create-product.http-dto.ts`      |
| Response DTO      | `<entity>-response.dto.ts`         | `product-response.dto.ts`         |
| Application DTO   | `<action>.dto.ts`                  | `create-product.dto.ts`           |
| Domain error      | `<something>.error.ts`             | `product-not-found.error.ts`      |

## New module checklist

- [ ] `domain/`: entity, repository port, errors, any domain types in `types/`.
- [ ] `application/`: one use-case per action; input DTOs only where the input transforms.
- [ ] `infrastructure/http/`: one controller per action (guards + `@Permissions` + Swagger), request/response DTOs.
- [ ] `infrastructure/persistence/`: model(s) in `models/` (`underscored: true`) + adapter (private `toDomain`).
- [ ] Migration for the table (`npm run migration:generate -- ...`) with snake_case columns; `npm run db:migrate`.
- [ ] `<module>.module.ts`: `forFeature([Model])`, bind repo port, register controllers + use-cases.
- [ ] Register the module in `app.module.ts`.
- [ ] Add permission codes to the central `PERMISSIONS` catalog.
- [ ] `npm run build` + `npx eslint src` clean.
