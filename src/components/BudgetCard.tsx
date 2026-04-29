import { useEffect, useRef, useState } from 'react';
import { Pencil, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../state/store';
import { formatRupees, formatRupeesAbs, monthKey, previousMonthKey } from '../lib/format';

export default function BudgetCard() {
  const { budgetFor, totalForMonth, dispatch } = useApp();
  const now = new Date();
  const mk = monthKey(now);
  const pk = previousMonthKey(mk);

  const spent = totalForMonth(mk);
  const budget = budgetFor(mk);
  const previous = totalForMonth(pk);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(budget ? String(budget) : '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setDraft(budget ? String(budget) : '');
      const id = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(id);
    }
  }, [editing, budget]);

  function save() {
    const n = Math.max(0, Math.round(parseFloat(draft) || 0));
    dispatch({ type: 'SET_BUDGET', payload: { month: mk, amount: n } });
    setEditing(false);
  }

  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const overshoot = budget > 0 && spent > budget;
  const barColor =
    pct >= 100 ? 'bg-rose-500' : pct >= 70 ? 'bg-amber-500' : 'bg-brand-500';

  const monthName = now.toLocaleString('en-IN', { month: 'long' });
  const diff = spent - previous;
  const diffLabel =
    previous === 0
      ? null
      : diff < 0
        ? `${formatRupeesAbs(diff)} less than last month`
        : diff > 0
          ? `${formatRupeesAbs(diff)} more than last month`
          : null;

  return (
    <div className="bg-gradient-to-br from-brand-700 to-brand-800 text-white rounded-3xl p-5 shadow-soft">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wide text-brand-100/80">
          {monthName} spending
        </span>
        <button
          onClick={() => setEditing((v) => !v)}
          className="text-xs flex items-center gap-1 text-brand-100/90 hover:text-white"
        >
          <Pencil size={12} />
          {budget > 0 ? 'Edit budget' : 'Set budget'}
        </button>
      </div>

      <div className="flex items-end justify-between mb-1">
        <div>
          <div className="text-3xl font-semibold leading-tight">{formatRupees(spent)}</div>
          {budget > 0 ? (
            <div className="text-sm text-brand-100/80 mt-0.5">
              of {formatRupees(budget)} budget
            </div>
          ) : (
            <div className="text-sm text-brand-100/80 mt-0.5">No budget set yet</div>
          )}
        </div>
      </div>

      {editing && (
        <div className="mt-3 flex items-center gap-2 bg-white/10 rounded-2xl px-3 py-2">
          <span className="text-brand-100">₹</span>
          <input
            ref={inputRef}
            type="number"
            inputMode="numeric"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save();
              if (e.key === 'Escape') setEditing(false);
            }}
            placeholder="Monthly budget"
            className="bg-transparent flex-1 outline-none text-white placeholder-brand-200/70"
          />
          <button onClick={save} className="text-sm font-medium text-white/90">
            Save
          </button>
        </div>
      )}

      {budget > 0 && (
        <div className="mt-4">
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className={`${barColor} h-full transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-brand-100/80">
            <span>
              {Math.round(pct)}% used
              {overshoot ? ' · over budget' : ''}
            </span>
            <span>
              {budget - spent > 0
                ? `${formatRupees(budget - spent)} left`
                : `${formatRupees(spent - budget)} over`}
            </span>
          </div>
        </div>
      )}

      {diffLabel && (
        <div
          className={[
            'mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
            diff < 0
              ? 'bg-emerald-400/15 text-emerald-100'
              : 'bg-amber-400/15 text-amber-100',
          ].join(' ')}
        >
          {diff < 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
          {diffLabel}
          {diff < 0 ? ' 🎉' : ''}
        </div>
      )}
    </div>
  );
}
