export type HubId =
  | 'general'
  | 'science'
  | 'history'
  | 'geography'
  | 'movies'
  | 'tv'
  | 'music'
  | 'sports'
  | 'games'
  | 'arts'
  | 'tech'
  | 'lifestyle';

export interface TopicHub {
  id: HubId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  softBg: string;
  icon: string;
}

export interface Category {
  id: string;
  name: string;
  hubId: HubId;
  icon: string;
  tagline: string;
  accent?: string;
  championTitle?: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface TriviaQuestion {
  id: string;
  categoryId: string;
  prompt: string;
  options: [string, string, string, string];
  answerIndex: 0 | 1 | 2 | 3;
  difficulty: Difficulty;
  fact?: string;
  visual?: {
    kind: 'flag' | 'symbol' | 'equation' | 'badge';
    value: string;
    label?: string;
  };
}

export interface ShuffledQuestion {
  id: string;
  categoryId: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  difficulty: Difficulty;
  fact?: string;
  visual?: TriviaQuestion['visual'];
}

export type MatchMode = 'versus' | 'solo' | 'local-duel' | 'local-pass';
export type BotTier = 'adaptive' | 'casual' | 'competitive' | 'champion';

export interface PartnerProfile {
  name: string;
  countryCode: string;
  countryFlag: string;
  avatarEmoji: string;
  avatarColor: string;
}

export interface TwoPlayerSeries {
  p1Wins: number;
  p2Wins: number;
  ties: number;
  matchesPlayed: number;
}

export interface OpponentProfile {
  id: string;
  name: string;
  countryCode: string;
  countryFlag: string;
  countryName: string;
  avatarColor: string;
  avatarEmoji: string;
  level: number;
  title: string;
  rating: number;
  accuracy: number; // 0..1
  avgResponseMs: number;
  tier: BotTier;
}

export interface RoundAnswer {
  choiceIndex: number | null; // null = timed out
  isCorrect: boolean;
  responseMs: number;
  points: number;
}

export interface RoundResult {
  roundNumber: number; // 1..7
  isBonus: boolean;
  question: ShuffledQuestion;
  player: RoundAnswer;
  opponent: RoundAnswer | null;
}

export interface MatchSummary {
  id: string;
  categoryId: string;
  categoryName: string;
  mode: MatchMode;
  playedAt: string;
  playerScore: number;
  opponentScore: number | null;
  opponentName: string | null;
  opponentFlag: string | null;
  outcome: 'win' | 'loss' | 'tie' | 'solo';
  correctCount: number;
  totalRounds: number;
  xpEarned: number;
  previousLevel: number;
  newLevel: number;
  newlyUnlockedTitle: string | null;
  newlyUnlockedBadges: string[];
  rounds: RoundResult[];
}

export interface CategoryProgress {
  categoryId: string;
  xp: number;
  level: number;
  matches: number;
  wins: number;
  losses: number;
  ties: number;
  bestScore: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedAt: string | null;
}

export interface PlayerProfile {
  name: string;
  countryCode: string;
  countryFlag: string;
  countryName: string;
  avatarEmoji: string;
  avatarColor: string;
  equippedTitle: string;
  soundEnabled: boolean;
  showFacts: boolean;
  preferredBotTier: BotTier;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold' | 'legend';
}

export interface SaveState {
  version: number;
  profile: PlayerProfile;
  partner: PartnerProfile;
  twoPlayerSeries: TwoPlayerSeries;
  twoPlayerPreferredMode: 'local-duel' | 'local-pass';
  categories: Record<string, CategoryProgress>;
  favorites: string[];
  history: MatchSummary[];
  unlockedBadges: string[];
  globalWinStreak: number;
  bestGlobalWinStreak: number;
  totalPerfectMatches: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  flag: string;
  avatarEmoji: string;
  avatarColor: string;
  level: number;
  title: string;
  xp: number;
  isPlayer: boolean;
}
