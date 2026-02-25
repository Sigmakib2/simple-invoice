import { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
} from 'lucide-react';
import type { Customer } from '../types';
import { getCustomers, saveCustomers, generateId } from '../store';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>(() => getCustomers());
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const toast = useToast();

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone?.toLowerCase().includes(q) ?? false)
    );
  }, [customers, search]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setEditing(null);
    setShowForm(false);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setEmail(c.email);
    setPhone(c.phone ?? '');
    setAddress(c.address ?? '');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.addToast('error', 'Name and email are required');
      return;
    }
    const list = getCustomers();
    if (editing) {
      const updated = list.map((c) =>
        c.id === editing.id
          ? {
              ...c,
              name: name.trim(),
              email: email.trim(),
              phone: phone.trim() || undefined,
              address: address.trim() || undefined,
            }
          : c
      );
      saveCustomers(updated);
      setCustomers(updated);
      toast.addToast('success', 'Customer updated');
    } else {
      const newCustomer: Customer = {
        id: generateId(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
      };
      saveCustomers([...list, newCustomer]);
      setCustomers(getCustomers());
      toast.addToast('success', 'Customer added');
    }
    resetForm();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const updated = customers.filter((c) => c.id !== deleteTarget.id);
    saveCustomers(updated);
    setCustomers(updated);
    setDeleteTarget(null);
    toast.addToast('success', 'Customer deleted');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold text-2xl text-ink-900">
            Customers
          </h2>
          <p className="text-ink-500 mt-1">
            Manage reusable customer contacts for orders and invoices
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {(showForm || editing) && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-lg mb-4">
            {editing ? 'Edit Customer' : 'Add Customer'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Customer name"
                className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent invalid:border-red-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="email@example.com"
                className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent invalid:border-red-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional"
                className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Address
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={2}
                placeholder="Optional"
                className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600"
              >
                {editing ? 'Update' : 'Add'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-ink-200 rounded-lg font-medium text-ink-700 hover:bg-ink-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-ink-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-ink-200">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full pl-9 pr-4 py-2 border border-ink-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title={customers.length === 0 ? 'No customers yet' : 'No matches'}
              description={
                customers.length === 0
                  ? 'Add customers to quickly fill order and invoice forms.'
                  : 'Try a different search term.'
              }
              action={
                customers.length === 0
                  ? { label: 'Add Customer', onClick: () => setShowForm(true) }
                  : undefined
              }
            />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-ink-50 border-b border-ink-200">
                  <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                    Name
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                    Email
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                    Phone
                  </th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                    Address
                  </th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-ink-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-ink-100 hover:bg-ink-50/50"
                  >
                    <td className="px-6 py-4 font-medium text-ink-900">
                      {c.name}
                    </td>
                    <td className="px-6 py-4 text-ink-600">{c.email}</td>
                    <td className="px-6 py-4 text-ink-600">
                      {c.phone ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-ink-600 max-w-[200px] truncate">
                      {c.address ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => openEdit(c)}
                        className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(c)}
                        className="inline-flex items-center gap-1 text-sm text-red-600 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete customer"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This won't affect existing orders or invoices.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
