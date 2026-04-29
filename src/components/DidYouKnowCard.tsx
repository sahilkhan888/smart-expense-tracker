import { useApp } from '../state/store';
import { getDidYouKnow } from '../lib/insights';
import { monthKey } from '../lib/format';

export default function DidYouKnowCard() {
  const { state, budgetFor } = useApp();
  const mk = monthKey(new Date());
  const card = getDidYouKnow({
    transactions: state.transactions,
    budget: budgetFor(mk),
  });

  return (
    <div className="bg-white rounded-3xl p-5 shadow-soft border border-ink-100">
      <div className="flex items-start gap-3">
        <div className="text-2xl leading-none mt-0.5" aria-hidden>
          {card.emoji}
        </div>
        <div className="flex-1">
          <div className="text-xs uppercase tracking-wide text-brand-700 font-medium mb-1">
            {card.title}
          </div>
          <p className="text-ink-700 leading-relaxed text-sm">{card.body}</p>
        </div>
      </div>
    </div>
  );
}
