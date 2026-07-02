---
name: cqs-typescript
description: Command Query Separation (CQS) pattern for TypeScript with DDD and Clean Architecture. Use when creating, reviewing, or refactoring Commands (write operations), Queries (read operations), Repositories, or ReadModels in feature-based TypeScript projects.
---

# CQS for TypeScript (DDD + Clean Architecture)

## Core Principle

CQS separates operations into two categories:

- **Query**: Returns data, never modifies state
- **Command**: Modifies state, returns void

## Quick Reference

| Aspect              | Query                           | Command            |
| ------------------- | ------------------------------- | ------------------ |
| Return              | Data (ReadModel, scalar, array) | `void`             |
| State mutation      | Never                           | Always             |
| Side effects        | Never                           | Allowed            |
| Can read internally | Yes                             | Yes                |
| Can call            | Other Queries                   | Queries + Commands |

## Project Structure

```
src/features/<feature>/
├── domain/
│   ├── entities/
│   │   └── User.ts                           # Entity (pure domain logic)
│   ├── value-objects/
│   │   ├── UserId.ts                         # Value Object
│   │   └── Email.ts                          # Value Object
│   └── repositories/
│       └── UserRepository.ts                 # Write Port (Domain)
│
├── application/
│   ├── ports/
│   │   └── UserReader.ts                     # Read Port (Application)
│   ├── read-models/
│   │   └── UserReadModel.ts                  # DTO for queries
│   ├── commands/
│   │   └── CreateUser/
│   │       ├── CreateUserCommand.ts
│   │       └── CreateUserCommandHandler.ts
│   └── queries/
│       └── GetUserById/
│           ├── GetUserByIdQuery.ts
│           └── GetUserByIdQueryHandler.ts
│
└── infrastructure/
    └── persistence/
        ├── repositories/
        │   └── DrizzleUserRepository.ts      # Write Implementation
        └── readers/
            └── SqlUserReader.ts              # Read Implementation
```

## Layer Dependencies

```
Infrastructure → Application → Domain
      ↓               ↓           ↓
   Adapters        Ports       Entities
   Readers        ReadModel    Value Objects
   Repositories   Handlers     Repository Ports
```

## Guides

- **Commands**: See [references/commands.md](references/commands.md)
- **Queries**: See [references/queries.md](references/queries.md)
- **Repository Structure**: See [references/repository-structure.md](references/repository-structure.md)

## Key Rules

1. **Ports location**: Write Port (`*Repository`) in Domain, Read Port (`*Reader`) in Application
2. **ReadModel**: Lives in `application/read-models/`, never exposes Domain Entity
3. **Naming**: `*Repository` = write, `*Reader` = read
4. **Infrastructure path**: `infrastructure/persistence/{repositories,readers}/`
5. **Persistence agnostic**: Ports are interfaces — implementations can use Drizzle, raw SQL, or any adapter
