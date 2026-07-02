# Queries Reference

A Query represents a **request for data** without modifying state.

## Valid Return Types

A Query can return any data type:

| Type      | Example                  | Use case                             |
| --------- | ------------------------ | ------------------------------------ |
| Entity    | `User`                   | Single resource                      |
| Nullable  | `User \| null`           | Resource may not exist               |
| Array     | `User[]`                 | List of resources                    |
| Scalar    | `number`                 | Count, sum, etc.                     |
| Boolean   | `boolean`                | Existence check                      |
| Paginated | `PaginatedResult<User>`  | List with metadata                   |

```typescript
// Entity
async execute(id: string): Promise<User>

// Nullable
async execute(id: string): Promise<User | null>

// Array
async execute(): Promise<User[]>

// Count
async execute(): Promise<number>

// Existence check
async execute(email: string): Promise<boolean>

// Paginated
async execute(params: PaginationParams): Promise<PaginatedResult<User>>
```

**The rule:** Return data in any form. Never return `void`, never modify state.

## Anatomy

### Query Class

```typescript
// modules/users/application/queries/GetUserById.query.ts
import { User } from "../../core/entities/User.entity";
import { UserRepository } from "../../core/ports/UserRepository.port";

export class GetUserByIdQuery {
  constructor(private userRepository: UserRepository) {}

  async execute(id: string): Promise<User | null> {
    return this.userRepository.getById(id);
  }
}
```

**Rules:**

- Class with constructor receiving ports (dependency injection)
- Single `execute()` method
- Throws on failure (let errors propagate)
- Prefix naming: `Get`, `Find`, `List`, `Search`, `Count`
- Suffix: `.query.ts`

## Complete Checklists

### ✅ Query Checklist (Everything to verify)

#### Structure

| #   | ✅ DO                                           | ❌ DON'T                                 |
| --- | ----------------------------------------------- | ---------------------------------------- |
| 1   | Class with constructor injection                | Function with inline dependencies        |
| 2   | Single `execute(params): Promise<T>`            | Multiple public methods                  |
| 3   | Params as primitives or simple objects          | Domain types in params                   |
| 4   | Suffix `.query.ts`                              | Other suffixes (.fetch.ts, .read.ts)     |
| 5   | Prefix `Get`, `Find`, `List`, `Search`, `Count` | Imperative verbs (Create, Update, etc.)  |
| 6   | Located in `application/queries/`               | Located in core/ or infrastructure/      |
| 7   | Optional params with defaults for filters       | Required params for optional filters     |

#### Handler Implementation

| #   | ✅ DO                                           | ❌ DON'T                                  |
| --- | ----------------------------------------------- | ----------------------------------------- |
| 1   | Inject ports via constructor                    | Import adapters directly                  |
| 2   | Return data (entity, array, scalar, null)       | Return `void`                             |
| 3   | Inject only port interfaces                     | Inject implementations                    |
| 4   | Handle one query type only                      | Handle multiple unrelated queries         |
| 5   | Call other Queries if needed (composition)      | Call Commands                             |
| 6   | Delegate presentation to UI layer               | Format response for specific consumer     |

#### Behavior

| #   | ✅ DO                                      | ❌ DON'T                                       |
| --- | ------------------------------------------ | ---------------------------------------------- |
| 1   | Read data                                  | Modify state (DB, files, cache writes)         |
| 2   | Compute/transform data internally          | Trigger side effects (emails, events, logs)    |
| 3   | Be idempotent (same input = same output)   | Depend on call count or timing                 |
| 4   | Be cacheable                               | Mutate anything                                |
| 5   | Return same result if called 1x or 100x    | Return different results based on call history |

#### Return Types

| #   | ✅ DO                                       | ❌ DON'T                                   |
| --- | ------------------------------------------- | ------------------------------------------ |
| 1   | Return entity for single resource           | Return raw database row                    |
| 2   | Return `null` when not found is valid       | Throw exception for simple "not found"     |
| 3   | Return array for lists                      | Return raw database collection             |
| 4   | Return scalar for counts/checks             | Return entity and compute in UI            |
| 5   | Return paginated result with metadata       | Return raw array without total/offset info |

---

### Quick Reference Card

```
QUERY
├── Input:  Params (primitives/simple objects)
├── Output: T (entity, array, scalar, null) - NEVER void
├── Port:   Repository interface from core/ports/
├── Reads:  ✅ Yes
├── Writes: ❌ Never
├── Side effects: ❌ Never
└── Errors: Let errors propagate (React Query handles them)

FLOW
1. Receive params
2. Validate params if needed
3. Fetch data (via repository)
4. Transform if needed
5. Return data
```

## Patterns

### Simple Query

```typescript
// modules/users/application/queries/GetUserById.query.ts
import { User } from "../../core/entities/User.entity";
import { UserRepository } from "../../core/ports/UserRepository.port";

export class GetUserByIdQuery {
  constructor(private userRepository: UserRepository) {}

  async execute(id: string): Promise<User | null> {
    return this.userRepository.getById(id);
  }
}
```

### List Query with Filters

```typescript
// modules/users/application/queries/ListUsers.query.ts
import { User } from "../../core/entities/User.entity";
import { UserRepository } from "../../core/ports/UserRepository.port";

interface ListUsersParams {
  search?: string;
  status?: "active" | "inactive";
  limit?: number;
  offset?: number;
}

export class ListUsersQuery {
  constructor(private userRepository: UserRepository) {}

  async execute(params: ListUsersParams = {}): Promise<User[]> {
    return this.userRepository.list({
      search: params.search,
      status: params.status,
      limit: params.limit ?? 20,
      offset: params.offset ?? 0,
    });
  }
}
```

### Paginated Query

```typescript
// modules/users/application/queries/ListUsersPaginated.query.ts
import { User } from "../../core/entities/User.entity";
import { UserRepository } from "../../core/ports/UserRepository.port";

interface PaginationParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export class ListUsersPaginatedQuery {
  constructor(private userRepository: UserRepository) {}

  async execute(params: PaginationParams): Promise<PaginatedResult<User>> {
    return this.userRepository.findPaginated({
      page: params.page,
      perPage: params.perPage,
      search: params.search,
      sortBy: params.sortBy ?? "createdAt",
      sortOrder: params.sortOrder ?? "desc",
    });
  }
}
```

### Query Composing Other Queries

```typescript
// modules/dashboard/application/queries/GetDashboard.query.ts
import { GetUserByIdQuery } from "@modules/users/application/queries/GetUserById.query";
import { GetUserStatsQuery } from "@modules/users/application/queries/GetUserStats.query";
import { UserRepository } from "@modules/users/core/ports/UserRepository.port";
import { NotFoundError } from "@modules/users/core/errors/NotFoundError.error";

interface DashboardData {
  user: User;
  stats: UserStats;
}

export class GetDashboardQuery {
  private getUserById: GetUserByIdQuery;
  private getUserStats: GetUserStatsQuery;

  constructor(userRepository: UserRepository) {
    this.getUserById = new GetUserByIdQuery(userRepository);
    this.getUserStats = new GetUserStatsQuery(userRepository);
  }

  async execute(userId: string): Promise<DashboardData> {
    // Compose multiple queries
    const user = await this.getUserById.execute(userId);

    if (!user) {
      throw new NotFoundError("User not found");
    }

    const stats = await this.getUserStats.execute(userId);

    return { user, stats };
  }
}
```

### Existence Check Query

```typescript
// modules/users/application/queries/CheckEmailExists.query.ts
import { UserRepository } from "../../core/ports/UserRepository.port";

export class CheckEmailExistsQuery {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string): Promise<boolean> {
    const user = await this.userRepository.findByEmail(email);
    return user !== null;
  }
}
```

## Anti-patterns

### ❌ Modifying State

```typescript
// WRONG
async execute(id: string): Promise<User | null> {
  const user = await this.userRepository.getById(id);

  // ❌ Side effect in query
  await this.analyticsService.trackView(id);

  return user;
}

// RIGHT - Queries never have side effects
async execute(id: string): Promise<User | null> {
  return this.userRepository.getById(id);
}
```

### ❌ Returning Void

```typescript
// WRONG - This is Command pattern
async execute(id: string): Promise<void> {
  const user = await this.userRepository.getById(id);
  this.presenter.present(user); // ❌ Side effect
}

// RIGHT - Return data
async execute(id: string): Promise<User | null> {
  return this.userRepository.getById(id);
}
```

### ❌ Importing Infrastructure

```typescript
// WRONG
import { UserApiAdapter } from "../../infrastructure/adapters/UserApi.adapter"; // ❌

export class GetUserByIdQuery {
  private userRepository = new UserApiAdapter(); // ❌ Direct instantiation
}

// RIGHT
import { UserRepository } from "../../core/ports/UserRepository.port"; // ✅

export class GetUserByIdQuery {
  constructor(private userRepository: UserRepository) {} // ✅ Injected
}
```

### ❌ Calling Commands

```typescript
// WRONG - Query calling a Command
async execute(id: string): Promise<User | null> {
  const user = await this.userRepository.getById(id);

  // ❌ Calling a command from a query
  await new UpdateLastViewedCommand(this.userRepository).execute(id);

  return user;
}

// RIGHT - Only read, let the caller handle write operations
async execute(id: string): Promise<User | null> {
  return this.userRepository.getById(id);
}
```

## Integration with React Query

Queries are typically called via React Query's `useQuery`:

```typescript
// modules/users/infrastructure/ui/hooks/useUser.query.ts
import { useQuery } from "@tanstack/react-query";
import { useDependencies } from "@shared/DI/ui/hooks/useDependencies";
import { GetUserByIdQuery } from "../../../application/queries/GetUserById.query";
import { usersKeys } from "./users.queryKeys";

export const useUserQuery = (id: string) => {
  const { userRepository } = useDependencies();

  const getUserByIdQuery = new GetUserByIdQuery(userRepository);

  return useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: () => getUserByIdQuery.execute(id),
    enabled: !!id,
  });
};
```

### Simple CRUD: Direct Adapter vs Query

For simple reads without business logic, you can use the adapter directly:

```typescript
// ✅ Simple fetch → direct adapter
const { userRepository } = useDependencies();
const query = useQuery({
  queryKey: usersKeys.detail(id),
  queryFn: () => userRepository.getById(id),
});

// ✅ Read with business logic or composition → Query class
const getUserByIdQuery = new GetUserByIdQuery(userRepository);
const query = useQuery({
  queryKey: usersKeys.detail(id),
  queryFn: () => getUserByIdQuery.execute(id),
});
```

### Usage in a ViewModel

```typescript
// modules/users/infrastructure/ui/viewModels/useUserProfile.viewModel.tsx
import { useUserQuery } from "../hooks/useUser.query";

export const useUserProfileViewModel = (userId: string) => {
  const userQuery = useUserQuery(userId);

  const state = {
    user: userQuery.data ?? null,
    isLoading: userQuery.isLoading,
    error: userQuery.error,
    notFound: !userQuery.isLoading && !userQuery.data,
  };

  const handlers = {
    refresh: () => userQuery.refetch(),
  };

  return { state, handlers };
};
```
