import type {
  BotTier,
  Category,
  Difficulty,
  OpponentProfile,
  RoundAnswer,
  ShuffledQuestion,
} from '../types/game';
import { calculateRoundPoints, getUnlockedTitleForLevel, ROUND_DURATION_MS } from './scoring.ts';

interface RivalIdentity {
  name: string;
  countryCode: string;
  countryFlag: string;
  countryName: string;
  avatarEmoji: string;
  avatarColor: string;
}

const GLOBAL_RIVALS: RivalIdentity[] = [
  { name: 'SorenLind', countryCode: 'IS', countryFlag: '🇮🇸', countryName: 'Iceland', avatarEmoji: '🦊', avatarColor: '#FF5454' },
  { name: 'MinaKato', countryCode: 'JP', countryFlag: '🇯🇵', countryName: 'Japan', avatarEmoji: '🦉', avatarColor: '#7048E8' },
  { name: 'MateoSilva', countryCode: 'BR', countryFlag: '🇧🇷', countryName: 'Brazil', avatarEmoji: '🦜', avatarColor: '#0CA678' },
  { name: 'ElenaVass', countryCode: 'GR', countryFlag: '🇬🇷', countryName: 'Greece', avatarEmoji: '🏛️', avatarColor: '#1C7ED6' },
  { name: 'LiamOCall', countryCode: 'IE', countryFlag: '🇮🇪', countryName: 'Ireland', avatarEmoji: '🍀', avatarColor: '#2F9E44' },
  { name: 'PriyaNair', countryCode: 'IN', countryFlag: '🇮🇳', countryName: 'India', avatarEmoji: '🦚', avatarColor: '#D6336C' },
  { name: 'NoahMercer', countryCode: 'US', countryFlag: '🇺🇸', countryName: 'United States', avatarEmoji: '🦅', avatarColor: '#364FC7' },
  { name: 'ChloeMoreau', countryCode: 'FR', countryFlag: '🇫🇷', countryName: 'France', avatarEmoji: '🥐', avatarColor: '#E03131' },
  { name: 'KofiMensah', countryCode: 'GH', countryFlag: '🇬🇭', countryName: 'Ghana', avatarEmoji: '🦁', avatarColor: '#D97706' },
  { name: 'HannaBerg', countryCode: 'SE', countryFlag: '🇸🇪', countryName: 'Sweden', avatarEmoji: '❄️', avatarColor: '#0B7285' },
  { name: 'DiegoRios', countryCode: 'MX', countryFlag: '🇲🇽', countryName: 'Mexico', avatarEmoji: '🌵', avatarColor: '#F76707' },
  { name: 'ZaraAlMansoor', countryCode: 'AE', countryFlag: '🇦🇪', countryName: 'UAE', avatarEmoji: '🌙', avatarColor: '#AE3EC9' },
  { name: 'TobyHoughton', countryCode: 'GB', countryFlag: '🇬🇧', countryName: 'United Kingdom', avatarEmoji: '🎩', avatarColor: '#1864AB' },
  { name: 'JiHoonPark', countryCode: 'KR', countryFlag: '🇰🇷', countryName: 'South Korea', avatarEmoji: '🐯', avatarColor: '#C2255C' },
  { name: 'SofiaConti', countryCode: 'IT', countryFlag: '🇮🇹', countryName: 'Italy', avatarEmoji: '🎭', avatarColor: '#E8590C' },
  { name: 'LucasWeber', countryCode: 'DE', countryFlag: '🇩🇪', countryName: 'Germany', avatarEmoji: '⚡', avatarColor: '#2B8A3E' },
  { name: 'AmaraOkafor', countryCode: 'NG', countryFlag: '🇳🇬', countryName: 'Nigeria', avatarEmoji: '🔥', avatarColor: '#E03131' },
  { name: 'FrejaNielsen', countryCode: 'DK', countryFlag: '🇩🇰', countryName: 'Denmark', avatarEmoji: '🦢', avatarColor: '#5C7CFA' },
  { name: 'CamilaVega', countryCode: 'ES', countryFlag: '🇪🇸', countryName: 'Spain', avatarEmoji: '🎸', avatarColor: '#D9480F' },
  { name: 'OwenMacLeod', countryCode: 'CA', countryFlag: '🇨🇦', countryName: 'Canada', avatarEmoji: '🍁', avatarColor: '#C92A2A' },
  { name: 'AishaTan', countryCode: 'SG', countryFlag: '🇸🇬', countryName: 'Singapore', avatarEmoji: '🐉', avatarColor: '#099268' },
  { name: 'JackHarlowAU', countryCode: 'AU', countryFlag: '🇦🇺', countryName: 'Australia', avatarEmoji: '🦘', avatarColor: '#F08C00' },
  { name: 'NadiaKowalski', countryCode: 'PL', countryFlag: '🇵🇱', countryName: 'Poland', avatarEmoji: '🧭', avatarColor: '#6741D9' },
  { name: 'YusufDemir', countryCode: 'TR', countryFlag: '🇹🇷', countryName: 'Turkey', avatarEmoji: '🧿', avatarColor: '#1971C2' },
];

export function generateOpponent(
  category: Category,
  playerLevel: number,
  tier: BotTier,
  rng: () => number = Math.random,
): OpponentProfile {
  const identity = GLOBAL_RIVALS[Math.floor(rng() * GLOBAL_RIVALS.length)];

  let level = Math.max(1, Math.min(100, playerLevel + Math.floor(rng() * 7) - 3));
  let accuracy = 0.72;
  let avgResponseMs = 3800;

  switch (tier) {
    case 'casual':
      level = Math.max(1, Math.min(18, Math.floor(rng() * 12) + 1));
      accuracy = 0.58 + rng() * 0.14;
      avgResponseMs = 4600 + rng() * 1600;
      break;
    case 'competitive':
      level = Math.max(6, Math.min(48, playerLevel + Math.floor(rng() * 12) + 2));
      accuracy = 0.76 + rng() * 0.12;
      avgResponseMs = 3100 + rng() * 1100;
      break;
    case 'champion':
      level = Math.max(45, Math.min(100, 65 + Math.floor(rng() * 36)));
      accuracy = 0.88 + rng() * 0.09;
      avgResponseMs = 1950 + rng() * 950;
      break;
    case 'adaptive':
    default: {
      const skillFactor = Math.min(1, (playerLevel - 1) / 35);
      accuracy = 0.64 + skillFactor * 0.24 + (rng() * 0.1 - 0.05);
      avgResponseMs = 4300 - skillFactor * 1600 + (rng() * 900 - 450);
      break;
    }
  }

  return {
    id: `rival-${identity.name.toLowerCase()}-${Math.floor(rng() * 9999)}`,
    name: identity.name,
    countryCode: identity.countryCode,
    countryFlag: identity.countryFlag,
    countryName: identity.countryName,
    avatarColor: identity.avatarColor,
    avatarEmoji: identity.avatarEmoji,
    level,
    title: getUnlockedTitleForLevel(category, level),
    rating: Math.round(950 + level * 14 + accuracy * 350),
    accuracy: Math.min(0.97, Math.max(0.45, accuracy)),
    avgResponseMs: Math.min(7200, Math.max(1450, Math.round(avgResponseMs))),
    tier,
  };
}

/**
 * Plans a realistic opponent answer & reaction time for a single question.
 */
export function simulateOpponentAnswer(
  opponent: OpponentProfile,
  question: ShuffledQuestion,
  isBonus: boolean,
  rng: () => number = Math.random,
): RoundAnswer {
  const difficultyMod: Record<Difficulty, { accDelta: number; timeDelta: number }> = {
    easy: { accDelta: 0.1, timeDelta: -650 },
    medium: { accDelta: 0, timeDelta: 0 },
    hard: { accDelta: -0.14, timeDelta: 850 },
  };

  const mod = difficultyMod[question.difficulty];
  const effectiveAccuracy = Math.min(0.97, Math.max(0.28, opponent.accuracy + mod.accDelta));
  const isCorrect = rng() < effectiveAccuracy;

  const jitter = (rng() - 0.5) * 2100;
  let responseMs = Math.round(opponent.avgResponseMs + mod.timeDelta + jitter);
  if (!isCorrect) {
    responseMs += Math.round(400 + rng() * 1400);
  }
  responseMs = Math.min(ROUND_DURATION_MS - 450, Math.max(1050, responseMs));

  let choiceIndex: number;
  if (isCorrect) {
    choiceIndex = question.correctIndex;
  } else {
    const wrongChoices = [0, 1, 2, 3].filter((idx) => idx !== question.correctIndex);
    choiceIndex = wrongChoices[Math.floor(rng() * wrongChoices.length)];
  }

  const remainingMs = ROUND_DURATION_MS - responseMs;
  const points = calculateRoundPoints(isCorrect, remainingMs, isBonus);

  return {
    choiceIndex,
    isCorrect,
    responseMs,
    points,
  };
}
