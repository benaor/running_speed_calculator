# UseCases Reference

A UseCase represents a **complex multi-step workflow** that orchestrates multiple Commands, Queries, or external services.

## When to Use UseCases

| Situation                              | Use              |
| -------------------------------------- | ---------------- |
| Simple read (fetch data)               | Query            |
| Simple write (create/update/delete)    | Command          |
| Multi-step workflow                    | **UseCase**      |
| Multiple service calls                 | **UseCase**      |
| Complex validation across aggregates   | **UseCase**      |
| Transaction-like operations            | **UseCase**      |

## Anatomy

### UseCase Class

```typescript
// modules/onboarding/application/usecases/CompleteOnboarding.usecase.ts
import { UserRepository } from "@modules/users/core/ports/UserRepository.port";
import { EmailService } from "@modules/notifications/core/ports/EmailService.port";
import { SettingsRepository } from "@modules/settings/core/ports/SettingsRepository.port";
import { CreateProfileCommand } from "@modules/users/application/commands/CreateProfile.command";
import { OnboardingError } from "../../core/errors/OnboardingError.error";

interface OnboardingParams {
  email: string;
  name: string;
  preferences: UserPreferences;
}

export class CompleteOnboardingUseCase {
  constructor(
    private userRepository: UserRepository,
    private emailService: EmailService,
    private settingsRepository: SettingsRepository,
  ) {}

  async execute(params: OnboardingParams): Promise<{ userId: string }> {
    // Step 1: Create user profile
    const createProfileCommand = new CreateProfileCommand(this.userRepository);
    const profile = await createProfileCommand.execute({
      email: params.email,
      name: params.name,
    });

    const userId = profile.id;

    // Step 2: Send welcome email (non-critical)
    try {
      await this.emailService.sendWelcome(params.email, params.name);
    } catch (error) {
      console.warn("Failed to send welcome email:", error);
    }

    // Step 3: Initialize user settings
    await this.settingsRepository.initializeDefaults(userId, params.preferences);

    return { userId };
  }
}
```

**Rules:**

- Class with constructor receiving multiple ports
- Single `execute()` method
- Throws typed errors on failure (let errors propagate)
- Orchestrates multiple Commands/Queries/Services
- File suffix: `.usecase.ts`
- Located in `application/usecases/`

## Complete Checklists

### ✅ UseCase Checklist (Everything to verify)

#### Structure

| #   | ✅ DO                                    | ❌ DON'T                                |
| --- | ---------------------------------------- | --------------------------------------- |
| 1   | Class with constructor injection         | Function with inline dependencies       |
| 2   | Single `execute(params): Promise<T>`     | Multiple public methods                 |
| 3   | Suffix `.usecase.ts`                     | Other suffixes (.workflow.ts, .flow.ts) |
| 4   | Located in `application/usecases/`       | Located in core/ or infrastructure/     |
| 5   | Inject multiple ports/services           | Single port (use Command/Query instead) |
| 6   | Orchestrate Commands and Queries         | Duplicate logic from Commands/Queries   |

#### Implementation

| #   | ✅ DO                                       | ❌ DON'T                                   |
| --- | ------------------------------------------- | ------------------------------------------ |
| 1   | Compose existing Commands/Queries           | Reimplement Command/Query logic            |
| 2   | Handle partial failures gracefully          | Let first failure crash entire workflow    |
| 3   | Throw typed errors with context             | Throw generic Error without context        |
| 4   | Inject ports via constructor                | Import adapters directly                   |
| 5   | Define clear step-by-step workflow          | Mix unrelated operations                   |
| 6   | Return meaningful result (ID, summary)      | Return void or too much data               |

#### Error Handling

| #   | ✅ DO                                            | ❌ DON'T                            |
| --- | ------------------------------------------------ | ----------------------------------- |
| 1   | Wrap step errors with context (re-throw)         | Pass through raw errors             |
| 2   | Decide which failures are critical vs warnings   | Treat all failures the same         |
| 3   | Consider rollback/compensation for partial state | Leave system in inconsistent state  |
| 4   | Log non-critical failures                        | Silently ignore failures            |
| 5   | Use try/catch for non-critical operations        | Let all errors propagate            |

---

### Quick Reference Card

```
USECASE
├── Input:  Params interface (aggregated data for workflow)
├── Output: T (minimal result: ID, summary)
├── Ports:  Multiple repository/service interfaces
├── Orchestrates: Commands, Queries, Services
├── Steps:  Multiple operations in sequence
└── Errors: Throw typed errors for critical failures

FLOW
1. Receive params
2. Execute Step 1 (Command/Query/Service)
3. Handle Step 1 (throw on critical failure)
4. Execute Step 2...
5. Handle partial failures (try/catch for non-critical)
6. Return result or throw typed error
```

## Patterns

### Sequential Steps with Early Return

```typescript
// modules/checkout/application/usecases/ProcessCheckout.usecase.ts
import { EmptyCartError } from "../../core/errors/EmptyCartError.error";
import { PaymentError } from "../../core/errors/PaymentError.error";

export class ProcessCheckoutUseCase {
  constructor(
    private cartRepository: CartRepository,
    private paymentService: PaymentService,
    private orderRepository: OrderRepository,
    private emailService: EmailService,
  ) {}

  async execute(params: CheckoutParams): Promise<{ orderId: string }> {
    // Step 1: Validate cart
    const cart = await this.cartRepository.getById(params.cartId);
    if (!cart || cart.items.length === 0) {
      throw new EmptyCartError("Cart is empty");
    }

    // Step 2: Process payment (critical - throws on failure)
    const payment = await this.paymentService.charge({
      amount: cart.total,
      paymentMethodId: params.paymentMethodId,
    });

    // Step 3: Create order
    const order = await this.orderRepository.create({
      items: cart.items,
      paymentId: payment.paymentId,
      userId: params.userId,
    });

    // Step 4: Clear cart (non-critical)
    try {
      await this.cartRepository.clear(params.cartId);
    } catch (error) {
      console.warn("Failed to clear cart:", error);
    }

    // Step 5: Send confirmation email (non-critical)
    try {
      await this.emailService.sendOrderConfirmation(params.userId, order.id);
    } catch (error) {
      console.warn("Failed to send confirmation email:", error);
    }

    return { orderId: order.id };
  }
}
```

### Parallel Operations with Promise.all

```typescript
// modules/dashboard/application/usecases/LoadDashboard.usecase.ts
import { NotFoundError } from "../../core/errors/NotFoundError.error";

export class LoadDashboardUseCase {
  constructor(
    private userRepository: UserRepository,
    private statsRepository: StatsRepository,
    private notificationRepository: NotificationRepository,
  ) {}

  async execute(userId: string): Promise<DashboardData> {
    // User is required - fetch first
    const user = await this.userRepository.getById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    // Parallel fetch of optional data with fallbacks
    const [statsResult, notificationsResult] = await Promise.allSettled([
      this.statsRepository.getForUser(userId),
      this.notificationRepository.getUnread(userId),
    ]);

    // Use defaults if failed
    const stats = statsResult.status === "fulfilled"
      ? statsResult.value
      : { total: 0, recent: 0 };

    const notifications = notificationsResult.status === "fulfilled"
      ? notificationsResult.value
      : [];

    return {
      user,
      stats,
      notifications,
      hasStatsError: statsResult.status === "rejected",
      hasNotificationError: notificationsResult.status === "rejected",
    };
  }
}
```

### Saga Pattern (Compensation on Failure)

```typescript
// modules/booking/application/usecases/CreateBooking.usecase.ts
import { ReservationError } from "../../core/errors/ReservationError.error";
import { PaymentError } from "../../core/errors/PaymentError.error";
import { BookingError } from "../../core/errors/BookingError.error";

export class CreateBookingUseCase {
  constructor(
    private inventoryService: InventoryService,
    private paymentService: PaymentService,
    private bookingRepository: BookingRepository,
  ) {}

  async execute(params: BookingParams): Promise<{ bookingId: string }> {
    // Step 1: Reserve inventory
    const reservation = await this.inventoryService.reserve(params.items);
    const reservationId = reservation.reservationId;

    // Step 2: Process payment
    let payment;
    try {
      payment = await this.paymentService.charge({
        amount: params.amount,
        paymentMethodId: params.paymentMethodId,
      });
    } catch (error) {
      // COMPENSATION: Release inventory reservation
      await this.inventoryService.releaseReservation(reservationId);
      throw new PaymentError("Payment failed", { cause: error });
    }

    // Step 3: Create booking
    let booking;
    try {
      booking = await this.bookingRepository.create({
        items: params.items,
        reservationId,
        paymentId: payment.paymentId,
        userId: params.userId,
      });
    } catch (error) {
      // COMPENSATION: Refund payment and release inventory
      await this.paymentService.refund(payment.paymentId);
      await this.inventoryService.releaseReservation(reservationId);
      throw new BookingError("Failed to create booking", { cause: error });
    }

    return { bookingId: booking.id };
  }
}
```

### Using Existing Commands/Queries

```typescript
// modules/users/application/usecases/TransferOwnership.usecase.ts
import { GetUserByIdQuery } from "../queries/GetUserById.query";
import { UpdateOwnerCommand } from "../commands/UpdateOwner.command";
import { SendNotificationCommand } from "@modules/notifications/application/commands/SendNotification.command";
import { NotFoundError } from "../../core/errors/NotFoundError.error";

export class TransferOwnershipUseCase {
  private getUserById: GetUserByIdQuery;
  private updateOwner: UpdateOwnerCommand;
  private sendNotification: SendNotificationCommand;

  constructor(
    userRepository: UserRepository,
    resourceRepository: ResourceRepository,
    notificationService: NotificationService,
  ) {
    this.getUserById = new GetUserByIdQuery(userRepository);
    this.updateOwner = new UpdateOwnerCommand(resourceRepository);
    this.sendNotification = new SendNotificationCommand(notificationService);
  }

  async execute(params: TransferParams): Promise<void> {
    // Step 1: Verify new owner exists
    const newOwner = await this.getUserById.execute(params.newOwnerId);
    if (!newOwner) {
      throw new NotFoundError("New owner not found");
    }

    // Step 2: Update ownership
    await this.updateOwner.execute({
      resourceId: params.resourceId,
      newOwnerId: params.newOwnerId,
    });

    // Step 3: Notify both parties (non-critical)
    try {
      await Promise.all([
        this.sendNotification.execute({
          userId: params.currentOwnerId,
          type: "OWNERSHIP_TRANSFERRED",
          resourceId: params.resourceId,
        }),
        this.sendNotification.execute({
          userId: params.newOwnerId,
          type: "OWNERSHIP_RECEIVED",
          resourceId: params.resourceId,
        }),
      ]);
    } catch (error) {
      console.warn("Failed to send ownership notifications:", error);
    }
  }
}
```

## Anti-patterns

### ❌ Single Operation (Should Be Command/Query)

```typescript
// WRONG - This is just a Command
export class CreateUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(params: CreateUserParams): Promise<User> {
    return this.userRepository.create(params); // ❌ Single operation
  }
}

// RIGHT - Use Command for single write operations
export class CreateUserCommand {
  constructor(private userRepository: UserRepository) {}

  async execute(params: CreateUserParams): Promise<User> {
    // Validation + single create
    if (!params.email.includes("@")) {
      throw new ValidationError("Invalid email");
    }
    return this.userRepository.create(params);
  }
}
```

### ❌ Business Logic That Should Be in Domain

```typescript
// WRONG - Business logic in UseCase
export class CalculatePricingUseCase {
  async execute(cart: Cart): Promise<number> {
    let total = 0;
    for (const item of cart.items) {
      total += item.price * item.quantity;
      if (item.quantity > 10) {
        total *= 0.9; // ❌ Business rule in UseCase
      }
    }
    return total;
  }
}

// RIGHT - Business logic in Entity or Domain Service
// Cart entity has calculateTotal() method
export class GetCartTotalQuery {
  constructor(private cartRepository: CartRepository) {}

  async execute(cartId: string): Promise<number> {
    const cart = await this.cartRepository.getById(cartId);
    if (!cart) {
      throw new NotFoundError("Cart not found");
    }
    return cart.calculateTotal(); // ✅ Entity method
  }
}
```

### ❌ Not Handling Partial Failures

```typescript
// WRONG - Ignoring failures
export class OnboardUserUseCase {
  async execute(params: OnboardParams): Promise<void> {
    await this.userRepository.create(params);
    await this.emailService.sendWelcome(params.email); // Might fail silently
    await this.analyticsService.track("signup"); // Might fail silently
  }
}

// RIGHT - Handle each step appropriately
export class OnboardUserUseCase {
  async execute(params: OnboardParams): Promise<{ userId: string }> {
    // Critical step - let errors propagate
    const user = await this.userRepository.create(params);

    // Non-critical - catch and log
    try {
      await this.emailService.sendWelcome(params.email);
    } catch (error) {
      console.warn("Welcome email failed:", error);
    }

    // Non-critical - fire and forget
    this.analyticsService.track("signup").catch(console.warn);

    return { userId: user.id };
  }
}
```

## Integration with React

UseCases can be called from ViewModels or custom hooks:

```typescript
// modules/onboarding/infrastructure/ui/viewModels/useOnboarding.viewModel.tsx
import { useState } from "react";
import { useDependencies } from "@shared/DI/ui/hooks/useDependencies";
import { CompleteOnboardingUseCase } from "../../../application/usecases/CompleteOnboarding.usecase";

export const useOnboardingViewModel = () => {
  const { userRepository, emailService, settingsRepository } = useDependencies();
  const [state, setState] = useState<OnboardingState>({ status: "idle" });

  const completeOnboarding = new CompleteOnboardingUseCase(
    userRepository,
    emailService,
    settingsRepository,
  );

  const handlers = {
    submit: async (params: OnboardingParams) => {
      setState({ status: "loading" });

      try {
        const result = await completeOnboarding.execute(params);
        setState({ status: "success", userId: result.userId });
      } catch (error) {
        setState({ status: "error", error });
      }
    },
  };

  return { state, handlers };
};
```

Or with React Query mutation:

```typescript
// modules/onboarding/infrastructure/ui/hooks/useCompleteOnboarding.mutation.ts
import { useMutation } from "@tanstack/react-query";
import { useDependencies } from "@shared/DI/ui/hooks/useDependencies";
import { CompleteOnboardingUseCase } from "../../../application/usecases/CompleteOnboarding.usecase";

export const useCompleteOnboardingMutation = () => {
  const { userRepository, emailService, settingsRepository } = useDependencies();

  const completeOnboarding = new CompleteOnboardingUseCase(
    userRepository,
    emailService,
    settingsRepository,
  );

  return useMutation({
    mutationFn: (params: OnboardingParams) => completeOnboarding.execute(params),
  });
};
```
