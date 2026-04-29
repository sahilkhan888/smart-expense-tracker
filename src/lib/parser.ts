import type { ParsedTxn } from '../types';
import { categoryFor } from './categories';

const WORD_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40,
  fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

const FILLER = new Set([
  'spent', 'spend', 'paid', 'pay', 'bought', 'buy', 'got', 'gave',
  'on', 'for', 'at', 'to', 'the', 'a', 'an', 'i', 'my', 'me',
  'rupees', 'rupee', 'rs', 'inr', '₹',
  'today', 'yesterday', 'morning', 'evening', 'night', 'afternoon',
  'just', 'also', 'then', 'now', 'and',
]);

/**
 * Expand spoken/word-form numbers in-place to digit-form.
 * Handles: "fifteen hundred", "two thousand", "1.5k", "2k", "twenty",
 * "one twenty" -> "120" (not perfect but ok for demo).
 */
function expandNumbers(input: string): string {
  let s = ' ' + input.toLowerCase() + ' ';

  // 1.5k / 2k / 25k (k = thousand)
  s = s.replace(/(\d+(?:\.\d+)?)\s*k\b/g, (_m, n: string) => {
    return ` ${Math.round(parseFloat(n) * 1000)} `;
  });

  // "<word> hundred" -> number * 100
  s = s.replace(
    /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen) hundred\b/g,
    (_m, w: string) => ` ${WORD_NUMBERS[w] * 100} `
  );
  // "<word> thousand" -> number * 1000
  s = s.replace(
    /\b(one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|fifty) thousand\b/g,
    (_m, w: string) => ` ${WORD_NUMBERS[w] * 1000} `
  );

  // standalone tens + units: "twenty five" -> "25"
  s = s.replace(
    /\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety) (one|two|three|four|five|six|seven|eight|nine)\b/g,
    (_m, t: string, u: string) => ` ${WORD_NUMBERS[t] + WORD_NUMBERS[u]} `
  );

  // standalone single word numbers
  s = s.replace(
    /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b/g,
    (_m, w: string) => ` ${WORD_NUMBERS[w]} `
  );

  return s.replace(/\s+/g, ' ').trim();
}

function normalize(input: string): string {
  let s = input
    .replace(/[₹]/g, ' ')
    .replace(/\brs\.?\b/gi, ' ')
    .replace(/\binr\b/gi, ' ')
    .replace(/[?!]/g, ' ')
    // strip thousands separators inside digit groups: 1,500 -> 1500
    .replace(/(\d),(\d)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  s = expandNumbers(s);
  return s;
}

function splitClauses(s: string): string[] {
  return s
    .split(/,|;|\.| and | also | then | plus /i)
    .map((c) => c.trim())
    .filter(Boolean);
}

function extractAmount(clause: string): { amount: number | null; rest: string } {
  const m = clause.match(/(\d+(?:\.\d+)?)/);
  if (!m) return { amount: null, rest: clause };
  const amount = parseFloat(m[1]);
  const rest = (clause.slice(0, m.index!) + ' ' + clause.slice(m.index! + m[1].length))
    .replace(/\s+/g, ' ')
    .trim();
  return { amount, rest };
}

function cleanDescription(rest: string): string {
  const tokens = rest
    .split(/\s+/)
    .map((t) => t.replace(/[^a-z0-9]/gi, '').toLowerCase())
    .filter((t) => t.length > 0 && !FILLER.has(t));
  if (tokens.length === 0) return '';
  // Capitalize first word for nicer display
  const joined = tokens.join(' ');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

export function parseTransactions(text: string): ParsedTxn[] {
  if (!text || !text.trim()) return [];
  const normalized = normalize(text);
  const clauses = splitClauses(normalized);
  const out: ParsedTxn[] = [];
  for (const clause of clauses) {
    const { amount, rest } = extractAmount(clause);
    if (amount == null || amount <= 0) continue;
    const description = cleanDescription(rest);
    const category = categoryFor(rest);
    out.push({
      amount,
      category,
      description: description || 'Expense',
      confidence: category === 'other' ? 'low' : 'high',
    });
  }
  return out;
}
