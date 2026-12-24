import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, FastForward, Keyboard, Lock, Volume2, VolumeX } from 'lucide-react';
import type {
  BotTier,
  Category,
  MatchMode,
  MatchSummary,
  OpponentProfile,
  RoundAnswer,
  RoundResult,
  SaveState,
  ShuffledQuestion,
} from '../types/game';
import { HUB_MAP } from '../data/hubs';
import { getQuestionsForCategory } from '../data/questions';
import {
  BONUS_ROUND_NUMBER,
  calculateMatchXp,
  calculateRoundPoints,
  getLevelFromXp,
  getNewlyUnlockedTitle,
  getUnlockedTitleForLevel,
  MAX_MATCH_SCORE,
  ROUND_DURATION_MS,
  selectMatchQuestions,
  TOTAL_ROUNDS,
} from '../engine/scoring';
import { generateOpponent, simulateOpponentAnswer } from '../engine/aiOpponent';
import { getOrCreateCategoryProgress } from '../engine/storage';
import { soundEngine } from '../engine/sound';

interface MatchArenaProps {
  category: Category;
  mode: MatchMode;
  tier: BotTier;
  save: SaveState;
  rematchOpponent?: OpponentProfile | null;
  onToggleSound: () => void;
  onExit: () => void;
  onComplete: (summary: MatchSummary, opponent: OpponentProfile | null) => void;
}

type ArenaPhase = 'matchmaking' | 'round-intro' | 'pass-handoff' | 'question' | 'reveal';

const P1_NUM_KEYS = ['1', '2', '3', '4'];
const P1_ALPHA_KEYS = ['a', 's', 'd', 'f'];
const P2_NUM_KEYS = ['7', '8', '9', '0'];
const P2_ALPHA_KEYS = ['j', 'k', 'l', ';'];

const P1_LABELS = ['A / 1', 'S / 2', 'D / 3', 'F / 4'];
const P2_LABELS = ['J / 7', 'K / 8', 'L / 9', '; / 0'];

export function MatchArena({
  category,
  mode,
  tier,
  save,
  rematchOpponent,
  onToggleSound,
  onExit,
  onComplete,
}: MatchArenaProps) {
  const hub = HUB_MAP[category.hubId];
  const catProgress = getOrCreateCategoryProgress(save, category.id);
  const playerLevel = catProgress.level;
  const playerTitle = getUnlockedTitleForLevel(category, playerLevel);
  const isTwoPlayer = mode === 'local-duel' || mode === 'local-pass';

  const questions = useMemo<ShuffledQuestion[]>(() => {
    const pool = getQuestionsForCategory(category.id);
    return selectMatchQuestions(pool);
  }, [category.id]);

  const opponent = useMemo<OpponentProfile | null>(() => {
    if (mode === 'solo') return null;
    if (isTwoPlayer) {
      return {
        id: 'local-player-2',
        name: save.partner.name,
        countryCode: save.partner.countryCode,
        countryFlag: save.partner.countryFlag,
        countryName: save.partner.countryCode,
        avatarColor: save.partner.avatarColor,
        avatarEmoji: save.partner.avatarEmoji,
        level: 1,
        title: 'Player 2',
        rating: 1200,
        accuracy: 1,
        avgResponseMs: 3000,
        tier: 'adaptive',
      };
    }
    return rematchOpponent ?? generateOpponent(category, playerLevel, tier);
  }, [
    category,
    isTwoPlayer,
    mode,
    playerLevel,
    rematchOpponent,
    save.partner.avatarColor,
    save.partner.avatarEmoji,
    save.partner.countryCode,
    save.partner.countryFlag,
    save.partner.name,
    tier,
  ]);

  const [phase, setPhase] = useState<ArenaPhase>(mode === 'versus' ? 'matchmaking' : 'round-intro');
  const [matchFound, setMatchFound] = useState(Boolean(rematchOpponent));
  const [roundIndex, setRoundIndex] = useState(0);
  const [passTurn, setPassTurn] = useState<1 | 2>(1);
  const [remainingMs, setRemainingMs] = useState(ROUND_DURATION_MS);
  const [playerAnswer, setPlayerAnswer] = useState<RoundAnswer | null>(null);
  const [opponentAnswer, setOpponentAnswer] = useState<RoundAnswer | null>(null);
  const [opponentLockedIn, setOpponentLockedIn] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [playerStreak, setPlayerStreak] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);

  const roundStartRef = useRef<number>(0);
  const plannedAiRef = useRef<RoundAnswer | null>(null);
  const lastTickSecRef = useRef<number>(10);
  const completedRef = useRef<boolean>(false);

  const currentQuestion = questions[roundIndex];
  const roundNumber = roundIndex + 1;
  const isBonus = roundNumber === BONUS_ROUND_NUMBER;

  const beginQuestionClock = useCallback(() => {
    setRemainingMs(ROUND_DURATION_MS);
    lastTickSecRef.current = 10;
    roundStartRef.current = performance.now();
    setPhase('question');
  }, []);

  // Matchmaking phase animation
  useEffect(() => {
    if (phase !== 'matchmaking') return;
    const foundTimer = window.setTimeout(() => {
      setMatchFound(true);
      soundEngine.playMatchFound();
    }, rematchOpponent ? 250 : 950);

    const startTimer = window.setTimeout(() => {
      setPhase('round-intro');
    }, rematchOpponent ? 1150 : 2100);

    return () => {
      window.clearTimeout(foundTimer);
      window.clearTimeout(startTimer);
    };
  }, [phase, rematchOpponent]);

  // Round intro phase -> starts question (or pass-and-play handoff)
  useEffect(() => {
    if (phase !== 'round-intro') return;
    if (isBonus) {
      soundEngine.playBonusIntro();
    }
    const introTimer = window.setTimeout(() => {
      setPlayerAnswer(null);
      setOpponentAnswer(null);
      setOpponentLockedIn(false);
      setPassTurn(1);

      if (mode === 'local-pass') {
        setPhase('pass-handoff');
        return;
      }

      if (mode === 'versus' && opponent && currentQuestion) {
        plannedAiRef.current = simulateOpponentAnswer(opponent, currentQuestion, isBonus);
      } else {
        plannedAiRef.current = null;
      }
      beginQuestionClock();
    }, isBonus ? 1450 : 1050);

    return () => window.clearTimeout(introTimer);
  }, [phase, roundIndex, isBonus, mode, opponent, currentQuestion, beginQuestionClock]);

  // Finalize current round into reveal phase
  const resolveRound = useCallback(
    (finalPlayer: RoundAnswer, finalOpponent: RoundAnswer | null) => {
      if (!currentQuestion) return;

      setPlayerAnswer(finalPlayer);
      setOpponentAnswer(finalOpponent);
      setPlayerScore((prev) => prev + finalPlayer.points);
      if (finalOpponent) {
        setOpponentScore((prev) => prev + finalOpponent.points);
      }

      if (finalPlayer.isCorrect || (isTwoPlayer && finalOpponent?.isCorrect)) {
        const nextStreak = finalPlayer.isCorrect ? playerStreak + 1 : 0;
        setPlayerStreak(nextStreak);
        soundEngine.playCorrect(Math.max(1, nextStreak));
      } else {
        setPlayerStreak(0);
        soundEngine.playWrong();
      }

      const roundRecord: RoundResult = {
        roundNumber,
        isBonus,
        question: currentQuestion,
        player: finalPlayer,
        opponent: finalOpponent,
      };
      setResults((prev) => [...prev, roundRecord]);
      setPhase('reveal');
    },
    [currentQuestion, isBonus, isTwoPlayer, playerStreak, roundNumber],
  );

  // Live 10-second question clock + AI rival lock-in
  useEffect(() => {
    if (phase !== 'question' || !currentQuestion) return;

    let rafId = 0;

    const tick = () => {
      const elapsed = performance.now() - roundStartRef.current;
      const left = Math.max(0, ROUND_DURATION_MS - elapsed);
      setRemainingMs(left);

      const secLeft = Math.ceil(left / 1000);
      if (secLeft < lastTickSecRef.current && secLeft > 0 && secLeft <= 3) {
        lastTickSecRef.current = secLeft;
        soundEngine.playTick(secLeft <= 2);
      }

      // Check AI lock-in in Versus mode
      if (mode === 'versus' && plannedAiRef.current && !opponentLockedIn) {
        if (elapsed >= plannedAiRef.current.responseMs) {
          setOpponentLockedIn(true);
          setOpponentAnswer(plannedAiRef.current);
        }
      }

      if (left <= 0) {
        if (mode === 'local-pass') {
          const timeoutAns: RoundAnswer = {
            choiceIndex: null,
            isCorrect: false,
            responseMs: ROUND_DURATION_MS,
            points: 0,
          };
          if (passTurn === 1) {
            setPlayerAnswer(timeoutAns);
            setPassTurn(2);
            setPhase('pass-handoff');
          } else {
            resolveRound(playerAnswer ?? timeoutAns, timeoutAns);
          }
          return;
        }

        const timeoutPlayer: RoundAnswer = playerAnswer ?? {
          choiceIndex: null,
          isCorrect: false,
          responseMs: ROUND_DURATION_MS,
          points: 0,
        };
        const timeoutOpponent: RoundAnswer | null =
          mode === 'solo'
            ? null
            : opponentAnswer ??
              plannedAiRef.current ?? {
                choiceIndex: null,
                isCorrect: false,
                responseMs: ROUND_DURATION_MS,
                points: 0,
              };
        resolveRound(timeoutPlayer, timeoutOpponent);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    phase,
    currentQuestion,
    mode,
    passTurn,
    opponentLockedIn,
    playerAnswer,
    opponentAnswer,
    resolveRound,
  ]);

  // If both players answered during 'question' phase, resolve immediately!
  useEffect(() => {
    if (phase !== 'question') return;
    if (mode === 'solo' && playerAnswer) {
      resolveRound(playerAnswer, null);
      return;
    }
    if (mode === 'versus' && playerAnswer && opponentLockedIn && opponentAnswer) {
      resolveRound(playerAnswer, opponentAnswer);
      return;
    }
    if (mode === 'local-duel' && playerAnswer && opponentAnswer) {
      resolveRound(playerAnswer, opponentAnswer);
    }
  }, [phase, mode, playerAnswer, opponentLockedIn, opponentAnswer, resolveRound]);

  const handlePlayerPick = useCallback(
    (choiceIndex: number) => {
      if (phase !== 'question' || !currentQuestion) return;

      const elapsed = Math.min(ROUND_DURATION_MS, Math.round(performance.now() - roundStartRef.current));
      const left = Math.max(0, ROUND_DURATION_MS - elapsed);
      const isCorrect = choiceIndex === currentQuestion.correctIndex;
      const points = calculateRoundPoints(isCorrect, left, isBonus);
      const ans: RoundAnswer = { choiceIndex, isCorrect, responseMs: elapsed, points };

      if (mode === 'local-pass') {
        if (passTurn === 1) {
          if (playerAnswer) return;
          soundEngine.playTick(false);
          setPlayerAnswer(ans);
          setPassTurn(2);
          setPhase('pass-handoff');
        } else {
          if (opponentAnswer) return;
          setOpponentLockedIn(true);
          resolveRound(playerAnswer ?? ans, ans);
        }
        return;
      }

      if (playerAnswer) return;
      if (mode === 'local-duel') {
        soundEngine.playTick(false);
      }
      setPlayerAnswer(ans);
    },
    [phase, currentQuestion, isBonus, mode, passTurn, playerAnswer, opponentAnswer, resolveRound],
  );

  const handleLocalP2Pick = useCallback(
    (choiceIndex: number) => {
      if (phase !== 'question' || mode !== 'local-duel' || opponentAnswer || !currentQuestion) return;
      const elapsed = Math.min(ROUND_DURATION_MS, Math.round(performance.now() - roundStartRef.current));
      const left = Math.max(0, ROUND_DURATION_MS - elapsed);
      const isCorrect = choiceIndex === currentQuestion.correctIndex;
      const points = calculateRoundPoints(isCorrect, left, isBonus);
      soundEngine.playTick(false);
      setOpponentLockedIn(true);
      setOpponentAnswer({ choiceIndex, isCorrect, responseMs: elapsed, points });
    },
    [phase, mode, opponentAnswer, currentQuestion, isBonus],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'pass-handoff' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        beginQuestionClock();
        return;
      }

      if (phase !== 'question') return;
      const lower = e.key.toLowerCase();

      if (mode === 'local-duel') {
        const p1Num = P1_NUM_KEYS.indexOf(lower);
        const p1Alpha = P1_ALPHA_KEYS.indexOf(lower);
        if (p1Num !== -1) {
          e.preventDefault();
          handlePlayerPick(p1Num);
          return;
        }
        if (p1Alpha !== -1) {
          e.preventDefault();
          handlePlayerPick(p1Alpha);
          return;
        }

        const p2Num = P2_NUM_KEYS.indexOf(lower);
        const p2Alpha = P2_ALPHA_KEYS.indexOf(lower);
        if (p2Num !== -1) {
          e.preventDefault();
          handleLocalP2Pick(p2Num);
          return;
        }
        if (p2Alpha !== -1) {
          e.preventDefault();
          handleLocalP2Pick(p2Alpha);
        }
        return;
      }

      // Versus, Solo, or Pass-and-Play active turn
      const idx = P1_NUM_KEYS.indexOf(lower);
      if (idx !== -1) {
        e.preventDefault();
        handlePlayerPick(idx);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, mode, beginQuestionClock, handlePlayerPick, handleLocalP2Pick]);

  const advanceToNextRound = useCallback(() => {
    if (roundIndex + 1 < questions.length) {
      setRoundIndex((prev) => prev + 1);
      setPhase('round-intro');
    } else if (!completedRef.current) {
      completedRef.current = true;
      const finalPlayerScore = results.reduce((sum, r) => sum + r.player.points, 0);
      const finalOpponentScore =
        mode === 'solo'
          ? null
          : results.reduce((sum, r) => sum + (r.opponent?.points ?? 0), 0);

      let outcome: MatchSummary['outcome'] = 'solo';
      if (finalOpponentScore !== null) {
        if (finalPlayerScore > finalOpponentScore) outcome = 'win';
        else if (finalPlayerScore < finalOpponentScore) outcome = 'loss';
        else outcome = 'tie';
      }

      const correctCount = results.filter((r) => r.player.isCorrect).length;
      const nextStreak = outcome === 'win' ? save.globalWinStreak + 1 : 0;
      const xp = calculateMatchXp({
        playerScore: finalPlayerScore,
        correctCount,
        outcome,
        winStreak: nextStreak,
      });

      const previousLevel = catProgress.level;
      const newLevel = getLevelFromXp(catProgress.xp + xp.totalXp);
      const newlyUnlockedTitle = getNewlyUnlockedTitle(category, previousLevel, newLevel);

      if (outcome === 'win' || outcome === 'solo' || isTwoPlayer) {
        soundEngine.playVictory();
      }
      if (newLevel > previousLevel) {
        window.setTimeout(() => soundEngine.playLevelUp(), 450);
      }

      const summary: MatchSummary = {
        id: `match-${Date.now()}`,
        categoryId: category.id,
        categoryName: category.name,
        mode,
        playedAt: new Date().toISOString(),
        playerScore: finalPlayerScore,
        opponentScore: finalOpponentScore,
        opponentName: opponent?.name ?? null,
        opponentFlag: opponent?.countryFlag ?? null,
        outcome,
        correctCount,
        totalRounds: questions.length,
        xpEarned: xp.totalXp,
        previousLevel,
        newLevel,
        newlyUnlockedTitle,
        newlyUnlockedBadges: [],
        rounds: results,
      };
      onComplete(summary, opponent);
    }
  }, [
    roundIndex,
    questions.length,
    results,
    mode,
    isTwoPlayer,
    save.globalWinStreak,
    catProgress.level,
    catProgress.xp,
    category,
    opponent,
    onComplete,
  ]);

  // Auto-advance after reveal intermission (slightly longer in 2P so both players can see both picks)
  useEffect(() => {
    if (phase !== 'reveal') return;
    const baseDelay = isTwoPlayer ? 3200 : save.profile.showFacts && currentQuestion?.fact ? 2700 : 1900;
    const timer = window.setTimeout(advanceToNextRound, baseDelay);
    return () => window.clearTimeout(timer);
  }, [phase, advanceToNextRound, isTwoPlayer, save.profile.showFacts, currentQuestion?.fact]);

  // Timer circle math
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progress = remainingMs / ROUND_DURATION_MS;
  const dashOffset = circumference * (1 - progress);
  const secondsDisplay = Math.ceil(remainingMs / 1000);
  const timerColor = secondsDisplay <= 3 ? '#fa5252' : isBonus ? '#f59f00' : '#ff5454';

  const activePassPlayerName = passTurn === 1 ? save.profile.name : save.partner.name;
  const activePassEmoji = passTurn === 1 ? save.profile.avatarEmoji : save.partner.avatarEmoji;
  const activePassColor = passTurn === 1 ? save.profile.avatarColor : save.partner.avatarColor;

  return (
    <div className="arena-shell">
      <header className="arena-topbar">
        <button
          type="button"
          className="hero-btn-alt"
          style={{ padding: '8px 14px' }}
          onClick={onExit}
        >
          <ArrowLeft size={16} />
          Leave match
        </button>

        <div className="arena-topic-badge">
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: hub.color,
              display: 'grid',
              placeItems: 'center',
              fontSize: 16,
            }}
          >
            {category.icon}
          </span>
          <span>{category.name}</span>
          {isTwoPlayer && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: 99,
                background: 'rgba(255, 84, 84, 0.2)',
                color: '#ff8787',
              }}
            >
              {mode === 'local-duel' ? '2P Live Race' : '2P Pass & Play'}
            </span>
          )}
        </div>

        <button
          type="button"
          className="hero-btn-alt"
          style={{ padding: '8px 12px' }}
          onClick={onToggleSound}
          aria-label={save.profile.soundEnabled ? 'Mute sound' : 'Enable sound'}
        >
          {save.profile.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </header>

      <main className="arena-stage">
        {/* PHASE 1: MATCHMAKING (Versus AI) */}
        {phase === 'matchmaking' && opponent && (
          <div className="versus-card">
            <div style={{ color: 'var(--arena-muted)', fontSize: 14, fontWeight: 600 }}>
              {matchFound ? 'Opponent matched — get ready!' : `Finding rival in ${category.name}...`}
            </div>

            <div className="versus-fighters">
              <div className="fighter-box">
                <div
                  className="avatar-circle"
                  style={{ width: 72, height: 72, fontSize: 32, background: save.profile.avatarColor }}
                >
                  {save.profile.avatarEmoji}
                </div>
                <div className="fighter-name">
                  {save.profile.countryFlag} {save.profile.name}
                </div>
                <div className="fighter-sub">
                  Lv. {playerLevel} • {playerTitle}
                </div>
              </div>

              <div className="vs-medallion">VS</div>

              <div className="fighter-box">
                {matchFound ? (
                  <>
                    <div
                      className="avatar-circle"
                      style={{ width: 72, height: 72, fontSize: 32, background: opponent.avatarColor }}
                    >
                      {opponent.avatarEmoji}
                    </div>
                    <div className="fighter-name">
                      {opponent.countryFlag} {opponent.name}
                    </div>
                    <div className="fighter-sub">
                      Lv. {opponent.level} • {opponent.title}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="searching-orb">🌍</div>
                    <div className="fighter-name">Searching...</div>
                    <div className="fighter-sub">Global matchmaking</div>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setMatchFound(true);
                setPhase('round-intro');
              }}
            >
              Start immediately
            </button>
          </div>
        )}

        {/* PHASE 2-5: HUD + ROUND INTRO / PASS HANDOFF / QUESTION / REVEAL */}
        {phase !== 'matchmaking' && (
          <>
            <section className="hud-grid">
              {/* Player 1 HUD */}
              <div
                className="hud-player"
                style={
                  mode === 'local-pass' && phase === 'question' && passTurn === 1
                    ? { borderColor: save.profile.avatarColor, boxShadow: '0 0 0 1px rgba(255,84,84,0.4)' }
                    : undefined
                }
              >
                <div className="hud-player-row">
                  <div
                    className="avatar-circle"
                    style={{ width: 42, height: 42, fontSize: 20, background: save.profile.avatarColor }}
                  >
                    {save.profile.avatarEmoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 14,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {save.profile.countryFlag} {save.profile.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--arena-muted)' }}>
                      {playerAnswer && phase === 'question' ? (
                        <span className="rival-locked-pill" style={{ background: 'rgba(255,84,84,0.2)', color: '#ffa8a8' }}>
                          <Lock size={11} /> Locked in
                        </span>
                      ) : mode === 'local-pass' && phase === 'question' && passTurn === 1 ? (
                        <span style={{ color: '#ff8787', fontWeight: 700 }}>Answering now...</span>
                      ) : isTwoPlayer ? (
                        'Player 1'
                      ) : (
                        `Lv. ${playerLevel}`
                      )}
                    </div>
                  </div>
                  <div className="hud-score" style={{ color: '#ff7676' }}>
                    {playerScore}
                  </div>
                </div>
                <div className="hud-score-track">
                  <div
                    className="hud-score-fill"
                    style={{
                      width: `${Math.min(100, (playerScore / MAX_MATCH_SCORE) * 100)}%`,
                      background: save.profile.avatarColor,
                    }}
                  />
                </div>
              </div>

              {/* Center Countdown Clock */}
              <div className="timer-ring-wrap">
                <div className="timer-svg-box">
                  <svg width="82" height="82" viewBox="0 0 82 82">
                    <circle
                      cx="41"
                      cy="41"
                      r={radius}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="41"
                      cy="41"
                      r={radius}
                      fill="none"
                      stroke={timerColor}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={phase === 'question' ? dashOffset : 0}
                      transform="rotate(-90 41 41)"
                    />
                  </svg>
                  <span
                    className="timer-seconds"
                    style={{ color: phase === 'question' ? '#ffffff' : 'var(--arena-muted)' }}
                  >
                    {phase === 'question' ? secondsDisplay : `${roundNumber}/${TOTAL_ROUNDS}`}
                  </span>
                </div>
                <div className={`round-label ${isBonus ? 'bonus' : ''}`}>
                  {isBonus ? 'Bonus Round • 2× pts' : `Round ${roundNumber} of ${TOTAL_ROUNDS}`}
                </div>
              </div>

              {/* Opponent / Player 2 HUD */}
              {opponent ? (
                <div
                  className="hud-player right"
                  style={
                    mode === 'local-pass' && phase === 'question' && passTurn === 2
                      ? { borderColor: opponent.avatarColor, boxShadow: '0 0 0 1px rgba(112,72,232,0.5)' }
                      : undefined
                  }
                >
                  <div className="hud-player-row">
                    <div
                      className="avatar-circle"
                      style={{ width: 42, height: 42, fontSize: 20, background: opponent.avatarColor }}
                    >
                      {opponent.avatarEmoji}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 14,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {opponent.name} {opponent.countryFlag}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--arena-muted)' }}>
                        {opponentLockedIn && phase === 'question' ? (
                          <span className="rival-locked-pill">
                            <Lock size={11} /> Locked in
                          </span>
                        ) : mode === 'local-pass' && phase === 'question' && passTurn === 2 ? (
                          <span style={{ color: '#74c0fc', fontWeight: 700 }}>Answering now...</span>
                        ) : isTwoPlayer ? (
                          'Player 2'
                        ) : (
                          `Lv. ${opponent.level}`
                        )}
                      </div>
                    </div>
                    <div className="hud-score" style={{ color: '#74c0fc' }}>
                      {opponentScore}
                    </div>
                  </div>
                  <div className="hud-score-track">
                    <div
                      className="hud-score-fill"
                      style={{
                        width: `${Math.min(100, (opponentScore / MAX_MATCH_SCORE) * 100)}%`,
                        background: opponent.avatarColor,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="hud-player right">
                  <div className="hud-player-row">
                    <div
                      className="avatar-circle"
                      style={{ width: 42, height: 42, fontSize: 20, background: '#f59f00' }}
                    >
                      🎯
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>Solo Blitz</div>
                      <div style={{ fontSize: 12, color: 'var(--arena-muted)' }}>
                        Personal best: {catProgress.bestScore}/160
                      </div>
                    </div>
                    <div className="hud-score" style={{ color: '#ffd43b' }}>
                      {MAX_MATCH_SCORE}
                    </div>
                  </div>
                  <div className="hud-score-track">
                    <div
                      className="hud-score-fill"
                      style={{
                        width: `${Math.min(100, (catProgress.bestScore / MAX_MATCH_SCORE) * 100)}%`,
                        background: '#f59f00',
                      }}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* ROUND INTRO SPLASH */}
            {phase === 'round-intro' && (
              <div className={`round-intro-banner ${isBonus ? 'bonus' : ''}`}>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: isBonus ? '#ffd43b' : 'var(--arena-muted)',
                  }}
                >
                  {isBonus
                    ? 'Final Question — Double Points (Up to 40 pts)'
                    : `Round ${roundNumber} of ${TOTAL_ROUNDS}`}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 42,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {isBonus ? 'BONUS ROUND ×2' : `Round ${roundNumber}`}
                </div>
                <div style={{ fontSize: 14, color: 'var(--arena-muted)' }}>
                  {mode === 'local-duel'
                    ? `${save.profile.name}: A/S/D/F (or 1–4) • ${save.partner.name}: J/K/L/; (or 7–0) — picks stay secret until both lock in!`
                    : mode === 'local-pass'
                      ? `Pass & Play — ${save.profile.name} goes first, then ${save.partner.name} answers the same question.`
                      : 'Answer fast for up to ' + (isBonus ? '40' : '20') + ' points (keys 1–4)'}
                </div>
              </div>
            )}

            {/* PASS-AND-PLAY HANDOFF SCREEN */}
            {phase === 'pass-handoff' && (
              <div className={`round-intro-banner ${isBonus ? 'bonus' : ''}`}>
                <div
                  className="avatar-circle"
                  style={{ width: 68, height: 68, fontSize: 32, background: activePassColor }}
                >
                  {activePassEmoji}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: isBonus ? '#ffd43b' : 'var(--arena-muted)' }}>
                  {passTurn === 1
                    ? `${isBonus ? 'Bonus Round ×2' : `Round ${roundNumber} of ${TOTAL_ROUNDS}`} — Don't let ${save.partner.name} peek!`
                    : `${save.profile.name} locked in! Pass the screen to ${save.partner.name}.`}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 34,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {activePassPlayerName}&apos;s turn
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: 8, padding: '13px 28px', fontSize: 16 }}
                  onClick={beginQuestionClock}
                >
                  Show question (Space / Click)
                </button>
              </div>
            )}

            {/* LIVE QUESTION & REVEAL */}
            {(phase === 'question' || phase === 'reveal') && currentQuestion && (
              <>
                <section className={`question-card ${isBonus ? 'is-bonus' : ''}`}>
                  {mode === 'local-pass' && phase === 'question' && (
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '5px 12px',
                        borderRadius: 99,
                        background: 'rgba(255,255,255,0.08)',
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    >
                      <span>{activePassEmoji}</span>
                      <span>{activePassPlayerName}&apos;s turn</span>
                    </div>
                  )}

                  {currentQuestion.visual?.kind === 'flag' && (
                    <div className="question-visual-flag" aria-label="Country flag">
                      {currentQuestion.visual.value}
                    </div>
                  )}
                  {(currentQuestion.visual?.kind === 'symbol' ||
                    currentQuestion.visual?.kind === 'equation') && (
                    <div className="question-visual-tile">
                      {currentQuestion.visual.value}
                      {currentQuestion.visual.label && (
                        <div style={{ fontSize: 12, color: 'var(--arena-muted)', fontWeight: 600 }}>
                          {currentQuestion.visual.label}
                        </div>
                      )}
                    </div>
                  )}

                  <h2 className="question-prompt">{currentQuestion.prompt}</h2>
                </section>

                <section className="answers-grid">
                  {currentQuestion.options.map((optionText, idx) => {
                    const isCorrectOption = idx === currentQuestion.correctIndex;
                    const playerPickedThis = playerAnswer?.choiceIndex === idx;
                    const opponentPickedThis =
                      phase === 'reveal' && opponentAnswer?.choiceIndex === idx;

                    let stateClass = '';
                    if (phase === 'question') {
                      // In local-duel (2P simultaneous), keep picks SECRET until both lock in!
                      if (mode !== 'local-duel' && playerPickedThis && mode !== 'local-pass') {
                        stateClass = 'picked';
                      }
                    } else {
                      if (isCorrectOption) stateClass = 'correct';
                      else if (playerPickedThis || opponentPickedThis) stateClass = 'wrong';
                      else stateClass = 'dimmed';
                    }

                    const disableClick =
                      phase !== 'question' ||
                      mode === 'local-duel' ||
                      (mode !== 'local-pass' && Boolean(playerAnswer));

                    return (
                      <button
                        key={idx}
                        type="button"
                        className={`answer-btn ${stateClass}`}
                        disabled={disableClick}
                        onClick={() => handlePlayerPick(idx)}
                        style={
                          mode === 'local-duel' && phase === 'question'
                            ? { paddingLeft: 66, paddingRight: 66, opacity: 1 }
                            : undefined
                        }
                      >
                        {phase === 'question' && (
                          <span
                            className="answer-key-hint"
                            style={
                              mode === 'local-duel'
                                ? {
                                    width: 'auto',
                                    padding: '0 7px',
                                    background: 'rgba(255, 84, 84, 0.22)',
                                    color: '#ffc9c9',
                                  }
                                : undefined
                            }
                          >
                            {mode === 'local-duel' ? P1_LABELS[idx] : P1_NUM_KEYS[idx]}
                          </span>
                        )}
                        {phase === 'question' && mode === 'local-duel' && (
                          <span
                            className="answer-key-hint p2"
                            style={{
                              width: 'auto',
                              padding: '0 7px',
                              background: 'rgba(116, 192, 252, 0.22)',
                              color: '#d0ebff',
                            }}
                          >
                            {P2_LABELS[idx]}
                          </span>
                        )}

                        {phase === 'reveal' && playerPickedThis && (
                          <span
                            className="pick-badge left"
                            style={{ background: save.profile.avatarColor }}
                            title={save.profile.name}
                          >
                            {save.profile.avatarEmoji}
                          </span>
                        )}

                        <span>{optionText}</span>

                        {phase === 'reveal' && opponentPickedThis && opponent && (
                          <span
                            className="pick-badge right"
                            style={{ background: opponent.avatarColor }}
                            title={opponent.name}
                          >
                            {opponent.avatarEmoji}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </section>

                {/* Helpful 2P Live Race Keyboard Bar */}
                {phase === 'question' && mode === 'local-duel' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 18,
                      flexWrap: 'wrap',
                      fontSize: 13,
                      color: 'var(--arena-muted)',
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(255,255,255,0.04)',
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Keyboard size={15} />
                      <strong style={{ color: '#ffa8a8' }}>{save.profile.name}:</strong> A S D F (or 1–4)
                    </span>
                    <span>•</span>
                    <span>
                      <strong style={{ color: '#a5d8ff' }}>{save.partner.name}:</strong> J K L ; (or 7–0)
                    </span>
                    <span>•</span>
                    <span>Answers stay hidden until both lock in</span>
                  </div>
                )}

                {phase === 'reveal' && playerAnswer && (
                  <div className="round-feedback-bar">
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>
                        {isTwoPlayer && opponent && opponentAnswer ? (
                          <>
                            <span style={{ color: playerAnswer.isCorrect ? '#20c997' : '#ff8787' }}>
                              {save.profile.name}: +{playerAnswer.points} pts
                            </span>
                            <span style={{ color: 'var(--arena-muted)', margin: '0 10px' }}>•</span>
                            <span style={{ color: opponentAnswer.isCorrect ? '#20c997' : '#ff8787' }}>
                              {opponent.name}: +{opponentAnswer.points} pts
                            </span>
                          </>
                        ) : (
                          <>
                            {playerAnswer.isCorrect ? (
                              <span style={{ color: '#20c997' }}>
                                Correct! +{playerAnswer.points} pts
                                {playerStreak >= 2 ? ` • ${playerStreak} streak` : ''}
                              </span>
                            ) : playerAnswer.choiceIndex === null ? (
                              <span style={{ color: '#ff8787' }}>Time up! +0 pts</span>
                            ) : (
                              <span style={{ color: '#ff8787' }}>Not quite! +0 pts</span>
                            )}
                            {opponent && opponentAnswer && (
                              <span style={{ color: 'var(--arena-muted)', marginLeft: 12, fontSize: 13 }}>
                                {opponent.name}: +{opponentAnswer.points} pts
                              </span>
                            )}
                          </>
                        )}
                      </div>
                      {save.profile.showFacts && currentQuestion.fact && (
                        <div style={{ fontSize: 13, color: 'var(--arena-muted)' }}>
                          {currentQuestion.fact}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="hero-btn-alt"
                      style={{ padding: '8px 14px', flexShrink: 0 }}
                      onClick={advanceToNextRound}
                    >
                      <FastForward size={15} />
                      {roundIndex + 1 < questions.length ? 'Next' : 'Finish'}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
