---
type: skill
name: entity
category: ddd/tactical
---

# Entity

## Detect

Scan for these patterns indicating missing or broken Entity:

| Pattern                   | Example                                                    |
| ------------------------- | ---------------------------------------------------------- |
| Primitive ID              | `id: string` instead of typed `UserId`                     |
| Public mutable ID         | `public id: string` that can change                        |
| Equality by attributes    | `equals()` comparing name, email instead of ID             |
| No lifecycle methods      | Only setters, no domain verbs                              |
| Public setters everywhere | `public status: string`                                    |
| ID on value concept       | `Address` with `id` field (should be VO)                   |
| Business logic outside    | `userService.activate(user)` instead of `user.activate()`  |

## Fix

Valid Entity structure:

```typescript
// src/features/order/domain/Order.ts

export class Order {
  private _items: OrderItem[];

  private constructor(
    private readonly _id: OrderId,
    private _status: OrderStatus,
    items: OrderItem[],
    private readonly _createdAt: Date
  ) {
    this._items = items;
  }

  static create(id: OrderId, items: OrderItem[]): Order {
    if (items.length === 0) {
      throw new EmptyOrderError();
    }
    return new Order(id, OrderStatus.Pending, items, new Date());
  }

  confirm(): void {
    this.assertModifiable();
    this._status = OrderStatus.Confirmed;
  }

  private assertModifiable(): void {
    if (this._status !== OrderStatus.Pending) {
      throw new OrderNotModifiableError(this._id);
    }
  }

  equals(other: Order): boolean {
    return this._id.equals(other._id);
  }
}
```

Checklist:

- ✅ Typed immutable ID (`OrderId`, not `string`)
- ✅ `equals()` compares ID only
- ✅ State changes via domain methods (`confirm()`, not `setStatus()`)
- ✅ Invariants enforced internally
- ✅ Uses Value Objects for attributes

## Violations

### Equality by attributes

```typescript
// ❌ Detect: equals() comparing properties instead of ID

equals(other: User): boolean {
  return this.name === other.name && this.email === other.email;
}

// ✅ Fix: compare identity only

equals(other: User): boolean {
  return this._id.equals(other._id);
}
```

### Anemic Entity

```typescript
// ❌ Detect: public setters + logic in external service

export class User {
  public name: string;
  public email: string;
  public status: string;
}

userService.activate(user);
userService.changeName(user, newName);

// ✅ Fix: encapsulate behavior
// src/features/user/domain/User.ts

export class User {
  private constructor(
    private readonly _id: UserId,
    private _name: UserName,
    private _status: UserStatus
  ) {}

  activate(): void {
    if (this._status !== UserStatus.Pending) {
      throw new InvalidActivationError(this._id);
    }
    this._status = UserStatus.Active;
  }

  rename(newName: UserName): void {
    this._name = newName;
  }
}
```

### Mutable or missing ID

```typescript
// ❌ Detect: public id or id assigned after construction

export class Product {
  public id: string;

  constructor(public name: string) {
    this.id = crypto.randomUUID();
  }
}

// ✅ Fix: readonly ID from construction
// src/features/catalog/domain/Product.ts

export class Product {
  private constructor(
    private readonly _id: ProductId,
    private _name: ProductName
  ) {}

  static create(id: ProductId, name: ProductName): Product {
    return new Product(id, name);
  }
}
```

### Primitive ID

```typescript
// ❌ Detect: string/number ID allows type confusion
function getOrder(id: string): Order;
getOrder(customerId); // No type safety!

// ✅ Fix: typed ID prevents mixups
function getOrder(id: OrderId): Order;
getOrder(customerId); // Type error if CustomerId
```

### Entity instead of Value Object

```typescript
// ❌ Detect: ID on concept with no lifecycle

export class Address {
  constructor(
    public id: string,
    public street: string,
    public city: string
  ) {}
}

// ✅ Fix: remove ID, make it Value Object
// src/features/shipping/domain/value-objects/Address.ts

export class Address {
  private constructor(
    private readonly _street: Street,
    private readonly _city: City
  ) {}
}
```

## Skip when

- No lifecycle — if it never changes, use Value Object
- Identity doesn't matter — if same values = same thing, use Value Object
- Cross-aggregate reference — store ID only, not full entity
