import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { CATEGORY_LIST } from '../lib/categories';
import { useApp } from '../state/store';
import type { Category, Transaction } from '../types';

interface Props {
  open: boolean;
  txn: Transaction | null;
  onClose: () => void;
}

export default function TransactionEditSheet({ open, txn, onClose }: Props) {
  const { dispatch } = useApp();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('other');

  useEffect(() => {
    if (txn) {
      setAmount(String(txn.amount));
      setDescription(txn.description);
      setCategory(txn.category);
    }
  }, [txn]);

  if (!txn) return null;

  function save() {
    if (!txn) return;
    const n = Math.max(0, parseFloat(amount) || 0);
    if (n === 0) return;
    dispatch({
      type: 'UPDATE_TRANSACTION',
      payload: {
        ...txn,
        amount: n,
        description: description.trim() || 'Expense',
        category,
      },
    });
    onClose();
  }

  function remove() {
    if (!txn) return;
    dispatch({ type: 'DELETE_TRANSACTION', payload: { id: txn.id } });
    onClose();
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Edit expense">
      <div className="space-y-4 pt-1">
        <div>
          <label className="text-xs text-ink-500 mb-1 block">Amount</label>
          <div className="flex items-center gap-2 bg-ink-50 rounded-2xl px-4 py-3">
            <span className="text-ink-500">₹</span>
            <input
              type="number"
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 bg-transparent text-lg font-semibold text-ink-900 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-ink-500 mb-1 block">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-ink-50 rounded-2xl px-4 py-3 text-ink-900 outline-none"
          />
        </div>

        <div>
          <label className="text-xs text-ink-500 mb-2 block">Category</label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORY_LIST.map((c) => {
              const Icon = c.icon;
              const active = c.id === category;
              return (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={[
                    'flex flex-col items-center gap-1 py-2 rounded-xl text-xs',
                    active
                      ? `${c.bg} ${c.fg} ring-2 ring-offset-1 ring-current`
                      : 'text-ink-700 bg-ink-50',
                  ].join(' ')}
                >
                  <Icon size={18} />
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={remove}
            className="rounded-full px-4 py-3 bg-rose-50 text-rose-600 font-medium inline-flex items-center gap-2"
          >
            <Trash2 size={16} />
            Delete
          </button>
          <button
            onClick={save}
            className="flex-1 rounded-full px-4 py-3 bg-brand-700 text-white font-medium shadow-soft"
          >
            Save changes
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
