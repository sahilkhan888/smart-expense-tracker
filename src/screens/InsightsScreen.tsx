import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../state/store';
import { CATEGORIES, CATEGORY_LIST } from '../lib/categories';
import {
  formatRupees,
  formatRupeesAbs,
  monthKey,
  previousMonthKey,
  startOfDay,
} from '../lib/format';
import type { Category } from '../types';

export default function InsightsScreen() {
  const { state, totalForMonth } = useApp();
  const now = new Date();
  const mk = monthKey(now);
  const monthTotal = totalForMonth(mk);
  const prev = totalForMonth(previousMonthKey(mk));
  const diff = monthTotal - prev;

  const monthTxns = useMemo(
    () => state.transactions.filter((t) => monthKey(t.date) === mk),
    [state.transactions, mk]
  );

  const byCategory = useMemo(() => {
    const totals = {} as Record<Category, number>;
    for (const c of CATEGORY_LIST) totals[c.id] = 0;
    for (const t of monthTxns) totals[t.category] += t.amount;
    return CATEGORY_LIST
      .map((c) => ({
        id: c.id,
        name: c.label,
        value: Math.round(totals[c.id]),
        color: c.color,
      }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [monthTxns]);

  const last7 = useMemo(() => {
    const days: { day: string; amount: number; date: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = startOfDay(new Date());
      d.setDate(d.getDate() - i);
      days.push({
        day: d.toLocaleString('en-IN', { weekday: 'short' }).slice(0, 1),
        date: d.getTime(),
        amount: 0,
      });
    }
    for (const t of state.transactions) {
      const day = startOfDay(new Date(t.date)).getTime();
      const slot = days.find((d) => d.date === day);
      if (slot) slot.amount += t.amount;
    }
    return days.map((d) => ({ ...d, amount: Math.round(d.amount) }));
  }, [state.transactions]);

  return (
    <div className="px-4 pt-6 pb-32 space-y-4 animate-fade-in">
      <h1 className="text-xl font-semibold text-ink-900">Insights</h1>

      <div className="bg-white rounded-3xl shadow-soft border border-ink-100 p-5">
        <p className="text-xs uppercase tracking-wide text-ink-500">This month</p>
        <div className="text-3xl font-semibold text-ink-900 mt-1">{formatRupees(monthTotal)}</div>
        {prev > 0 && (
          <div
            className={[
              'mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
              diff < 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700',
            ].join(' ')}
          >
            {diff < 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
            {formatRupeesAbs(diff)} {diff < 0 ? 'less' : 'more'} vs last month
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-soft border border-ink-100 p-5">
        <h2 className="text-sm font-semibold text-ink-900 mb-2">By category</h2>
        {byCategory.length === 0 ? (
          <p className="text-sm text-ink-500 py-6 text-center">
            No spending logged this month yet.
          </p>
        ) : (
          <>
            <div className="h-48 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {byCategory.map((d) => (
                      <Cell key={d.id} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => formatRupees(v)}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-2">
              {byCategory.slice(0, 5).map((d) => {
                const meta = CATEGORIES[d.id];
                const pct = monthTotal > 0 ? Math.round((d.value / monthTotal) * 100) : 0;
                return (
                  <li key={d.id} className="flex items-center gap-3">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: meta.color }}
                    />
                    <span className="flex-1 text-sm text-ink-700">{meta.label}</span>
                    <span className="text-xs text-ink-500 w-10 text-right">{pct}%</span>
                    <span className="text-sm font-semibold text-ink-900 tabular-nums w-20 text-right">
                      {formatRupees(d.value)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-soft border border-ink-100 p-5">
        <h2 className="text-sm font-semibold text-ink-900 mb-2">Last 7 days</h2>
        <div className="h-40 -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last7} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis hide />
              <Tooltip
                formatter={(v: number) => formatRupees(v)}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                cursor={{ fill: '#f1f5f9' }}
              />
              <Bar dataKey="amount" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
