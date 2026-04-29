import type { Budget, Transaction } from '../types';
import { monthKey, previousMonthKey } from '../lib/format';

let counter = 0;
function genId(): string {
  counter += 1;
  return `t_${Date.now().toString(36)}_${counter.toString(36)}`;
}

function dateAt(daysAgo: number, hour = 12, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function buildSeed(): { transactions: Transaction[]; budgets: Budget[] } {
  // Spread across the current month + a chunk in the previous month
  // so "vs last month" comparison and Insights look real on first load.
  const transactions: Transaction[] = [
    // Today / yesterday for "Recent" liveliness
    { id: genId(), amount: 180, category: 'food', description: 'Coffee with chai', date: dateAt(0, 9, 15), source: 'seed' },
    { id: genId(), amount: 240, category: 'transport', description: 'Auto to office', date: dateAt(0, 8, 40), source: 'seed' },
    { id: genId(), amount: 1450, category: 'groceries', description: 'Blinkit weekly', date: dateAt(1, 19, 5), source: 'seed' },
    { id: genId(), amount: 320, category: 'food', description: 'Swiggy lunch', date: dateAt(1, 13, 30), source: 'seed' },

    // Earlier in the month
    { id: genId(), amount: 599, category: 'entertainment', description: 'Netflix monthly', date: dateAt(4, 21, 0), source: 'seed' },
    { id: genId(), amount: 2200, category: 'shopping', description: 'Myntra tshirt', date: dateAt(6, 17, 45), source: 'seed' },
    { id: genId(), amount: 850, category: 'bills', description: 'Mobile recharge', date: dateAt(8, 11, 0), source: 'seed' },
    { id: genId(), amount: 460, category: 'health', description: 'Pharmacy', date: dateAt(11, 18, 20), source: 'seed' },
    { id: genId(), amount: 1100, category: 'transport', description: 'Petrol', date: dateAt(13, 10, 5), source: 'seed' },

    // Previous month — for comparison + insights
    { id: genId(), amount: 1900, category: 'groceries', description: 'BigBasket', date: dateAt(34, 12, 0), source: 'seed' },
    { id: genId(), amount: 720, category: 'food', description: 'Dinner with friends', date: dateAt(38, 21, 30), source: 'seed' },
    { id: genId(), amount: 350, category: 'transport', description: 'Uber', date: dateAt(40, 9, 0), source: 'seed' },
    { id: genId(), amount: 4200, category: 'shopping', description: 'Amazon order', date: dateAt(42, 14, 10), source: 'seed' },
    { id: genId(), amount: 1850, category: 'bills', description: 'Electricity', date: dateAt(45, 10, 0), source: 'seed' },
  ];

  const now = new Date();
  const budgets: Budget[] = [
    { month: monthKey(now), amount: 25000 },
    { month: previousMonthKey(monthKey(now)), amount: 25000 },
  ];

  return { transactions, budgets };
}
