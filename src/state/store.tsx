import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type { Budget, ParsedTxn, Transaction } from '../types';
import { buildSeed } from './seed';
import { monthKey } from '../lib/format';

interface State {
  transactions: Transaction[];
  budgets: Budget[];
}

type Action =
  | { type: 'ADD_TRANSACTIONS'; payload: { items: ParsedTxn[]; source: 'voice' | 'typed' } }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: { id: string } }
  | { type: 'SET_BUDGET'; payload: { month: string; amount: number } }
  | { type: 'CLEAR_DATA' };

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `t_${Date.now().toString(36)}_${idCounter.toString(36)}`;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD_TRANSACTIONS': {
      const now = new Date().toISOString();
      const newTxns: Transaction[] = action.payload.items.map((p) => ({
        id: nextId(),
        amount: p.amount,
        category: p.category,
        description: p.description,
        date: now,
        source: action.payload.source,
      }));
      return { ...state, transactions: [...newTxns, ...state.transactions] };
    }
    case 'UPDATE_TRANSACTION': {
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    }
    case 'DELETE_TRANSACTION': {
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload.id),
      };
    }
    case 'SET_BUDGET': {
      const exists = state.budgets.find((b) => b.month === action.payload.month);
      const budgets = exists
        ? state.budgets.map((b) =>
            b.month === action.payload.month ? { ...b, amount: action.payload.amount } : b
          )
        : [...state.budgets, action.payload];
      return { ...state, budgets };
    }
    case 'CLEAR_DATA':
      return { transactions: [], budgets: [] };
    default:
      return state;
  }
}

interface Ctx {
  state: State;
  dispatch: React.Dispatch<Action>;
  // selectors
  budgetFor: (month: string) => number;
  totalForMonth: (month: string) => number;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => buildSeed());

  const value = useMemo<Ctx>(() => {
    const totalForMonth = (m: string) =>
      state.transactions
        .filter((t) => monthKey(t.date) === m)
        .reduce((s, t) => s + t.amount, 0);
    const budgetFor = (m: string) =>
      state.budgets.find((b) => b.month === m)?.amount ?? 0;
    return { state, dispatch, budgetFor, totalForMonth };
  }, [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
