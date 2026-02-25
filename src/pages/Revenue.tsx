import { useMemo } from 'react';
import { getInvoices } from '../store';
import { itemRevenue, itemCost, itemProfit } from '../utils';

export default function Revenue() {
  const invoices = getInvoices();

  const stats = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'paid');
    const totalRevenue = paid.reduce((sum, inv) => sum + itemRevenue(inv.items), 0);
    const totalCost = paid.reduce((sum, inv) => sum + itemCost(inv.items), 0);
    const totalProfit = paid.reduce((sum, inv) => sum + itemProfit(inv.items), 0);

    const pending = invoices.filter(
      (i) => i.status === 'sent' || i.status === 'overdue'
    );
    const pendingAmount = pending.reduce(
      (sum, inv) => sum + itemRevenue(inv.items),
      0
    );
    const pendingProfit = pending.reduce(
      (sum, inv) => sum + itemProfit(inv.items),
      0
    );

    const byMonth: Record<string, { revenue: number; cost: number; profit: number }> = {};
    paid.forEach((inv) => {
      if (!inv.paidAt) return;
      const month = inv.paidAt.slice(0, 7);
      const rev = itemRevenue(inv.items);
      const cost = itemCost(inv.items);
      const profit = itemProfit(inv.items);
      if (!byMonth[month]) byMonth[month] = { revenue: 0, cost: 0, profit: 0 };
      byMonth[month].revenue += rev;
      byMonth[month].cost += cost;
      byMonth[month].profit += profit;
    });

    const sortedMonths = Object.entries(byMonth).sort(
      ([a], [b]) => a.localeCompare(b)
    );
    const maxRevenue = Math.max(
      ...sortedMonths.map(([, v]) => v.revenue),
      1
    );

    return {
      totalRevenue,
      totalCost,
      totalProfit,
      pendingAmount,
      pendingProfit,
      paidCount: paid.length,
      pendingCount: pending.length,
      sortedMonths,
      maxRevenue,
    };
  }, [invoices]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display font-semibold text-2xl text-ink-900">Revenue</h2>
        <p className="text-ink-500 mt-1">Financial overview and trends</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Total Revenue</p>
          <p className="font-display font-semibold text-2xl text-emerald-accent mt-1">
            ${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">From {stats.paidCount} paid invoices</p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Total Cost</p>
          <p className="font-display font-semibold text-2xl text-ink-600 mt-1">
            ${stats.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">Sourcing/buying cost</p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Total Profit</p>
          <p className={`font-display font-semibold text-2xl mt-1 ${stats.totalProfit >= 0 ? 'text-emerald-accent' : 'text-red-600'}`}>
            ${stats.totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">Revenue − cost</p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Outstanding</p>
          <p className="font-display font-semibold text-2xl text-ink-900 mt-1">
            ${stats.pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-ink-400 mt-1">
            {stats.pendingCount} invoice{stats.pendingCount !== 1 ? 's' : ''} pending
          </p>
        </div>
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-500">Projected Profit</p>
          <p className={`font-display font-semibold text-2xl mt-1 ${(stats.totalProfit + stats.pendingProfit) >= 0 ? 'text-emerald-accent' : 'text-red-600'}`}>
            $
            {(stats.totalProfit + stats.pendingProfit).toLocaleString('en-US', {
              minimumFractionDigits: 2,
            })}
          </p>
          <p className="text-xs text-ink-400 mt-1">If all pending are paid</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-lg text-ink-900 mb-6">
          Revenue by Month
        </h3>
        {stats.sortedMonths.length === 0 ? (
          <p className="text-ink-500 py-8 text-center">
            No revenue data yet. Mark invoices as paid to see trends.
          </p>
        ) : (
          <div className="space-y-4">
            {stats.sortedMonths.map(([month, data]) => {
              const [year, m] = month.split('-');
              const monthName = new Date(parseInt(year), parseInt(m) - 1).toLocaleString(
                'en-US',
                { month: 'long', year: 'numeric' }
              );
              const pct = (data.revenue / stats.maxRevenue) * 100;
              return (
                <div key={month} className="flex items-center gap-4">
                  <div className="w-40 text-sm text-ink-600">{monthName}</div>
                  <div className="flex-1 h-8 bg-ink-100 rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-emerald-accent rounded-lg transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex gap-6 text-sm">
                    <span className="text-ink-900 font-medium w-20 text-right">
                      ${data.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-ink-500 w-16 text-right">
                      cost ${data.cost.toFixed(2)}
                    </span>
                    <span className={`w-20 text-right font-medium ${data.profit >= 0 ? 'text-emerald-accent' : 'text-red-600'}`}>
                      ${data.profit.toLocaleString('en-US', { minimumFractionDigits: 2 })} profit
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
