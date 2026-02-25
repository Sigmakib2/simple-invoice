import { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  FileSpreadsheet,
} from 'lucide-react';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  getBusinessSettings,
  saveBusinessSettings,
  downloadExport,
  importAllData,
  clearAllData,
  exportOrdersCsv,
  exportInvoicesCsv,
} from '../store';
import type { BusinessSettings } from '../store';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';

export default function Settings() {
  const [settings, setSettings] = useState<BusinessSettings>(() =>
    getBusinessSettings()
  );
  const [importMessage, setImportMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [clearConfirm, setClearConfirm] = useState('');
  const [showClearModal, setShowClearModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveBusinessSettings(settings);
    toast.addToast(
      'success',
      'Settings saved. Your invoices and prints will use this information.'
    );
  };

  const handleExport = () => {
    downloadExport();
    toast.addToast('success', 'Data exported');
  };

  const handleImportClick = () => {
    setImportMessage(null);
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImporting(true);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const result = importAllData(text);
      if (result.ok) {
        setImportMessage({ type: 'ok', text: 'Data imported. Reloading...' });
        toast.addToast('success', 'Data imported');
        window.location.reload();
      } else {
        setImportMessage({ type: 'err', text: result.error });
        toast.addToast('error', result.error);
        setImporting(false);
      }
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    if (clearConfirm !== 'DELETE') return;
    clearAllData();
    setClearConfirm('');
    setShowClearModal(false);
    toast.addToast('success', 'All data cleared');
    window.location.reload();
  };

  const handleExportOrdersCsv = () => {
    exportOrdersCsv();
    toast.addToast('success', 'Orders exported to CSV');
  };

  const handleExportInvoicesCsv = () => {
    exportInvoicesCsv();
    toast.addToast('success', 'Invoices exported to CSV');
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display font-semibold text-2xl text-ink-900">
          Business Settings
        </h2>
        <p className="text-ink-500 mt-1">
          Configure your business details for invoices and prints
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Business Name
          </label>
          <input
            type="text"
            value={settings.name}
            onChange={(e) =>
              setSettings((s) => ({ ...s, name: e.target.value }))
            }
            placeholder="Your Business Name"
            className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Logo URL
          </label>
          <input
            type="url"
            value={settings.logoUrl ?? ''}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                logoUrl: e.target.value || undefined,
              }))
            }
            placeholder="https://example.com/logo.png"
            className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
          />
          <p className="text-xs text-ink-500 mt-1">
            URL to your logo image. Leave empty to use the default.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700 mb-1">
            Address
          </label>
          <textarea
            value={settings.address ?? ''}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                address: e.target.value || undefined,
              }))
            }
            rows={2}
            placeholder="Street, city, postal code"
            className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">
              Currency
            </label>
            <input
              type="text"
              value={settings.currency ?? 'TK'}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  currency: e.target.value || 'TK',
                }))
              }
              placeholder="e.g. TK, ৳, €, £"
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">
              Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step={0.01}
              value={settings.taxRate ?? 0}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  taxRate: parseFloat(e.target.value) || 0,
                }))
              }
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={settings.phone ?? ''}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  phone: e.target.value || undefined,
                }))
              }
              placeholder="Optional"
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={settings.email ?? ''}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  email: e.target.value || undefined,
                }))
              }
              placeholder="Optional"
              className="w-full px-4 py-2 border border-ink-200 rounded-lg focus:ring-2 focus:ring-emerald-accent focus:border-emerald-accent"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600"
        >
          Save Settings
        </button>
      </form>

      <div className="border-t border-ink-200 pt-8 mt-12">
        <h2 className="font-display font-semibold text-2xl text-ink-900">
          Data
        </h2>
        <p className="text-ink-500 mt-1 mb-2">
          Export, import, or clear all data to use this app across devices
        </p>
        <div className="flex items-start gap-3 p-4 mb-6 rounded-lg bg-amber-50 border border-amber-200">
          <p className="text-sm text-amber-800">
            <strong>Reminder:</strong> Export your data regularly (e.g. weekly) to
            backup your work and easily move it between devices.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-accent text-white rounded-lg font-medium hover:bg-emerald-600"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleExportOrdersCsv}
            className="inline-flex items-center gap-2 px-4 py-2 border border-ink-300 text-ink-700 rounded-lg font-medium hover:bg-ink-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Orders CSV
          </button>
          <button
            type="button"
            onClick={handleExportInvoicesCsv}
            className="inline-flex items-center gap-2 px-4 py-2 border border-ink-300 text-ink-700 rounded-lg font-medium hover:bg-ink-50"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Invoices CSV
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleImportClick}
            disabled={importing}
            className="inline-flex items-center gap-2 px-4 py-2 border border-ink-300 text-ink-700 rounded-lg font-medium hover:bg-ink-50 disabled:opacity-50"
          >
            {importing ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {importing ? 'Importing...' : 'Import data'}
          </button>
        </div>
        {importMessage && (
          <p
            className={`mt-3 text-sm ${importMessage.type === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}
          >
            {importMessage.text}
          </p>
        )}
        <div className="mt-8 p-4 bg-red-50 rounded-lg border border-red-200">
          <h3 className="font-medium text-ink-800 mb-2">Clear all data</h3>
          <p className="text-sm text-ink-600 mb-3">
            Permanently delete all orders, invoices, products, customers, and
            settings. This cannot be undone.
          </p>
          <button
            type="button"
            onClick={() => setShowClearModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
          >
            <Trash2 className="w-4 h-4" />
            Clear database
          </button>
        </div>
      </div>

      <ConfirmModal
        open={showClearModal}
        title="Clear all data"
        message="This will permanently delete all orders, invoices, products, customers, and settings."
        confirmLabel="Clear everything"
        confirmValue="DELETE"
        variant="danger"
        onConfirm={handleClear}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
}
