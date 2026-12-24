import type { TriviaQuestion } from '../../types/game.ts';
import { generateDynamicQuestionsForCategory } from '../../engine/dynamicQuestions.ts';
import { QUESTIONS_GENERAL } from './general.ts';
import { QUESTIONS_SCIENCE } from './science.ts';
import { QUESTIONS_HISTORY } from './history.ts';
import { QUESTIONS_GEOGRAPHY } from './geography.ts';
import { QUESTIONS_MOVIES } from './movies.ts';
import { QUESTIONS_TV } from './tv.ts';
import { QUESTIONS_MUSIC } from './music.ts';
import { QUESTIONS_SPORTS } from './sports.ts';
import { QUESTIONS_GAMES } from './games.ts';
import { QUESTIONS_ARTS } from './arts.ts';
import { QUESTIONS_TECH } from './tech.ts';
import { QUESTIONS_LIFESTYLE } from './lifestyle.ts';
import { QUESTIONS_FEATURED } from './featured.ts';

export const STATIC_QUESTIONS: TriviaQuestion[] = [
  ...QUESTIONS_FEATURED,
  ...QUESTIONS_GENERAL,
  ...QUESTIONS_SCIENCE,
  ...QUESTIONS_HISTORY,
  ...QUESTIONS_GEOGRAPHY,
  ...QUESTIONS_MOVIES,
  ...QUESTIONS_TV,
  ...QUESTIONS_MUSIC,
  ...QUESTIONS_SPORTS,
  ...QUESTIONS_GAMES,
  ...QUESTIONS_ARTS,
  ...QUESTIONS_TECH,
  ...QUESTIONS_LIFESTYLE,
];

const BY_CATEGORY = new Map<string, TriviaQuestion[]>();
for (const q of STATIC_QUESTIONS) {
  const list = BY_CATEGORY.get(q.categoryId);
  if (list) {
    list.push(q);
  } else {
    BY_CATEGORY.set(q.categoryId, [q]);
  }
}

export function getQuestionsForCategory(
  categoryId: string,
  rng: () => number = Math.random,
): TriviaQuestion[] {
  const base = BY_CATEGORY.get(categoryId) ?? [];
  const dynamic = generateDynamicQuestionsForCategory(categoryId, rng);
  if (dynamic.length === 0) return base;

  const seen = new Set(
    base.map((q) => `${q.prompt.trim().toLowerCase()}::${q.visual?.value ?? ''}`),
  );
  const filteredDynamic = dynamic.filter((q) => {
    const key = `${q.prompt.trim().toLowerCase()}::${q.visual?.value ?? ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return [...base, ...filteredDynamic];
}

export function getStaticQuestionCount(categoryId: string): number {
  return (BY_CATEGORY.get(categoryId) ?? []).length;
}
