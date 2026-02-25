import type { OrderItem } from './types';

export function itemRevenue(items: OrderItem[]): number {
  return items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
}

export function itemCost(items: OrderItem[]): number {
  return items.reduce((s, it) => s + it.quantity * (it.unitCost ?? 0), 0);
}

export function itemProfit(items: OrderItem[]): number {
  return itemRevenue(items) - itemCost(items);
}
