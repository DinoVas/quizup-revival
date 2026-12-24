import type { Difficulty, TriviaQuestion } from '../../types/game';

export type CompactQuestion = [
  prompt: string,
  options: [string, string, string, string],
  answerIndex: 0 | 1 | 2 | 3,
  difficulty: Difficulty,
  fact?: string,
];

export function buildCategoryQuestions(
  categoryId: string,
  items: CompactQuestion[],
): TriviaQuestion[] {
  return items.map(([prompt, options, answerIndex, difficulty, fact], idx) => ({
    id: `${categoryId}-${idx + 1}`,
    categoryId,
    prompt,
    options,
    answerIndex,
    difficulty,
    fact,
  }));
}
