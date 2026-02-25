# Simple Invoice

**by [sigmakib](https://github.com/Sigmakib2)**

A lightweight web app for tracking orders, invoices, revenue, and customers. No backend required—everything runs in your browser with localStorage.

[![GitHub](https://img.shields.io/badge/GitHub-Sigmakib2%2Fsimple--invoice-181717?logo=github)](https://github.com/Sigmakib2/simple-invoice)

---

## Features

| Feature | Description |
|--------|-------------|
| **Dashboard** | Overview of revenue, profit, pending amounts, and recent activity |
| **Products & Services** | Catalog with selling price, cost, and profit per unit |
| **Orders** | Create orders with line items, customer details, status tracking |
| **Invoices** | Generate invoices from orders, print, track payment status |
| **Revenue** | Financial overview, monthly trends, outstanding amounts |
| **Customers** | Reusable contacts for quick order and invoice creation |
| **Settings** | Business details, logo, currency, tax rate |

### Data & Backup

- **Export** – JSON backup (full data) and CSV (orders/invoices)
- **Import** – Restore from a previous backup
- **Clear** – Reset all data (with confirmation)
- **Reminder** – Prompts to export regularly for backup

### PWA

Install as an app on your device for offline access and quick launch.

---

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** – Fast build tool
- **Tailwind CSS** – Styling
- **Lucide React** – Icons
- **localStorage** – Data persistence (no server needed)

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install & Run

```bash
# Clone the repo
git clone https://github.com/Sigmakib2/simple-invoice.git
cd simple-invoice

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

The `dist/` folder contains the static files. Deploy to any static host (Vercel, Netlify, GitHub Pages, etc.).

---

## Data Storage

All data is stored in your browser's **localStorage**. No backend, database, or API keys are required.

- Data persists on the same device and browser
- Use **Export** in Settings to backup or move data to another device
- Use **Import** to restore from a backup file

---

## Project Structure

```
src/
├── components/     # Reusable UI (Toast, Modal, EmptyState, etc.)
├── pages/          # Dashboard, Orders, Invoices, Products, Customers, Revenue, Settings
├── utils/          # Invoice template, print, helpers
├── store.ts        # Data layer (localStorage)
├── types.ts        # TypeScript types
└── App.tsx         # Main app & routing
```

---

## License

MIT
