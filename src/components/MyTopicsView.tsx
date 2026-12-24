import { useMemo, useState } from 'react';
import { Play, Star } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { HUB_MAP } from '../data/hubs';
import type { Category, SaveState } from '../types/game';
import { getLevelProgress, getUnlockedTitleForLevel } from '../engine/scoring';
import { getOrCreateCategoryProgress } from '../engine/storage';

interface MyTopicsViewProps {
  save: SaveState;
  onSelectCategory: (category: Category) => void;
  onQuickPlay: (category: Category) => void;
  onToggleFavorite: (categoryId: string) => void;
  onGoExplore: () => void;
}

export function MyTopicsView({
  save,
  onSelectCategory,
  onQuickPlay,
  onToggleFavorite,
  onGoExplore,
}: MyTopicsViewProps) {
  const [sortBy, setSortBy] = useState<'xp' | 'best' | 'matches'>('xp');

  const rows = useMemo(() => {
    const favSet = new Set(save.favorites);
    return CATEGORIES.filter(
      (cat) => (save.categories[cat.id]?.matches ?? 0) > 0 || favSet.has(cat.id),
    )
      .map((cat) => ({
        category: cat,
        progress: getOrCreateCategoryProgress(save, cat.id),
        isFav: favSet.has(cat.id),
      }))
      .sort((a, b) => {
        if (sortBy === 'best') return b.progress.bestScore - a.progress.bestScore;
        if (sortBy === 'matches') return b.progress.matches - a.progress.matches;
        return b.progress.xp - a.progress.xp;
      });
  }, [save, sortBy]);

  const totalXp = useMemo(
    () => Object.values(save.categories).reduce((sum, c) => sum + c.xp, 0),
    [save.categories],
  );
  const playedCount = useMemo(
    () => Object.values(save.categories).filter((c) => c.matches > 0).length,
    [save.categories],
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My topics</h1>
          <p className="page-sub">
            {playedCount} of {CATEGORIES.length} categories played • {totalXp.toLocaleString()} total XP
          </p>
        </div>

        <div className="tier-row">
          {(
            [
              ['xp', 'Sort by level'],
              ['best', 'Best score'],
              ['matches', 'Most played'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`tier-chip ${sortBy === key ? 'selected' : ''}`}
              onClick={() => setSortBy(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <div style={{ fontSize: 38, marginBottom: 8 }}>⭐</div>
          <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)' }}>No topics played yet</h3>
          <p style={{ margin: '0 0 18px', color: 'var(--ink-muted)', fontSize: 14 }}>
            Jump into any of the 108 categories to start leveling up and earning titles.
          </p>
          <button type="button" className="btn-primary" onClick={onGoExplore}>
            Browse 108 topics
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rows.map(({ category, progress, isFav }) => {
            const hub = HUB_MAP[category.hubId];
            const lv = getLevelProgress(progress.xp);
            const title = getUnlockedTitleForLevel(category, lv.level);
            const winRate =
              progress.matches > 0 ? Math.round((progress.wins / progress.matches) * 100) : 0;

            return (
              <div
                key={category.id}
                className="surface-card"
                style={{
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div
                  className="category-emblem"
                  style={{ background: hub.softBg, color: hub.color, cursor: 'pointer' }}
                  onClick={() => onSelectCategory(category)}
                >
                  {category.icon}
                </div>

                <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                  <div
                    style={{ fontWeight: 700, fontSize: 15.5, cursor: 'pointer' }}
                    onClick={() => onSelectCategory(category)}
                  >
                    {category.name}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                    Lv. {lv.level} • {title}
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      maxWidth: 240,
                      height: 6,
                      borderRadius: 99,
                      background: 'var(--bg-subtle)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.round(lv.progressRatio * 100)}%`,
                        height: '100%',
                        background: hub.color,
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 20, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{progress.bestScore}/160</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Best</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{progress.matches}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Matches</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{winRate}%</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>Win rate</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className={`fav-star-btn ${isFav ? 'is-fav' : ''}`}
                    onClick={() => onToggleFavorite(category.id)}
                    aria-label="Toggle favorite"
                  >
                    <Star size={18} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ padding: '8px 14px', fontSize: 13.5 }}
                    onClick={() => onQuickPlay(category)}
                  >
                    <Play size={14} fill="currentColor" />
                    Play
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
