export type Category =
  | 'food'
  | 'transport'
  | 'groceries'
  | 'shopping'
  | 'bills'
  | 'entertainment'
  | 'health'
  | 'other';

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO
  source: 'voice' | 'typed' | 'seed';
}

export interface Budget {
  month: string; // YYYY-MM
  amount: number;
}

export interface ParsedTxn {
  amount: number;
  category: Category;
  description: string;
  confidence: 'high' | 'low';
}
