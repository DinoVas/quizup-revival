import type { Category, ShuffledQuestion, TriviaQuestion } from '../types/game';

export const TOTAL_ROUNDS = 7;
export const BONUS_ROUND_NUMBER = 7;
export const ROUND_DURATION_MS = 10_000;
export const MAX_NORMAL_ROUND_POINTS = 20;
export const MAX_BONUS_ROUND_POINTS = 40;
export const MAX_MATCH_SCORE = 6 * MAX_NORMAL_ROUND_POINTS + MAX_BONUS_ROUND_POINTS; // 160

/**
 * Exact QuizUp scoring rule:
 * - Normal rounds (1-6): 10 + ceil(remainingSeconds) => 11..20 points (0 if wrong/timeout)
 * - Bonus round (7): 2x normal => 22..40 points (0 if wrong/timeout)
 */
export function calculateRoundPoints(
  isCorrect: boolean,
  remainingMs: number,
  isBonus: boolean,
): number {
  if (!isCorrect || remainingMs <= 0) {
    return 0;
  }
  const clampedMs = Math.min(ROUND_DURATION_MS, Math.max(0, remainingMs));
  const speedBonus = Math.ceil(clampedMs / 1000); // 1..10
  const basePoints = Math.min(20, 10 + speedBonus);
  return isBonus ? basePoints * 2 : basePoints;
}

/**
 * XP required to reach a given level (1..100).
 * Level 1 starts at 0 XP; Level 2 requires 130 XP; scales progressively up to Level 100.
 */
export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  const clamped = Math.min(100, Math.floor(level));
  let total = 0;
  for (let lv = 2; lv <= clamped; lv++) {
    total += Math.round(105 + lv * 18 + Math.pow(lv, 1.28) * 3.5);
  }
  return total;
}

export function getLevelFromXp(xp: number): number {
  let level = 1;
  while (level < 100 && xp >= xpRequiredForLevel(level + 1)) {
    level++;
  }
  return level;
}

export function getLevelProgress(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressRatio: number;
  isMaxLevel: boolean;
} {
  const level = getLevelFromXp(xp);
  if (level >= 100) {
    const cap = xpRequiredForLevel(100);
    return {
      level: 100,
      currentLevelXp: xp - cap,
      nextLevelXp: 0,
      progressRatio: 1,
      isMaxLevel: true,
    };
  }
  const floorXp = xpRequiredForLevel(level);
  const ceilXp = xpRequiredForLevel(level + 1);
  const span = Math.max(1, ceilXp - floorXp);
  const earnedInLevel = Math.max(0, xp - floorXp);
  return {
    level,
    currentLevelXp: earnedInLevel,
    nextLevelXp: span,
    progressRatio: Math.min(1, earnedInLevel / span),
    isMaxLevel: false,
  };
}

export interface XpBreakdown {
  scoreXp: number;
  completionXp: number;
  outcomeXp: number;
  perfectBonusXp: number;
  streakBonusXp: number;
  totalXp: number;
}

export function calculateMatchXp(params: {
  playerScore: number;
  correctCount: number;
  outcome: 'win' | 'loss' | 'tie' | 'solo';
  winStreak: number;
}): XpBreakdown {
  const scoreXp = Math.max(0, params.playerScore);
  const completionXp = 40;
  const outcomeXp =
    params.outcome === 'win'
      ? 100
      : params.outcome === 'tie'
        ? 50
        : params.outcome === 'solo'
          ? 25
          : 15;
  const perfectBonusXp = params.correctCount === TOTAL_ROUNDS ? 75 : 0;
  const streakBonusXp =
    params.outcome === 'win' ? Math.min(60, Math.max(0, (params.winStreak - 1) * 15)) : 0;

  return {
    scoreXp,
    completionXp,
    outcomeXp,
    perfectBonusXp,
    streakBonusXp,
    totalXp: scoreXp + completionXp + outcomeXp + perfectBonusXp + streakBonusXp,
  };
}

export interface TitleMilestone {
  level: number;
  title: string;
}

export function getCategoryTitleMilestones(category: Category): TitleMilestone[] {
  const short = category.name.replace(/: General$/, '');
  return [
    { level: 1, title: `${short} Rookie` },
    { level: 3, title: `${short} Enthusiast` },
    { level: 7, title: `${short} Regular` },
    { level: 12, title: `${short} Scholar` },
    { level: 20, title: `${short} Expert` },
    { level: 35, title: `${short} Virtuoso` },
    { level: 55, title: `${short} Master` },
    { level: 75, title: `${short} Legend` },
    { level: 100, title: category.championTitle ?? `Champion of ${short}` },
  ];
}

export function getUnlockedTitleForLevel(category: Category, level: number): string {
  const milestones = getCategoryTitleMilestones(category);
  let active = milestones[0].title;
  for (const m of milestones) {
    if (level >= m.level) {
      active = m.title;
    }
  }
  return active;
}

export function getNewlyUnlockedTitle(
  category: Category,
  previousLevel: number,
  newLevel: number,
): string | null {
  if (newLevel <= previousLevel) return null;
  const milestones = getCategoryTitleMilestones(category);
  let unlocked: string | null = null;
  for (const m of milestones) {
    if (m.level > previousLevel && m.level <= newLevel) {
      unlocked = m.title;
    }
  }
  return unlocked;
}

/**
 * Shuffle options deterministically or randomly while preserving the correct answer index.
 */
export function shuffleQuestionOptions(
  question: TriviaQuestion,
  rng: () => number = Math.random,
): ShuffledQuestion {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.answerIndex,
  }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  const correctIndex = indexed.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
  return {
    id: question.id,
    categoryId: question.categoryId,
    prompt: question.prompt,
    options: [indexed[0].text, indexed[1].text, indexed[2].text, indexed[3].text],
    correctIndex,
    difficulty: question.difficulty,
    fact: question.fact,
    visual: question.visual,
  };
}

/**
 * Selects 7 distinct questions for a QuizUp match, escalating difficulty slightly toward the Bonus Round.
 */
export function selectMatchQuestions(
  pool: TriviaQuestion[],
  rng: () => number = Math.random,
): ShuffledQuestion[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  const easy = copy.filter((q) => q.difficulty === 'easy');
  const medium = copy.filter((q) => q.difficulty === 'medium');
  const hard = copy.filter((q) => q.difficulty === 'hard');

  const chosen: TriviaQuestion[] = [];
  const usedIds = new Set<string>();

  const pickFrom = (buckets: TriviaQuestion[][]): TriviaQuestion | null => {
    for (const bucket of buckets) {
      while (bucket.length > 0) {
        const candidate = bucket.pop()!;
        if (!usedIds.has(candidate.id)) {
          usedIds.add(candidate.id);
          return candidate;
        }
      }
    }
    return null;
  };

  // Rounds 1-2: easy/medium, Rounds 3-5: medium/easy/hard, Round 6: medium/hard, Round 7 (Bonus): hard/medium
  const slotPlans: TriviaQuestion[][][] = [
    [easy, medium, hard],
    [easy, medium, hard],
    [medium, easy, hard],
    [medium, hard, easy],
    [medium, hard, easy],
    [hard, medium, easy],
    [hard, medium, easy],
  ];

  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const picked = pickFrom(slotPlans[i]);
    if (picked) {
      chosen.push(picked);
    }
  }

  return chosen.map((q) => shuffleQuestionOptions(q, rng));
}
