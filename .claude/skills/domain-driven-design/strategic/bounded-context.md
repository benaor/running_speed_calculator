---
type: skill
name: bounded-context
category: ddd/strategic
---

# Bounded Context

## Detect

Scan for these patterns indicating missing or broken Bounded Context:

| Pattern                      | Example                                                           |
| ---------------------------- | ----------------------------------------------------------------- |
| Shared database              | Multiple features read/write same tables                          |
| God class                    | `Customer` with fields for sales, billing, shipping, support      |
| Direct cross-feature imports | `import { Invoice } from '../../billing/domain/Invoice'` in sales |
| No boundary in code          | Models from different domains mixed in same folder                |
| Leaking internal models      | Domain entities exported in public API                            |
| Same word, different meaning | "Order" means different things in different features              |

## Fix

Valid Bounded Context structure:

```
src/contexts/
├── sales/                    # Bounded Context: Sales
│   ├── domain/
│   │   ├── Customer.ts       # Sales view of Customer
│   │   ├── Order.ts
│   │   └── Quote.ts
│   ├── application/
│   └── infrastructure/
│
├── fulfillment/              # Bounded Context: Fulfillment
│   ├── domain/
│   │   ├── Shipment.ts
│   │   ├── Order.ts          # Different Order model!
│   │   └── Warehouse.ts
│   ├── application/
│   └── infrastructure/
│
└── shared-kernel/            # Shared (minimal!)
    └── Money.ts
```

Checklist:

- ✅ Explicit boundary (separate feature folders)
- ✅ Each context owns its data
- ✅ One ubiquitous language per context
- ✅ Communication through events or facades
- ✅ Only public interface exposed

## Violations

### Shared database between contexts

```
# ❌ Detect: multiple contexts access same tables
┌─────────────┐     ┌─────────────┐
│   Sales     │     │  Billing    │
└──────┬──────┘     └──────┬──────┘
       │                   │
       └───────┬───────────┘
               ▼
        ┌──────────────┐
        │  customers   │  ← Both mutate same table
        └──────────────┘

# ✅ Fix: each context owns its data
┌─────────────┐           ┌─────────────┐
│   Sales     │           │  Billing    │
│  Database   │           │  Database   │
│ (customers) │           │ (accounts)  │
└─────────────┘           └─────────────┘
       │                         │
       └────── Events ───────────┘
```

### One model to rule them all

```typescript
// ❌ Detect: god class with concerns from multiple domains
// src/models/Customer.ts

export class Customer {
  id: string;
  name: string;
  // Sales concerns
  salesRepId: string;
  creditLimit: number;
  // Billing concerns
  paymentMethod: PaymentMethod;
  taxId: string;
  // Fulfillment concerns
  shippingAddresses: Address[];
  // Support concerns
  supportTier: string;
}

// ✅ Fix: each context has its own model
// src/contexts/sales/domain/Customer.ts

export class Customer {
  private constructor(
    private readonly _id: CustomerId,
    private _name: CustomerName,
    private readonly _salesRepId: SalesRepId,
    private _creditLimit: Money,
  ) {}
}

// src/contexts/billing/domain/Account.ts

export class Account {
  private constructor(
    private readonly _id: AccountId,
    private readonly _customerId: CustomerId,
    private _paymentMethod: PaymentMethod,
  ) {}
}
```

### Direct cross-context dependencies

```typescript
// ❌ Detect: import from another context's domain
// src/contexts/sales/domain/Order.ts

import { Invoice } from "../../billing/domain/Invoice";
import { PaymentMethod } from "../../billing/domain/PaymentMethod";

export class Order {
  constructor(
    private readonly invoice: Invoice,
    private readonly paymentMethod: PaymentMethod,
  ) {}
}

// ✅ Fix: communicate through events
// src/contexts/sales/domain/Order.ts

import { OrderPlacedEvent } from "./events/OrderPlacedEvent";

export class Order {
  place(): void {
    this._status = OrderStatus.Placed;
    this.addDomainEvent(
      new OrderPlacedEvent(this._id.toString(), this.totalAmount.cents),
    );
  }
}

// Billing context listens and reacts independently
```

### No clear boundary in code

```
// ❌ Detect: mixed models in same folder
src/
├── models/
│   ├── Customer.ts
│   ├── Order.ts
│   ├── Invoice.ts
│   └── Shipment.ts
├── services/
│   └── OrderService.ts

// ✅ Fix: explicit boundaries
src/contexts/
├── sales/
│   ├── domain/
│   │   └── Customer.ts
│   └── application/
├── fulfillment/
│   ├── domain/
│   │   └── Shipment.ts
│   └── application/
```

### Leaking internal models

```typescript
// ❌ Detect: internal entities exposed as public API
// src/contexts/sales/SalesFacade.ts

import { Customer } from "./domain/Customer";
import { Order } from "./domain/Order";

export class SalesFacade {
  getOrder(id: string): Order {
    /* returns domain entity */
  }
  createOrder(data: unknown): Order {
    /* exposes domain */
  }
}

// ✅ Fix: expose only application services and DTOs
// src/contexts/sales/SalesFacade.ts

import { SalesService } from "./application/SalesService";
import { OrderDto } from "./application/dto/OrderDto";
import { CreateOrderCommand } from "./application/commands/CreateOrderCommand";

export class SalesFacade {
  constructor(private readonly salesService: SalesService) {}

  getOrder(id: string): OrderDto {
    /* returns DTO */
  }
  createOrder(command: CreateOrderCommand): OrderDto {
    /* uses command */
  }
}
```

## Skip when

- Small system — one context might be enough
- Same team, same model — don't split artificially
- No language conflicts — if terms mean same thing everywhere
- Early stage — boundaries emerge as system grows
