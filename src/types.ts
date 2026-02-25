export type OrderStatus = 'pending' | 'confirmed' | 'in_progress' | 'shipped' | 'delivered' | 'cancelled';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export type ProductType = 'product' | 'service';

export interface Product {
  id: string;
  name: string;
  description?: string;
  type: ProductType;
  unitPrice: number;
  unitCost: number; // sourcing/buying cost
}

export interface OrderItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  unitCost?: number; // sourcing/buying cost for profit calculation
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  items: OrderItem[];
  status: InvoiceStatus;
  paidAt?: string;
  dueDate: string;
  createdAt: string;
  notes?: string;
}
