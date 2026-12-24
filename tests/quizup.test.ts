import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES } from '../src/data/categories.ts';
import { HUB_MAP, TOPIC_HUBS } from '../src/data/hubs.ts';
import { getQuestionsForCategory, getStaticQuestionCount, STATIC_QUESTIONS } from '../src/data/questions/index.ts';
import {
  calculateMatchXp,
  calculateRoundPoints,
  getLevelFromXp,
  getUnlockedTitleForLevel,
  MAX_MATCH_SCORE,
  ROUND_DURATION_MS,
  selectMatchQuestions,
  TOTAL_ROUNDS,
  xpRequiredForLevel,
} from '../src/engine/scoring.ts';
import { generateOpponent, simulateOpponentAnswer } from '../src/engine/aiOpponent.ts';
import { createDefaultSaveState, recordMatchInSave } from '../src/engine/storage.ts';

test('catalog has at least 100 distinct categories across 12 topic hubs', () => {
  assert.ok(CATEGORIES.length >= 100, `Expected >= 100 categories, got ${CATEGORIES.length}`);
  assert.equal(CATEGORIES.length, 114);
  assert.equal(TOPIC_HUBS.length, 12);

  const ids = new Set<string>();
  for (const cat of CATEGORIES) {
    assert.ok(!ids.has(cat.id), `Duplicate category id: ${cat.id}`);
    ids.add(cat.id);
    assert.ok(HUB_MAP[cat.hubId], `Invalid hubId ${cat.hubId} on ${cat.id}`);
    assert.ok(cat.name.length > 0);
    assert.ok(cat.tagline.length > 0);
  }

  for (const featuredId of [
    'english-grammar',
    'english-vocabulary',
    'english-tenses',
    'rocky-trivia',
    'harry-potter-trivia',
    'movies-general',
    'tv-shows-general',
    'friends-tv',
    'game-of-thrones',
  ]) {
    assert.ok(ids.has(featuredId), `Missing requested category: ${featuredId}`);
    assert.equal(getStaticQuestionCount(featuredId), 15, `${featuredId} should have 15 questions`);
  }
});

test('every one of the 114 categories has >= 10 valid unique curated questions', () => {
  assert.ok(STATIC_QUESTIONS.length >= 1185, `Expected >= 1185 questions, got ${STATIC_QUESTIONS.length}`);

  for (const cat of CATEGORIES) {
    const staticCount = getStaticQuestionCount(cat.id);
    assert.ok(
      staticCount >= 10,
      `Category ${cat.id} only has ${staticCount} static questions (need >= 10)`,
    );

    const allQuestions = getQuestionsForCategory(cat.id);
    const seenPrompts = new Set<string>();

    for (const q of allQuestions) {
      assert.equal(q.categoryId, cat.id);
      assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
      assert.ok(
        q.answerIndex >= 0 && q.answerIndex <= 3,
        `Question ${q.id} has invalid answerIndex ${q.answerIndex}`,
      );
      const uniqueOptions = new Set(q.options.map((o) => o.trim().toLowerCase()));
      assert.equal(uniqueOptions.size, 4, `Question ${q.id} has duplicate options`);
      const normPrompt = q.prompt.trim().toLowerCase();
      if (!q.id.startsWith('dyn-flag-')) {
        assert.ok(!seenPrompts.has(normPrompt), `Duplicate prompt in ${cat.id}: ${q.prompt}`);
        seenPrompts.add(normPrompt);
      }
    }

    // Verify match selection works cleanly for every single category
    const matchQs = selectMatchQuestions(allQuestions);
    assert.equal(matchQs.length, TOTAL_ROUNDS, `Category ${cat.id} did not yield 7 match questions`);
    const ids = new Set(matchQs.map((q) => q.id));
    assert.equal(ids.size, TOTAL_ROUNDS, `Category ${cat.id} returned duplicate match questions`);
  }
});

test('QuizUp exact 7-round scoring reaches 160 maximum', () => {
  assert.equal(MAX_MATCH_SCORE, 160);
  // Instant correct normal round => 20 pts
  assert.equal(calculateRoundPoints(true, ROUND_DURATION_MS, false), 20);
  // Just under 1s remaining normal round => 11 pts
  assert.equal(calculateRoundPoints(true, 100, false), 11);
  // Instant correct bonus round => 40 pts
  assert.equal(calculateRoundPoints(true, ROUND_DURATION_MS, true), 40);
  // Wrong or timeout => 0 pts
  assert.equal(calculateRoundPoints(false, 9000, false), 0);
  assert.equal(calculateRoundPoints(true, 0, true), 0);

  const perfectTotal =
    6 * calculateRoundPoints(true, ROUND_DURATION_MS, false) +
    calculateRoundPoints(true, ROUND_DURATION_MS, true);
  assert.equal(perfectTotal, 160);
});

test('leveling reaches Level 100 Champion title and records badges', () => {
  const cat = CATEGORIES[0];
  assert.equal(getLevelFromXp(0), 1);
  assert.equal(getLevelFromXp(xpRequiredForLevel(100)), 100);
  assert.equal(getUnlockedTitleForLevel(cat, 100), `Champion of ${cat.name}`);

  const xp = calculateMatchXp({
    playerScore: 160,
    correctCount: 7,
    outcome: 'win',
    winStreak: 1,
  });
  assert.equal(xp.totalXp, 160 + 40 + 100 + 75);

  const opp = generateOpponent(cat, 5, 'competitive');
  const pool = getQuestionsForCategory(cat.id);
  const qs = selectMatchQuestions(pool);
  const aiAns = simulateOpponentAnswer(opp, qs[0], false);
  assert.ok(aiAns.points >= 0 && aiAns.points <= 20);

  const save = createDefaultSaveState();
  const { nextState, newlyUnlockedBadges } = recordMatchInSave(save, {
    id: 'test-1',
    categoryId: cat.id,
    categoryName: cat.name,
    mode: 'versus',
    playedAt: new Date().toISOString(),
    playerScore: 160,
    opponentScore: 120,
    opponentName: opp.name,
    opponentFlag: opp.countryFlag,
    outcome: 'win',
    correctCount: 7,
    totalRounds: 7,
    xpEarned: xp.totalXp,
    previousLevel: 1,
    newLevel: getLevelFromXp(xp.totalXp),
    newlyUnlockedTitle: null,
    newlyUnlockedBadges: [],
    rounds: qs.map((q, idx) => ({
      roundNumber: idx + 1,
      isBonus: idx === 6,
      question: q,
      player: {
        choiceIndex: q.correctIndex,
        isCorrect: true,
        responseMs: 800,
        points: idx === 6 ? 40 : 20,
      },
      opponent: aiAns,
    })),
  });

  assert.ok(nextState.categories[cat.id].level >= 2);
  assert.ok(newlyUnlockedBadges.includes('perfect-160'));
  assert.ok(newlyUnlockedBadges.includes('first-win'));

  // Verify 2-player series tracking
  const twoPlayerResult = recordMatchInSave(nextState, {
    id: 'test-2p',
    categoryId: 'rocky-trivia',
    categoryName: 'Rocky Trivia',
    mode: 'local-duel',
    playedAt: new Date().toISOString(),
    playerScore: 112,
    opponentScore: 134,
    opponentName: 'Partner',
    opponentFlag: '🇺🇸',
    outcome: 'loss',
    correctCount: 5,
    totalRounds: 7,
    xpEarned: 167,
    previousLevel: 1,
    newLevel: 2,
    newlyUnlockedTitle: null,
    newlyUnlockedBadges: [],
    rounds: [],
  });
  assert.equal(twoPlayerResult.nextState.twoPlayerSeries.p2Wins, 1);
  assert.equal(twoPlayerResult.nextState.twoPlayerSeries.matchesPlayed, 1);
});
