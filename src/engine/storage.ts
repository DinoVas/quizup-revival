import type {
  BadgeDefinition,
  Category,
  CategoryProgress,
  LeaderboardEntry,
  MatchSummary,
  SaveState,
} from '../types/game';
import { getLevelFromXp, getUnlockedTitleForLevel, MAX_MATCH_SCORE } from './scoring.ts';

const STORAGE_KEY = 'quizup-revival-save-v1';

export const COUNTRIES = [
  { code: 'US', flag: '🇺🇸', name: 'United States' },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
  { code: 'GR', flag: '🇬🇷', name: 'Greece' },
  { code: 'IS', flag: '🇮🇸', name: 'Iceland' },
  { code: 'CA', flag: '🇨🇦', name: 'Canada' },
  { code: 'DE', flag: '🇩🇪', name: 'Germany' },
  { code: 'FR', flag: '🇫🇷', name: 'France' },
  { code: 'ES', flag: '🇪🇸', name: 'Spain' },
  { code: 'IT', flag: '🇮🇹', name: 'Italy' },
  { code: 'JP', flag: '🇯🇵', name: 'Japan' },
  { code: 'KR', flag: '🇰🇷', name: 'South Korea' },
  { code: 'BR', flag: '🇧🇷', name: 'Brazil' },
  { code: 'IN', flag: '🇮🇳', name: 'India' },
  { code: 'AU', flag: '🇦🇺', name: 'Australia' },
  { code: 'SE', flag: '🇸🇪', name: 'Sweden' },
  { code: 'MX', flag: '🇲🇽', name: 'Mexico' },
];

export const AVATAR_OPTIONS = [
  { emoji: '⚡', color: '#FF5454' },
  { emoji: '🦊', color: '#F76707' },
  { emoji: '🦉', color: '#7048E8' },
  { emoji: '🐉', color: '#0CA678' },
  { emoji: '🚀', color: '#1C7ED6' },
  { emoji: '👑', color: '#D97706' },
  { emoji: '🎯', color: '#D6336C' },
  { emoji: '🧠', color: '#0B7285' },
  { emoji: '🦁', color: '#E03131' },
  { emoji: '🌟', color: '#5C7CFA' },
];

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  { id: 'first-match', name: 'First Bell', description: 'Complete your very first QuizUp match.', icon: '🔔', tier: 'bronze' },
  { id: 'first-win', name: 'On the Board', description: 'Win a head-to-head match.', icon: '🥇', tier: 'bronze' },
  { id: 'hot-streak-3', name: 'Hat Trick', description: 'Win 3 head-to-head matches in a row.', icon: '🔥', tier: 'silver' },
  { id: 'hot-streak-7', name: 'Unstoppable', description: 'Win 7 head-to-head matches in a row.', icon: '⚡', tier: 'gold' },
  { id: 'clean-sweep', name: '7 for 7', description: 'Answer all 7 rounds correctly in a single match.', icon: '💎', tier: 'silver' },
  { id: 'score-150', name: 'Lightning Reflex', description: 'Score 150 or more out of 160 in a match.', icon: '🚀', tier: 'gold' },
  { id: 'perfect-160', name: 'Absolute 160', description: 'Achieve the theoretical maximum score of 160.', icon: '👑', tier: 'legend' },
  { id: 'explorer-5', name: 'Curious Mind', description: 'Play matches in 5 different categories.', icon: '🧭', tier: 'bronze' },
  { id: 'explorer-15', name: 'Polymath', description: 'Play matches in 15 different categories.', icon: '🌍', tier: 'silver' },
  { id: 'explorer-35', name: 'Renaissance Soul', description: 'Play matches in 35 different categories.', icon: '🏛️', tier: 'gold' },
  { id: 'explorer-100', name: 'Centurion of Trivia', description: 'Play matches in 100 different categories.', icon: '🌟', tier: 'legend' },
  { id: 'level-10', name: 'Rising Specialist', description: 'Reach Level 10 in any category.', icon: '📈', tier: 'silver' },
  { id: 'level-25', name: 'Topic Master', description: 'Reach Level 25 in any category.', icon: '🏅', tier: 'gold' },
  { id: 'level-100', name: 'Category Champion', description: 'Reach Level 100 in any category.', icon: '🏆', tier: 'legend' },
  { id: 'veteran-25', name: 'QuizUp Regular', description: 'Complete 25 total matches.', icon: '🎮', tier: 'silver' },
  { id: 'bonus-clutch', name: 'Bonus Clutch', description: 'Score 34+ points on the Bonus Round.', icon: '🎯', tier: 'bronze' },
];

export function createDefaultSaveState(): SaveState {
  return {
    version: 2,
    profile: {
      name: 'Player 1',
      countryCode: 'US',
      countryFlag: '🇺🇸',
      countryName: 'United States',
      avatarEmoji: '⚡',
      avatarColor: '#FF5454',
      equippedTitle: 'Trivia Challenger',
      soundEnabled: true,
      showFacts: true,
      preferredBotTier: 'adaptive',
    },
    partner: {
      name: 'Player 2',
      countryCode: 'US',
      countryFlag: '🇺🇸',
      avatarEmoji: '🌟',
      avatarColor: '#7048E8',
    },
    twoPlayerSeries: {
      p1Wins: 0,
      p2Wins: 0,
      ties: 0,
      matchesPlayed: 0,
    },
    twoPlayerPreferredMode: 'local-duel',
    categories: {},
    favorites: ['english-grammar', 'english-vocabulary', 'rocky-trivia', 'general-knowledge'],
    history: [],
    unlockedBadges: [],
    globalWinStreak: 0,
    bestGlobalWinStreak: 0,
    totalPerfectMatches: 0,
  };
}

export function loadSaveState(): SaveState {
  if (typeof window === 'undefined') return createDefaultSaveState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSaveState();
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const defaults = createDefaultSaveState();
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
      },
      partner: {
        ...defaults.partner,
        ...(parsed.partner ?? {}),
      },
      twoPlayerSeries: {
        ...defaults.twoPlayerSeries,
        ...(parsed.twoPlayerSeries ?? {}),
      },
      twoPlayerPreferredMode:
        parsed.twoPlayerPreferredMode === 'local-pass' ? 'local-pass' : 'local-duel',
      categories: parsed.categories ?? {},
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : defaults.favorites,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
    };
  } catch {
    return createDefaultSaveState();
  }
}

export function persistSaveState(state: SaveState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getOrCreateCategoryProgress(
  state: SaveState,
  categoryId: string,
): CategoryProgress {
  return (
    state.categories[categoryId] ?? {
      categoryId,
      xp: 0,
      level: 1,
      matches: 0,
      wins: 0,
      losses: 0,
      ties: 0,
      bestScore: 0,
      currentStreak: 0,
      bestStreak: 0,
      lastPlayedAt: null,
    }
  );
}

export function recordMatchInSave(
  state: SaveState,
  summary: MatchSummary,
): { nextState: SaveState; newlyUnlockedBadges: string[] } {
  const prevCat = getOrCreateCategoryProgress(state, summary.categoryId);
  const nextXp = prevCat.xp + summary.xpEarned;
  const nextLevel = getLevelFromXp(nextXp);

  const isWin = summary.outcome === 'win';
  const isLoss = summary.outcome === 'loss';
  const isTie = summary.outcome === 'tie';

  const nextCatStreak = isWin ? prevCat.currentStreak + 1 : isLoss ? 0 : prevCat.currentStreak;
  const nextGlobalStreak = isWin
    ? state.globalWinStreak + 1
    : isLoss
      ? 0
      : state.globalWinStreak;

  const updatedCat: CategoryProgress = {
    ...prevCat,
    xp: nextXp,
    level: nextLevel,
    matches: prevCat.matches + 1,
    wins: prevCat.wins + (isWin ? 1 : 0),
    losses: prevCat.losses + (isLoss ? 1 : 0),
    ties: prevCat.ties + (isTie ? 1 : 0),
    bestScore: Math.max(prevCat.bestScore, summary.playerScore),
    currentStreak: nextCatStreak,
    bestStreak: Math.max(prevCat.bestStreak, nextCatStreak),
    lastPlayedAt: summary.playedAt,
  };

  const nextCategories = {
    ...state.categories,
    [summary.categoryId]: updatedCat,
  };

  const nextTotalPerfect =
    state.totalPerfectMatches + (summary.playerScore === MAX_MATCH_SCORE ? 1 : 0);

  const totalMatches = Object.values(nextCategories).reduce((acc, c) => acc + c.matches, 0);
  const playedCategoryCount = Object.values(nextCategories).filter((c) => c.matches > 0).length;
  const maxCategoryLevel = Object.values(nextCategories).reduce(
    (max, c) => Math.max(max, c.level),
    1,
  );
  const bonusRound = summary.rounds.find((r) => r.isBonus);
  const bonusPoints = bonusRound?.player.points ?? 0;

  const earnedSet = new Set(state.unlockedBadges);
  const newlyUnlockedBadges: string[] = [];

  const grant = (badgeId: string, condition: boolean) => {
    if (condition && !earnedSet.has(badgeId)) {
      earnedSet.add(badgeId);
      newlyUnlockedBadges.push(badgeId);
    }
  };

  grant('first-match', totalMatches >= 1);
  grant('first-win', isWin);
  grant('hot-streak-3', nextGlobalStreak >= 3);
  grant('hot-streak-7', nextGlobalStreak >= 7);
  grant('clean-sweep', summary.correctCount === summary.totalRounds);
  grant('score-150', summary.playerScore >= 150);
  grant('perfect-160', summary.playerScore >= MAX_MATCH_SCORE);
  grant('explorer-5', playedCategoryCount >= 5);
  grant('explorer-15', playedCategoryCount >= 15);
  grant('explorer-35', playedCategoryCount >= 35);
  grant('explorer-100', playedCategoryCount >= 100);
  grant('level-10', maxCategoryLevel >= 10);
  grant('level-25', maxCategoryLevel >= 25);
  grant('level-100', maxCategoryLevel >= 100);
  grant('veteran-25', totalMatches >= 25);
  grant('bonus-clutch', bonusPoints >= 34);

  const enrichedSummary: MatchSummary = {
    ...summary,
    newlyUnlockedBadges,
  };

  const isTwoPlayer = summary.mode === 'local-duel' || summary.mode === 'local-pass';
  const nextSeries = isTwoPlayer
    ? {
        p1Wins: state.twoPlayerSeries.p1Wins + (isWin ? 1 : 0),
        p2Wins: state.twoPlayerSeries.p2Wins + (isLoss ? 1 : 0),
        ties: state.twoPlayerSeries.ties + (isTie ? 1 : 0),
        matchesPlayed: state.twoPlayerSeries.matchesPlayed + 1,
      }
    : state.twoPlayerSeries;

  const nextState: SaveState = {
    ...state,
    twoPlayerSeries: nextSeries,
    categories: nextCategories,
    history: [enrichedSummary, ...state.history].slice(0, 60),
    unlockedBadges: Array.from(earnedSet),
    globalWinStreak: nextGlobalStreak,
    bestGlobalWinStreak: Math.max(state.bestGlobalWinStreak, nextGlobalStreak),
    totalPerfectMatches: nextTotalPerfect,
  };

  return { nextState, newlyUnlockedBadges };
}

/**
 * Generates a deterministic regional/global leaderboard for any of the 108 categories,
 * inserting the player at their live rank.
 */
export function buildCategoryLeaderboard(
  category: Category,
  save: SaveState,
): LeaderboardEntry[] {
  let seed = 0;
  for (let i = 0; i < category.id.length; i++) {
    seed = (seed * 31 + category.id.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  const handles = [
    { name: 'ReykjavikAce', flag: '🇮🇸', emoji: '🦊', color: '#FF5454' },
    { name: 'AthenaMind', flag: '🇬🇷', emoji: '🦉', color: '#1C7ED6' },
    { name: 'KyotoSpark', flag: '🇯🇵', emoji: '⚡', color: '#7048E8' },
    { name: 'VelvetQuizzer', flag: '🇬🇧', emoji: '🎩', color: '#D6336C' },
    { name: 'SambaBrain', flag: '🇧🇷', emoji: '🦜', color: '#0CA678' },
    { name: 'NordicPulse', flag: '🇸🇪', emoji: '❄️', color: '#0B7285' },
    { name: 'MapleSage', flag: '🇨🇦', emoji: '🍁', color: '#E03131' },
    { name: 'SeoulComet', flag: '🇰🇷', emoji: '🐯', color: '#F76707' },
    { name: 'AlpineWit', flag: '🇩🇪', emoji: '🧭', color: '#2F9E44' },
    { name: 'MadridNova', flag: '🇪🇸', emoji: '🎸', color: '#AE3EC9' },
  ];

  const entries: Omit<LeaderboardEntry, 'rank'>[] = handles.map((h, idx) => {
    const xp = Math.round(6200 - idx * 540 + nextRand() * 340);
    const level = getLevelFromXp(xp);
    return {
      name: h.name,
      flag: h.flag,
      avatarEmoji: h.emoji,
      avatarColor: h.color,
      level,
      title: getUnlockedTitleForLevel(category, level),
      xp,
      isPlayer: false,
    };
  });

  const playerProgress = getOrCreateCategoryProgress(save, category.id);
  entries.push({
    name: save.profile.name,
    flag: save.profile.countryFlag,
    avatarEmoji: save.profile.avatarEmoji,
    avatarColor: save.profile.avatarColor,
    level: playerProgress.level,
    title: getUnlockedTitleForLevel(category, playerProgress.level),
    xp: playerProgress.xp,
    isPlayer: true,
  });

  entries.sort((a, b) => b.xp - a.xp);
  return entries.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}
