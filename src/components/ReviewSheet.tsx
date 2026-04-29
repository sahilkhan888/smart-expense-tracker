import { useEffect, useState } from 'react';
import { Trash2, Check, AlertCircle } from 'lucide-react';
import BottomSheet from './BottomSheet';
import type { Category, ParsedTxn } from '../types';
import { CATEGORY_LIST, CATEGORIES } from '../lib/categories';
import { formatRupees } from '../lib/format';

interface Props {
  open: boolean;
  onClose: () => void;
  items: ParsedTxn[];
  source: 'voice' | 'typed';
  onConfirm: (items: ParsedTxn[]) => void;
}

export default function ReviewSheet({ open, onClose, items, source, onConfirm }: Props) {
  const [draft, setDraft] = useState<ParsedTxn[]>(items);
  const [editingCategoryFor, setEditingCategoryFor] = useState<number | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(items);
      setEditingCategoryFor(null);
    }
  }, [open, items]);

  function update(idx: number, patch: Partial<ParsedTxn>) {
    setDraft((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  }

  function remove(idx: number) {
    setDraft((prev) => prev.filter((_, i) => i !== idx));
  }

  const total = draft.reduce((s, t) => s + (Number.isFinite(t.amount) ? t.amount : 0), 0);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={`Review ${draft.length} ${draft.length === 1 ? 'expense' : 'expenses'}`}
    >
      {draft.length === 0 ? (
        <div className="py-10 text-center">
          <div className="w-14 h-14 rounded-full bg-amber-100 mx-auto mb-3 flex items-center justify-center">
            <AlertCircle className="text-amber-700" size={26} />
          </div>
          <p className="text-ink-700 font-medium mb-1">Couldn't catch any expenses</p>
          <p className="text-sm text-ink-500 mb-5">
            Try saying or typing an amount and what it was for, like
            <br />
            <span className="text-ink-700">"500 on lunch"</span>.
          </p>
          <button
            onClick={onClose}
            className="bg-brand-700 text-white rounded-full px-6 py-3 font-medium"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs text-ink-500 mb-3">
            Tap a row to fix it. {source === 'voice' ? 'Heard from voice.' : 'From your note.'}
          </p>

          <ul className="space-y-2 mb-4">
            {draft.map((p, i) => {
              const meta = CATEGORIES[p.category];
              const Icon = meta.icon;
              return (
                <li
                  key={i}
                  className="bg-white border border-ink-200 rounded-2xl p-3 shadow-soft"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setEditingCategoryFor(editingCategoryFor === i ? null : i)
                      }
                      className={`w-10 h-10 rounded-full ${meta.bg} ${meta.fg} flex items-center justify-center shrink-0`}
                      aria-label="Change category"
                    >
                      <Icon size={18} />
                    </button>

                    <div className="flex-1 min-w-0">
                      <input
                        value={p.description}
                        onChange={(e) => update(i, { description: e.target.value })}
                        className="w-full bg-transparent text-ink-900 font-medium focus:outline-none"
                        placeholder="What was it?"
                      />
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-xs ${meta.fg}`}>{meta.label}</span>
                        {p.confidence === 'low' && (
                          <span className="text-[10px] uppercase tracking-wide text-amber-700 bg-amber-50 rounded-full px-2 py-0.5">
                            check category
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-ink-500">₹</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={Number.isFinite(p.amount) ? p.amount : ''}
                        onChange={(e) =>
                          update(i, { amount: parseFloat(e.target.value) || 0 })
                        }
                        className="w-20 text-right bg-transparent text-ink-900 font-semibold focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={() => remove(i)}
                      aria-label="Delete"
                      className="w-9 h-9 rounded-full text-ink-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  {editingCategoryFor === i && (
                    <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-ink-100">
                      {CATEGORY_LIST.map((c) => {
                        const CIcon = c.icon;
                        const active = c.id === p.category;
                        return (
                          <button
                            key={c.id}
                            onClick={() => {
                              update(i, { category: c.id as Category, confidence: 'high' });
                              setEditingCategoryFor(null);
                            }}
                            className={[
                              'flex flex-col items-center gap-1 py-2 rounded-xl text-xs',
                              active ? `${c.bg} ${c.fg}` : 'text-ink-700 hover:bg-ink-50',
                            ].join(' ')}
                          >
                            <CIcon size={18} />
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center justify-between bg-ink-50 rounded-2xl px-4 py-3 mb-4">
            <span className="text-sm text-ink-700">Total</span>
            <span className="text-lg font-semibold text-ink-900">{formatRupees(total)}</span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-full px-4 py-3 bg-ink-100 text-ink-700 font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(draft.filter((d) => d.amount > 0))}
              disabled={draft.length === 0}
              className="flex-1 rounded-full px-4 py-3 bg-brand-700 disabled:bg-ink-300 text-white font-medium shadow-soft inline-flex items-center justify-center gap-2"
            >
              <Check size={18} />
              Confirm
            </button>
          </div>
        </>
      )}
    </BottomSheet>
  );
}
