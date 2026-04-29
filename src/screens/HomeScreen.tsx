import { ChevronRight } from 'lucide-react';
import BudgetCard from '../components/BudgetCard';
import DidYouKnowCard from '../components/DidYouKnowCard';
import TransactionRow from '../components/TransactionRow';
import { useApp } from '../state/store';
import type { Transaction } from '../types';

interface Props {
  onSeeAll: () => void;
  onEditTxn: (txn: Transaction) => void;
}

export default function HomeScreen({ onSeeAll, onEditTxn }: Props) {
  const { state } = useApp();
  const recent = [...state.transactions]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 5);

  const greetingName = ''; // intentionally blank — keeps hero quiet

  return (
    <div className="px-4 pt-6 pb-32 space-y-4 animate-fade-in">
      <header className="px-1">
        <p className="text-xs uppercase tracking-wide text-ink-500">
          {new Date().toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
        </p>
        <h1 className="text-xl font-semibold text-ink-900">
          Hello{greetingName ? `, ${greetingName}` : ''} 👋
        </h1>
      </header>

      <BudgetCard />
      <DidYouKnowCard />

      <section className="bg-white rounded-3xl shadow-soft border border-ink-100 px-4 py-3">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-semibold text-ink-900">Recent</h2>
          <button
            onClick={onSeeAll}
            className="text-xs text-brand-700 font-medium inline-flex items-center gap-0.5"
          >
            View all <ChevronRight size={14} />
          </button>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-ink-500 py-6 text-center">
            No expenses yet — tap the mic to add one.
          </p>
        ) : (
          <ul className="divide-y divide-ink-100">
            {recent.map((t) => (
              <li key={t.id}>
                <TransactionRow txn={t} onClick={() => onEditTxn(t)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
