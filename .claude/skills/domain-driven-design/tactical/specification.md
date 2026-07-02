---
type: skill
name: specification
category: ddd/tactical
---

# Specification

## Detect

Scan for these patterns indicating missing or broken Specification:
 
| Pattern                         | Example                                                  |
| ------------------------------- | -------------------------------------------------------- |
| Technical naming                | `CustomerHasTotalGreaterThan1000` instead of domain term |
| Specification with side effects | Spec that modifies state or logs                         |
| God specification               | One spec checking 20+ conditions                         |
| Duplicated condition logic      | Same `if` repeated in multiple files                     |
| Not using composition           | Multiple specs with duplicated checks                    |
| Inline conditions               | Complex business rule as inline `if`                     |

## Fix

Valid Specification structure:

```typescript
// src/shared-kernel/Specification.ts

export abstract class Specification<T> {
  abstract isSatisfiedBy(candidate: T): boolean;

  and(other: Specification<T>): Specification<T> {
    return new AndSpecification(this, other);
  }

  or(other: Specification<T>): Specification<T> {
    return new OrSpecification(this, other);
  }

  not(): Specification<T> {
    return new NotSpecification(this);
  }
}

class AndSpecification<T> extends Specification<T> {
  constructor(private readonly left: Specification<T>, private readonly right: Specification<T>) { super(); }
  isSatisfiedBy(candidate: T): boolean { return this.left.isSatisfiedBy(candidate) && this.right.isSatisfiedBy(candidate); }
}

class OrSpecification<T> extends Specification<T> {
  constructor(private readonly left: Specification<T>, private readonly right: Specification<T>) { super(); }
  isSatisfiedBy(candidate: T): boolean { return this.left.isSatisfiedBy(candidate) || this.right.isSatisfiedBy(candidate); }
}

class NotSpecification<T> extends Specification<T> {
  constructor(private readonly spec: Specification<T>) { super(); }
  isSatisfiedBy(candidate: T): boolean { return !this.spec.isSatisfiedBy(candidate); }
}

// Concrete specification
// src/features/order/domain/specifications/OrderIsShippable.ts

export class OrderIsShippable extends Specification<Order> {
  isSatisfiedBy(order: Order): boolean {
    return order.isPaid()
      && order.hasValidShippingAddress()
      && !order.hasBackorderedItems();
  }
}

// Composed usage
const eligibleForDiscount = new CustomerIsEligibleForDiscount();
const isVip = new CustomerIsVip();
const eligibleVip = eligibleForDiscount.and(isVip);

if (eligibleVip.isSatisfiedBy(customer)) {
  // apply discount
}
```

Checklist:

- ✅ Named after business concept
- ✅ Pure predicate (no side effects)
- ✅ Composable (and, or, not)
- ✅ Single responsibility (one rule per spec)
- ✅ Reusable across codebase

## Violations

### Technical naming

```typescript
// ❌ Detect: named after implementation

class CustomerHasTotalPurchasesGreaterThan1000 extends Specification<Customer> {}
class OrderStatusEqualsShipped extends Specification<Order> {}

// ✅ Fix: named after business concept

class CustomerIsEligibleForDiscount extends Specification<Customer> {}
class OrderIsReadyForShipment extends Specification<Order> {}
```

### Specification with side effects

```typescript
// ❌ Detect: modifies state in isSatisfiedBy

export class OrderIsValid extends Specification<Order> {
  isSatisfiedBy(order: Order): boolean {
    if (order.items.length === 0) {
      order.addError("No items");
      return false;
    }
    order.markAsValidated();
    return true;
  }
}

// ✅ Fix: pure predicate

export class OrderIsValid extends Specification<Order> {
  isSatisfiedBy(order: Order): boolean {
    return order.items.length > 0
      && order.hasValidCustomer()
      && order.totalAmount.isPositive();
  }
}
```

### God specification

```typescript
// ❌ Detect: one spec checking everything

export class OrderIsProcessable extends Specification<Order> {
  isSatisfiedBy(order: Order): boolean {
    return order.items.length > 0
      && order.customer !== null
      && order.customer.isActive
      && order.shippingAddress !== null
      && order.isPaid
      // ... 15 more conditions
      ;
  }
}

// ✅ Fix: compose from focused specs
// src/features/order/domain/specifications/OrderIsProcessable.ts

export class OrderIsProcessable extends Specification<Order> {
  private readonly spec: Specification<Order>;

  constructor() {
    super();
    this.spec = new OrderHasItems()
      .and(new OrderHasActiveCustomer())
      .and(new OrderHasValidShippingAddress())
      .and(new OrderIsPaid());
  }

  isSatisfiedBy(order: Order): boolean {
    return this.spec.isSatisfiedBy(order);
  }
}
```

### Duplicated condition logic

```typescript
// ❌ Detect: same rule in multiple places
// src/features/order/application/OrderService.ts

export class OrderService {
  canShip(order: Order): boolean {
    return order.status === "paid"
      && order.items.every((i) => i.inStock);
  }
}

// src/features/order/infrastructure/OrderController.ts

export class OrderController {
  ship(orderId: string): void {
    const order = this.repository.findById(orderId);
    if (order.status === "paid" && order.items.every((i) => i.inStock)) {
      // duplicate!
    }
  }
}

// ✅ Fix: single specification, reused
// src/features/order/domain/specifications/OrderIsShippable.ts

const shippable = new OrderIsShippable();

// In service
canShip(order: Order): boolean {
  return shippable.isSatisfiedBy(order);
}

// In controller
if (shippable.isSatisfiedBy(order)) { /* ... */ }
```

### Not using composition

```typescript
// ❌ Detect: separate specs with duplicated logic

class PremiumCustomerDiscount extends Specification<Customer> {
  isSatisfiedBy(customer: Customer): boolean {
    return customer.isPremium()
      && customer.totalPurchases.isGreaterThan(Money.of(500));
  }
}

class PremiumCustomerFreeShipping extends Specification<Customer> {
  isSatisfiedBy(customer: Customer): boolean {
    return customer.isPremium()
      && customer.totalPurchases.isGreaterThan(Money.of(500));
  }
}

// ✅ Fix: compose from atomic specs

const isPremium = new CustomerIsPremium();
const hasHighPurchases = new CustomerHasMinimumPurchases(Money.of(500));
const premiumHighValue = isPremium.and(hasHighPurchases);
```

## Skip when

- Simple condition — `if (order.isPaid())` doesn't need a spec
- One-time use — if rule is used only once, inline is fine
- Non-domain logic — technical validations don't need specs
