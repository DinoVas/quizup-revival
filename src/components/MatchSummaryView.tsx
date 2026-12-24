import { useState } from 'react';
import { Award, Check, ChevronDown, ChevronUp, Home, RotateCcw, Swords, Users, X } from 'lucide-react';
import type { Category, MatchSummary, SaveState } from '../types/game';
import { HUB_MAP } from '../data/hubs';
import { getLevelProgress, getUnlockedTitleForLevel } from '../engine/scoring';
import { BADGE_DEFINITIONS, getOrCreateCategoryProgress } from '../engine/storage';

interface MatchSummaryViewProps {
  summary: MatchSummary;
  category: Category;
  save: SaveState;
  onRematch: () => void;
  onNewOpponent: () => void;
  onBackToTopics: () => void;
  onEquipTitle: (title: string) => void;
}

export function MatchSummaryView({
  summary,
  category,
  save,
  onRematch,
  onNewOpponent,
  onBackToTopics,
  onEquipTitle,
}: MatchSummaryViewProps) {
  const [showReview, setShowReview] = useState(false);

  const hub = HUB_MAP[category.hubId];
  const progress = getOrCreateCategoryProgress(save, category.id);
  const levelInfo = getLevelProgress(progress.xp);
  const activeCategoryTitle = getUnlockedTitleForLevel(category, levelInfo.level);
  const isTwoPlayer = summary.mode === 'local-duel' || summary.mode === 'local-pass';

  const outcomeTitle = isTwoPlayer
    ? summary.outcome === 'win'
      ? `${save.profile.name} wins!`
      : summary.outcome === 'loss'
        ? `${summary.opponentName ?? save.partner.name} wins!`
        : 'Dead heat!'
    : summary.outcome === 'win'
      ? 'Victory!'
      : summary.outcome === 'loss'
        ? 'Defeat'
        : summary.outcome === 'tie'
          ? 'Dead heat!'
          : 'Solo Blitz complete';

  const outcomeColor =
    summary.outcome === 'win'
      ? '#20c997'
      : summary.outcome === 'loss'
        ? isTwoPlayer
          ? '#74c0fc'
          : '#ff8787'
        : '#ffd43b';

  const unlockedBadgeObjs = summary.newlyUnlockedBadges
    .map((id) => BADGE_DEFINITIONS.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  return (
    <div className="arena-shell">
      <div className="summary-shell">
        <section className="summary-hero">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--arena-muted)', fontSize: 14, fontWeight: 600 }}>
            <span>{category.icon}</span>
            <span>{category.name}</span>
            {isTwoPlayer && (
              <span
                style={{
                  fontSize: 12,
                  padding: '2px 8px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.08)',
                  color: '#ffffff',
                }}
              >
                2-Player Match
              </span>
            )}
          </div>

          <h1 className="summary-outcome" style={{ color: outcomeColor }}>
            {outcomeTitle}
          </h1>

          <div className="summary-scoreboard">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--arena-muted)', marginBottom: 4 }}>
                {save.profile.avatarEmoji} {save.profile.name}
              </div>
              <div className="summary-score-num" style={{ color: '#ff7676' }}>
                {summary.playerScore}
              </div>
              <div style={{ fontSize: 12, color: 'var(--arena-muted)', marginTop: 4 }}>
                {summary.correctCount}/{summary.totalRounds} correct
              </div>
            </div>

            {summary.opponentScore !== null && (
              <>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--arena-muted)' }}>—</div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 13, color: 'var(--arena-muted)', marginBottom: 4 }}>
                    {isTwoPlayer ? save.partner.avatarEmoji : summary.opponentFlag} {summary.opponentName}
                  </div>
                  <div className="summary-score-num" style={{ color: '#74c0fc' }}>
                    {summary.opponentScore}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--arena-muted)', marginTop: 4 }}>
                    {summary.rounds.filter((r) => r.opponent?.isCorrect).length}/{summary.totalRounds} correct
                  </div>
                </div>
              </>
            )}
          </div>

          {isTwoPlayer && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 14,
                padding: '9px 18px',
                borderRadius: 'var(--radius-pill)',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--arena-border)',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              <Users size={15} color="#ffd43b" />
              <span>
                Series score: {save.profile.name} {save.twoPlayerSeries.p1Wins} —{' '}
                {save.twoPlayerSeries.p2Wins} {save.partner.name}
                {save.twoPlayerSeries.ties > 0 ? ` (${save.twoPlayerSeries.ties} ties)` : ''}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 4 }}>
            <button type="button" className="btn-primary" onClick={onRematch}>
              <RotateCcw size={16} />
              Rematch
            </button>
            {summary.mode === 'versus' && (
              <button type="button" className="hero-btn-alt" onClick={onNewOpponent}>
                <Swords size={16} />
                New opponent
              </button>
            )}
            <button type="button" className="hero-btn-alt" onClick={onBackToTopics}>
              <Home size={16} />
              {isTwoPlayer ? 'Pick another topic' : 'Back to topics'}
            </button>
          </div>
        </section>

        {/* XP & Category Level Progression */}
        <section className="summary-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20 }}>
                Level {levelInfo.level}
                {summary.newLevel > summary.previousLevel && (
                  <span style={{ color: '#ffd43b', marginLeft: 8, fontSize: 15 }}>
                    Level up! (+{summary.newLevel - summary.previousLevel})
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, color: 'var(--arena-muted)' }}>
                Current topic title: {activeCategoryTitle}
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: '#20c997' }}>
              +{summary.xpEarned} XP
            </div>
          </div>

          <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.round(levelInfo.progressRatio * 100)}%`,
                height: '100%',
                background: hub.color,
                borderRadius: 99,
              }}
            />
          </div>
          <div style={{ fontSize: 12, color: 'var(--arena-muted)', marginTop: 6 }}>
            {levelInfo.isMaxLevel
              ? 'Champion status achieved (Level 100)'
              : `${levelInfo.currentLevelXp} / ${levelInfo.nextLevelXp} XP toward Level ${levelInfo.level + 1}`}
          </div>

          {summary.newlyUnlockedTitle && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(245, 159, 0, 0.14)',
                border: '1px solid rgba(245, 159, 0, 0.4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={18} color="#ffd43b" />
                <span style={{ fontWeight: 700, fontSize: 14 }}>
                  Unlocked title: “{summary.newlyUnlockedTitle}”
                </span>
              </div>
              {save.profile.equippedTitle !== summary.newlyUnlockedTitle && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ padding: '6px 12px', fontSize: 13 }}
                  onClick={() => onEquipTitle(summary.newlyUnlockedTitle!)}
                >
                  Equip title
                </button>
              )}
            </div>
          )}

          {unlockedBadgeObjs.length > 0 && (
            <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {unlockedBadgeObjs.map((badge) => (
                <span
                  key={badge.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'rgba(18, 184, 134, 0.16)',
                    border: '1px solid rgba(18, 184, 134, 0.4)',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  <span>{badge.icon}</span>
                  Badge unlocked: {badge.name}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Round-by-Round Chart */}
        <section className="summary-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 18 }}>
              Round-by-round breakdown
            </h2>
            <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--arena-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#ff5454' }} />
                {save.profile.name}
              </span>
              {summary.opponentScore !== null && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: '#339af0' }} />
                  {summary.opponentName}
                </span>
              )}
            </div>
          </div>

          <div className="round-chart">
            {summary.rounds.map((r) => {
              const maxPts = r.isBonus ? 40 : 20;
              const pHeight = Math.max(4, Math.round((r.player.points / maxPts) * 86));
              const oHeight =
                r.opponent !== null
                  ? Math.max(4, Math.round((r.opponent.points / maxPts) * 86))
                  : null;
              return (
                <div key={r.roundNumber} className="round-col">
                  <div className="round-bars">
                    <div
                      className="round-bar"
                      style={{ height: pHeight, background: r.player.isCorrect ? '#ff5454' : 'rgba(255,255,255,0.12)' }}
                      title={`${save.profile.name}: ${r.player.points} pts`}
                    />
                    {oHeight !== null && (
                      <div
                        className="round-bar"
                        style={{ height: oHeight, background: r.opponent?.isCorrect ? '#339af0' : 'rgba(255,255,255,0.12)' }}
                        title={`${summary.opponentName}: ${r.opponent?.points ?? 0} pts`}
                      />
                    )}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {r.player.points}
                    {r.opponent !== null ? ` / ${r.opponent.points}` : ''}
                  </div>
                  <div style={{ fontSize: 11, color: r.isBonus ? '#ffd43b' : 'var(--arena-muted)' }}>
                    {r.isBonus ? '2× Bonus' : `R${r.roundNumber}`}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Review Questions Accordion */}
        <section className="summary-card">
          <button
            type="button"
            className="hero-btn-alt"
            style={{ width: '100%', justifyContent: 'space-between' }}
            onClick={() => setShowReview((v) => !v)}
          >
            <span>Review all {summary.rounds.length} questions & answers</span>
            {showReview ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {showReview && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              {summary.rounds.map((r) => (
                <div
                  key={r.roundNumber}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid var(--arena-border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: r.isBonus ? '#ffd43b' : 'var(--arena-muted)' }}>
                      {r.isBonus ? 'Round 7 • Bonus 2×' : `Round ${r.roundNumber}`}
                    </span>
                    <div style={{ display: 'flex', gap: 12, fontSize: 12, fontWeight: 700 }}>
                      <span style={{ color: r.player.isCorrect ? '#20c997' : '#ff8787', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        {r.player.isCorrect ? <Check size={13} /> : <X size={13} />}
                        {save.profile.name}: +{r.player.points}
                      </span>
                      {isTwoPlayer && r.opponent && (
                        <span style={{ color: r.opponent.isCorrect ? '#20c997' : '#ff8787', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          {r.opponent.isCorrect ? <Check size={13} /> : <X size={13} />}
                          {summary.opponentName}: +{r.opponent.points}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>
                    {r.question.visual?.kind === 'flag' ? `${r.question.visual.value} ` : ''}
                    {r.question.prompt}
                  </div>
                  <div style={{ fontSize: 13, color: '#20c997', fontWeight: 600 }}>
                    Correct answer: {r.question.options[r.question.correctIndex]}
                  </div>
                  {!r.player.isCorrect && (
                    <div style={{ fontSize: 13, color: '#ff8787' }}>
                      {save.profile.name} picked:{' '}
                      {r.player.choiceIndex === null
                        ? 'Timed out'
                        : r.question.options[r.player.choiceIndex]}
                    </div>
                  )}
                  {isTwoPlayer && r.opponent && !r.opponent.isCorrect && (
                    <div style={{ fontSize: 13, color: '#ff8787' }}>
                      {summary.opponentName} picked:{' '}
                      {r.opponent.choiceIndex === null
                        ? 'Timed out'
                        : r.question.options[r.opponent.choiceIndex]}
                    </div>
                  )}
                  {r.question.fact && (
                    <div style={{ fontSize: 12.5, color: 'var(--arena-muted)', marginTop: 4 }}>
                      {r.question.fact}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
