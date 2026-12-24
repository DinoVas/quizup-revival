import { useMemo, useState } from 'react';
import { Award, Check, RotateCcw } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import type { PlayerProfile, SaveState } from '../types/game';
import { getCategoryTitleMilestones } from '../engine/scoring';
import { AVATAR_OPTIONS, BADGE_DEFINITIONS, COUNTRIES } from '../engine/storage';

interface ProfileViewProps {
  save: SaveState;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onResetProgress: () => void;
}

export function ProfileView({
  save,
  onUpdateProfile,
  onResetProgress,
}: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(save.profile.name);
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(() => {
    const all = Object.values(save.categories);
    const totalMatches = all.reduce((s, c) => s + c.matches, 0);
    const totalWins = all.reduce((s, c) => s + c.wins, 0);
    const totalXp = all.reduce((s, c) => s + c.xp, 0);
    const bestScore = all.reduce((m, c) => Math.max(m, c.bestScore), 0);
    const topicsPlayed = all.filter((c) => c.matches > 0).length;
    return {
      totalMatches,
      totalWins,
      winRate: totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0,
      totalXp,
      bestScore,
      topicsPlayed,
    };
  }, [save.categories]);

  const unlockedTitles = useMemo(() => {
    const titles: string[] = ['Trivia Challenger'];
    for (const prog of Object.values(save.categories)) {
      if (prog.matches <= 0) continue;
      const cat = CATEGORY_MAP[prog.categoryId];
      if (!cat) continue;
      const milestones = getCategoryTitleMilestones(cat);
      for (const m of milestones) {
        if (prog.level >= m.level) {
          titles.push(m.title);
        }
      }
    }
    return Array.from(new Set(titles));
  }, [save.categories]);

  const unlockedBadgeSet = useMemo(() => new Set(save.unlockedBadges), [save.unlockedBadges]);

  const saveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed) {
      onUpdateProfile({ name: trimmed.slice(0, 22) });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Profile & achievements</h1>
          <p className="page-sub">
            Customize your challenger card, equip unlocked titles, and track badges.
          </p>
        </div>
      </div>

      {/* Identity + Stats */}
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div
            className="avatar-circle"
            style={{
              width: 74,
              height: 74,
              fontSize: 34,
              background: save.profile.avatarColor,
            }}
          >
            {save.profile.avatarEmoji}
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 24 }}>
              {save.profile.countryFlag} {save.profile.name}
            </div>
            <div style={{ fontSize: 14, color: 'var(--brand-coral)', fontWeight: 700 }}>
              {save.profile.equippedTitle}
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
              {stats.totalXp.toLocaleString()} career XP • {stats.topicsPlayed}/{CATEGORIES.length} categories explored
            </div>
          </div>
        </div>

        <div className="stat-strip">
          <div className="stat-box">
            <div className="stat-box-val">{stats.totalMatches}</div>
            <div className="stat-box-lbl">Matches</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-val">{stats.winRate}%</div>
            <div className="stat-box-lbl">Win rate</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-val">{stats.bestScore}</div>
            <div className="stat-box-lbl">Best / 160</div>
          </div>
          <div className="stat-box">
            <div className="stat-box-val">{save.bestGlobalWinStreak}</div>
            <div className="stat-box-lbl">Best streak</div>
          </div>
        </div>

        {/* Customization Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
              Display name
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={nameDraft}
                maxLength={22}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={saveName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveName();
                }}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  fontSize: 14,
                }}
              />
              <button type="button" className="btn-secondary" onClick={saveName}>
                Save
              </button>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
              Country flag
            </label>
            <select
              value={save.profile.countryCode}
              onChange={(e) => {
                const found = COUNTRIES.find((c) => c.code === e.target.value);
                if (found) {
                  onUpdateProfile({
                    countryCode: found.code,
                    countryFlag: found.flag,
                    countryName: found.name,
                  });
                }
              }}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-surface)',
                fontSize: 14,
              }}
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Avatar emblem</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {AVATAR_OPTIONS.map((opt) => {
              const selected =
                save.profile.avatarEmoji === opt.emoji && save.profile.avatarColor === opt.color;
              return (
                <button
                  key={opt.emoji}
                  type="button"
                  onClick={() =>
                    onUpdateProfile({ avatarEmoji: opt.emoji, avatarColor: opt.color })
                  }
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: selected ? '3px solid var(--ink-primary)' : '2px solid transparent',
                    background: opt.color,
                    fontSize: 20,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                  aria-label={`Choose avatar ${opt.emoji}`}
                >
                  {opt.emoji}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={save.profile.soundEnabled}
              onChange={(e) => onUpdateProfile({ soundEnabled: e.target.checked })}
            />
            Sound effects
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={save.profile.showFacts}
              onChange={(e) => onUpdateProfile({ showFacts: e.target.checked })}
            />
            Show trivia facts between rounds
          </label>
        </div>
      </section>

      {/* Unlocked Titles */}
      <section className="surface-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Award size={19} color="#ff5454" />
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 19 }}>
            Unlocked titles ({unlockedTitles.length})
          </h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {unlockedTitles.map((title) => {
            const active = save.profile.equippedTitle === title;
            return (
              <button
                key={title}
                type="button"
                className={`tier-chip ${active ? 'selected' : ''}`}
                onClick={() => onUpdateProfile({ equippedTitle: title })}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                {active && <Check size={14} />}
                {title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="surface-card">
        <h2 style={{ margin: '0 0 14px', fontFamily: 'var(--font-display)', fontSize: 19 }}>
          Badges ({save.unlockedBadges.length}/{BADGE_DEFINITIONS.length})
        </h2>
        <div className="badges-grid">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = unlockedBadgeSet.has(badge.id);
            return (
              <div key={badge.id} className={`badge-card ${unlocked ? '' : 'locked'}`}>
                <span style={{ fontSize: 26, lineHeight: 1 }}>{badge.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{badge.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    {badge.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Match History */}
      {save.history.length > 0 && (
        <section className="surface-card">
          <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: 19 }}>
            Recent matches
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {save.history.slice(0, 12).map((m) => (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                  fontSize: 13.5,
                }}
              >
                <div>
                  <span style={{ fontWeight: 700 }}>{m.categoryName}</span>
                  {m.opponentName && (
                    <span style={{ color: 'var(--ink-muted)' }}>
                      {' '}
                      vs {m.opponentFlag} {m.opponentName}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontVariantNumeric: 'tabular-nums' }}>
                  <span style={{ fontWeight: 800 }}>
                    {m.playerScore}
                    {m.opponentScore !== null ? ` — ${m.opponentScore}` : '/160'}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 99,
                      background:
                        m.outcome === 'win'
                          ? 'var(--emerald-soft)'
                          : m.outcome === 'loss'
                            ? 'var(--crimson-soft)'
                            : 'var(--bonus-gold-soft)',
                      color:
                        m.outcome === 'win'
                          ? '#099268'
                          : m.outcome === 'loss'
                            ? '#c92a2a'
                            : '#b45309',
                    }}
                  >
                    {m.outcome === 'win'
                      ? 'Win'
                      : m.outcome === 'loss'
                        ? 'Loss'
                        : m.outcome === 'tie'
                          ? 'Tie'
                          : 'Solo'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reset Progress */}
      <section className="surface-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>Reset local progress</div>
          <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
            Clear all XP, levels, badges, and match history stored in this browser.
          </div>
        </div>
        {confirmReset ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
            >
              Confirm reset
            </button>
          </div>
        ) : (
          <button type="button" className="btn-secondary" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} />
            Reset progress
          </button>
        )}
      </section>
    </div>
  );
}
