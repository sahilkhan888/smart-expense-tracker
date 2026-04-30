import {
  Coffee,
  Car,
  ShoppingBasket,
  ShoppingBag,
  Receipt,
  Film,
  HeartPulse,
  CircleDollarSign,
  type LucideIcon,
} from 'lucide-react';
import type { Category } from '../types';

export interface CategoryMeta {
  id: Category;
  label: string;
  icon: LucideIcon;
  // Tailwind classes for the bubble background + icon color
  bg: string;
  fg: string;
  // Solid color (hex) for charts
  color: string;
  keywords: string[];
}

export const CATEGORIES: Record<Category, CategoryMeta> = {
  food: {
    id: 'food',
    label: 'Food',
    icon: Coffee,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#0f172a',
    keywords: [
      'coffee', 'lunch', 'dinner', 'breakfast', 'snack', 'snacks', 'pizza',
      'swiggy', 'zomato', 'restaurant', 'cafe', 'tea', 'chai', 'food',
      'meal', 'biryani', 'burger', 'dosa',
    ],
  },
  transport: {
    id: 'transport',
    label: 'Transport',
    icon: Car,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#334155',
    keywords: [
      'uber', 'ola', 'auto', 'rickshaw', 'taxi', 'cab', 'metro', 'bus',
      'petrol', 'fuel', 'parking', 'rapido', 'train',
    ],
  },
  groceries: {
    id: 'groceries',
    label: 'Groceries',
    icon: ShoppingBasket,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#475569',
    keywords: [
      'groceries', 'grocery', 'vegetables', 'veggies', 'milk', 'bigbasket',
      'blinkit', 'zepto', 'dmart', 'fruits', 'kirana',
    ],
  },
  shopping: {
    id: 'shopping',
    label: 'Shopping',
    icon: ShoppingBag,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#64748b',
    keywords: [
      'clothes', 'amazon', 'flipkart', 'myntra', 'shoes', 'shirt',
      'tshirt', 't-shirt', 'jeans', 'dress', 'shopping',
    ],
  },
  bills: {
    id: 'bills',
    label: 'Bills',
    icon: Receipt,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#94a3b8',
    keywords: [
      'electricity', 'electric', 'internet', 'rent', 'recharge', 'mobile',
      'wifi', 'gas', 'bill', 'bills', 'water', 'maintenance',
    ],
  },
  entertainment: {
    id: 'entertainment',
    label: 'Fun',
    icon: Film,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#1f2937',
    keywords: [
      'movie', 'movies', 'netflix', 'prime', 'spotify', 'concert', 'game',
      'gaming', 'pvr', 'inox', 'bookmyshow',
    ],
  },
  health: {
    id: 'health',
    label: 'Health',
    icon: HeartPulse,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#cbd5e1',
    keywords: [
      'medicine', 'medicines', 'pharmacy', 'doctor', 'gym', 'hospital',
      'apollo', 'dentist', 'clinic',
    ],
  },
  other: {
    id: 'other',
    label: 'Other',
    icon: CircleDollarSign,
    bg: 'bg-ink-100',
    fg: 'text-ink-900',
    color: '#e2e8f0',
    keywords: [],
  },
};

export const CATEGORY_LIST: CategoryMeta[] = [
  CATEGORIES.food,
  CATEGORIES.transport,
  CATEGORIES.groceries,
  CATEGORIES.shopping,
  CATEGORIES.bills,
  CATEGORIES.entertainment,
  CATEGORIES.health,
  CATEGORIES.other,
];

export function categoryFor(text: string): Category {
  const lower = text.toLowerCase();
  for (const meta of CATEGORY_LIST) {
    for (const kw of meta.keywords) {
      // word-boundary-ish match without complex regex per keyword
      const idx = lower.indexOf(kw);
      if (idx === -1) continue;
      const before = idx === 0 ? ' ' : lower[idx - 1];
      const after = lower[idx + kw.length] ?? ' ';
      if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) {
        return meta.id;
      }
    }
  }
  return 'other';
}
