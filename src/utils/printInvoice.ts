import type { Invoice } from '../types';
import { getBusinessSettings, getOrders } from '../store';
import { buildInvoiceHtml } from './invoiceTemplate';

export function printInvoice(invoice: Invoice): void {
  const business = getBusinessSettings();
  const linkedOrder = invoice.orderId
    ? getOrders().find((o) => o.id === invoice.orderId)
    : null;
  const enrichedInvoice: Invoice = {
    ...invoice,
    customerPhone: invoice.customerPhone || linkedOrder?.customerPhone || '',
    customerAddress: invoice.customerAddress || linkedOrder?.customerAddress || '',
  };
  const html = buildInvoiceHtml(enrichedInvoice, business, false, linkedOrder);

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow pop-ups to print the invoice.');
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.onload = () => {
    printWindow.print();
    printWindow.onafterprint = () => printWindow.close();
  };
  if (printWindow.document.readyState === 'complete') {
    printWindow.print();
    printWindow.onafterprint = () => printWindow.close();
  }
}
