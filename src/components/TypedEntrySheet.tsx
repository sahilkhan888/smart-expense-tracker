import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { parseTransactions } from '../lib/parser';
import type { ParsedTxn } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onParsed: (items: ParsedTxn[], source: 'voice' | 'typed') => void;
}

const EXAMPLES = [
  '200 on coffee, 1500 on groceries, 300 on uber',
  'Bought lunch for 250, auto for 80',
  '850 mobile recharge, 1.2k Myntra',
];

export default function TypedEntrySheet({ open, onClose, onParsed }: Props) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      setText('');
      // small delay so the sheet animates in first
      const id = setTimeout(() => ref.current?.focus(), 240);
      return () => clearTimeout(id);
    }
  }, [open]);

  function submit() {
    const parsed = parseTransactions(text);
    onParsed(parsed, 'typed');
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Type your expenses">
      <div className="pt-1">
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. 200 on coffee, 1500 on groceries, 300 on uber"
          rows={4}
          className="w-full rounded-2xl border border-ink-200 bg-white px-4 py-3 text-base text-ink-900 placeholder-ink-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
        />

        <div className="mt-3">
          <p className="text-xs text-ink-500 mb-2 flex items-center gap-1">
            <Sparkles size={12} /> Try one of these
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setText(ex)}
                className="text-xs bg-ink-100 hover:bg-ink-200 text-ink-700 rounded-full px-3 py-1.5"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-full px-4 py-3 bg-ink-100 text-ink-700 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!text.trim()}
            className="flex-1 rounded-full px-4 py-3 bg-brand-700 disabled:bg-ink-300 text-white font-medium shadow-soft"
          >
            Review
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
