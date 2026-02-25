import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, ShoppingCart, FileText } from 'lucide-react';
import { getOrders, getInvoices } from '../store';
import { BackupReminder } from '../components/BackupReminder';
import { itemRevenue, itemProfit } from '../utils';
import { OrderStatusBadge } from '../components/StatusBadge';
import { InvoiceStatusBadge } from '../components/StatusBadge';

export default function Dashboard() {
  const orders = getOrders();
  const invoices = getInvoices();

  const paidInvoices = invoices.filter((i) => i.status === 'paid');
  const totalRevenue = paidInvoices.reduce(
    (sum, inv) => sum + itemRevenue(inv.items),
    0
  );
  const totalProfit = paidInvoices.reduce(
    (sum, inv) => sum + itemProfit(inv.items),
    0
  );

  const pendingAmount = invoices
    .filter((i) => i.status === 'sent' || i.status === 'overdue')
    .reduce((sum, inv) => sum + itemRevenue(inv.items), 0);

  const recentOrders = [...orders].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 5);

  const recentInvoices = [...invoices].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ).slice(0, 5);

  const chartData = useMemo(() => {
    const byMonth: Record<
      string,
      { revenue: number; orders: number; invoices: number }
    > = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      byMonth[key] = { revenue: 0, orders: 0, invoices: 0 };
    }
    paidInvoices.forEach((inv) => {
      if (!inv.paidAt) return;
      const month = inv.paidAt.slice(0, 7);
      if (!byMonth[month]) byMonth[month] = { revenue: 0, orders: 0, invoices: 0 };
      byMonth[month].revenue += itemRevenue(inv.items);
      byMonth[month].invoices += 1;
    });
    orders.forEach((o) => {
      const month = o.createdAt.slice(0, 7);
      if (!byMonth[month]) byMonth[month] = { revenue: 0, orders: 0, invoices: 0 };
      byMonth[month].orders += 1;
    });
    return Object.entries(byMonth).sort(([a], [b]) => a.localeCompare(b));
  }, [orders, paidInvoices]);

  const maxRevenue = Math.max(
    ...chartData.map(([, v]) => v.revenue),
    1
  );
  const maxOrders = Math.max(...chartData.map(([, v]) => v.orders), 1);

  return (
    <div className="space-y-8">
      <BackupReminder />
      <div>
        <h2 className="font-display font-semibold text-2xl text-ink-900">
          Dashboard
        </h2>
        <p className="text-ink-500 mt-1">
          Overview of your orders, invoices, and revenue
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Total Revenue</p>
          <p className="font-display font-semibold text-2xl text-emerald-accent mt-1">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">From paid invoices</p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Total Profit</p>
          <p
            className={`font-display font-semibold text-2xl mt-1 ${totalProfit >= 0 ? 'text-emerald-accent' : 'text-red-600'}`}
          >
            $
            {totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">Revenue − sourcing cost</p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Pending Amount</p>
          <p className="font-display font-semibold text-2xl text-ink-900 mt-1">
            $
            {pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">Outstanding invoices</p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Total Orders</p>
          <p className="font-display font-semibold text-2xl text-ink-900 mt-1">
            {orders.length}
          </p>
          <p className="text-xs text-ink-400 mt-1">
            {orders.filter((o) => o.status === 'pending').length} pending
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-lg text-ink-900 mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Revenue & Orders Over Time
        </h3>
        {chartData.length === 0 ? (
          <p className="text-ink-500 py-8 text-center">
            No data yet. Create orders and mark invoices as paid to see trends.
          </p>
        ) : (
          <div className="space-y-4">
            {chartData.map(([month, data]) => {
              const [year, m] = month.split('-');
              const monthName = new Date(
                parseInt(year),
                parseInt(m) - 1
              ).toLocaleString('en-US', {
                month: 'short',
                year: 'numeric',
              });
              const revPct = (data.revenue / maxRevenue) * 100;
              const ordPct = (data.orders / maxOrders) * 100;
              return (
                <div
                  key={month}
                  className="flex items-center gap-4 flex-wrap"
                >
                  <div className="w-28 text-sm text-ink-600 shrink-0">
                    {monthName}
                  </div>
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-500 w-12">Rev</span>
                      <div className="flex-1 h-6 bg-ink-100 rounded overflow-hidden">
                        <div
                          className="h-full bg-emerald-accent rounded transition-all"
                          style={{ width: `${revPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-16 text-right">
                        ${data.revenue.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-500 w-12">Ord</span>
                      <div className="flex-1 h-4 bg-ink-50 rounded overflow-hidden">
                        <div
                          className="h-full bg-ink-300 rounded transition-all"
                          style={{ width: `${ordPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium w-16 text-right">
                        {data.orders} orders
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-ink-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-ink-200 flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Recent Orders
            </h3>
            <Link
              to="/orders"
              className="text-sm font-medium text-emerald-accent hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-ink-100">
            {recentOrders.length === 0 ? (
              <p className="px-6 py-8 text-ink-500 text-center">
                No orders yet
              </p>
            ) : (
              recentOrders.map((order) => (
                <Link
                  key={order.id}
                  to="/orders"
                  className="block px-6 py-4 hover:bg-ink-50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-ink-900">
                        {order.orderNumber}
                      </p>
                      <p className="text-sm text-ink-500">
                        {order.customerName}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-ink-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-ink-200 flex items-center justify-between">
            <h3 className="font-display font-semibold text-ink-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Recent Invoices
            </h3>
            <Link
              to="/invoices"
              className="text-sm font-medium text-emerald-accent hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-ink-100">
            {recentInvoices.length === 0 ? (
              <p className="px-6 py-8 text-ink-500 text-center">
                No invoices yet
              </p>
            ) : (
              recentInvoices.map((inv) => {
                const total = itemRevenue(inv.items);
                const profit = itemProfit(inv.items);
                return (
                  <Link
                    key={inv.id}
                    to="/invoices"
                    className="block px-6 py-4 hover:bg-ink-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-ink-900">
                          {inv.invoiceNumber}
                        </p>
                        <p className="text-sm text-ink-500">
                          {inv.customerName}
                        </p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1">
                        <p className="font-medium text-ink-900">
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
                        <InvoiceStatusBadge status={inv.status} />
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
