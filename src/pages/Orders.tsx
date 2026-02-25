import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Copy,
  ShoppingCart,
} from 'lucide-react';
import type { Order, OrderItem, OrderStatus } from '../types';
import {
  getOrders,
  saveOrders,
  getProducts,
  getCustomers,
  generateId,
  generateOrderNumber,
  duplicateOrder,
} from '../store';
import { itemRevenue, itemCost, itemProfit } from '../utils';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';

const STATUS_OPTIONS: OrderStatus[] = [
  'pending',
  'confirmed',
  'in_progress',
  'shipped',
  'delivered',
  'cancelled',
];

function OrderForm({
  order,
  onSave,
  onCancel,
}: {
  order?: Order | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const [customerName, setCustomerName] = useState(order?.customerName ?? '');
  const [customerEmail, setCustomerEmail] = useState(order?.customerEmail ?? '');
  const [customerPhone, setCustomerPhone] = useState(order?.customerPhone ?? '');
  const [customerAddress, setCustomerAddress] = useState(order?.customerAddress ?? '');
  const [notes, setNotes] = useState(order?.notes ?? '');
  const [items, setItems] = useState<OrderItem[]>(
    order?.items?.length
      ? order.items.map((it) => ({ ...it, unitCost: it.unitCost ?? 0 }))
      : [{ id: generateId(), description: '', quantity: 1, unitPrice: 0, unitCost: 0 }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toast = useToast();

  const products = getProducts();
  const customers = getCustomers();

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: generateId(), description: '', quantity: 1, unitPrice: 0, unitCost: 0 },
    ]);
  };

  const addFromProduct = (productId: string) => {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    setItems((prev) => [
      ...prev,
      {
        id: generateId(),
        description: p.name,
        quantity: 1,
        unitPrice: p.unitPrice,
        unitCost: p.unitCost,
      },
    ]);
  };

  const selectCustomer = (customerId: string) => {
    const c = customers.find((x) => x.id === customerId);
    if (!c) return;
    setCustomerName(c.name);
    setCustomerEmail(c.email);
    setCustomerPhone(c.phone ?? '');
    setCustomerAddress(c.address ?? '');
  };

  const updateItem = (id: string, field: keyof OrderItem, value: string | number) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, [field]: value } : it))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!customerName.trim()) newErrors.customerName = 'Name is required';
    if (!customerEmail.trim()) newErrors.customerEmail = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))
      newErrors.customerEmail = 'Enter a valid email';
    const validItems = items
      .filter((i) => i.description.trim())
      .map((it) => ({ ...it, unitCost: it.unitCost ?? 0 }));
    if (validItems.length === 0) newErrors.items = 'Add at least one item';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.addToast('error', 'Please fix the form errors');
      return;
    }

    const orders = getOrders();
    if (order) {
      const updated = orders.map((o) =>
        o.id === order.id
          ? {
              ...o,
              customerName,
              customerEmail,
              customerPhone: (customerPhone ?? '').trim() || undefined,
              customerAddress: (customerAddress ?? '').trim() || undefined,
              notes: notes || undefined,
              items: validItems,
            }
          : o
      );
      saveOrders(updated);
      toast.addToast('success', 'Order updated');
    } else {
      const newOrder: Order = {
        id: generateId(),
        orderNumber: generateOrderNumber(),
        customerName,
        customerEmail,
        customerPhone: (customerPhone ?? '').trim() || undefined,
        customerAddress: (customerAddress ?? '').trim() || undefined,
        items: validItems,
        status: 'pending',
        createdAt: new Date().toISOString(),
        notes: notes || undefined,
      };
      saveOrders([...orders, newOrder]);
      toast.addToast('success', 'Order created');
    }
    onSave();
  };

  const total = itemRevenue(items);
  const cost = itemCost(items);
  const profit = itemProfit(items);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {customers.length > 0 && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-ink-700 mb-1">
              Quick fill from customer
            </label>
            <select
              onChange={(e) => {
                const v = e.target.value;
                if (v) {
                  selectCustomer(v);
                  e.target.value = '';
                }
              }}
              className="w-full px-4 py-2 border border-ink-200 rounded-lg bg-white text-sm"
            >
              <option value="">Select a customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} – {c.email}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Customer Name *
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value);
              setErrors((prev) => ({ ...prev, customerName: '' }));
            }}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent ${
              errors.customerName ? 'border-red-500' : 'border-ink-200'
            }`}
          />
          {errors.customerName && (
            <p className="text-xs text-red-600 mt-1">{errors.customerName}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Customer Email *
          </label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => {
              setCustomerEmail(e.target.value);
              setErrors((prev) => ({ ...prev, customerEmail: '' }));
            }}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent ${
              errors.customerEmail ? 'border-red-500' : 'border-ink-200'
            }`}
          />
          {errors.customerEmail && (
            <p className="text-xs text-red-600 mt-1">{errors.customerEmail}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Shown on invoice"
            className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Address
          </label>
          <input
            type="text"
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            placeholder="Shown on invoice"
            className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-ink-700">Items</label>
          {errors.items && (
            <p className="text-xs text-red-600">{errors.items}</p>
          )}
          <div className="flex gap-2">
            {products.length > 0 && (
              <select
                onChange={(e) => {
                  const v = e.target.value;
                  if (v) {
                    addFromProduct(v);
                    e.target.value = '';
                  }
                }}
                className="text-sm px-3 py-1.5 border border-ink-200 rounded-lg bg-white"
              >
                <option value="">Add from catalog...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (${p.unitPrice.toFixed(2)})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={addItem}
              className="text-sm font-medium text-emerald-accent hover:underline"
            >
              + Add manual item
            </button>
          </div>
        </div>
        <div className="space-y-3">
          {items.map((it) => (
            <div
              key={it.id}
              className="flex gap-2 items-start p-3 bg-ink-50 rounded-lg flex-wrap"
            >
              <input
                type="text"
                placeholder="Description"
                value={it.description}
                onChange={(e) => updateItem(it.id, 'description', e.target.value)}
                className="flex-1 min-w-[120px] px-3 py-2 border border-ink-200 rounded-lg text-sm"
              />
              <input
                type="number"
                min={1}
                placeholder="Qty"
                value={it.quantity}
                onChange={(e) =>
                  updateItem(it.id, 'quantity', parseInt(e.target.value) || 1)
                }
                className="w-16 px-3 py-2 border border-ink-200 rounded-lg text-sm"
              />
              <input
                type="number"
                min={0}
                step={0.01}
                placeholder="Price"
                value={it.unitPrice || ''}
                onChange={(e) =>
                  updateItem(it.id, 'unitPrice', parseFloat(e.target.value) || 0)
                }
                className="w-20 px-3 py-2 border border-ink-200 rounded-lg text-sm"
                title="Selling price"
              />
              <input
                type="number"
                min={0}
                step={0.01}
                placeholder="Cost"
                value={it.unitCost ?? ''}
                onChange={(e) =>
                  updateItem(it.id, 'unitCost', parseFloat(e.target.value) || 0)
                }
                className="w-20 px-3 py-2 border border-ink-200 rounded-lg text-sm"
                title="Sourcing/buying cost"
              />
              <button
                type="button"
                onClick={() => removeItem(it.id)}
                className="p-2 text-ink-500 hover:text-red-600"
                title="Remove"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-2 text-sm">
          <span className="text-ink-500">
            Total: <strong className="text-ink-900">${total.toFixed(2)}</strong>
          </span>
          <span className="text-ink-500">
            Cost: <strong className="text-ink-600">${cost.toFixed(2)}</strong>
          </span>
          <span
            className={`text-ink-500 ${profit >= 0 ? 'text-emerald-accent' : 'text-red-600'}`}
          >
            Profit: <strong>${profit.toFixed(2)}</strong>
          </span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink-700 mb-1">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          className="px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600"
        >
          {order ? 'Update Order' : 'Create Order'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-ink-200 rounded-lg font-medium text-ink-700 hover:bg-ink-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>(() => getOrders());
  const [editing, setEditing] = useState<Order | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const toast = useToast();

  const filtered = useMemo(() => {
    let list = orders;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q)
      );
    }
    if (statusFilter) {
      list = list.filter((o) => o.status === statusFilter);
    }
    return list;
  }, [orders, search, statusFilter]);

  const refresh = () => {
    setOrders(getOrders());
    setEditing(null);
    setShowForm(false);
  };

  const updateStatus = (orderId: string, status: OrderStatus) => {
    const updated = orders.map((o) =>
      o.id === orderId ? { ...o, status } : o
    );
    saveOrders(updated);
    setOrders(updated);
    toast.addToast('success', 'Status updated');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    saveOrders(orders.filter((o) => o.id !== deleteTarget.id));
    setOrders(getOrders());
    setDeleteTarget(null);
    toast.addToast('success', 'Order deleted');
  };

  const handleDuplicate = (order: Order) => {
    duplicateOrder(order);
    setOrders(getOrders());
    toast.addToast('success', 'Order duplicated');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold text-2xl text-ink-900">
            Orders
          </h2>
          <p className="text-ink-500 mt-1">Manage customer orders</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600"
        >
          <Plus className="w-4 h-4" />
          New Order
        </button>
      </div>

      {(showForm || editing) && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-lg mb-4">
            {editing ? 'Edit Order' : 'New Order'}
          </h3>
          <OrderForm
            order={editing}
            onSave={refresh}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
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
              placeholder="Search orders, customers..."
              className="w-full pl-9 pr-4 py-2 border border-ink-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | '')}
            className="px-4 py-2 border border-ink-200 rounded-lg text-sm bg-white"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Order
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Customer
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Total
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Profit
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
                  <td colSpan={6}>
                    <EmptyState
                      icon={ShoppingCart}
                      title={orders.length === 0 ? 'No orders yet' : 'No matches'}
                      description={
                        orders.length === 0
                          ? 'Create your first order to get started.'
                          : 'Try adjusting your search or filters.'
                      }
                      action={
                        orders.length === 0
                          ? {
                              label: 'Create Order',
                              onClick: () => setShowForm(true),
                            }
                          : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const total = itemRevenue(order.items);
                  const profit = itemProfit(order.items);
                  return (
                    <tr
                      key={order.id}
                      className="border-b border-ink-100 hover:bg-ink-50/50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-ink-900">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-ink-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-ink-900">{order.customerName}</p>
                        <p className="text-sm text-ink-500">
                          {order.customerEmail}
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
                              : 'text-red-600'
                          }
                        >
                          $
                          {profit.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                          })}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="text-sm px-2 py-1 rounded border border-ink-200 bg-white"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setEditing(order)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDuplicate(order)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Duplicate
                        </button>
                        <button
                          onClick={() => setDeleteTarget(order)}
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
        title="Delete order"
        message={`Are you sure you want to delete order ${deleteTarget?.orderNumber}?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
