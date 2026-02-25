import type { Invoice, Order } from '../types';
import type { BusinessSettings } from '../store';
import { itemRevenue } from '../utils';

const DEFAULT_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
  <rect width="80" height="80" fill="#374151"/>
  <text x="40" y="32" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="white" text-anchor="middle">INV</text>
  <text x="40" y="52" font-family="Arial,sans-serif" font-size="10" fill="white" text-anchor="middle">OICE</text>
  <path d="M20 62 L40 72 L60 62 L60 58 L40 68 L20 58 Z" fill="none" stroke="white" stroke-width="1.5"/>
</svg>`;

function getLogoDataUrl(logoUrl?: string): string {
  if (logoUrl) return logoUrl;
  try {
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(DEFAULT_LOGO_SVG)));
  } catch {
    return '';
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMoney(amount: number, currency: string): string {
  const formatted = amount.toLocaleString('en-US', { minimumFractionDigits: 2 });
  return currency === 'TK' || currency === '৳' ? `${formatted} ${currency}` : `${currency}${formatted}`;
}

export function buildInvoiceHtml(
  invoice: Invoice,
  business: BusinessSettings,
  forPdf = false,
  linkedOrder?: Order | null
): string {
  const subtotal = itemRevenue(invoice.items);
  const taxRate = business.taxRate ?? 0;
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount;
  const currency = business.currency ?? 'TK';
  const logoUrl = getLogoDataUrl(business.logoUrl);

  const customerPhone = invoice.customerPhone || linkedOrder?.customerPhone || '';
  const customerAddress = invoice.customerAddress || linkedOrder?.customerAddress || '';

  const itemsHtml = invoice.items
    .map(
      (item, i) => `
    <tr>
      <td class="sl">${i + 1}</td>
      <td class="desc">${escapeHtml(item.description)}</td>
      <td class="num">${item.unitPrice.toFixed(2)}</td>
      <td class="num qty">${item.quantity}</td>
      <td class="num amt">${formatMoney(item.quantity * item.unitPrice, currency)}</td>
    </tr>`
    )
    .join('');

  const watermarkHtml = logoUrl
    ? `<div class="watermark"><img src="${escapeHtml(logoUrl)}" alt="" /></div>`
    : '';

  const printStyles = forPdf ? '' : `
    @media print {
      body { padding: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .no-print { display: none !important; }
    }`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice ${escapeHtml(invoice.invoiceNumber)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #1f2937;
      padding: 20px 24px;
      max-width: 595px;
      margin: 0 auto;
      background: #fff;
      font-size: 13px;
      line-height: 1.5;
    }
    .invoice-container { position: relative; background: #fff; width: 100%; }
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      margin-top: -100px;
      margin-left: -100px;
      width: 200px;
      height: 200px;
      opacity: 0.05;
      pointer-events: none;
      z-index: 0;
      text-align: center;
    }
    .watermark img { width: 200px; height: 200px; display: block; }
    .content { position: relative; z-index: 1; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0;
      position: relative;
    }
    .company-info {
      flex: 1;
    }
    .company-info h1 {
      font-size: 22px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 6px;
    }
    .company-info .address {
      font-size: 12px;
      color: #4b5563;
      margin-bottom: 4px;
    }
    .company-info .phone {
      font-size: 12px;
      color: #4b5563;
    }
    .logo-box {
      width: 80px;
      height: 80px;
      background: #374151;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .logo-box img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .diagonal-stripe {
      height: 6px;
      background: #374151;
      margin-top: 12px;
      width: 100%;
    }
    .header-wrap { position: relative; padding-bottom: 16px; margin-bottom: 24px; }
    .details-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      gap: 24px;
    }
    .invoice-to {
      flex: 1;
    }
    .invoice-to .label {
      font-size: 12px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 8px;
    }
    .invoice-to .name { font-size: 13px; font-weight: 600; color: #111827; margin-bottom: 4px; }
    .invoice-to .addr, .invoice-to .phone { font-size: 12px; color: #4b5563; margin: 2px 0; }
    .invoice-meta {
      text-align: right;
      min-width: 140px;
    }
    .invoice-meta .row {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-bottom: 6px;
    }
    .invoice-meta .label { font-weight: 700; font-size: 12px; color: #111827; min-width: 60px; }
    .invoice-meta .value { font-size: 12px; color: #4b5563; text-align: right; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 0;
    }
    thead th {
      text-align: left;
      padding: 10px 8px;
      font-size: 11px;
      font-weight: 700;
      color: #111827;
      border-bottom: 2px solid #111827;
    }
    thead th.sl, thead th.qty { text-align: center; }
    thead th.num { text-align: right; }
    tbody td {
      padding: 10px 8px;
      border-bottom: 1px solid #e5e7eb;
      font-size: 12px;
      color: #374151;
    }
    tbody td.sl, tbody td.qty { text-align: center; }
    tbody td.num { text-align: right; }
    tbody td.amt { font-weight: 600; color: #111827; }
    .summary {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
    }
    .summary-inner {
      max-width: 220px;
      width: 100%;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 0;
      font-size: 12px;
    }
    .summary-row .label { font-weight: 700; color: #111827; }
    .summary-row .value { color: #4b5563; text-align: right; }
    .summary-row.total .label { font-size: 14px; }
    .summary-row.total .value { font-size: 14px; font-weight: 700; color: #111827; }
    .footer-row {
      margin-top: 40px;
      padding-top: 24px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
    .footer-row .thanks { font-size: 12px; color: #6b7280; }
    .footer-row .signature { text-align: right; }
    .footer-row .signature .label { font-size: 11px; font-weight: 700; color: #111827; }
    .footer-row .signature .line {
      margin-top: 40px;
      padding-top: 4px;
      border-top: 1px solid #111827;
      width: 80px;
      margin-left: auto;
    }
    .notes-section { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb; }
    .notes-section .label { font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase; margin-bottom: 6px; }
    .notes-section p { font-size: 12px; color: #4b5563; }
    .paid-badge {
      margin-top: 12px;
      display: inline-block;
      padding: 6px 12px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      font-size: 11px;
      font-weight: 600;
      color: #15803d;
    }
    ${printStyles}
  </style>
</head>
<body>
  <div class="invoice-container">
    ${watermarkHtml}
    <div class="content">
      <div class="header-wrap">
        <div class="header">
          <div class="company-info">
            <h1>${escapeHtml(business.name)}</h1>
            ${business.address ? `<div class="address">Address: ${escapeHtml(business.address)}</div>` : ''}
            ${business.phone ? `<div class="phone">Phone: ${escapeHtml(business.phone)}</div>` : ''}
          </div>
          <div class="logo-box">
            <img src="${escapeHtml(logoUrl)}" alt="Logo" />
          </div>
        </div>
        <div class="diagonal-stripe"></div>
      </div>

      <div class="details-row">
        <div class="invoice-to">
          <div class="label">Invoice to:</div>
          <div class="name">${escapeHtml(invoice.customerName)}</div>
          <div class="addr">Email: ${invoice.customerEmail ? escapeHtml(invoice.customerEmail) : '—'}</div>
          <div class="phone">Phone: ${customerPhone ? escapeHtml(customerPhone) : '—'}</div>
          <div class="addr">Address: ${customerAddress ? escapeHtml(customerAddress) : '—'}</div>
        </div>
        <div class="invoice-meta">
          <div class="row">
            <span class="label">Invoice#</span>
            <span class="value">${escapeHtml(invoice.invoiceNumber)}</span>
          </div>
          <div class="row">
            <span class="label">Date:</span>
            <span class="value">${new Date(invoice.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th class="sl">SL.</th>
            <th>Item Description</th>
            <th class="num">Price</th>
            <th class="qty">Qty.</th>
            <th class="num">Total</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>

      <div class="summary">
        <div class="summary-inner">
          <div class="summary-row">
            <span class="label">Sub Total:</span>
            <span class="value">${formatMoney(subtotal, currency)}</span>
          </div>
          <div class="summary-row">
            <span class="label">Tax:</span>
            <span class="value">${taxRate.toFixed(2)}% ${taxAmount > 0 ? `(${formatMoney(taxAmount, currency)})` : ''}</span>
          </div>
          <div class="summary-row total">
            <span class="label">Total:</span>
            <span class="value">${formatMoney(total, currency)}</span>
          </div>
        </div>
      </div>

      <div class="footer-row">
        <div class="thanks">Thank you for your business</div>
        <div class="signature">
          <div class="line"></div>
          <div class="label">Authorised Sign</div>
        </div>
      </div>

      ${invoice.notes || (invoice.status === 'paid' && invoice.paidAt) ? `
      <div class="notes-section">
        ${invoice.notes ? `<div class="label">Notes</div><p>${escapeHtml(invoice.notes)}</p>` : ''}
        ${invoice.status === 'paid' && invoice.paidAt ? `<span class="paid-badge">Paid on ${new Date(invoice.paidAt).toLocaleDateString()}</span>` : ''}
      </div>` : ''}
    </div>
  </div>
</body>
</html>`;
}
