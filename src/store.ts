import type { Order, Invoice, Product, Customer } from './types';

const ORDERS_KEY = 'simple-invoice-orders';
const INVOICES_KEY = 'simple-invoice-invoices';
const PRODUCTS_KEY = 'simple-invoice-products';
const BUSINESS_KEY = 'simple-invoice-business';
const CUSTOMERS_KEY = 'simple-invoice-customers';
const LAST_EXPORT_KEY = 'simple-invoice-last-export';
const REMINDER_DISMISSED_KEY = 'simple-invoice-reminder-dismissed';

export interface BusinessSettings {
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  email?: string;
  currency?: string;
  taxRate?: number;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getOrders(): Order[] {
  return load<Order[]>(ORDERS_KEY, []);
}

export function saveOrders(orders: Order[]): void {
  save(ORDERS_KEY, orders);
}

export function getInvoices(): Invoice[] {
  return load<Invoice[]>(INVOICES_KEY, []);
}

export function saveInvoices(invoices: Invoice[]): void {
  save(INVOICES_KEY, invoices);
}

export function getProducts(): Product[] {
  return load<Product[]>(PRODUCTS_KEY, []);
}

export function saveProducts(products: Product[]): void {
  save(PRODUCTS_KEY, products);
}

export function getBusinessSettings(): BusinessSettings {
  return load<BusinessSettings>(BUSINESS_KEY, {
    name: 'Simple Invoice',
    address: '',
    phone: '',
    email: '',
    currency: 'TK',
    taxRate: 0,
  });
}

export function saveBusinessSettings(settings: BusinessSettings): void {
  save(BUSINESS_KEY, settings);
}

export function getCustomers(): Customer[] {
  return load<Customer[]>(CUSTOMERS_KEY, []);
}

export function saveCustomers(customers: Customer[]): void {
  save(CUSTOMERS_KEY, customers);
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function generateOrderNumber(): string {
  const orders = getOrders();
  const prefix = 'ORD';
  const next = orders.length + 1;
  return `${prefix}-${String(next).padStart(5, '0')}`;
}

export function duplicateOrder(order: Order): Order {
  const orders = getOrders();
  const newOrder: Order = {
    ...order,
    id: generateId(),
    orderNumber: generateOrderNumber(),
    status: 'pending',
    createdAt: new Date().toISOString(),
    items: order.items.map((it) => ({ ...it, id: generateId() })),
  };
  saveOrders([...orders, newOrder]);
  return newOrder;
}

export function duplicateInvoice(invoice: Invoice): Invoice {
  const invoices = getInvoices();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);
  const newInvoice: Invoice = {
    ...invoice,
    id: generateId(),
    invoiceNumber: generateInvoiceNumber(),
    status: 'draft',
    dueDate: dueDate.toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    paidAt: undefined,
    items: invoice.items.map((it) => ({ ...it, id: generateId() })),
  };
  saveInvoices([...invoices, newInvoice]);
  return newInvoice;
}

export function generateInvoiceNumber(): string {
  const invoices = getInvoices();
  const prefix = 'INV';
  const next = invoices.length + 1;
  return `${prefix}-${String(next).padStart(5, '0')}`;
}

// --- Data export / import / clear ---

export interface ExportData {
  version: number;
  exportedAt: string;
  orders: Order[];
  invoices: Invoice[];
  products: Product[];
  customers: Customer[];
  business: BusinessSettings;
}

export function exportAllData(): ExportData {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    orders: getOrders(),
    invoices: getInvoices(),
    products: getProducts(),
    customers: getCustomers(),
    business: getBusinessSettings(),
  };
}

export function getLastExportDate(): string | null {
  return localStorage.getItem(LAST_EXPORT_KEY);
}

export function getReminderDismissedAt(): string | null {
  return localStorage.getItem(REMINDER_DISMISSED_KEY);
}

export function setReminderDismissed(): void {
  localStorage.setItem(REMINDER_DISMISSED_KEY, new Date().toISOString());
}

function setLastExportDate(): void {
  localStorage.setItem(LAST_EXPORT_KEY, new Date().toISOString());
}

export function downloadExport(): void {
  const data = exportAllData();
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `simple-invoice-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setLastExportDate();
}

function isValidExport(data: unknown): data is ExportData {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    typeof d.version === 'number' &&
    Array.isArray(d.orders) &&
    Array.isArray(d.invoices) &&
    Array.isArray(d.products) &&
    (Array.isArray(d.customers) || d.customers === undefined) &&
    typeof d.business === 'object' &&
    d.business !== null
  );
}

export function importAllData(jsonString: string): { ok: true } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonString) as unknown;
    if (!isValidExport(parsed)) {
      return { ok: false, error: 'Invalid backup file. Expected format: orders, invoices, products, business.' };
    }
    const data = parsed as ExportData;
    saveOrders(data.orders ?? []);
    saveInvoices(data.invoices ?? []);
    saveProducts(data.products ?? []);
    saveCustomers(data.customers ?? []);
    saveBusinessSettings(data.business ?? getBusinessSettings());
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : 'Failed to parse backup file.',
    };
  }
}

export function clearAllData(): void {
  localStorage.removeItem(ORDERS_KEY);
  localStorage.removeItem(INVOICES_KEY);
  localStorage.removeItem(PRODUCTS_KEY);
  localStorage.removeItem(CUSTOMERS_KEY);
  localStorage.removeItem(BUSINESS_KEY);
}

// --- CSV export ---

export function exportOrdersCsv(): void {
  const orders = getOrders();
  const headers = ['Order #', 'Customer', 'Email', 'Phone', 'Address', 'Total', 'Status', 'Date'];
  const rows = orders.map((o) => {
    const total = o.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    return [
      o.orderNumber,
      o.customerName,
      o.customerEmail,
      o.customerPhone ?? '',
      o.customerAddress ?? '',
      total.toFixed(2),
      o.status,
      new Date(o.createdAt).toLocaleDateString(),
    ];
  });
  downloadCsv('orders', headers, rows);
}

export function exportInvoicesCsv(): void {
  const invoices = getInvoices();
  const headers = ['Invoice #', 'Customer', 'Email', 'Amount', 'Status', 'Due Date', 'Created'];
  const rows = invoices.map((inv) => {
    const total = inv.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
    return [
      inv.invoiceNumber,
      inv.customerName,
      inv.customerEmail,
      total.toFixed(2),
      inv.status,
      new Date(inv.dueDate).toLocaleDateString(),
      new Date(inv.createdAt).toLocaleDateString(),
    ];
  });
  downloadCsv('invoices', headers, rows);
}

function downloadCsv(name: string, headers: string[], rows: string[][]): void {
  const escape = (v: string) => {
    if (v.includes(',') || v.includes('"') || v.includes('\n'))
      return `"${v.replace(/"/g, '""')}"`;
    return v;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `simple-invoice-${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
