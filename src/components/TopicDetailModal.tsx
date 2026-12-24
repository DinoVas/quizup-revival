import { useMemo, useState } from 'react';
import { Keyboard, MousePointerClick, Play, Star, Trophy, User, Swords, X } from 'lucide-react';
import { HUB_MAP } from '../data/hubs';
import type { BotTier, Category, MatchMode, SaveState } from '../types/game';
import {
  getCategoryTitleMilestones,
  getLevelProgress,
  getUnlockedTitleForLevel,
} from '../engine/scoring';
import { buildCategoryLeaderboard, getOrCreateCategoryProgress } from '../engine/storage';

interface TopicDetailModalProps {
  category: Category;
  save: SaveState;
  onClose: () => void;
  onStartMatch: (category: Category, mode: MatchMode, tier: BotTier) => void;
  onToggleFavorite: (categoryId: string) => void;
  onEquipTitle: (title: string) => void;
}

export function TopicDetailModal({
  category,
  save,
  onClose,
  onStartMatch,
  onToggleFavorite,
  onEquipTitle,
}: TopicDetailModalProps) {
  const [mode, setMode] = useState<MatchMode>('versus');
  const [tier, setTier] = useState<BotTier>(save.profile.preferredBotTier);

  const hub = HUB_MAP[category.hubId];
  const progress = getOrCreateCategoryProgress(save, category.id);
  const levelInfo = getLevelProgress(progress.xp);
  const currentTitle = getUnlockedTitleForLevel(category, levelInfo.level);
  const milestones = getCategoryTitleMilestones(category);
  const nextMilestone = milestones.find((m) => m.level > levelInfo.level);
  const isFav = save.favorites.includes(category.id);

  const topBoard = useMemo(
    () => buildCategoryLeaderboard(category, save).slice(0, 5),
    [category, save],
  );

  const winRate =
    progress.matches > 0 ? Math.round((progress.wins / progress.matches) * 100) : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={category.name}
      onClick={onClose}
    >
      <div className="topic-modal" onClick={(e) => e.stopPropagation()}>
        <div className="topic-modal-header">
          <div
            className="topic-modal-emblem"
            style={{ background: hub.softBg, color: hub.color }}
          >
            {category.icon}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: hub.color, marginBottom: 2 }}>
              {hub.name}
            </div>
            <h2
              style={{
                margin: '0 0 4px',
                fontFamily: 'var(--font-display)',
                fontSize: 24,
                lineHeight: 1.15,
              }}
            >
              {category.name}
            </h2>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {category.tagline}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`fav-star-btn ${isFav ? 'is-fav' : ''}`}
              onClick={() => onToggleFavorite(category.id)}
              aria-label="Toggle favorite"
            >
              <Star size={20} fill={isFav ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="topic-modal-body">
          {/* Level & Title Bar */}
          <div
            style={{
              background: 'var(--bg-canvas)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                marginBottom: 8,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize: 18,
                    marginRight: 8,
                  }}
                >
                  Level {levelInfo.level}
                </span>
                <span style={{ fontSize: 13, fontWeight: 600, color: hub.color }}>
                  {currentTitle}
                </span>
              </div>
              {save.profile.equippedTitle !== currentTitle && progress.matches > 0 && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '5px 10px', fontSize: 12 }}
                  onClick={() => onEquipTitle(currentTitle)}
                >
                  Equip title
                </button>
              )}
            </div>
            <div
              style={{
                height: 8,
                borderRadius: 99,
                background: 'var(--border-hairline)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.round(levelInfo.progressRatio * 100)}%`,
                  height: '100%',
                  background: hub.color,
                  borderRadius: 99,
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12,
                color: 'var(--ink-muted)',
                marginTop: 6,
              }}
            >
              <span>
                {levelInfo.isMaxLevel
                  ? 'Max Level 100 reached'
                  : `${levelInfo.currentLevelXp} / ${levelInfo.nextLevelXp} XP to Lv. ${levelInfo.level + 1}`}
              </span>
              {nextMilestone && (
                <span>
                  Next title at Lv. {nextMilestone.level}: {nextMilestone.title}
                </span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="stat-strip">
            <div className="stat-box">
              <div className="stat-box-val">{progress.bestScore}</div>
              <div className="stat-box-lbl">Best / 160</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-val">{progress.matches}</div>
              <div className="stat-box-lbl">Matches</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-val">{winRate}%</div>
              <div className="stat-box-lbl">Win rate</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-val">{progress.bestStreak}</div>
              <div className="stat-box-lbl">Best streak</div>
            </div>
          </div>

          {/* Mode Selection */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Game mode</div>
            <div className="mode-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <button
                type="button"
                className={`mode-option ${mode === 'local-duel' ? 'selected' : ''}`}
                onClick={() => setMode('local-duel')}
              >
                <Keyboard size={18} color={mode === 'local-duel' ? '#ff5454' : '#4e5b73'} />
                <span className="mode-option-title">2P Live Keyboard</span>
                <span className="mode-option-desc">A/S/D/F vs J/K/L/; (secret picks)</span>
              </button>
              <button
                type="button"
                className={`mode-option ${mode === 'local-pass' ? 'selected' : ''}`}
                onClick={() => setMode('local-pass')}
              >
                <MousePointerClick size={18} color={mode === 'local-pass' ? '#ff5454' : '#4e5b73'} />
                <span className="mode-option-title">2P Pass &amp; Play</span>
                <span className="mode-option-desc">Mouse/touch turns with handoff</span>
              </button>
              <button
                type="button"
                className={`mode-option ${mode === 'versus' ? 'selected' : ''}`}
                onClick={() => setMode('versus')}
              >
                <Swords size={18} color={mode === 'versus' ? '#ff5454' : '#4e5b73'} />
                <span className="mode-option-title">1P vs Rival</span>
                <span className="mode-option-desc">7 rounds vs global AI rival</span>
              </button>
              <button
                type="button"
                className={`mode-option ${mode === 'solo' ? 'selected' : ''}`}
                onClick={() => setMode('solo')}
              >
                <User size={18} color={mode === 'solo' ? '#ff5454' : '#4e5b73'} />
                <span className="mode-option-title">Solo Blitz</span>
                <span className="mode-option-desc">Practice 7 timed rounds</span>
              </button>
            </div>
          </div>

          {/* Rival Skill Selector */}
          {mode === 'versus' && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Rival strength</div>
              <div className="tier-row">
                {(
                  [
                    ['adaptive', 'Adaptive'],
                    ['casual', 'Casual'],
                    ['competitive', 'Competitive'],
                    ['champion', 'Champion (Lv. 70+)'],
                  ] as Array<[BotTier, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`tier-chip ${tier === key ? 'selected' : ''}`}
                    onClick={() => setTier(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mini Leaderboard */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                fontWeight: 700,
                marginBottom: 8,
              }}
            >
              <Trophy size={15} color="#f59f00" />
              Topic leaders
            </div>
            <div
              style={{
                border: '1px solid var(--border-hairline)',
                borderRadius: 'var(--radius-sm)',
                overflow: 'hidden',
              }}
            >
              {topBoard.map((entry) => (
                <div
                  key={`${entry.rank}-${entry.name}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    background: entry.isPlayer ? 'var(--brand-coral-soft)' : 'transparent',
                    borderBottom: '1px solid var(--border-hairline)',
                    fontSize: 13,
                  }}
                >
                  <span style={{ width: 22, fontWeight: 700, color: 'var(--ink-muted)' }}>
                    #{entry.rank}
                  </span>
                  <span>{entry.flag}</span>
                  <span style={{ fontWeight: 600, flex: 1 }}>
                    {entry.name} {entry.isPlayer ? '(You)' : ''}
                  </span>
                  <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}>
                    Lv. {entry.level}
                  </span>
                  <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                    {entry.xp.toLocaleString()} XP
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%', padding: '14px 20px', fontSize: 16 }}
            onClick={() => onStartMatch(category, mode, tier)}
          >
            <Play size={18} fill="currentColor" />
            Play match
          </button>
        </div>
      </div>
    </div>
  );
}
