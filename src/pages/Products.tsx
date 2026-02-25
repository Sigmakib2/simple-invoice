import { useState, useMemo } from 'react';
import { Plus, Search, Pencil, Trash2, Package } from 'lucide-react';
import type { Product, ProductType } from '../types';
import { getProducts, saveProducts, generateId } from '../store';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';

const TYPE_OPTIONS: ProductType[] = ['product', 'service'];

export default function Products() {
  const [products, setProducts] = useState<Product[]>(() => getProducts());
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ProductType | ''>('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ProductType>('product');
  const [unitPrice, setUnitPrice] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const toast = useToast();

  const filtered = useMemo(() => {
    let list = products;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description?.toLowerCase().includes(q) ?? false)
      );
    }
    if (typeFilter) {
      list = list.filter((p) => p.type === typeFilter);
    }
    return list;
  }, [products, search, typeFilter]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setType('product');
    setUnitPrice('');
    setUnitCost('');
    setEditing(null);
    setShowForm(false);
    setErrors({});
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setName(p.name);
    setDescription(p.description ?? '');
    setType(p.type);
    setUnitPrice(String(p.unitPrice));
    setUnitCost(String(p.unitCost));
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(unitPrice) || 0;
    const cost = parseFloat(unitCost) || 0;
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (price < 0) errs.unitPrice = 'Price cannot be negative';
    if (cost < 0) errs.unitCost = 'Cost cannot be negative';
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.addToast('error', 'Please fix the form errors');
      return;
    }

    const productsList = getProducts();

    if (editing) {
      const updated = productsList.map((p) =>
        p.id === editing.id
          ? {
              ...p,
              name,
              description: description || undefined,
              type,
              unitPrice: price,
              unitCost: cost,
            }
          : p
      );
      saveProducts(updated);
      setProducts(updated);
      toast.addToast('success', 'Product updated');
    } else {
      const newProduct: Product = {
        id: generateId(),
        name,
        description: description || undefined,
        type,
        unitPrice: price,
        unitCost: cost,
      };
      saveProducts([...productsList, newProduct]);
      setProducts(getProducts());
      toast.addToast('success', 'Product added');
    }
    resetForm();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    saveProducts(products.filter((p) => p.id !== deleteTarget.id));
    setProducts(getProducts());
    setDeleteTarget(null);
    toast.addToast('success', 'Product deleted');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold text-2xl text-ink-900">
            Products & Services
          </h2>
          <p className="text-ink-500 mt-1">
            Add products or services with selling price and cost for profit
            tracking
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
          Add Product/Service
        </button>
      </div>

      {(showForm || editing) && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-lg mb-4">
            {editing ? 'Edit Product/Service' : 'Add Product/Service'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  placeholder="e.g. Widget A, Consulting Hour"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent ${
                    errors.name ? 'border-red-500' : 'border-ink-200'
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-red-600 mt-1">{errors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ProductType)}
                  className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
                >
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1">
                Description (optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description"
                className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1">
                  Selling Price ($)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={unitPrice}
                  onChange={(e) => {
                    setUnitPrice(e.target.value);
                    setErrors((p) => ({ ...p, unitPrice: '' }));
                  }}
                  placeholder="0.00"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent ${
                    errors.unitPrice ? 'border-red-500' : 'border-ink-200'
                  }`}
                />
                {errors.unitPrice && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.unitPrice}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700 mb-1">
                  Cost / Sourcing Cost ($)
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.01}
                  value={unitCost}
                  onChange={(e) => {
                    setUnitCost(e.target.value);
                    setErrors((p) => ({ ...p, unitCost: '' }));
                  }}
                  placeholder="0.00"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent ${
                    errors.unitCost ? 'border-red-500' : 'border-ink-200'
                  }`}
                />
                {errors.unitCost && (
                  <p className="text-xs text-red-600 mt-1">{errors.unitCost}</p>
                )}
                <p className="text-xs text-ink-500 mt-1">
                  Buying or sourcing cost per unit for profit calculation
                </p>
              </div>
            </div>
            {unitPrice && unitCost && (
              <p className="text-sm text-ink-600">
                Profit per unit: $
                {(
                  (parseFloat(unitPrice) || 0) - (parseFloat(unitCost) || 0)
                ).toFixed(2)}
              </p>
            )}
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
        <div className="p-4 border-b border-ink-200 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 border border-ink-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as ProductType | '')
            }
            className="px-4 py-2 border border-ink-200 rounded-lg text-sm bg-white"
          >
            <option value="">All types</option>
            {TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-200">
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Name
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Type
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Price
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Cost
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-ink-700">
                  Profit/Unit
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
                      icon={Package}
                      title={
                        products.length === 0
                          ? 'No products yet'
                          : 'No matches'
                      }
                      description={
                        products.length === 0
                          ? 'Add products or services to use in orders and invoices.'
                          : 'Try adjusting your search or filters.'
                      }
                      action={
                        products.length === 0
                          ? {
                              label: 'Add Product/Service',
                              onClick: () => setShowForm(true),
                            }
                          : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const profit = p.unitPrice - p.unitCost;
                  return (
                    <tr
                      key={p.id}
                      className="border-b border-ink-100 hover:bg-ink-50/50"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-ink-900">{p.name}</p>
                        {p.description && (
                          <p className="text-sm text-ink-500">
                            {p.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-ink-100 text-ink-700">
                          {p.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium">
                        $
                        {p.unitPrice.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-6 py-4 text-ink-600">
                        $
                        {p.unitCost.toLocaleString('en-US', {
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
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => openEdit(p)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-accent hover:underline mr-3"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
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
        title="Delete product"
        message={`Are you sure you want to delete ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
