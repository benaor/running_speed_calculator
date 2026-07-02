# Queries Reference

A Query represents a **request for data** without modifying state.

## Valid Return Types

A Query can return any data type, not just ReadModels:

| Type      | Example                          | Use case                             |
| --------- | -------------------------------- | ------------------------------------ |
| ReadModel | `UserReadModel`                  | Structured object for display        |
| Scalar    | `number`, `boolean`, `string`    | Count, existence check, single value |
| Nullable  | `UserReadModel \| null`          | Resource not found                   |
| Array     | `UserReadModel[]`                | Simple list                          |
| Paginated | `PaginatedResult<UserReadModel>` | List with metadata                   |

```typescript
// ReadModel
execute(query: GetUserByIdQuery): Promise<UserReadModel | null>

// Count
execute(query: CountActiveUsersQuery): Promise<number>

// Existence check
execute(query: UserExistsByEmailQuery): Promise<boolean>

// Single value
execute(query: GetUserEmailQuery): Promise<string | null>

// Array
execute(query: ListUserIdsQuery): Promise<string[]>

// Paginated
execute(query: ListUsersQuery): Promise<PaginatedResult<UserReadModel>>
```

**The rule:** Return data in any form. Never return `void`, never return a Domain Entity.

## Anatomy

### Query DTO

```typescript
// src/features/user/application/queries/GetUserById/GetUserByIdQuery.ts

export interface GetUserByIdQuery {
  readonly userId: string;
}
```

**Rules:**

- Plain `interface` or `type` with `readonly` properties
- Only primitives (IDs, filters, pagination params)
- Prefix naming: `Get`, `Find`, `List`, `Search`, `Count`
- Suffix: `Query`

### Query Handler

```typescript
// src/features/user/application/queries/GetUserById/GetUserByIdQueryHandler.ts

import type { UserReader } from "../../../ports/UserReader";
import type { UserReadModel } from "../../../read-models/UserReadModel";
import type { GetUserByIdQuery } from "./GetUserByIdQuery";

export class GetUserByIdQueryHandler {
  constructor(private readonly userReader: UserReader) {}

  async execute(query: GetUserByIdQuery): Promise<UserReadModel | null> {
    return this.userReader.findById(query.userId);
  }
}
```

### ReadModel (Response DTO)

```typescript
// src/features/user/application/read-models/UserReadModel.ts

export interface UserReadModel {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly createdAt: string;
}
```

**Rules:**

- Plain `interface` or `type` with `readonly` properties
- Only primitives (JSON-serializable)
- No Domain Entities
- No circular references
- Naming: `*ReadModel`, `*View`, or `*DTO`

## Complete Checklists

### ✅ Query Checklist (Everything to verify)

#### Structure

| #   | ✅ DO                                                | ❌ DON'T                                   |
| --- | ---------------------------------------------------- | ------------------------------------------ |
| 1   | Plain `interface` or `type` with `readonly`          | Mutable or class-based                     |
| 2   | Only primitives (`string`, `number`, `boolean`)      | Domain types (Value Objects, Entities)     |
| 3   | Suffix `Query`                                       | Other suffixes (Request, DTO...)           |
| 4   | Prefix `Get`, `Find`, `List`, `Search`, `Count`      | Imperative verbs (Create, Update, Send...) |
| 5   | Optional params with defaults for filters/pagination | Required params for optional filters       |
| 6   | Flat structure                                       | Nested objects                             |

#### Handler

| #   | ✅ DO                                        | ❌ DON'T                               |
| --- | -------------------------------------------- | -------------------------------------- |
| 1   | Single `execute(query): Promise<T>`          | Multiple public methods                |
| 2   | Return data (ReadModel, scalar, array, null) | Return `void`                          |
| 3   | Inject Reader Port (Application layer)       | Inject Write Repository Port           |
| 4   | Inject only interfaces (Ports)               | Inject implementations (Drizzle, etc.) |
| 5   | Handle one Query type only                   | Handle multiple Query types            |
| 6   | Call other Queries if needed                 | Call Commands                          |
| 7   | Delegate presentation to Controller/Route    | Format response for specific consumer  |

#### Behavior

| #   | ✅ DO                                    | ❌ DON'T                                       |
| --- | ---------------------------------------- | ---------------------------------------------- |
| 1   | Read data                                | Modify state (DB, files, cache writes)         |
| 2   | Compute/transform data internally        | Trigger side effects (emails, events, logs)    |
| 3   | Be idempotent (same input = same output) | Depend on call count or timing                 |
| 4   | Be cacheable                             | Mutate anything                                |
| 5   | Return same result if called 1x or 100x  | Return different results based on call history |

#### Return Types

| #   | ✅ DO                                      | ❌ DON'T                                         |
| --- | ------------------------------------------ | ------------------------------------------------ |
| 1   | Return `ReadModel` for structured data     | Return Domain Entity                             |
| 2   | Return `number` for counts                 | Return Entity collection to count later          |
| 3   | Return `boolean` for existence checks      | Return Entity and check `!== null` in Controller |
| 4   | Return `T \| null` when not found is valid | Throw error for "not found" (unless error)       |
| 5   | Return `ReadModel[]` for lists             | Return ORM collection                            |
| 6   | Return `PaginatedResult` with metadata     | Return raw array without total/pagination info   |

---

### ✅ ReadModel Checklist (Everything to verify)

#### Structure

| #   | ✅ DO                                                       | ❌ DON'T                             |
| --- | ----------------------------------------------------------- | ------------------------------------ |
| 1   | Plain `interface` or `type` with `readonly`                 | Mutable class                        |
| 2   | Only primitives (`string`, `number`, `boolean`, `string[]`) | Value Objects (Email, UserId...)     |
| 3   | Flat structure                                              | Nested Domain Entities               |
| 4   | Suffix `ReadModel`, `View`, or `DTO`                        | Same name as Domain Entity           |
| 5   | Located in Application layer                                | Located in Domain or Infrastructure  |
| 6   | One ReadModel per use case (can be reused)                  | One generic ReadModel for everything |

#### Data

| #   | ✅ DO                                | ❌ DON'T                                        |
| --- | ------------------------------------ | ----------------------------------------------- |
| 1   | Include only needed fields           | Include all Entity fields "just in case"        |
| 2   | Pre-format dates as strings (ISO)    | Return Date objects                             |
| 3   | Pre-compute derived values           | Expose raw data requiring computation           |
| 4   | Expose public identifiers            | Expose internal DB identifiers (auto-increment) |
| 5   | Use primitive arrays for nested data | Use ORM collections                             |
| 6   | Flatten relations when possible      | Deep nested structures                          |

#### Security

| #   | ✅ DO                                    | ❌ DON'T                              |
| --- | ---------------------------------------- | ------------------------------------- |
| 1   | Exclude passwords                        | Include hashed passwords              |
| 2   | Exclude tokens/secrets                   | Include API keys, secrets             |
| 3   | Exclude internal technical fields        | Include `createdBy`, internal flags   |
| 4   | Filter by authorization before returning | Return everything, filter in frontend |

#### Serialization

| #   | ✅ DO                                 | ❌ DON'T                               |
| --- | ------------------------------------- | -------------------------------------- |
| 1   | Be JSON-serializable directly         | Require custom serializer              |
| 2   | Use scalar types only                 | Use objects requiring transformation   |
| 3   | Avoid circular references             | Reference parent/child bidirectionally |
| 4   | Use consistent date format (ISO 8601) | Mix date formats                       |

#### Construction

| #   | ✅ DO                             | ❌ DON'T                    |
| --- | --------------------------------- | --------------------------- |
| 1   | Build in Reader from SQL row      | Build from Domain Entity    |
| 2   | Use SQL direct or query builder   | Hydrate ORM Entity then map |
| 3   | Select only needed columns        | `SELECT *`                  |
| 4   | Construct in Infrastructure layer | Construct in Domain layer   |

---

### Quick Reference Card

```
QUERY
├── Input:  Query interface (primitives only)
├── Output: ReadModel | scalar | array | null (NEVER void, NEVER Entity)
├── Port:   UserReader (Application layer)
├── Reads:  ✅ Yes
├── Writes: ❌ Never
└── Side effects: ❌ Never

READMODEL
├── Layer:  Application
├── Source: SQL direct → ReadModel (bypass ORM entity hydration)
├── Types:  Primitives only (string, number, boolean, arrays)
├── Security: No passwords, tokens, secrets
└── Format: JSON-serializable, flat, pre-computed
```

## Patterns

### Simple Query

```typescript
export class GetUserByIdQueryHandler {
  constructor(private readonly userReader: UserReader) {}

  async execute(query: GetUserByIdQuery): Promise<UserReadModel | null> {
    return this.userReader.findById(query.userId);
  }
}
```

### List Query with Pagination

```typescript
export interface ListUsersQuery {
  readonly page?: number;
  readonly perPage?: number;
  readonly search?: string;
  readonly sortBy?: string;
  readonly sortOrder?: "asc" | "desc";
}

export class ListUsersQueryHandler {
  constructor(private readonly userReader: UserReader) {}

  async execute(
    query: ListUsersQuery,
  ): Promise<PaginatedResult<UserReadModel>> {
    return this.userReader.findPaginated({
      page: query.page ?? 1,
      perPage: query.perPage ?? 20,
      search: query.search,
      sortBy: query.sortBy ?? "createdAt",
      sortOrder: query.sortOrder ?? "desc",
    });
  }
}
```

### Query Composing Other Queries

```typescript
// ✅ Valid — Queries can call other Queries
async execute(query: GetDashboardQuery): Promise<DashboardReadModel> {
  const user = await this.getUserByIdHandler.execute({
    userId: query.userId,
  });
  const stats = await this.getUserStatsHandler.execute({
    userId: query.userId,
  });

  return { ...user!, ...stats };
}
```

## Anti-patterns

### ❌ Modifying State

```typescript
// WRONG
async execute(query: GetUserByIdQuery): Promise<UserReadModel | null> {
  const user = await this.userReader.findById(query.userId);

  await this.analyticsService.trackView(query.userId);  // ❌ Side effect

  return user;
}
```

### ❌ Returning Domain Entity

```typescript
// WRONG
async execute(query: GetUserByIdQuery): Promise<User | null> {
  return this.userReader.findById(query.userId);  // ❌ Exposes Domain
}

// Risks: mutation, coupling, serialization issues
```

### ❌ Using Write Repository

```typescript
// WRONG
constructor(
  private readonly userRepository: UserRepository,  // ❌ Write Port from Domain
) {}

// RIGHT
constructor(
  private readonly userReader: UserReader,  // ✅ Read Port from Application
) {}
```

### ❌ Void Return

```typescript
// WRONG — This is Command pattern
async execute(query: GetUserByIdQuery): Promise<void> {
  const user = await this.userReader.findById(query.userId);
  this.presenter.present(user);  // ❌ Side effect
}
```

## Presentation Layer

ReadModel transformation for specific formats (JSON-API, HAL, GraphQL) happens in the **Route handler** or a **Presenter** in Infrastructure layer, not in the Query Handler.

```typescript
// Route handler (Infrastructure)
app.get("/api/users/:id", async (c) => {
  const user = await getUserByIdHandler.execute({
    userId: c.req.param("id"),
  });

  if (!user) {
    return c.json({ error: "Not found" }, 404);
  }

  // Transformation here, not in Query Handler
  return c.json({
    data: user,
    links: { self: `/api/users/${user.id}` },
  });
});
```
