---
type: skill
name: aggregate
category: ddd/tactical
---

# Aggregate

## Detect

Scan for these patterns indicating missing or broken Aggregate:

| Pattern                             | Example                                              |
| ----------------------------------- | ---------------------------------------------------- |
| Internal entity exposed             | `getItems(): LineItem[]` returns mutable array       |
| Direct reference to other aggregate | `private customer: Customer` instead of `customerId` |
| Transaction spans aggregates        | One DB transaction saves multiple aggregates         |
| No invariant protection             | Public properties allow invalid state                |
| Aggregate too large                 | Loading requires many tables/queries                 |
| Bypassing root                      | `order.items[0].changePrice()` directly              |

## Fix

Valid Aggregate structure:

```typescript
// src/features/cart/domain/ShoppingCart.ts

export class ShoppingCart {
  private _items: CartItem[];

  private constructor(
    private readonly _id: CartId,
    private readonly _customerId: CustomerId,
    items: CartItem[],
    private _status: CartStatus
  ) {
    this._items = items;
  }

  static create(id: CartId, customerId: CustomerId): ShoppingCart {
    return new ShoppingCart(id, customerId, [], CartStatus.Active);
  }

  addItem(productId: ProductId, quantity: Quantity, unitPrice: Money): void {
    this.assertActive();
    const existing = this.findItem(productId);
    if (existing) {
      existing.increaseQuantity(quantity);
    } else {
      this._items = [...this._items, CartItem.create(productId, quantity, unitPrice)];
    }
  }

  checkout(): void {
    this.assertActive();
    if (this._items.length === 0) {
      throw new EmptyCartError(this._id);
    }
    this._status = CartStatus.CheckedOut;
  }

  private assertActive(): void {
    if (this._status !== CartStatus.Active) {
      throw new CartNotActiveError(this._id);
    }
  }

  private findItem(productId: ProductId): CartItem | undefined {
    return this._items.find((item) => item.productId.equals(productId));
  }
}
```

Checklist:

- ✅ Single entry point (all changes through root)
- ✅ Reference other aggregates by ID only
- ✅ Internal entities never exposed directly
- ✅ Invariants enforced at all times
- ✅ Small and focused

## Violations

### Exposing internal entities

```typescript
// ❌ Detect: getter returns internal collection
// src/models/Order.ts

export class Order {
  getItems(): OrderItem[] {
    return this.items;
  }
}

order.getItems().push(newItem); // Bypasses invariants

// ✅ Fix: controlled access only
// src/features/order/domain/Order.ts

export class Order {
  addItem(item: OrderItem): void {
    this.assertCanAddItem();
    this._items = [...this._items, item];
  }

  getItemsSummary(): ReadonlyArray<ItemSummary> {
    return this._items.map((item) => item.toSummary());
  }
}
```

### Reference by object instead of ID

```typescript
// ❌ Detect: aggregate holds reference to another aggregate

export class Order {
  constructor(
    private readonly id: OrderId,
    private readonly customer: Customer  // Full aggregate reference!
  ) {}
}

// ✅ Fix: reference by ID only

export class Order {
  constructor(
    private readonly _id: OrderId,
    private readonly _customerId: CustomerId  // ID only
  ) {}
}
```

### Transaction spanning multiple aggregates

```typescript
// ❌ Detect: single transaction modifies multiple aggregates
// src/features/transfer/application/TransferUseCase.ts

export class TransferUseCase {
  async execute(fromId: string, toId: string, amount: Money): Promise<void> {
    await this.db.transaction(async (tx) => {
      const from = await this.accountRepo.findById(fromId);
      const to = await this.accountRepo.findById(toId);
      from.withdraw(amount);
      to.deposit(amount);
      await this.accountRepo.save(from, tx);
      await this.accountRepo.save(to, tx);
    });
  }
}

// ✅ Fix: eventual consistency via domain events

export class Account {
  withdraw(amount: Money): void {
    this._balance = this._balance.subtract(amount);
    this.addDomainEvent(new MoneyWithdrawn(this._id.toString(), amount.cents));
  }
}
```

### Aggregate too large

```typescript
// ❌ Detect: aggregate with many collections/entities

export class Company {
  private employees: Employee[];
  private departments: Department[];
  private projects: Project[];
  private invoices: Invoice[];
}

// ✅ Fix: separate aggregates with ID references

export class Employee {
  private readonly _companyId: CompanyId;
  private _departmentId: DepartmentId;
}
```

### No invariant protection

```typescript
// ❌ Detect: public properties allow invalid state

export class Booking {
  public startDate: Date;
  public endDate: Date;
}

// ✅ Fix: enforce invariants
// src/features/booking/domain/Booking.ts

export class Booking {
  private constructor(
    private readonly _id: BookingId,
    private _period: DateRange,
    private _status: BookingStatus
  ) {}

  reschedule(newPeriod: DateRange): void {
    if (this._status !== BookingStatus.Pending) {
      throw new BookingNotReschedulableError(this._id);
    }
    this._period = newPeriod;
  }
}
```

## Skip when

- Simple CRUD — no invariants to protect
- Read models — queries can span aggregates
- Reporting — aggregates are for writes, not complex reads
