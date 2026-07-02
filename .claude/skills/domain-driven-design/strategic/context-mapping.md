---
type: skill
name: context-mapping
category: ddd/strategic
---

# Context Mapping

## Detect

Scan for these patterns indicating missing or broken Context Mapping:

| Pattern                    | Example                                              |
| -------------------------- | ---------------------------------------------------- |
| Missing ACL for external   | External model (API, legacy) used directly in domain |
| Conformist when ACL needed | Adopting bad upstream model without translation      |
| Oversized shared kernel    | 50+ classes in shared-kernel folder                  |
| No translation layer       | External DTO types in domain code                    |
| Unclear relationship       | No documentation of upstream/downstream dependencies |

## Relationship patterns

| Pattern                   | Description                      | When to use                  |
| ------------------------- | -------------------------------- | ---------------------------- |
| **Customer-Supplier**     | Downstream needs drive upstream  | Teams can collaborate        |
| **Conformist**            | Downstream adopts upstream as-is | No leverage to influence     |
| **Anti-Corruption Layer** | Downstream translates            | Protect from legacy/external |
| **Shared Kernel**         | Small shared model               | Stable, minimal concepts     |
| **Open Host Service**     | Public API                       | Many consumers               |

## Fix

### Anti-Corruption Layer (ACL)

```typescript
// External legacy model (ugly)
// src/features/order/infrastructure/legacy/LegacyOrderResponse.ts

interface LegacyOrderResponse {
  ord_id: string;
  cust_num: string;
  ord_stat: "N" | "P" | "S" | "C";
}

// Our clean domain model
// src/features/order/domain/Order.ts

export class Order {
  private constructor(
    private readonly _id: OrderId,
    private readonly _customerId: CustomerId,
    private _status: OrderStatus,
  ) {}
}

// ACL translates between worlds
// src/features/order/infrastructure/adapters/LegacyOrderAdapter.ts

import { Order } from "../../domain/Order";
import { OrderId } from "../../domain/value-objects/OrderId";
import { CustomerId } from "../../domain/value-objects/CustomerId";
import { OrderStatus } from "../../domain/OrderStatus";

export class LegacyOrderAdapter {
  constructor(private readonly legacyClient: LegacyClient) {}

  async findOrder(id: OrderId): Promise<Order | null> {
    const legacy = await this.legacyClient.getOrder(id.toString());
    if (!legacy) return null;
    return this.translate(legacy);
  }

  private translate(legacy: LegacyOrderResponse): Order {
    return Order.reconstitute(
      OrderId.fromString(legacy.ord_id),
      CustomerId.fromString(legacy.cust_num),
      this.translateStatus(legacy.ord_stat),
    );
  }

  private translateStatus(status: string): OrderStatus {
    const map: Record<string, OrderStatus> = {
      N: OrderStatus.New,
      P: OrderStatus.Processing,
      S: OrderStatus.Shipped,
      C: OrderStatus.Cancelled,
    };
    return map[status] ?? OrderStatus.Unknown;
  }
}
```

### Shared Kernel (minimal)

```
// ✅ Keep minimal
src/shared-kernel/
├── Money.ts
├── Currency.ts
├── DateRange.ts
└── Percentage.ts

// ❌ Too much
src/shared-kernel/
├── Customer.ts
├── Order.ts
├── Product.ts
└── ... 50 more files
```

## Violations

### Missing ACL for external systems

```typescript
// ❌ Detect: external model leaks into domain
// src/features/order/application/OrderService.ts

import type { LegacyOrderResponse } from "../infrastructure/legacy/LegacyOrderResponse";

export class OrderService {
  importOrder(legacyData: LegacyOrderResponse): void {
    const order = new Order(
      legacyData.ord_id,
      legacyData.cust_num,
      legacyData.ord_stat, // 'N', 'P', 'S' in our domain!
    );
  }
}

// ✅ Fix: ACL protects domain
// src/features/order/application/OrderService.ts

import type { LegacyOrderAdapter } from "../infrastructure/adapters/LegacyOrderAdapter";
import { OrderId } from "../domain/value-objects/OrderId";

export class OrderService {
  constructor(private readonly legacyAdapter: LegacyOrderAdapter) {}

  async importOrder(legacyOrderId: string): Promise<void> {
    const order = await this.legacyAdapter.findOrder(
      OrderId.fromString(legacyOrderId),
    );
    // Clean domain model
  }
}
```

### Conformist when ACL needed

```typescript
// ❌ Detect: adopting bad upstream model directly
// src/features/payment/domain/Payment.ts

export class Payment {
  constructor(
    public txn_id: string, // Upstream naming!
    public stat: number, // 0|1|2|-1
    public amt_cents: number,
  ) {}
}

// ✅ Fix: translate to our model
// src/features/payment/domain/Payment.ts

export class Payment {
  private constructor(
    private readonly _id: PaymentId,
    private readonly _status: PaymentStatus,
    private readonly _amount: Money,
  ) {}
}

// src/features/payment/infrastructure/adapters/PaymentProviderAdapter.ts

export class PaymentProviderAdapter {
  translate(response: PaymentProviderResponse): Payment {
    return Payment.create(
      PaymentId.fromString(response.txn_id),
      this.mapStatus(response.stat),
      Money.ofCents(response.amt_cents, Currency.EUR),
    );
  }
}
```

### Oversized shared kernel

```
// ❌ Detect: too much in shared kernel
src/shared-kernel/
├── Money.ts
├── Customer.ts
├── Order.ts
├── Product.ts
└── ... 50 more files

// ✅ Fix: minimal shared kernel
src/shared-kernel/
├── Money.ts
├── Currency.ts
├── DateRange.ts
└── Percentage.ts
```

## Skip when

- Single context — no map needed
- Early stage — map emerges as system grows
- No external integration — clean internal system
