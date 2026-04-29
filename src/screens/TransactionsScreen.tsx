import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import TransactionRow from '../components/TransactionRow';
import { CATEGORY_LIST } from '../lib/categories';
import { useApp } from '../state/store';
import { formatDayHeader, startOfDay } from '../lib/format';
import type { Category, Transaction } from '../types';

interface Props {
  onEditTxn: (txn: Transaction) => void;
}

export default function TransactionsScreen({ onEditTxn }: Props) {
  const { state } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Category | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.transactions
      .filter((t) => (filter === 'all' ? true : t.category === filter))
      .filter((t) => {
        if (!q) return true;
        return (
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [state.transactions, query, filter]);

  // Group by day
  const groups = useMemo(() => {
    const map = new Map<number, Transaction[]>();
    for (const t of filtered) {
      const key = startOfDay(new Date(t.date)).getTime();
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  return (
    <div className="px-4 pt-6 pb-32 animate-fade-in">
      <h1 className="text-xl font-semibold text-ink-900 mb-3">Transactions</h1>

      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search description or category"
          className="w-full bg-white border border-ink-200 rounded-2xl pl-9 pr-9 py-2.5 text-sm placeholder-ink-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full hover:bg-ink-100 flex items-center justify-center text-ink-400"
            aria-label="Clear"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 mb-2">
        <button
          onClick={() => setFilter('all')}
          className={[
            'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium',
            filter === 'all' ? 'bg-brand-700 text-white' : 'bg-white text-ink-700 border border-ink-200',
          ].join(' ')}
        >
          All
        </button>
        {CATEGORY_LIST.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={[
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium',
                active ? `${c.bg} ${c.fg}` : 'bg-white text-ink-700 border border-ink-200',
              ].join(' ')}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {groups.length === 0 ? (
        <p className="text-sm text-ink-500 py-12 text-center">
          {state.transactions.length === 0
            ? 'No expenses yet — tap the mic to add one.'
            : 'No matches.'}
        </p>
      ) : (
        <div className="space-y-4">
          {groups.map(([dayMs, items]) => (
            <section key={dayMs}>
              <h3 className="text-xs uppercase tracking-wide text-ink-500 px-1 mb-1">
                {formatDayHeader(new Date(dayMs).toISOString())}
              </h3>
              <ul className="bg-white rounded-2xl shadow-soft border border-ink-100 px-3 divide-y divide-ink-100">
                {items.map((t) => (
                  <li key={t.id}>
                    <TransactionRow txn={t} onClick={() => onEditTxn(t)} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
