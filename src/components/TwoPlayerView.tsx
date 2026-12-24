import { useMemo, useState } from 'react';
import { Keyboard, MousePointerClick, Play, RotateCcw, Search, Shuffle } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { HUB_MAP } from '../data/hubs';
import type { Category, PartnerProfile, PlayerProfile, SaveState } from '../types/game';
import { AVATAR_OPTIONS } from '../engine/storage';

interface TwoPlayerViewProps {
  save: SaveState;
  onUpdateProfile: (patch: Partial<PlayerProfile>) => void;
  onUpdatePartner: (patch: Partial<PartnerProfile>) => void;
  onChangePreferred2PMode: (mode: 'local-duel' | 'local-pass') => void;
  onResetSeries: () => void;
  onStartTwoPlayerMatch: (category: Category, mode: 'local-duel' | 'local-pass') => void;
}

const FEATURED_2P_IDS = [
  'english-grammar',
  'english-vocabulary',
  'english-tenses',
  'rocky-trivia',
  'harry-potter-trivia',
  'movies-general',
  'tv-shows-general',
  'friends-tv',
  'game-of-thrones',
];

export function TwoPlayerView({
  save,
  onUpdateProfile,
  onUpdatePartner,
  onChangePreferred2PMode,
  onResetSeries,
  onStartTwoPlayerMatch,
}: TwoPlayerViewProps) {
  const [query, setQuery] = useState('');
  const [editingAvatars, setEditingAvatars] = useState(false);

  const activeMode = save.twoPlayerPreferredMode;

  const featuredCategories = useMemo(
    () =>
      FEATURED_2P_IDS.map((id) => CATEGORY_MAP[id]).filter((c): c is Category => Boolean(c)),
    [],
  );

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter((cat) => {
      const hub = HUB_MAP[cat.hubId];
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.tagline.toLowerCase().includes(q) ||
        hub.name.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const handleRandom2P = () => {
    const pool = filteredCategories.length > 0 ? filteredCategories : CATEGORIES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onStartTwoPlayerMatch(picked, activeMode);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* 2-Player Arena Header & Live Series Scoreboard */}
      <section className="explore-hero" style={{ marginBottom: 0, gridTemplateColumns: '1fr' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h1 className="hero-title" style={{ marginBottom: 6 }}>
                2-Player Couch Duel
              </h1>
              <p className="hero-desc" style={{ marginBottom: 0 }}>
                Play head-to-head across all {CATEGORIES.length} topics — same keyboard live race
                with secret lock-in, or mouse/touch Pass &amp; Play.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="hero-btn-alt"
                onClick={() => setEditingAvatars((v) => !v)}
              >
                {editingAvatars ? 'Done customizing' : 'Change avatars'}
              </button>
              {save.twoPlayerSeries.matchesPlayed > 0 && (
                <button type="button" className="hero-btn-alt" onClick={onResetSeries}>
                  <RotateCcw size={15} />
                  Reset score
                </button>
              )}
            </div>
          </div>

          {/* Player 1 vs Series Tally vs Player 2 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
              alignItems: 'center',
            }}
          >
            {/* Player 1 Card */}
            <div className="hero-spotlight" style={{ gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  className="avatar-circle"
                  style={{ width: 48, height: 48, fontSize: 24, background: save.profile.avatarColor }}
                >
                  {save.profile.avatarEmoji}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, color: '#ffa8a8', fontWeight: 700, marginBottom: 4 }}>
                    Player 1 {activeMode === 'local-duel' ? '• Keys A S D F (or 1–4)' : ''}
                  </div>
                  <input
                    type="text"
                    value={save.profile.name}
                    maxLength={20}
                    onChange={(e) => onUpdateProfile({ name: e.target.value })}
                    aria-label="Player 1 name"
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--arena-border)',
                      background: 'rgba(255,255,255,0.06)',
                      color: '#ffffff',
                      fontSize: 14.5,
                      fontWeight: 700,
                    }}
                  />
                </div>
              </div>
              {editingAvatars && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={`p1-${opt.emoji}`}
                      type="button"
                      onClick={() =>
                        onUpdateProfile({ avatarEmoji: opt.emoji, avatarColor: opt.color })
                      }
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border:
                          save.profile.avatarEmoji === opt.emoji
                            ? '2px solid #ffffff'
                            : '2px solid transparent',
                        background: opt.color,
                        fontSize: 15,
                      }}
                    >
                      {opt.emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Center Series Scoreboard */}
            <div
              style={{
                textAlign: 'center',
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid var(--arena-border)',
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--arena-muted)', fontWeight: 700, marginBottom: 4 }}>
                Head-to-Head Series
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: 36,
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.1,
                }}
              >
                <span style={{ color: '#ff7676' }}>{save.twoPlayerSeries.p1Wins}</span>
                <span style={{ color: 'var(--arena-muted)', margin: '0 10px', fontSize: 26 }}>—</span>
                <span style={{ color: '#74c0fc' }}>{save.twoPlayerSeries.p2Wins}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--arena-muted)', marginTop: 4 }}>
                {save.twoPlayerSeries.matchesPlayed === 0
                  ? 'Pick any topic below to kick off!'
                  : `${save.twoPlayerSeries.matchesPlayed} played${save.twoPlayerSeries.ties > 0 ? ` • ${save.twoPlayerSeries.ties} tied` : ''}`}
              </div>
            </div>

            {/* Player 2 Card */}
            <div className="hero-spotlight" style={{ gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  className="avatar-circle"
                  style={{ width: 48, height: 48, fontSize: 24, background: save.partner.avatarColor }}
                >
                  {save.partner.avatarEmoji}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11.5, color: '#a5d8ff', fontWeight: 700, marginBottom: 4 }}>
                    Player 2 {activeMode === 'local-duel' ? '• Keys J K L ; (or 7–0)' : ''}
                  </div>
                  <input
                    type="text"
                    value={save.partner.name}
                    maxLength={20}
                    onChange={(e) => onUpdatePartner({ name: e.target.value })}
                    aria-label="Player 2 name"
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--arena-border)',
                      background: 'rgba(255,255,255,0.06)',
                      color: '#ffffff',
                      fontSize: 14.5,
                      fontWeight: 700,
                    }}
                  />
                </div>
              </div>
              {editingAvatars && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={`p2-${opt.emoji}`}
                      type="button"
                      onClick={() =>
                        onUpdatePartner({ avatarEmoji: opt.emoji, avatarColor: opt.color })
                      }
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border:
                          save.partner.avatarEmoji === opt.emoji
                            ? '2px solid #ffffff'
                            : '2px solid transparent',
                        background: opt.color,
                        fontSize: 15,
                      }}
                    >
                      {opt.emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Control Mode Toggle */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <button
              type="button"
              onClick={() => onChangePreferred2PMode('local-duel')}
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: activeMode === 'local-duel' ? '2px solid #ff5454' : '1px solid var(--arena-border)',
                background: activeMode === 'local-duel' ? 'rgba(255,84,84,0.16)' : 'var(--arena-surface)',
                color: '#ffffff',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Keyboard size={22} color={activeMode === 'local-duel' ? '#ff8787' : '#9eb0cf'} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Live Keyboard Race (Simultaneous)</div>
                <div style={{ fontSize: 12.5, color: 'var(--arena-muted)' }}>
                  Both answer at once (A/S/D/F vs J/K/L/;). Choices stay secret until both lock in.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onChangePreferred2PMode('local-pass')}
              style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-md)',
                border: activeMode === 'local-pass' ? '2px solid #ff5454' : '1px solid var(--arena-border)',
                background: activeMode === 'local-pass' ? 'rgba(255,84,84,0.16)' : 'var(--arena-surface)',
                color: '#ffffff',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <MousePointerClick size={22} color={activeMode === 'local-pass' ? '#ff8787' : '#9eb0cf'} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>Pass &amp; Play (Mouse / Touch)</div>
                <div style={{ fontSize: 12.5, color: 'var(--arena-muted)' }}>
                  Take turns clicking answers on the same question with a privacy screen in between.
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Featured New Categories Quick-Launch */}
      <section>
        <div className="hub-section-header">
          <div className="hub-section-title-row">
            <span style={{ fontSize: 20 }}>🔥</span>
            <h2 className="hub-section-title">Quick-play picks for two</h2>
          </div>
          <button type="button" className="btn-secondary" onClick={handleRandom2P}>
            <Shuffle size={15} />
            Random 2P match
          </button>
        </div>

        <div className="category-grid">
          {featuredCategories.map((cat) => {
            const hub = HUB_MAP[cat.hubId];
            return (
              <div
                key={cat.id}
                className="category-card"
                role="button"
                tabIndex={0}
                onClick={() => onStartTwoPlayerMatch(cat, activeMode)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onStartTwoPlayerMatch(cat, activeMode);
                  }
                }}
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <div className="category-card-top">
                  <div
                    className="category-emblem"
                    style={{ background: hub.softBg, color: hub.color }}
                  >
                    {cat.icon}
                  </div>
                  <div className="category-info">
                    <h3 className="category-name">{cat.name}</h3>
                    <p className="category-tagline">{cat.tagline}</p>
                  </div>
                </div>
                <div className="category-card-footer">
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)' }}>
                    15 curated questions
                  </span>
                  <span className="play-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Play size={13} fill="currentColor" />
                    Play 2P
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* All 111 Categories for 2-Player */}
      <section>
        <div className="hub-section-header" style={{ flexWrap: 'wrap' }}>
          <h2 className="hub-section-title">All {CATEGORIES.length} topics (2-Player)</h2>
          <div className="search-box" style={{ maxWidth: 380 }}>
            <Search size={17} className="search-icon" />
            <input
              type="text"
              className="search-input"
              style={{ padding: '9px 36px 9px 38px', fontSize: 14 }}
              placeholder="Search any topic to play together..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search 2-player categories"
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="category-grid">
          {filteredCategories.map((cat) => {
            const hub = HUB_MAP[cat.hubId];
            return (
              <div
                key={cat.id}
                className="category-card"
                role="button"
                tabIndex={0}
                onClick={() => onStartTwoPlayerMatch(cat, activeMode)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onStartTwoPlayerMatch(cat, activeMode);
                  }
                }}
              >
                <div className="category-card-top">
                  <div
                    className="category-emblem"
                    style={{ background: hub.softBg, color: hub.color }}
                  >
                    {cat.icon}
                  </div>
                  <div className="category-info">
                    <h3 className="category-name">{cat.name}</h3>
                    <p className="category-tagline">{cat.tagline}</p>
                  </div>
                </div>
                <div className="category-card-footer">
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-muted)' }}>
                    {hub.shortName}
                  </span>
                  <span className="play-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Play size={13} fill="currentColor" />
                    Play 2P
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
