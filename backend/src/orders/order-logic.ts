import { OrderStatus } from '@prisma/client';

export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function restocksOnTransition(from: OrderStatus, to: OrderStatus): boolean {
  return to === 'CANCELLED' && from !== 'CANCELLED' && from !== 'DELIVERED';
}

export interface Line { unitPrice: number; quantity: number }

export function computeTotals(lines: Line[], shippingFee: number) {
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  return { subtotal, shippingFee, total: subtotal + shippingFee };
}

export function mergeLines<T extends { variantId: string; quantity: number }>(items: T[]): T[] {
  const m = new Map<string, T>();
  for (const i of items) {
    const prev = m.get(i.variantId);
    m.set(i.variantId, prev ? { ...prev, quantity: prev.quantity + i.quantity } : { ...i });
  }
  return [...m.values()];
}
