import { useState } from 'react';
import { Trash2, IndianRupee, Mic } from 'lucide-react';
import { useApp } from '../state/store';
import { formatRupees, monthKey } from '../lib/format';
import { isSpeechSupported } from '../lib/speech';

export default function ProfileScreen() {
  const { state, dispatch, budgetFor } = useApp();
  const mk = monthKey(new Date());
  const budget = budgetFor(mk);
  const [draft, setDraft] = useState(budget ? String(budget) : '');
  const [confirmingClear, setConfirmingClear] = useState(false);

  function saveBudget() {
    const n = Math.max(0, Math.round(parseFloat(draft) || 0));
    dispatch({ type: 'SET_BUDGET', payload: { month: mk, amount: n } });
  }

  function clearAll() {
    dispatch({ type: 'CLEAR_DATA' });
    setConfirmingClear(false);
    setDraft('');
  }

  return (
    <div className="px-4 pt-6 pb-32 space-y-4 animate-fade-in">
      <h1 className="text-xl font-semibold text-ink-900">Profile</h1>

      <section className="bg-white rounded-3xl shadow-soft border border-ink-100 p-5">
        <h2 className="text-sm font-semibold text-ink-900 mb-1">Monthly budget</h2>
        <p className="text-xs text-ink-500 mb-3">Sets the bar for {new Date().toLocaleString('en-IN', { month: 'long' })}</p>
        <div className="flex items-center gap-2 bg-ink-50 rounded-2xl px-4 py-3">
          <span className="text-ink-500">₹</span>
          <input
            type="number"
            inputMode="numeric"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={saveBudget}
            onKeyDown={(e) => e.key === 'Enter' && saveBudget()}
            placeholder="e.g. 25000"
            className="flex-1 bg-transparent text-ink-900 font-semibold outline-none"
          />
          <button onClick={saveBudget} className="text-sm font-medium text-brand-700">
            Save
          </button>
        </div>
        {budget > 0 && (
          <p className="text-xs text-ink-500 mt-2">Current: {formatRupees(budget)}</p>
        )}
      </section>

      <section className="bg-white rounded-3xl shadow-soft border border-ink-100 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink-900">Currency</h2>
            <p className="text-xs text-ink-500">Indian rupee (₹)</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center">
            <IndianRupee size={16} />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink-900">Voice input</h2>
            <p className="text-xs text-ink-500">
              {isSpeechSupported() ? 'Available on this browser' : 'Not available — use typed entry'}
            </p>
          </div>
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center ${
              isSpeechSupported() ? 'bg-emerald-50 text-emerald-700' : 'bg-ink-100 text-ink-500'
            }`}
          >
            <Mic size={16} />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink-900">Transactions logged</h2>
            <p className="text-xs text-ink-500">Across all time</p>
          </div>
          <span className="text-base font-semibold text-ink-900">{state.transactions.length}</span>
        </div>
      </section>

      <section className="bg-white rounded-3xl shadow-soft border border-ink-100 p-5">
        <h2 className="text-sm font-semibold text-ink-900 mb-1">Reset</h2>
        <p className="text-xs text-ink-500 mb-3">
          Removes every transaction and budget from this device. Useful for a fresh start.
        </p>
        {confirmingClear ? (
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmingClear(false)}
              className="flex-1 rounded-full px-4 py-2.5 bg-ink-100 text-ink-700 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={clearAll}
              className="flex-1 rounded-full px-4 py-2.5 bg-rose-600 text-white text-sm font-medium"
            >
              Yes, clear everything
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmingClear(true)}
            className="rounded-full px-4 py-2.5 bg-rose-50 text-rose-600 text-sm font-medium inline-flex items-center gap-2"
          >
            <Trash2 size={14} />
            Clear all data
          </button>
        )}
      </section>

      <p className="text-center text-xs text-ink-400 pt-2">
        Voice expense tracker · MVP
      </p>
    </div>
  );
}
