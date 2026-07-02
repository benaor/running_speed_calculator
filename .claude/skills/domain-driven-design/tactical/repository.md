---
type: skill
name: repository
category: ddd/tactical
---

# Repository

## Detect

Scan for these patterns indicating missing or broken Repository:

| Pattern                        | Example                                                          |
| ------------------------------ | ---------------------------------------------------------------- |
| Repository for internal entity | `LineItemRepository` instead of accessing via `OrderRepository`  |
| Persistence leaking to domain  | Interface exposes SQL, joins, connections                        |
| Partial aggregate returned     | `findById` loads order but not items                             |
| Generic repository             | `Repository<T>` with same methods for all types                  |
| Business logic in repository   | Repository calls domain methods, orchestrates                    |
| Returns DTOs/primitives        | `findTotalsByCustomer(): { total: number }`                      |

## Fix

Valid Repository structure:

```typescript
// Domain layer - interface (port)
// src/features/order/domain/ports/OrderRepository.ts

export interface OrderRepository {
  nextId(): OrderId;
  findById(id: OrderId): Promise<Order | null>;
  findByCustomer(customerId: CustomerId): Promise<Order[]>;
  save(order: Order): Promise<void>;
  delete(order: Order): Promise<void>;
}

// Infrastructure layer - implementation (adapter)
// src/features/order/infrastructure/persistence/DrizzleOrderRepository.ts

import { eq } from "drizzle-orm";
import type { OrderRepository } from "../../domain/ports/OrderRepository";
import { Order } from "../../domain/Order";
import { OrderMapper } from "./OrderMapper";
import { orders, orderItems } from "./schema";

export class DrizzleOrderRepository implements OrderRepository {
  constructor(private readonly db: BunSQLiteDatabase) {}

  nextId(): OrderId {
    return OrderId.generate();
  }

  async findById(id: OrderId): Promise<Order | null> {
    const row = await this.db
      .select().from(orders)
      .where(eq(orders.id, id.toString()))
      .get();

    if (!row) return null;

    const items = await this.db
      .select().from(orderItems)
      .where(eq(orderItems.orderId, id.toString()))
      .all();

    return OrderMapper.toDomain(row, items);
  }

  async save(order: Order): Promise<void> {
    const raw = OrderMapper.toPersistence(order);
    await this.db.insert(orders).values(raw.order)
      .onConflictDoUpdate({ target: orders.id, set: raw.order });

    await this.db.delete(orderItems).where(eq(orderItems.orderId, raw.order.id));
    if (raw.items.length > 0) {
      await this.db.insert(orderItems).values(raw.items);
    }
  }
}
```

Checklist:

- ✅ One repository per aggregate root
- ✅ Interface in domain, implementation in infrastructure
- ✅ Collection-like semantics (`find`, `save`, `delete`)
- ✅ Returns complete, valid aggregates
- ✅ Domain-specific query methods

## Violations

### Repository for non-root entity

```typescript
// ❌ Detect: repository for internal entity

export interface LineItemRepository {
  findById(id: LineItemId): Promise<LineItem>;
  save(item: LineItem): Promise<void>;
}

// Bypasses aggregate invariants!
const item = await lineItemRepository.findById(itemId);
item.changePrice(newPrice);

// ✅ Fix: access through aggregate root only

export interface OrderRepository {
  findById(id: OrderId): Promise<Order | null>;
}

const order = await orderRepository.findById(orderId);
order.updateItemPrice(itemId, newPrice);
```

### Leaking persistence concerns

```typescript
// ❌ Detect: domain interface exposes DB concepts

export interface OrderRepository {
  findBySQL(query: string): Promise<Order[]>;
  findWithJoin(tables: string[]): Promise<Order[]>;
  getConnection(): Database;
}

// ✅ Fix: domain-focused interface
// src/features/order/domain/ports/OrderRepository.ts

export interface OrderRepository {
  findById(id: OrderId): Promise<Order | null>;
  findPending(): Promise<Order[]>;
  findByCustomerAndStatus(customerId: CustomerId, status: OrderStatus): Promise<Order[]>;
}
```

### Returning partial aggregates

```typescript
// ❌ Detect: aggregate returned without children loaded

export class DrizzleOrderRepository {
  async findById(id: OrderId): Promise<Order | null> {
    const row = await this.db
      .select().from(orders)
      .where(eq(orders.id, id.toString()))
      .get();
    return Order.reconstitute(row.id, row.status, []);  // Items missing!
  }
}

// ✅ Fix: return complete aggregate

export class DrizzleOrderRepository {
  async findById(id: OrderId): Promise<Order | null> {
    const orderRow = await this.db
      .select().from(orders)
      .where(eq(orders.id, id.toString())).get();
    const itemRows = await this.db
      .select().from(orderItems)
      .where(eq(orderItems.orderId, id.toString())).all();

    return Order.reconstitute(
      OrderId.fromString(orderRow.id),
      orderRow.status,
      itemRows.map((row) => this.toLineItem(row))
    );
  }
}
```

### Generic repository

```typescript
// ❌ Detect: same interface for all aggregates

interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  save(entity: T): Promise<void>;
  delete(id: string): Promise<void>;
}

// ✅ Fix: specific repository per aggregate

export interface OrderRepository {
  findById(id: OrderId): Promise<Order | null>;
  findPendingOlderThan(date: Date): Promise<Order[]>;
  save(order: Order): Promise<void>;
}
```

### Business logic in repository

```typescript
// ❌ Detect: repository contains domain logic

export class DrizzleOrderRepository {
  async cancelExpiredOrders(): Promise<void> {
    const orders = await this.findExpired();
    for (const order of orders) {
      order.status = "cancelled";
      order.cancelledAt = new Date();
      await this.save(order);
    }
  }
}

// ✅ Fix: domain service orchestrates
// src/features/order/domain/services/OrderExpirationService.ts

export class OrderExpirationService {
  constructor(private readonly orderRepo: OrderRepository) {}

  async cancelExpiredOrders(): Promise<void> {
    const orders = await this.orderRepo.findExpired();
    for (const order of orders) {
      order.cancel();
      await this.orderRepo.save(order);
    }
  }
}
```

### Query methods returning wrong types

```typescript
// ❌ Detect: repository returns DTOs or primitives

export interface OrderRepository {
  findTotalsByCustomer(customerId: string): Promise<{ total: number }>;
  findOrderStatuses(): Promise<string[]>;
}

// ✅ Fix: repositories return aggregates, separate read model for queries

export interface OrderRepository {
  findById(id: OrderId): Promise<Order | null>;
  findByCustomer(customerId: CustomerId): Promise<Order[]>;
}

// src/features/order/application/read-models/OrderReadModel.ts
export interface OrderReadModel {
  getTotalsByCustomer(customerId: string): Promise<CustomerTotalsDto>;
}
```

## Skip when

- Read models — queries can bypass repositories
- Simple value lookups — reference data might not need full pattern
- Cross-aggregate reports — use query services
