import { ChevronRight } from 'lucide-react';
import type { Transaction } from '../types';
import { CATEGORIES } from '../lib/categories';
import { formatRupees, formatTime } from '../lib/format';

interface Props {
  txn: Transaction;
  onClick?: () => void;
  showTime?: boolean;
}

export default function TransactionRow({ txn, onClick, showTime = true }: Props) {
  const meta = CATEGORIES[txn.category];
  const Icon = meta.icon;

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 py-3 px-1 text-left active:bg-ink-50 rounded-xl transition"
    >
      <div className={`w-10 h-10 rounded-full ${meta.bg} ${meta.fg} flex items-center justify-center shrink-0`}>
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-ink-900 font-medium truncate">{txn.description}</div>
        <div className="text-xs text-ink-500 truncate">
          {meta.label}
          {showTime ? ` · ${formatTime(txn.date)}` : ''}
        </div>
      </div>
      <div className="text-ink-900 font-semibold tabular-nums">{formatRupees(txn.amount)}</div>
      {onClick && <ChevronRight size={16} className="text-ink-300 shrink-0" />}
    </button>
  );
}
