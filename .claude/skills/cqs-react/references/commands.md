# Commands Reference

A Command represents an **intention to change** the system state.

## Anatomy

### Command Class

```typescript
// modules/events/application/commands/CreateEvent.command.ts
import { Event } from "../../core/entities/Event.entity";
import { ValidationError } from "../../core/errors/ValidationError.error";
import { EventRepository } from "../../core/ports/EventRepository.port";

interface CreateEventParams {
  title: string;
  date: string;
  organizerId: string;
}

export class CreateEventCommand {
  constructor(private eventRepository: EventRepository) {}

  async execute(params: CreateEventParams): Promise<Event> {
    // Validation
    if (params.title.length < 3) {
      throw new ValidationError("Title too short");
    }

    // Mutation
    return this.eventRepository.create(params);
  }
}
```

**Rules:**

- Class with constructor receiving ports (dependency injection)
- Single `execute()` method
- Throws typed errors on failure
- Imperative verb naming: `Create`, `Update`, `Delete`, `Send`
- Suffix: `.command.ts`

## Complete Checklists

### ✅ Command Checklist (Everything to verify)

#### Structure

| #   | ✅ DO                                                       | ❌ DON'T                                        |
| --- | ----------------------------------------------------------- | ----------------------------------------------- |
| 1   | Class with constructor injection                            | Function with inline dependencies               |
| 2   | Single `execute(params): Promise<T>`                        | Multiple public methods                         |
| 3   | Params as interface (primitives or simple objects)          | Domain types in params (Value Objects)          |
| 4   | Suffix `.command.ts`                                        | Other suffixes (.action.ts, .mutation.ts, etc.) |
| 5   | Imperative verb prefix: `Create`, `Update`, `Delete`, `Send` | Query verbs (Get, Find, List...)               |
| 6   | Located in `application/commands/`                          | Located in core/ or infrastructure/             |
| 7   | All required data in params                                 | Partial data requiring extra queries            |

#### Handler Implementation

| #   | ✅ DO                                    | ❌ DON'T                                      |
| --- | ---------------------------------------- | --------------------------------------------- |
| 1   | Inject ports via constructor             | Import adapters directly                      |
| 2   | Throw typed errors on failure            | Return error codes or booleans                |
| 3   | Return minimal data (void, ID, or entity) | Return unrelated data                        |
| 4   | Inject only port interfaces              | Inject implementations (ApiAdapter, etc.)     |
| 5   | Handle one operation only                | Handle multiple unrelated operations          |
| 6   | Contain business validation              | Skip validation (leave to adapter)            |
| 7   | Use other commands for related mutations | Duplicate logic                               |

#### Behavior

| #   | ✅ DO                                    | ❌ DON'T                             |
| --- | ---------------------------------------- | ------------------------------------ |
| 1   | Modify system state                      | Only read data                       |
| 2   | Read internally (to validate, decide)    | Expose read data directly to caller  |
| 3   | Throw on failure                         | Return error codes                   |
| 4   | Validate business rules                  | Skip validation                      |
| 5   | Be explicit about side effects           | Hide side effects                    |
| 6   | Fail fast on invalid input               | Process partially then fail          |

#### Error Handling

| #   | ✅ DO                                   | ❌ DON'T                          |
| --- | --------------------------------------- | --------------------------------- |
| 1   | Throw typed errors (`ValidationError`)  | Throw generic `Error`             |
| 2   | Define error classes in `core/errors/`  | Define errors inline              |
| 3   | Include context in error message        | Throw empty error messages        |
| 4   | Let errors propagate to React Query     | Catch and swallow errors          |

---

### Quick Reference Card

```
COMMAND
├── Input:  Params interface (primitives/simple objects)
├── Output: T (minimal data: void, ID, or entity)
├── Port:   Repository interface from core/ports/
├── Reads:  ✅ Internal only (via repository)
├── Writes: ✅ Yes (mandatory - it's the purpose)
├── Side effects: ✅ Allowed (events, notifications)
└── Errors: Throw typed errors

FLOW
1. Receive params
2. Validate (throw on invalid)
3. Load data if needed (via repository)
4. Execute domain logic
5. Persist (via repository)
6. Return result
```

## Patterns

### Command with Business Rule Validation

```typescript
// modules/users/application/commands/CreateUser.command.ts
import { User } from "../../core/entities/User.entity";
import { ValidationError } from "../../core/errors/ValidationError.error";
import { AlreadyExistsError } from "../../core/errors/AlreadyExistsError.error";
import { UserRepository } from "../../core/ports/UserRepository.port";

interface CreateUserParams {
  email: string;
  name: string;
}

export class CreateUserCommand {
  constructor(private userRepository: UserRepository) {}

  async execute(params: CreateUserParams): Promise<User> {
    // Business validation
    if (!params.email.includes("@")) {
      throw new ValidationError("Invalid email format");
    }

    // Check uniqueness
    const existing = await this.userRepository.findByEmail(params.email);
    if (existing) {
      throw new AlreadyExistsError("Email already registered");
    }

    // Create
    return this.userRepository.create(params);
  }
}
```

### Command Modifying Existing Entity

```typescript
// modules/users/application/commands/UpdateUserEmail.command.ts
import { ValidationError } from "../../core/errors/ValidationError.error";
import { NotFoundError } from "../../core/errors/NotFoundError.error";
import { AlreadyExistsError } from "../../core/errors/AlreadyExistsError.error";
import { UserRepository } from "../../core/ports/UserRepository.port";

interface UpdateUserEmailParams {
  userId: string;
  newEmail: string;
}

export class UpdateUserEmailCommand {
  constructor(private userRepository: UserRepository) {}

  async execute(params: UpdateUserEmailParams): Promise<void> {
    // Validate email format
    if (!params.newEmail.includes("@")) {
      throw new ValidationError("Invalid email format");
    }

    // Load user
    const user = await this.userRepository.getById(params.userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Check email uniqueness
    const existing = await this.userRepository.findByEmail(params.newEmail);
    if (existing) {
      throw new AlreadyExistsError("Email already in use");
    }

    // Update
    await this.userRepository.update(params.userId, { email: params.newEmail });
  }
}
```

### Command with Multiple Side Effects

```typescript
// modules/orders/application/commands/PlaceOrder.command.ts
import { ValidationError } from "../../core/errors/ValidationError.error";
import { OutOfStockError } from "../../core/errors/OutOfStockError.error";
import { OrderRepository } from "../../core/ports/OrderRepository.port";
import { NotificationService } from "../../core/ports/NotificationService.port";
import { InventoryService } from "../../core/ports/InventoryService.port";

interface PlaceOrderParams {
  userId: string;
  items: Array<{ productId: string; quantity: number }>;
}

export class PlaceOrderCommand {
  constructor(
    private orderRepository: OrderRepository,
    private notificationService: NotificationService,
    private inventoryService: InventoryService,
  ) {}

  async execute(params: PlaceOrderParams): Promise<{ orderId: string }> {
    // Validate items
    if (params.items.length === 0) {
      throw new ValidationError("Order must have items");
    }

    // Check inventory
    for (const item of params.items) {
      const available = await this.inventoryService.checkStock(item.productId, item.quantity);
      if (!available) {
        throw new OutOfStockError(item.productId);
      }
    }

    // Create order
    const order = await this.orderRepository.create({
      userId: params.userId,
      items: params.items,
      status: "pending",
    });

    // Reserve inventory (side effect)
    await this.inventoryService.reserve(params.items);

    // Send notification (side effect)
    await this.notificationService.sendOrderConfirmation(params.userId, order.id);

    return { orderId: order.id };
  }
}
```

## Anti-patterns

### ❌ Returning Error Codes

```typescript
// WRONG
async execute(params: CreateUserParams): Promise<{ success: boolean; error?: string }> {
  if (!params.email.includes("@")) {
    return { success: false, error: "Invalid email" }; // ❌ Error code
  }
  // ...
}

// RIGHT
async execute(params: CreateUserParams): Promise<User> {
  if (!params.email.includes("@")) {
    throw new ValidationError("Invalid email"); // ✅ Throw error
  }
  // ...
}
```

### ❌ Importing Infrastructure

```typescript
// WRONG
import { UserApiAdapter } from "../../infrastructure/adapters/UserApi.adapter"; // ❌ Infrastructure leak

export class CreateUserCommand {
  private userRepository = new UserApiAdapter(); // ❌ Direct instantiation

  async execute(params: CreateUserParams): Promise<User> {
    return this.userRepository.create(params);
  }
}

// RIGHT
import { UserRepository } from "../../core/ports/UserRepository.port"; // ✅ Port only

export class CreateUserCommand {
  constructor(private userRepository: UserRepository) {} // ✅ Injected

  async execute(params: CreateUserParams): Promise<User> {
    return this.userRepository.create(params);
  }
}
```

### ❌ Skipping Validation

```typescript
// WRONG - Trusting input blindly
async execute(params: CreateUserParams): Promise<User> {
  return this.userRepository.create(params); // ❌ No validation
}

// RIGHT - Validate business rules
async execute(params: CreateUserParams): Promise<User> {
  if (!params.email.includes("@")) {
    throw new ValidationError("Invalid email format");
  }

  if (params.name.length < 2) {
    throw new ValidationError("Name too short");
  }

  return this.userRepository.create(params);
}
```

## Integration with React Query

Commands are typically called via React Query mutations:

```typescript
// modules/users/infrastructure/ui/hooks/useCreateUser.mutation.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDependencies } from "@shared/DI/ui/hooks/useDependencies";
import { CreateUserCommand } from "../../../application/commands/CreateUser.command";
import { usersKeys } from "./users.queryKeys";

export const useCreateUserMutation = () => {
  const { userRepository } = useDependencies();
  const queryClient = useQueryClient();

  const createUserCommand = new CreateUserCommand(userRepository);

  return useMutation({
    mutationFn: (params: CreateUserParams) => createUserCommand.execute(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: usersKeys.lists() });
    },
  });
};
```

Usage in a ViewModel:

```typescript
// modules/users/infrastructure/ui/viewModels/useCreateUser.viewModel.tsx
import { useState } from "react";
import { useCreateUserMutation } from "../hooks/useCreateUser.mutation";

export const useCreateUserViewModel = () => {
  const [form, setForm] = useState({ email: "", name: "" });
  const mutation = useCreateUserMutation();

  const state = {
    form,
    isLoading: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };

  const handlers = {
    setEmail: (email: string) => setForm((f) => ({ ...f, email })),
    setName: (name: string) => setForm((f) => ({ ...f, name })),
    submit: () => mutation.mutate(form),
  };

  return { state, handlers };
};
```
