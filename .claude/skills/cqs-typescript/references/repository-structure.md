# Repository Structure Reference

CQS with DDD + Clean Architecture requires **two separate abstractions** per aggregate.

## Overview

```
WRITE SIDE (Commands)
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  User (Domain) ◄───────────────────────────────► Database   │
│       ▲                                                     │
│       │                                                     │
│  UserRepository (Domain/Repositories)                       │
│       ▲                                                     │
│       │                                                     │
│  DrizzleUserRepository (Infrastructure Adapter)             │
│                                                             │
└─────────────────────────────────────────────────────────────┘

READ SIDE (Queries)
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  Database ─────SQL direct─────► UserReadModel               │
│                                  (no ORM hydration)         │
│       ▲                                                     │
│       │                                                     │
│  UserReader (Application/Ports)                             │
│       ▲                                                     │
│       │                                                     │
│  SqlUserReader (Infrastructure Adapter)                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Port Locations

| Port             | Layer               | Naming        | Why                                      |
| ---------------- | ------------------- | ------------- | ---------------------------------------- |
| `UserRepository` | Domain/Repositories | `*Repository` | Manipulates Domain Entities              |
| `UserReader`     | Application/Ports   | `*Reader`     | Returns ReadModels (Application concept) |

## Write Side

### Port (Domain)

```typescript
// src/features/user/domain/repositories/UserRepository.ts

import type { User } from "../entities/User";
import type { UserId } from "../value-objects/UserId";
import type { Email } from "../value-objects/Email";

export interface UserRepository {
  findById(id: UserId): Promise<User | null>;
  existsByEmail(email: Email): Promise<boolean>;
  save(user: User): Promise<void>;
  remove(user: User): Promise<void>;
}
```

**Rules:**

- Located in Domain layer (`domain/repositories/`)
- Uses Domain types (UserId, Email, User)
- Returns Domain Entity for modification
- `save()` for both insert and update

### Write Repository Implementation — Drizzle

```typescript
// src/features/user/infrastructure/persistence/repositories/DrizzleUserRepository.ts

import type { UserRepository } from "../../../domain/repositories/UserRepository";
import type { User } from "../../../domain/entities/User";
import type { UserId } from "../../../domain/value-objects/UserId";
import type { Email } from "../../../domain/value-objects/Email";
import { users } from "../schema";
import { eq } from "drizzle-orm";
import type { DrizzleClient } from "../../../../shared/infrastructure/persistence/DrizzleClient";

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: DrizzleClient) {}

  async findById(id: UserId): Promise<User | null> {
    const row = await this.db.query.users.findFirst({
      where: eq(users.id, id.toString()),
    });

    if (!row) return null;

    return this.toDomain(row);
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const row = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email.toString()))
      .limit(1);

    return row.length > 0;
  }

  async save(user: User): Promise<void> {
    await this.db
      .insert(users)
      .values(this.toPersistence(user))
      .onConflictDoUpdate({
        target: users.id,
        set: this.toPersistence(user),
      });
  }

  async remove(user: User): Promise<void> {
    await this.db.delete(users).where(eq(users.id, user.id.toString()));
  }

  private toDomain(row: typeof users.$inferSelect): User {
    return User.reconstitute(
      UserId.fromString(row.id),
      Email.fromString(row.email),
      row.name,
      row.createdAt,
    );
  }

  private toPersistence(user: User) {
    return {
      id: user.id.toString(),
      email: user.email.toString(),
      name: user.name,
      createdAt: user.createdAt,
    };
  }
}
```

### Write Repository Implementation — Raw SQL

```typescript
// src/features/user/infrastructure/persistence/repositories/SqlUserRepository.ts

import type { UserRepository } from "../../../domain/repositories/UserRepository";
import type { User } from "../../../domain/entities/User";
import type { UserId } from "../../../domain/value-objects/UserId";
import type { Email } from "../../../domain/value-objects/Email";
import type { DatabaseClient } from "../../../../shared/infrastructure/persistence/DatabaseClient";

export class SqlUserRepository implements UserRepository {
  constructor(private readonly db: DatabaseClient) {}

  async findById(id: UserId): Promise<User | null> {
    const row = await this.db.queryOne<UserRow>(
      "SELECT id, email, name, created_at FROM users WHERE id = ?",
      [id.toString()],
    );

    if (!row) return null;

    return User.reconstitute(
      UserId.fromString(row.id),
      Email.fromString(row.email),
      row.name,
      row.created_at,
    );
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const row = await this.db.queryOne<{ count: number }>(
      "SELECT COUNT(*) as count FROM users WHERE email = ?",
      [email.toString()],
    );

    return (row?.count ?? 0) > 0;
  }

  async save(user: User): Promise<void> {
    await this.db.execute(
      `INSERT INTO users (id, email, name, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET email = ?, name = ?`,
      [
        user.id.toString(),
        user.email.toString(),
        user.name,
        user.createdAt,
        user.email.toString(),
        user.name,
      ],
    );
  }

  async remove(user: User): Promise<void> {
    await this.db.execute("DELETE FROM users WHERE id = ?", [
      user.id.toString(),
    ]);
  }
}
```

**Rules:**

- Located in Infrastructure (`infrastructure/persistence/repositories/`)
- Implements Domain Port
- `save()` encapsulates insert-or-update logic
- Maps between Domain Entity and persistence representation

## Read Side

### Port (Application)

```typescript
// src/features/user/application/ports/UserReader.ts

import type { UserReadModel } from "../read-models/UserReadModel";
import type { PaginatedResult } from "../../../shared/application/PaginatedResult";

export interface UserSearchCriteria {
  readonly page?: number;
  readonly perPage?: number;
  readonly search?: string;
  readonly sortBy?: string;
  readonly sortOrder?: "asc" | "desc";
}

export interface UserReader {
  findById(id: string): Promise<UserReadModel | null>;
  findByEmail(email: string): Promise<UserReadModel | null>;
  search(criteria: UserSearchCriteria): Promise<PaginatedResult<UserReadModel>>;
}
```

**Rules:**

- Located in Application layer (`application/ports/`)
- Uses primitives for parameters (not Value Objects)
- Returns ReadModel (never Domain Entity)
- Named `*Reader` (not `*ReadRepository`)

### Read Implementation — Raw SQL

```typescript
// src/features/user/infrastructure/persistence/readers/SqlUserReader.ts

import type { UserReader } from "../../../application/ports/UserReader";
import type { UserReadModel } from "../../../application/read-models/UserReadModel";
import type { DatabaseClient } from "../../../../shared/infrastructure/persistence/DatabaseClient";

export class SqlUserReader implements UserReader {
  constructor(private readonly db: DatabaseClient) {}

  async findById(id: string): Promise<UserReadModel | null> {
    const row = await this.db.queryOne<UserReadModel>(
      'SELECT id, email, name, created_at as "createdAt" FROM users WHERE id = ?',
      [id],
    );

    return row ?? null;
  }

  async findByEmail(email: string): Promise<UserReadModel | null> {
    const row = await this.db.queryOne<UserReadModel>(
      'SELECT id, email, name, created_at as "createdAt" FROM users WHERE email = ?',
      [email],
    );

    return row ?? null;
  }
}
```

### Read Implementation — Drizzle

```typescript
// src/features/user/infrastructure/persistence/readers/DrizzleUserReader.ts

import type { UserReader } from "../../../application/ports/UserReader";
import type { UserReadModel } from "../../../application/read-models/UserReadModel";
import type { DrizzleClient } from "../../../../shared/infrastructure/persistence/DrizzleClient";
import { users } from "../schema";
import { eq } from "drizzle-orm";

export class DrizzleUserReader implements UserReader {
  constructor(private readonly db: DrizzleClient) {}

  async findById(id: string): Promise<UserReadModel | null> {
    const row = await this.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return row[0] ?? null;
  }

  async findByEmail(email: string): Promise<UserReadModel | null> {
    const row = await this.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return row[0] ?? null;
  }
}
```

**Rules:**

- Located in Infrastructure (`infrastructure/persistence/readers/`)
- Named `Sql*Reader` or `Drizzle*Reader` (not `*ReadRepository`)
- Constructs ReadModel directly from row data
- Selects only needed columns (no `SELECT *`)
- No ORM entity hydration on the read side

## Comparison

| Aspect                  | Write (Repository)                         | Read (Reader)                               |
| ----------------------- | ------------------------------------------ | ------------------------------------------- |
| Port location           | `domain/repositories/`                     | `application/ports/`                        |
| Port naming             | `*Repository`                              | `*Reader`                                   |
| Implementation location | `infrastructure/persistence/repositories/` | `infrastructure/persistence/readers/`       |
| Implementation naming   | `Drizzle*Repository` or `Sql*Repository`   | `Drizzle*Reader` or `Sql*Reader`            |
| Returns                 | Domain Entity                              | ReadModel                                   |
| Query method            | ORM or raw SQL with entity mapping         | Raw SQL or lightweight query (no hydration) |
| Purpose                 | Load → Modify → Persist                    | Read → Display                              |

## Checklist

### Write Repository

| #   | Rule                                                         |
| --- | ------------------------------------------------------------ |
| 1   | Port in `domain/repositories/`                               |
| 2   | Named `*Repository`                                          |
| 3   | Encapsulates insert-or-update in `save()`                    |
| 4   | Returns Domain Entity (for modification)                     |
| 5   | Maps between Domain and persistence                          |
| 6   | Implementation in `infrastructure/persistence/repositories/` |

### Reader

| #   | Rule                                                    |
| --- | ------------------------------------------------------- |
| 1   | Port in `application/ports/`                            |
| 2   | Named `*Reader`                                         |
| 3   | Uses raw SQL or lightweight query (no entity hydration) |
| 4   | Returns ReadModel only                                  |
| 5   | Selects only required columns                           |
| 6   | Never exposes sensitive data (passwords)                |
| 7   | Implementation in `infrastructure/persistence/readers/` |
