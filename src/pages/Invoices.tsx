import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Copy,
  FileText,
  Printer,
} from 'lucide-react';
import type { Invoice, Order, InvoiceStatus } from '../types';
import {
  getOrders,
  getInvoices,
  saveInvoices,
  generateId,
  generateInvoiceNumber,
  duplicateInvoice,
} from '../store';
import { itemRevenue, itemProfit } from '../utils';
import { printInvoice } from '../utils/printInvoice';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';

const STATUS_OPTIONS: InvoiceStatus[] = ['draft', 'sent', 'paid', 'overdue'];

function InvoiceCustomerEdit({
  invoice,
  onSave,
  onCancel,
}: {
  invoice: Invoice;
  onSave: (
    updates: Partial<
      Pick<
        Invoice,
        'customerName' | 'customerEmail' | 'customerPhone' | 'customerAddress'
      >
    >
  ) => void;
  onCancel: () => void;
}) {
  const linkedOrder = invoice.orderId
    ? getOrders().find((o) => o.id === invoice.orderId)
    : null;
  const [name, setName] = useState(invoice.customerName);
  const [email, setEmail] = useState(invoice.customerEmail);
  const [phone, setPhone] = useState(
    invoice.customerPhone ?? linkedOrder?.customerPhone ?? ''
  );
  const [address, setAddress] = useState(
    invoice.customerAddress ?? linkedOrder?.customerAddress ?? ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = 'Enter a valid email';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSave({
      customerName: name,
      customerEmail: email,
      customerPhone: phone || undefined,
      customerAddress: address || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1">
          Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((p) => ({ ...p, name: '' }));
          }}
          className={`w-full px-4 py-2 border rounded-lg ${
            errors.name ? 'border-red-500' : 'border-ink-200'
          }`}
        />
        {errors.name && (
          <p className="text-xs text-red-600 mt-1">{errors.name}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1">
          Email *
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((p) => ({ ...p, email: '' }));
          }}
          className={`w-full px-4 py-2 border rounded-lg ${
            errors.email ? 'border-red-500' : 'border-ink-200'
          }`}
        />
        {errors.email && (
          <p className="text-xs text-red-600 mt-1">{errors.email}</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1">
          Phone
        </label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full px-4 py-2 border border-ink-200 rounded-lg"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1">
          Address
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full px-4 py-2 border border-ink-200 rounded-lg"
        />
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          className="px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-ink-200 rounded-lg font-medium"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>(() => getInvoices());
  const [showCreate, setShowCreate] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | ''>('');
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const toast = useToast();

  const orders = getOrders();
  const ordersWithoutInvoice = orders.filter((order) => {
    const hasInvoice = invoices.some((inv) => inv.orderId === order.id);
    return !hasInvoice;
  });

  const filtered = useMemo(() => {
    let list = invoices;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.customerName.toLowerCase().includes(q) ||
          inv.customerEmail.toLowerCase().includes(q)
      );
    }
    if (statusFilter) {
      list = list.filter((inv) => inv.status === statusFilter);
    }
    return list;
  }, [invoices, search, statusFilter]);

  const createFromOrder = (order: Order) => {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);

    const freshOrder = getOrders().find((o) => o.id === order.id) ?? order;
    const newInvoice: Invoice = {
      id: generateId(),
      invoiceNumber: generateInvoiceNumber(),
      orderId: freshOrder.id,
      customerName: freshOrder.customerName,
      customerEmail: freshOrder.customerEmail,
      customerPhone: freshOrder.customerPhone ?? undefined,
      customerAddress: freshOrder.customerAddress ?? undefined,
      items: freshOrder.items.map((it) => ({ ...it, id: generateId() })),
      status: 'draft',
      dueDate: dueDate.toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };
    const updated = [...invoices, newInvoice];
    saveInvoices(updated);
    setInvoices(updated);
    setShowCreate(false);
    toast.addToast('success', 'Invoice created');
  };

  const updateStatus = (invoiceId: string, status: InvoiceStatus) => {
    const updated = invoices.map((inv) => {
      if (inv.id !== invoiceId) return inv;
      const next = { ...inv, status };
      if (status === 'paid') {
        next.paidAt = new Date().toISOString();
      }
      return next;
    });
    saveInvoices(updated);
    setInvoices(updated);
    toast.addToast('success', 'Status updated');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const updated = invoices.filter((inv) => inv.id !== deleteTarget.id);
    saveInvoices(updated);
    setInvoices(updated);
    setDeleteTarget(null);
    toast.addToast('success', 'Invoice deleted');
  };

  const handleDuplicate = (inv: Invoice) => {
    duplicateInvoice(inv);
    setInvoices(getInvoices());
    toast.addToast('success', 'Invoice duplicated');
  };

  const updateInvoiceCustomer = (
    invoiceId: string,
    updates: Partial<
      Pick<
        Invoice,
        'customerName' | 'customerEmail' | 'customerPhone' | 'customerAddress'
      >
    >
  ) => {
    const updated = invoices.map((inv) =>
      inv.id === invoiceId ? { ...inv, ...updates } : inv
    );
    saveInvoices(updated);
    setInvoices(updated);
    setEditingInvoice(null);
    toast.addToast('success', 'Customer details updated');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold text-2xl text-ink-900">
            Invoices
          </h2>
          <p className="text-ink-500 mt-1">
            Create and track invoices
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          disabled={ordersWithoutInvoice.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
          Create Invoice
        </button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-lg mb-4">
            Create Invoice from Order
          </h3>
          <p className="text-sm text-ink-500 mb-4">
            Select an order that doesn&apos;t have an invoice yet.
          </p>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {ordersWithoutInvoice.length === 0 ? (
              <p className="text-ink-500">All orders have invoices.</p>
            ) : (
              ordersWithoutInvoice.map((order) => {
                const total = itemRevenue(order.items);
                const profit = itemProfit(order.items);
                return (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-4 border border-ink-200 rounded-lg hover:bg-ink-50"
                  >
                    <div>
                      <p className="font-medium text-ink-900">
                        {order.orderNumber}
                      </p>
                      <p className="text-sm text-ink-500">
                        {order.customerName}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">
                          $
                          {total.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                        <p
                          className={`text-xs ${profit >= 0 ? 'text-emerald-accent' : 'text-red-600'}`}
                        >
                          Profit: ${profit.toFixed(2)}
                        </p>
                      </div>
                      <button
                        onClick={() => createFromOrder(order)}
                        className="px-3 py-1.5 bg-emerald-accent text-white rounded-lg text-sm font-medium hover:bg-emerald-600"
                      >
                        Create Invoice
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <button
            onClick={() => setShowCreate(false)}
            className="mt-4 text-sm text-ink-500 hover:text-ink-700"
          >
            Cancel
          </button>
        </div>
      )}

      {editingInvoice && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-lg mb-4">
            Edit Customer Details – {editingInvoice.invoiceNumber}
          </h3>
          <InvoiceCustomerEdit
            key={editingInvoice.id}
            invoice={editingInvoice}
            onSave={(updates) =>
              updateInvoiceCustomer(editingInvoice.id, updates)
            }
            onCancel={() => setEditingInvoice(null)}
          />
        </div>
      )}

      <div className="bg-white rounded-xl border border-ink-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-ink-200 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search invoices, customers..."
              className="w-full pl-9 pr-4 py-2 border border-ink-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as InvoiceStatus | '')
            }
            className="px-4 py-2 border border-ink-200 rounded-lg text-sm bg-white"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Invoice
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Customer
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Amount
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Profit
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Due Date
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Status
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-ink-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={FileText}
                      title={
                        invoices.length === 0
                          ? 'No invoices yet'
                          : 'No matches'
                      }
                      description={
                        invoices.length === 0
                          ? 'Create an invoice from an order to get started.'
                          : 'Try adjusting your search or filters.'
                      }
                      action={
                        invoices.length === 0 && ordersWithoutInvoice.length > 0
                          ? {
                              label: 'Create Invoice',
                              onClick: () => setShowCreate(true),
                            }
                          : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => {
                  const total = itemRevenue(inv.items);
                  const profit = itemProfit(inv.items);
                  return (
                    <tr
                      key={inv.id}
                      className="border-b border-ink-100 hover:bg-ink-50/50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-ink-900">
                          {inv.invoiceNumber}
                        </p>
                        <p className="text-xs text-ink-500">
                          {new Date(inv.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-ink-900">{inv.customerName}</p>
                        <p className="text-sm text-ink-500">
                          {inv.customerEmail}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        $
                        {total.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={
                            profit >= 0
                              ? 'text-emerald-accent font-medium'
                              : 'text-red-600 font-medium'
                          }
                        >
                          $
                          {profit.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-ink-600">
                        {new Date(inv.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={inv.status}
                          onChange={(e) =>
                            updateStatus(inv.id, e.target.value as InvoiceStatus)
                          }
                          className="text-sm px-2 py-1 rounded border border-ink-200 bg-white"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setEditingInvoice(inv)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => printInvoice(inv)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Print
                        </button>
                        <button
                          onClick={() => handleDuplicate(inv)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Duplicate
                        </button>
                        <button
                          onClick={() => setDeleteTarget(inv)}
                          className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete invoice"
        message={`Are you sure you want to delete invoice ${deleteTarget?.invoiceNumber}?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
