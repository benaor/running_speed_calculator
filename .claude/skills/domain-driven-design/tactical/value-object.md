---
type: skill
name: value-object
category: ddd/tactical
---

# Value Object

## Detect

Scan for these patterns indicating missing or broken Value Object:

| Pattern                      | Example                                              |
| ---------------------------- | ---------------------------------------------------- |
| Primitive for domain concept | `email: string`, `price: number`, `currency: string` |
| Repeated validation          | Same regex/check in multiple files                   |
| Public mutable property      | `public amount: number`                              |
| Method mutates this          | `this.amount += x` with `void` return                |
| Missing equals()             | Class with value semantics, no equality method       |
| External validation          | `EmailValidator.validate(str)` separate from class   |
| No behavior                  | Class with only constructor and getters              |

## Fix

Valid Value Object structure:

```typescript
// src/features/customer/domain/value-objects/Email.ts

export class Email {
  private constructor(private readonly value: string) {}

  static create(input: string): Email {
    const normalized = input.toLowerCase().trim();
    if (!Email.isValid(normalized)) {
      throw new InvalidEmailError(input);
    }
    return new Email(normalized);
  }

  private static isValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  getDomain(): string {
    return this.value.split("@")[1];
  }

  toString(): string {
    return this.value;
  }
}
```

Checklist:

- ✅ Private constructor
- ✅ Static factory with validation
- ✅ All properties `readonly`
- ✅ `equals()` based on values
- ✅ Behavior encapsulated

## Violations

### Primitive Obsession

```typescript
// ❌ Detect: primitive type + validation logic nearby

function createUser(email: string): void {
  if (!email.includes("@")) {
    throw new Error("Invalid");
  }
}

// ✅ Fix: extract Value Object

import { Email } from "../domain/value-objects/Email";

function createUser(email: Email): void {}
```

### Mutation

```typescript
// ❌ Detect: void return + this mutation

export class Money {
  add(other: Money): void {
    this.amount += other.amount;
  }
}

// ✅ Fix: return new instance
// src/shared-kernel/Money.ts

export class Money {
  add(other: Money): Money {
    this.assertSameCurrency(other);
    return Money.of(this._cents + other._cents, this._currency);
  }
}
```

### External validation

```typescript
// ❌ Detect: public constructor + separate validator

export class Email {
  constructor(public readonly value: string) {}
}

class EmailValidator {
  static validate(email: string): boolean { }
}

// ✅ Fix: private constructor + factory
// src/features/customer/domain/value-objects/Email.ts

export class Email {
  private constructor(private readonly value: string) {}

  static create(input: string): Email { /* validates here */ }
}
```

### Reference equality

```typescript
// ❌ Detect: no equals() method on value class

export class Money {
  constructor(
    public readonly amount: number,
    public readonly currency: string
  ) {}
}

// ✅ Fix: implement equals() comparing all properties

export class Money {
  equals(other: Money): boolean {
    return this._cents === other._cents
      && this._currency.equals(other._currency);
  }
}
```

### Anemic Value Object

```typescript
// ❌ Detect: logic outside, class is just data

function isInRange(date: Date, range: DateRange): boolean;

// ✅ Fix: move logic inside
// src/shared-kernel/DateRange.ts

export class DateRange {
  contains(date: Date): boolean { }
  overlaps(other: DateRange): boolean { }
  get durationInDays(): number { }
}
```

## Skip when

- DTOs — transfer objects between layers
- Simple boolean — `isActive: boolean` doesn't need VO
- Infrastructure code — not domain layer
