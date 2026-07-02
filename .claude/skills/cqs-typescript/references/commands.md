# Commands Reference

A Command represents an **intention to change** the system state.

## Anatomy

### Command DTO

```typescript
// src/features/user/application/commands/CreateUser/CreateUserCommand.ts

export interface CreateUserCommand {
  readonly id: string;
  readonly email: string;
  readonly name: string;
}
```

**Rules:**

- Plain `interface` or `type` (immutable by convention with `readonly`)
- Only primitives (string, number, boolean, arrays of primitives)
- Imperative verb naming: `Create`, `Update`, `Delete`, `Send`
- Suffix: `Command`

### Command Handler

```typescript
// src/features/user/application/commands/CreateUser/CreateUserCommandHandler.ts

import { User } from "../../../domain/entities/User";
import { UserId } from "../../../domain/value-objects/UserId";
import { Email } from "../../../domain/value-objects/Email";
import type { UserRepository } from "../../../domain/repositories/UserRepository";
import type { CreateUserCommand } from "./CreateUserCommand";

export class CreateUserCommandHandler {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(command: CreateUserCommand): Promise<void> {
    const user = User.create(
      UserId.create(command.id),
      Email.create(command.email),
      command.name,
    );

    await this.userRepository.save(user);
  }
}
```

## Complete Checklists

### ✅ Command Checklist (Everything to verify)

#### Structure (DTO)

| #   | ✅ DO                                                                   | ❌ DON'T                                 |
| --- | ----------------------------------------------------------------------- | ---------------------------------------- |
| 1   | Plain `interface` or `type` with `readonly` properties                  | Mutable or class-based                   |
| 2   | Only primitives (`string`, `number`, `boolean`, `string[]`)             | Domain types (Value Objects, Entities)   |
| 3   | Suffix `Command`                                                        | Other suffixes (Request, DTO, Action...) |
| 4   | Imperative verb prefix: `Create`, `Update`, `Delete`, `Send`, `Process` | Query verbs (Get, Find, List...)         |
| 5   | No default values (explicit intent)                                     | Optional params with defaults            |
| 6   | Include ID if pre-generated (UUID)                                      | Let DB generate ID                       |
| 7   | Flat structure                                                          | Nested objects                           |
| 8   | All required data for the operation                                     | Partial data requiring extra queries     |

#### Handler

| #   | ✅ DO                                       | ❌ DON'T                                           |
| --- | ------------------------------------------- | -------------------------------------------------- |
| 1   | Class with single `execute(command): void`  | Multiple public methods                            |
| 2   | Return `Promise<void>`                      | Return data (Entity, DTO, ID...)                   |
| 3   | Inject Write Repository Port (Domain layer) | Inject Read Repository Port                        |
| 4   | Inject only interfaces (Ports)              | Inject implementations (Drizzle, SQL client, etc.) |
| 5   | Handle one Command type only                | Handle multiple Command types                      |
| 6   | Orchestrate Domain logic                    | Contain business logic (put in Entity)             |
| 7   | Call Domain Entity methods                  | Manipulate Entity state directly                   |
| 8   | Dispatch Domain Events after persist        | Dispatch events before persist                     |
| 9   | Use Write Repository for internal reads     | Use Read Repository                                |

#### Behavior

| #   | ✅ DO                                 | ❌ DON'T                       |
| --- | ------------------------------------- | ------------------------------ |
| 1   | Modify system state                   | Only read data                 |
| 2   | Read internally (to validate, decide) | Expose read data to caller     |
| 3   | Throw exceptions on failure           | Return error codes or booleans |
| 4   | Validate business rules               | Skip validation                |
| 5   | Be explicit about side effects        | Hide side effects              |
| 6   | Keep transaction boundary clear       | Mix transaction boundaries     |
| 7   | Fail fast on invalid input            | Process partially then fail    |

#### Allowed Operations

| #   | ✅ DO                                | ❌ DON'T                     |
| --- | ------------------------------------ | ---------------------------- |
| 1   | Create new Entities                  | Return created Entity        |
| 2   | Modify existing Entities             | Return modified Entity       |
| 3   | Delete Entities                      | Return deleted data          |
| 4   | Dispatch Domain Events               | Return event results         |
| 5   | Trigger side effects (email, queue)  | Return side effect results   |
| 6   | Call other Commands (with caution)   | Return other Command results |
| 7   | Read via Write Repository (internal) | Read via Read Repository     |

#### Exceptions & Validation

| #   | ✅ DO                                             | ❌ DON'T                         |
| --- | ------------------------------------------------- | -------------------------------- |
| 1   | Throw domain errors (`new UserNotFoundError(id)`) | Return null or false             |
| 2   | Validate via Value Objects (throws on invalid)    | Validate in Handler with if/else |
| 3   | Check business rules before mutation              | Mutate then check                |
| 4   | Use specific error classes                        | Use generic `Error`              |
| 5   | Include context in error message                  | Throw empty messages             |

---

### Quick Reference Card

```
COMMAND
├── Input:  Command interface (primitives only, imperative verb)
├── Output: Promise<void> (NEVER return data)
├── Port:   UserRepository (Domain layer)
├── Reads:  ✅ Internal only (via Write Repository)
├── Writes: ✅ Yes (mandatory - it's the purpose)
├── Side effects: ✅ Allowed (events, emails, queues)
└── Errors: ✅ Throw on failure (don't return errors)

FLOW
1. Receive Command
2. Validate (Value Objects throw on invalid)
3. Load aggregate (Write Repository)
4. Execute domain logic (Entity methods)
5. Persist (Write Repository)
6. Dispatch events (if any)
7. Return void
```

## Patterns

### Command with Business Rule Validation

```typescript
async execute(command: CreateUserCommand): Promise<void> {
  const email = Email.create(command.email);

  const exists = await this.userRepository.existsByEmail(email);
  if (exists) {
    throw new UserAlreadyExistsError(email.toString());
  }

  const user = User.create(
    UserId.create(command.id),
    email,
    command.name,
  );

  await this.userRepository.save(user);
}
```

### Command Modifying Existing Aggregate

```typescript
async execute(command: ChangeUserEmailCommand): Promise<void> {
  const user = await this.userRepository.findById(
    UserId.create(command.userId),
  );

  if (!user) {
    throw new UserNotFoundError(command.userId);
  }

  user.changeEmail(Email.create(command.newEmail));

  await this.userRepository.save(user);
}
```

### Command with Domain Events

```typescript
async execute(command: CreateUserCommand): Promise<void> {
  const user = User.create(
    UserId.create(command.id),
    Email.create(command.email),
    command.name,
  );

  await this.userRepository.save(user);

  for (const event of user.pullDomainEvents()) {
    await this.eventDispatcher.dispatch(event);
  }
}
```

## Anti-patterns

### ❌ Returning Data

```typescript
// WRONG
async execute(command: CreateUserCommand): Promise<User> {
  const user = User.create(...);
  await this.userRepository.save(user);
  return user;  // ❌ Violates CQS
}

// Caller should use a Query to get data after Command
```

### ❌ Injecting Infrastructure

```typescript
// WRONG
constructor(
  private readonly db: DrizzleClient,        // ❌ Infrastructure leak
  private readonly mapper: UserMapper,       // ❌ Infrastructure leak
) {}

// RIGHT
constructor(
  private readonly userRepository: UserRepository,  // ✅ Port only
) {}
```

### ❌ Using Reader in Command

```typescript
// WRONG
constructor(
  private readonly userReader: UserReader,  // ❌ Reader (Application)
) {}

// Command should use Write Repository for internal reads
constructor(
  private readonly userRepository: UserRepository,  // ✅ Repository (Domain)
) {}
```
