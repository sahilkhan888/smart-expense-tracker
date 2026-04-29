import type { Transaction, Category } from '../types';
import { CATEGORIES } from './categories';
import { formatRupees, monthKey } from './format';

export interface InsightCard {
  title: string;
  body: string;
  emoji: string;
}

interface CtxArgs {
  transactions: Transaction[];
  budget: number;
}

function totalsByCategory(transactions: Transaction[]): Record<Category, number> {
  const out = {} as Record<Category, number>;
  for (const k of Object.keys(CATEGORIES) as Category[]) out[k] = 0;
  for (const t of transactions) out[t.category] += t.amount;
  return out;
}

function topCategory(transactions: Transaction[]): { id: Category; amount: number } | null {
  const totals = totalsByCategory(transactions);
  let best: { id: Category; amount: number } | null = null;
  for (const [k, v] of Object.entries(totals) as [Category, number][]) {
    if (v <= 0) continue;
    if (!best || v > best.amount) best = { id: k, amount: v };
  }
  return best;
}

export function getDidYouKnow({ transactions, budget }: CtxArgs): InsightCard {
  const now = new Date();
  const mk = monthKey(now);
  const monthTxns = transactions.filter((t) => monthKey(t.date) === mk);
  const monthTotal = monthTxns.reduce((s, t) => s + t.amount, 0);

  const cards: InsightCard[] = [];

  const top = topCategory(monthTxns);
  if (top) {
    if (top.id === 'food') {
      cards.push({
        emoji: '☕',
        title: 'Food for thought',
        body: `You've spent ${formatRupees(top.amount)} on food this month — that's a nice book from your wishlist or two months of a streaming plan.`,
      });
    }
    if (top.id === 'transport') {
      cards.push({
        emoji: '🛺',
        title: 'On the move',
        body: `${formatRupees(top.amount)} on transport this month. Carpooling once a week could save you around ${formatRupees(top.amount * 0.2)} next month.`,
      });
    }
    if (top.id === 'shopping') {
      cards.push({
        emoji: '🛍️',
        title: 'Treat tally',
        body: `${formatRupees(top.amount)} on shopping so far. Even ${formatRupees(top.amount * 0.25)} of that, invested monthly, could compound into a nice holiday fund.`,
      });
    }
    if (top.id === 'groceries') {
      cards.push({
        emoji: '🛒',
        title: 'Stocked up',
        body: `Groceries top your spending at ${formatRupees(top.amount)}. Meal-planning weekends could trim 10–15% off this naturally.`,
      });
    }
    if (top.id === 'bills') {
      cards.push({
        emoji: '🧾',
        title: 'Bills update',
        body: `Bills are at ${formatRupees(top.amount)} this month. A quick look at unused subscriptions usually pays for a dinner out.`,
      });
    }
    if (top.id === 'entertainment') {
      cards.push({
        emoji: '🎬',
        title: 'Good times',
        body: `You've enjoyed ${formatRupees(top.amount)} of fun this month — well-earned. A free outdoor walk this weekend balances it nicely.`,
      });
    }
  }

  if (budget > 0 && monthTotal < budget) {
    const saved = budget - monthTotal;
    cards.push({
      emoji: '🎉',
      title: 'Doing great',
      body: `You're ${formatRupees(saved)} under budget this month — that's a tank of petrol or 3 months of a SIP saved.`,
    });
  }

  if (budget > 0 && monthTotal >= budget) {
    cards.push({
      emoji: '🌱',
      title: 'Reset moment',
      body: `Budget's tight this month, but every month is a fresh start. A small daily check-in here goes a long way.`,
    });
  }

  // Generic fallback
  cards.push({
    emoji: '💡',
    title: 'Did you know?',
    body: `Logging expenses takes 10 seconds and saves hours of guessing later. You're already ahead of most people just by being here.`,
  });

  // Pick deterministically based on day-of-month so it rotates daily
  const idx = now.getDate() % cards.length;
  return cards[idx];
}
