import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, X } from 'lucide-react';
import {
  getLastExportDate,
  getReminderDismissedAt,
  setReminderDismissed,
} from '../store';

const REMINDER_DAYS = 7;

function shouldShowReminder(): boolean {
  const dismissedAt = getReminderDismissedAt();
  if (dismissedAt) {
    const daysSinceDismiss =
      (Date.now() - new Date(dismissedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceDismiss < REMINDER_DAYS) return false;
  }
  const lastExport = getLastExportDate();
  if (!lastExport) return true;
  const daysSinceExport =
    (Date.now() - new Date(lastExport).getTime()) / (1000 * 60 * 60 * 24);
  return daysSinceExport >= REMINDER_DAYS;
}

export function BackupReminder() {
  const [dismissed, setDismissed] = useState(false);
  const show = !dismissed && shouldShowReminder();

  const handleDismiss = () => {
    setReminderDismissed();
    setDismissed(true);
  };

  if (!show) return null;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 p-4 mb-6 rounded-lg bg-amber-50 border border-amber-200"
    >
      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-amber-900">
          Export your data regularly
        </p>
        <p className="text-sm text-amber-800 mt-0.5">
          Backup your orders, invoices, and settings on a regular basis to avoid
          data loss and to use them across devices.
        </p>
        <Link
          to="/settings"
          className="inline-block mt-2 text-sm font-medium text-amber-700 hover:text-amber-900 underline"
        >
          Go to Settings → Export data
        </Link>
      </div>
      <button
        onClick={handleDismiss}
        className="p-1 text-amber-600 hover:text-amber-800 rounded"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
