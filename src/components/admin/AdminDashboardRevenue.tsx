import type { AdminStatsDTO } from "@/lib/services/stats.service";

interface AdminDashboardRevenueProps {
  revenue: AdminStatsDTO["revenue"];
}

/**
 * Revenue ledger cards & 7-day visual chart (driven by RevenueEntry SALE/REFUND entries).
 */
export default function AdminDashboardRevenue({
  revenue,
}: AdminDashboardRevenueProps) {
  const maxAbs = Math.max(
    1,
    ...revenue.last7Days.map((day) => Math.abs(day.amount))
  );

  const cards = [
    { label: "Today's Revenue", value: revenue.today },
    { label: "Yesterday's Revenue", value: revenue.yesterday },
    { label: "This Week (Mon–Now)", value: revenue.thisWeek },
    { label: "Last Week (Mon–Sun)", value: revenue.lastWeek },
    { label: "This Month", value: revenue.thisMonth },
    { label: "Total Net Revenue", value: revenue.total },
  ] as const;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold">Revenue Ledger (COD Sales &amp; Refunds)</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Calculated from MongoDB <code className="font-mono">RevenueEntry</code> records
          (+SALE on Delivered, &minus;REFUND on Returned).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {card.label}
            </p>
            <p
              className={`mt-2 font-mono text-2xl font-bold ${
                card.value < 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-slate-900 dark:text-white"
              }`}
            >
              ${card.value.toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <h3 className="text-sm font-semibold">Last 7 Days Net Revenue</h3>
        <div className="mt-4 grid grid-cols-7 items-end gap-3 pt-4">
          {revenue.last7Days.map((day) => {
            const heightPct = Math.max(
              6,
              Math.round((Math.abs(day.amount) / maxAbs) * 100)
            );
            const isNegative = day.amount < 0;
            return (
              <div key={day.date} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[11px] text-slate-500">
                  ${day.amount}
                </span>
                <div className="flex h-28 w-full items-end justify-center rounded bg-slate-100 p-1 dark:bg-slate-900">
                  <div
                    className={`w-full rounded ${
                      isNegative ? "bg-rose-500" : "bg-indigo-600"
                    }`}
                    style={{ height: `${day.amount === 0 ? 4 : heightPct}%` }}
                  />
                </div>
                <span className="text-[11px] text-slate-500">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
