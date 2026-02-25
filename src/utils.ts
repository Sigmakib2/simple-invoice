import type { OrderItem } from './types';
import { getBusinessSettings } from './store';

export function formatAmount(amount: number, currency?: string): string {
  const curr = currency ?? getBusinessSettings().currency ?? '';
  const formatted = amount.toLocaleString('en-US', { minimumFractionDigits: 2 });
  if (!curr) return formatted;
  return curr === 'TK' || curr === '৳' ? `${formatted} ${curr}` : `${curr}${formatted}`;
}

export function itemRevenue(items: OrderItem[]): number {
  return items.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
}

export function itemCost(items: OrderItem[]): number {
  return items.reduce((s, it) => s + it.quantity * (it.unitCost ?? 0), 0);
}

export function itemProfit(items: OrderItem[]): number {
  return itemRevenue(items) - itemCost(items);
}
