---
type: skill
name: factory
category: ddd/tactical
---

# Factory

## Detect

Scan for these patterns indicating missing or broken Factory:

| Pattern                         | Example                                            |
| ------------------------------- | -------------------------------------------------- |
| Constructor doing too much      | Constructor with validation, side effects, queries |
| Factory returns invalid         | Factory doesn't validate, accepts anything         |
| Missing reconstitute method     | No way to rebuild aggregate from persistence       |
| Factory with infrastructure     | Factory calls DB, generates IDs from sequence      |
| Stateful factory                | Factory with instance variables                    |
| Public constructor on aggregate | `new Order()` instead of `Order.place()`           |

## Fix

Valid Factory structure:

```typescript
// Factory as static method (simple cases)
// src/features/order/domain/Order.ts

export class Order {
  private _items: LineItem[];

  private constructor(
    private readonly _id: OrderId,
    private readonly _customerId: CustomerId,
    items: LineItem[],
    private _status: OrderStatus
  ) {
    this._items = items;
  }

  // Creation factory - validates
  static place(id: OrderId, customerId: CustomerId, items: LineItem[]): Order {
    if (items.length === 0) {
      throw new EmptyOrderError();
    }
    return new Order(id, customerId, items, OrderStatus.Placed);
  }

  // Reconstitution factory - trusts data
  static reconstitute(
    id: OrderId,
    customerId: CustomerId,
    items: LineItem[],
    status: OrderStatus
  ): Order {
    return new Order(id, customerId, items, status);
  }
}

// Separate Factory class (complex cases)
// src/features/loan/domain/factories/LoanApplicationFactory.ts

export class LoanApplicationFactory {
  constructor(
    private readonly creditScoreService: CreditScoreService,
    private readonly riskPolicy: RiskAssessmentPolicy
  ) {}

  create(applicantId: ApplicantId, amount: Money, term: LoanTerm): LoanApplication {
    const creditScore = this.creditScoreService.calculate(applicantId);
    const riskLevel = this.riskPolicy.assess(creditScore, amount);

    if (riskLevel === RiskLevel.Unacceptable) {
      throw new LoanApplicationRejectedError(applicantId);
    }

    return LoanApplication.create(applicantId, amount, term, riskLevel);
  }
}
```

Checklist:

- ✅ Private constructor + factory method
- ✅ Factory validates and fails fast
- ✅ Separate `reconstitute()` for persistence
- ✅ Stateless (no instance state between creations)
- ✅ No infrastructure calls

## Violations

### Constructor doing too much

```typescript
// ❌ Detect: constructor with logic, side effects

export class Order {
  constructor(customerId: string, items: any[]) {
    this.id = crypto.randomUUID();
    this.customerId = CustomerId.create(customerId);
    this.items = items.map((i) => {
      const product = productCatalog.find(i.productId);
      return OrderItem.create(i.productId, i.qty, product.price);
    });
    emailService.sendConfirmation(this);
  }
}

// ✅ Fix: private constructor + factory method
// src/features/order/domain/Order.ts

export class Order {
  private constructor(
    private readonly _id: OrderId,
    private readonly _customerId: CustomerId,
    private _items: LineItem[]
  ) {}

  static place(id: OrderId, customerId: CustomerId, items: LineItem[]): Order {
    if (items.length === 0) {
      throw new EmptyOrderError();
    }
    return new Order(id, customerId, items);
  }
}
```

### Factory returns invalid object

```typescript
// ❌ Detect: factory accepts anything

export class UserFactory {
  create(data: UserData): User {
    return new User(data.id, data.email, data.name);
  }
}

// ✅ Fix: factory validates
// src/features/user/domain/factories/UserFactory.ts

export class UserFactory {
  create(data: UserData): User {
    const email = Email.create(data.email);
    const name = UserName.create(data.name);
    return User.register(UserId.fromString(data.id), email, name);
  }
}
```

### Missing reconstitution method

```typescript
// ❌ Detect: no way to rebuild from persistence

export class Order {
  static place(id: OrderId, items: LineItem[]): Order {
    return new Order(id, items, OrderStatus.Placed, new Date());
  }
  // How to rebuild a Shipped order from DB?
}

// ✅ Fix: separate reconstitute method

export class Order {
  static place(id: OrderId, items: LineItem[]): Order {
    if (items.length === 0) throw new EmptyOrderError();
    return new Order(id, items, OrderStatus.Placed, new Date());
  }

  static reconstitute(
    id: OrderId,
    items: LineItem[],
    status: OrderStatus,
    placedAt: Date
  ): Order {
    return new Order(id, items, status, placedAt);
  }
}
```

### Factory with infrastructure dependencies

```typescript
// ❌ Detect: factory calls database

import { db } from "../../infrastructure/database";

export class OrderFactory {
  async create(customerId: CustomerId): Promise<Order> {
    const id = await db.query("SELECT nextval('orders_seq')");
    const customer = await db.query("SELECT * FROM customers WHERE id = ?", [customerId]);
    return Order.place(id, customer);
  }
}

// ✅ Fix: factory receives what it needs
// src/features/order/domain/factories/OrderFactory.ts

export class OrderFactory {
  create(id: OrderId, customerId: CustomerId, items: LineItem[]): Order {
    return Order.place(id, customerId, items);
  }
}

// Application layer handles infrastructure
// src/features/order/application/PlaceOrderUseCase.ts

export class PlaceOrderUseCase {
  constructor(private readonly orderRepo: OrderRepository) {}

  async execute(command: PlaceOrderCommand): Promise<void> {
    const id = this.orderRepo.nextId();
    const items = this.buildItems(command.items);
    const order = Order.place(id, command.customerId, items);
    await this.orderRepo.save(order);
  }
}
```

### Stateful factory

```typescript
// ❌ Detect: factory with instance state

export class InvoiceFactory {
  private lastNumber = 0;

  create(order: Order): Invoice {
    this.lastNumber++;
    return Invoice.create(InvoiceNumber.of(this.lastNumber), order);
  }
}

// ✅ Fix: stateless, sequence from repository

export class InvoiceFactory {
  create(invoiceNumber: InvoiceNumber, order: Order): Invoice {
    return Invoice.create(invoiceNumber, order);
  }
}
```

## Skip when

- Simple construction — if just assigning values, constructor is fine
- Value Objects — usually `create()` static method is enough
- No invariants — if anything goes, factory adds no value
