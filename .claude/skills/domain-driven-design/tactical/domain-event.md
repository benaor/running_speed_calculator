---
type: skill
name: domain-event
category: ddd/tactical
---

# Domain Event

## Detect

Scan for these patterns indicating missing or broken Domain Event:

| Pattern                   | Example                                                     |
| ------------------------- | ----------------------------------------------------------- |
| Present/future tense name | `PlaceOrder`, `OrderPlacing` instead of `OrderPlaced`       |
| Mutable event             | Event with setters or methods that modify state             |
| Missing data              | Event with only ID, handler must query for details          |
| Event before state change | `addEvent()` called before validation passes                |
| Technical event           | `DatabaseRowInserted`, `EmailSent`                          |
| Synchronous coupling      | Aggregate directly calls services instead of raising events |

## Fix

Valid Domain Event structure:

```typescript
// src/shared-kernel/DomainEvent.ts

export abstract class DomainEvent {
  public readonly occurredAt: Date;

  protected constructor() {
    this.occurredAt = new Date();
  }

  abstract get eventName(): string;
}

// src/features/order/domain/events/OrderPlacedEvent.ts

export class OrderPlacedEvent extends DomainEvent {
  constructor(
    public readonly orderId: string,
    public readonly customerId: string,
    public readonly items: ReadonlyArray<OrderItemSnapshot>,
    public readonly totalAmountCents: number
  ) {
    super();
  }

  get eventName(): string {
    return "order.placed";
  }
}

// Aggregate raises events
// src/features/order/domain/Order.ts

export class Order {
  private readonly _domainEvents: DomainEvent[] = [];

  static place(id: OrderId, customerId: CustomerId, items: LineItem[]): Order {
    const order = new Order(id, customerId, items, OrderStatus.Placed);
    order.addDomainEvent(
      new OrderPlacedEvent(
        id.toString(),
        customerId.toString(),
        items.map((i) => i.toSnapshot()),
        order.totalAmount.cents
      )
    );
    return order;
  }

  pullDomainEvents(): DomainEvent[] {
    const events = [...this._domainEvents];
    this._domainEvents.length = 0;
    return events;
  }
}
```

Checklist:

- ✅ Past tense naming (`OrderPlaced`, not `PlaceOrder`)
- ✅ Immutable (all `readonly` properties)
- ✅ Contains data handlers need
- ✅ Raised after successful state change
- ✅ Represents domain concept, not technical action

## Violations

### Present or future tense naming

```typescript
// ❌ Detect: event name not past tense

class PlaceOrder extends DomainEvent {}
class OrderPlacing extends DomainEvent {}
class OrderToBeShipped extends DomainEvent {}

// ✅ Fix: past tense

class OrderPlaced extends DomainEvent {}
class OrderShipped extends DomainEvent {}
class PaymentReceived extends DomainEvent {}
```

### Mutable event

```typescript
// ❌ Detect: public properties or mutation methods

export class UserRegistered extends DomainEvent {
  public userId: string;       // not readonly
  public email: string;

  markAsProcessed(): void {
    this.processed = true;
  }
}

// ✅ Fix: all readonly
// src/features/user/domain/events/UserRegisteredEvent.ts

export class UserRegisteredEvent extends DomainEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly registeredAt: Date
  ) {
    super();
  }
}
```

### Missing essential data

```typescript
// ❌ Detect: event with only ID, handler queries for rest

export class OrderPlacedEvent extends DomainEvent {
  constructor(public readonly orderId: string) {
    super();
  }
}

// ✅ Fix: include what handlers need

export class OrderPlacedEvent extends DomainEvent {
  constructor(
    public readonly orderId: string,
    public readonly customerId: string,
    public readonly items: ReadonlyArray<OrderItemSnapshot>,
    public readonly totalAmountCents: number
  ) {
    super();
  }
}
```

### Event raised before state change

```typescript
// ❌ Detect: addEvent before validation/mutation

export class Account {
  withdraw(amount: Money): void {
    this.addDomainEvent(new MoneyWithdrawn(this._id.toString(), amount.cents));

    if (this._balance.isLessThan(amount)) {
      throw new InsufficientFundsError();
    }
    this._balance = this._balance.subtract(amount);
  }
}

// ✅ Fix: raise event after success

export class Account {
  withdraw(amount: Money): void {
    if (this._balance.isLessThan(amount)) {
      throw new InsufficientFundsError();
    }
    this._balance = this._balance.subtract(amount);

    this.addDomainEvent(new MoneyWithdrawn(this._id.toString(), amount.cents));
  }
}
```

### Technical event instead of domain event

```typescript
// ❌ Detect: infrastructure/technical naming

class DatabaseRowInserted extends DomainEvent {}
class EmailSent extends DomainEvent {}
class CacheInvalidated extends DomainEvent {}

// ✅ Fix: business meaning

class CustomerRegistered extends DomainEvent {}
class OrderFulfilled extends DomainEvent {}
```

### Synchronous handler coupling

```typescript
// ❌ Detect: aggregate calls services directly

export class Order {
  place(): void {
    this._status = OrderStatus.Placed;
    this.inventoryService.reserveStock(this._items);
    this.emailService.sendConfirmation(this._customerId);
  }
}

// ✅ Fix: raise events, handlers react

export class Order {
  place(): void {
    this._status = OrderStatus.Placed;
    this.addDomainEvent(new OrderPlacedEvent(/* ... */));
  }
}
```

## Skip when

- Internal state change — not every setter needs an event
- Query operations — events are for writes
- No subscribers — don't create events nobody listens to
