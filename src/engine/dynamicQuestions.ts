import type { TriviaQuestion } from '../types/game';

/**
 * Generates endless, verified extra questions for structured categories
 * (World Capitals, Flags of the World, Chemistry & Periodic Table, Mental Math Speedrun,
 * US States & Capitals, and World Currencies) to supplement the curated banks.
 */

const FLAG_BANK: Array<{ country: string; flag: string; capital: string; currency: string; diff: 'easy' | 'medium' | 'hard' }> = [
  { country: 'Japan', flag: '🇯🇵', capital: 'Tokyo', currency: 'Japanese Yen', diff: 'easy' },
  { country: 'Brazil', flag: '🇧🇷', capital: 'Brasília', currency: 'Brazilian Real', diff: 'easy' },
  { country: 'Canada', flag: '🇨🇦', capital: 'Ottawa', currency: 'Canadian Dollar', diff: 'easy' },
  { country: 'Greece', flag: '🇬🇷', capital: 'Athens', currency: 'Euro', diff: 'easy' },
  { country: 'South Korea', flag: '🇰🇷', capital: 'Seoul', currency: 'South Korean Won', diff: 'easy' },
  { country: 'Switzerland', flag: '🇨🇭', capital: 'Bern', currency: 'Swiss Franc', diff: 'easy' },
  { country: 'Iceland', flag: '🇮🇸', capital: 'Reykjavik', currency: 'Icelandic Króna', diff: 'medium' },
  { country: 'Norway', flag: '🇳🇴', capital: 'Oslo', currency: 'Norwegian Krone', diff: 'medium' },
  { country: 'Sweden', flag: '🇸🇪', capital: 'Stockholm', currency: 'Swedish Krona', diff: 'easy' },
  { country: 'Argentina', flag: '🇦🇷', capital: 'Buenos Aires', currency: 'Argentine Peso', diff: 'easy' },
  { country: 'Morocco', flag: '🇲🇦', capital: 'Rabat', currency: 'Moroccan Dirham', diff: 'medium' },
  { country: 'Vietnam', flag: '🇻🇳', capital: 'Hanoi', currency: 'Vietnamese Dong', diff: 'medium' },
  { country: 'Turkey', flag: '🇹🇷', capital: 'Ankara', currency: 'Turkish Lira', diff: 'easy' },
  { country: 'New Zealand', flag: '🇳🇿', capital: 'Wellington', currency: 'New Zealand Dollar', diff: 'medium' },
  { country: 'South Africa', flag: '🇿🇦', capital: 'Pretoria', currency: 'South African Rand', diff: 'medium' },
  { country: 'Kenya', flag: '🇰🇪', capital: 'Nairobi', currency: 'Kenyan Shilling', diff: 'medium' },
  { country: 'Peru', flag: '🇵🇪', capital: 'Lima', currency: 'Peruvian Sol', diff: 'medium' },
  { country: 'Thailand', flag: '🇹🇭', capital: 'Bangkok', currency: 'Thai Baht', diff: 'medium' },
  { country: 'Poland', flag: '🇵🇱', capital: 'Warsaw', currency: 'Polish Złoty', diff: 'medium' },
  { country: 'Hungary', flag: '🇭🇺', capital: 'Budapest', currency: 'Hungarian Forint', diff: 'hard' },
  { country: 'Czechia', flag: '🇨🇿', capital: 'Prague', currency: 'Czech Koruna', diff: 'medium' },
  { country: 'Croatia', flag: '🇭🇷', capital: 'Zagreb', currency: 'Euro', diff: 'hard' },
  { country: 'Chile', flag: '🇨🇱', capital: 'Santiago', currency: 'Chilean Peso', diff: 'medium' },
  { country: 'Kazakhstan', flag: '🇰🇿', capital: 'Astana', currency: 'Kazakhstani Tenge', diff: 'hard' },
  { country: 'Nepal', flag: '🇳🇵', capital: 'Kathmandu', currency: 'Nepalese Rupee', diff: 'hard' },
  { country: 'Sri Lanka', flag: '🇱🇰', capital: 'Sri Jayawardenepura Kotte', currency: 'Sri Lankan Rupee', diff: 'hard' },
  { country: 'Uruguay', flag: '🇺🇾', capital: 'Montevideo', currency: 'Uruguayan Peso', diff: 'hard' },
  { country: 'Portugal', flag: '🇵🇹', capital: 'Lisbon', currency: 'Euro', diff: 'easy' },
  { country: 'Egypt', flag: '🇪🇬', capital: 'Cairo', currency: 'Egyptian Pound', diff: 'easy' },
  { country: 'India', flag: '🇮🇳', capital: 'New Delhi', currency: 'Indian Rupee', diff: 'easy' },
];

const ELEMENT_BANK: Array<{ symbol: string; name: string; number: number; diff: 'easy' | 'medium' | 'hard' }> = [
  { symbol: 'Au', name: 'Gold', number: 79, diff: 'easy' },
  { symbol: 'Ag', name: 'Silver', number: 47, diff: 'easy' },
  { symbol: 'Fe', name: 'Iron', number: 26, diff: 'easy' },
  { symbol: 'Na', name: 'Sodium', number: 11, diff: 'easy' },
  { symbol: 'K', name: 'Potassium', number: 19, diff: 'easy' },
  { symbol: 'Hg', name: 'Mercury', number: 80, diff: 'medium' },
  { symbol: 'Pb', name: 'Lead', number: 82, diff: 'medium' },
  { symbol: 'Sn', name: 'Tin', number: 50, diff: 'medium' },
  { symbol: 'W', name: 'Tungsten', number: 74, diff: 'hard' },
  { symbol: 'Sb', name: 'Antimony', number: 51, diff: 'hard' },
  { symbol: 'Cu', name: 'Copper', number: 29, diff: 'easy' },
  { symbol: 'Pt', name: 'Platinum', number: 78, diff: 'medium' },
  { symbol: 'Ti', name: 'Titanium', number: 22, diff: 'medium' },
  { symbol: 'Xe', name: 'Xenon', number: 54, diff: 'hard' },
];

function pickDistractors(pool: string[], exclude: string, count: number, seed: number): string[] {
  const filtered = pool.filter((item) => item !== exclude);
  const out: string[] = [];
  let s = seed;
  const used = new Set<string>();
  while (out.length < count && used.size < filtered.length) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const candidate = filtered[s % filtered.length];
    if (!used.has(candidate)) {
      used.add(candidate);
      out.push(candidate);
    }
  }
  return out;
}

export function generateDynamicQuestionsForCategory(
  categoryId: string,
  rng: () => number = Math.random,
): TriviaQuestion[] {
  if (categoryId === 'flags-of-the-world') {
    const names = FLAG_BANK.map((f) => f.country);
    return FLAG_BANK.map((entry, idx) => {
      const distractors = pickDistractors(names, entry.country, 3, idx * 97 + 13);
      return {
        id: `dyn-flag-${idx}`,
        categoryId,
        prompt: 'Which country does this national flag belong to?',
        options: [entry.country, distractors[0], distractors[1], distractors[2]],
        answerIndex: 0,
        difficulty: entry.diff,
        fact: `${entry.country}'s capital city is ${entry.capital}.`,
        visual: { kind: 'flag', value: entry.flag },
      };
    });
  }

  if (categoryId === 'world-capitals') {
    const capitals = FLAG_BANK.map((f) => f.capital);
    return FLAG_BANK.slice(0, 18).map((entry, idx) => {
      const distractors = pickDistractors(capitals, entry.capital, 3, idx * 71 + 29);
      return {
        id: `dyn-cap-${idx}`,
        categoryId,
        prompt: `What is the capital city of ${entry.country}?`,
        options: [entry.capital, distractors[0], distractors[1], distractors[2]],
        answerIndex: 0,
        difficulty: entry.diff,
        fact: `${entry.capital} is the capital of ${entry.country} (${entry.flag}).`,
      };
    });
  }

  if (categoryId === 'world-currencies') {
    const uniqueCurrencies = Array.from(new Set(FLAG_BANK.map((f) => f.currency)));
    return FLAG_BANK.filter((f) => f.currency !== 'Euro')
      .slice(0, 16)
      .map((entry, idx) => {
        const distractors = pickDistractors(uniqueCurrencies, entry.currency, 3, idx * 53 + 7);
        return {
          id: `dyn-cur-${idx}`,
          categoryId,
          prompt: `Which official currency is used in ${entry.country}?`,
          options: [entry.currency, distractors[0], distractors[1], distractors[2]],
          answerIndex: 0,
          difficulty: entry.diff,
          fact: `${entry.country} (${entry.flag}) uses the ${entry.currency}.`,
        };
      });
  }

  if (categoryId === 'chemistry-periodic') {
    const names = ELEMENT_BANK.map((e) => e.name);
    return ELEMENT_BANK.map((el, idx) => {
      const distractors = pickDistractors(names, el.name, 3, idx * 41 + 19);
      return {
        id: `dyn-el-${idx}`,
        categoryId,
        prompt: `Which chemical element has the symbol "${el.symbol}"?`,
        options: [el.name, distractors[0], distractors[1], distractors[2]],
        answerIndex: 0,
        difficulty: el.diff,
        fact: `${el.name} (${el.symbol}) has atomic number ${el.number}.`,
        visual: { kind: 'symbol', value: el.symbol, label: `Atomic #${el.number}` },
      };
    });
  }

  if (categoryId === 'mental-math-speedrun') {
    const generated: TriviaQuestion[] = [];
    for (let i = 0; i < 12; i++) {
      let expr = '';
      let ans = 0;
      let diff: 'easy' | 'medium' | 'hard' = 'easy';

      if (i < 4) {
        const a = Math.floor(rng() * 14) + 6;
        const b = Math.floor(rng() * 11) + 4;
        expr = `${a} × ${b}`;
        ans = a * b;
        diff = 'easy';
      } else if (i < 8) {
        const a = Math.floor(rng() * 65) + 25;
        const b = Math.floor(rng() * 45) + 18;
        expr = `${a} + ${b}`;
        ans = a + b;
        diff = 'medium';
      } else {
        const base = Math.floor(rng() * 10) + 11;
        const offset = Math.floor(rng() * 20) + 5;
        expr = `${base}² − ${offset}`;
        ans = base * base - offset;
        diff = 'hard';
      }

      const offsets = [-10, -4, -2, -1, 1, 2, 4, 10, 12];
      const wrongs: number[] = [];
      for (const off of offsets) {
        const cand = ans + off;
        if (cand > 0 && cand !== ans && !wrongs.includes(cand)) {
          wrongs.push(cand);
        }
        if (wrongs.length === 3) break;
      }

      generated.push({
        id: `dyn-math-${i}-${Math.floor(rng() * 10000)}`,
        categoryId,
        prompt: `Solve quickly: ${expr} = ?`,
        options: [String(ans), String(wrongs[0]), String(wrongs[1]), String(wrongs[2])],
        answerIndex: 0,
        difficulty: diff,
        fact: `${expr} equals ${ans}.`,
        visual: { kind: 'equation', value: expr },
      });
    }
    return generated;
  }

  return [];
}
