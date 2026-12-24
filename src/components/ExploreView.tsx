import { useMemo, useState } from 'react';
import { Search, Shuffle, Star, Play, Flame, Users } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { HUB_MAP, TOPIC_HUBS } from '../data/hubs';
import type { Category, HubId, SaveState } from '../types/game';
import { getLevelProgress } from '../engine/scoring';
import { getOrCreateCategoryProgress } from '../engine/storage';

interface ExploreViewProps {
  save: SaveState;
  onSelectCategory: (category: Category) => void;
  onQuickPlayCategory: (category: Category) => void;
  onToggleFavorite: (categoryId: string) => void;
  onOpenTwoPlayer: () => void;
}

type FilterKey = 'all' | 'favorites' | 'played' | HubId;

export function ExploreView({
  save,
  onSelectCategory,
  onQuickPlayCategory,
  onToggleFavorite,
  onOpenTwoPlayer,
}: ExploreViewProps) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const spotlightCategory = useMemo(() => {
    const dayIndex = new Date().getDate() % CATEGORIES.length;
    return CATEGORIES[dayIndex];
  }, []);

  const playedCount = useMemo(
    () => Object.values(save.categories).filter((c) => c.matches > 0).length,
    [save.categories],
  );

  const favoriteSet = useMemo(() => new Set(save.favorites), [save.favorites]);

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.filter((cat) => {
      if (activeFilter === 'favorites' && !favoriteSet.has(cat.id)) return false;
      if (activeFilter === 'played' && !(save.categories[cat.id]?.matches > 0)) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'favorites' &&
        activeFilter !== 'played' &&
        cat.hubId !== activeFilter
      ) {
        return false;
      }
      if (!q) return true;
      const hub = HUB_MAP[cat.hubId];
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.tagline.toLowerCase().includes(q) ||
        hub.name.toLowerCase().includes(q)
      );
    });
  }, [activeFilter, favoriteSet, query, save.categories]);

  const groupedByHub = useMemo(() => {
    const map = new Map<HubId, Category[]>();
    for (const cat of filteredCategories) {
      const list = map.get(cat.hubId);
      if (list) list.push(cat);
      else map.set(cat.hubId, [cat]);
    }
    return TOPIC_HUBS.filter((hub) => map.has(hub.id)).map((hub) => ({
      hub,
      categories: map.get(hub.id)!,
    }));
  }, [filteredCategories]);

  const handleRandomMatch = () => {
    const pool = filteredCategories.length > 0 ? filteredCategories : CATEGORIES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    onQuickPlayCategory(picked);
  };

  const spotlightHub = HUB_MAP[spotlightCategory.hubId];

  return (
    <div>
      {/* Hero */}
      <section className="explore-hero">
        <div>
          <h1 className="hero-title">7 rounds. 10 seconds. {CATEGORIES.length} topics.</h1>
          <p className="hero-desc">
            Race rivals or play 2-player together for up to 160 points, climb from Level 1 to Level
            100 in any topic, and earn the Champion title.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={onOpenTwoPlayer}
            >
              <Users size={16} />
              Play 2-Player together
            </button>
            <button
              type="button"
              className="hero-btn-alt"
              onClick={() => onQuickPlayCategory(spotlightCategory)}
            >
              <Play size={16} fill="currentColor" />
              Play {spotlightCategory.name}
            </button>
            <button type="button" className="hero-btn-alt" onClick={handleRandomMatch}>
              <Shuffle size={16} />
              Random match
            </button>
          </div>
        </div>

        <div className="hero-spotlight">
          <div className="spotlight-top">
            <div
              className="spotlight-icon"
              style={{ background: spotlightHub.softBg, color: spotlightHub.color }}
            >
              {spotlightCategory.icon}
            </div>
            <div>
              <div className="spotlight-name">{spotlightCategory.name}</div>
              <div className="spotlight-tagline">{spotlightCategory.tagline}</div>
            </div>
          </div>
          <div className="spotlight-metrics">
            <div className="metric-cell">
              <span className="metric-val">{CATEGORIES.length}</span>
              <span className="metric-lbl">Categories</span>
            </div>
            <div className="metric-cell">
              <span className="metric-val">
                {playedCount}/{CATEGORIES.length}
              </span>
              <span className="metric-lbl">Explored</span>
            </div>
            <div className="metric-cell">
              <span className="metric-val" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Flame size={16} color="#ff5454" />
                {save.globalWinStreak}
              </span>
              <span className="metric-lbl">Win streak</span>
            </div>
          </div>
        </div>
      </section>

      {/* Search + Hub Filters */}
      <section className="explore-controls">
        <div className="search-row">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder={`Search ${CATEGORIES.length} trivia categories (e.g. English Grammar, Vocabulary, Rocky, Flags, Marvel)...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search trivia categories"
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
          <span className="results-count">
            Showing {filteredCategories.length} of {CATEGORIES.length} topics
          </span>
        </div>

        <div className="hub-pills" role="tablist" aria-label="Filter by topic hub">
          <button
            type="button"
            className={`hub-pill ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All topics ({CATEGORIES.length})
          </button>
          <button
            type="button"
            className={`hub-pill ${activeFilter === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveFilter('favorites')}
          >
            ★ Favorites ({save.favorites.length})
          </button>
          <button
            type="button"
            className={`hub-pill ${activeFilter === 'played' ? 'active' : ''}`}
            onClick={() => setActiveFilter('played')}
          >
            Played ({playedCount})
          </button>
          {TOPIC_HUBS.map((hub) => (
            <button
              key={hub.id}
              type="button"
              className={`hub-pill ${activeFilter === hub.id ? 'active' : ''}`}
              onClick={() => setActiveFilter(hub.id)}
            >
              <span className="hub-dot" style={{ background: hub.color }} />
              {hub.shortName}
            </button>
          ))}
        </div>
      </section>

      {/* Empty state */}
      {groupedByHub.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <div style={{ fontSize: 34, marginBottom: 8 }}>🔎</div>
          <h3 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)' }}>
            No matching categories
          </h3>
          <p style={{ margin: '0 0 16px', color: 'var(--ink-muted)', fontSize: 14 }}>
            Try another keyword or clear your active filter to browse all {CATEGORIES.length} topics.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery('');
              setActiveFilter('all');
            }}
          >
            Show all {CATEGORIES.length} topics
          </button>
        </div>
      ) : (
        groupedByHub.map(({ hub, categories }) => (
          <section key={hub.id} className="hub-section">
            <div className="hub-section-header">
              <div className="hub-section-title-row">
                <span style={{ fontSize: 20 }}>{hub.icon}</span>
                <h2 className="hub-section-title">{hub.name}</h2>
                <span className="nav-badge">{categories.length}</span>
              </div>
              <span className="hub-section-desc">{hub.description}</span>
            </div>

            <div className="category-grid">
              {categories.map((cat) => {
                const prog = getOrCreateCategoryProgress(save, cat.id);
                const lv = getLevelProgress(prog.xp);
                const isFav = favoriteSet.has(cat.id);
                return (
                  <div
                    key={cat.id}
                    className="category-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectCategory(cat)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCategory(cat);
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
                      <button
                        type="button"
                        className={`fav-star-btn ${isFav ? 'is-fav' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(cat.id);
                        }}
                        aria-label={isFav ? `Remove ${cat.name} from favorites` : `Favorite ${cat.name}`}
                      >
                        <Star size={17} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <div className="category-card-footer">
                      <div className="level-pill">
                        <span>Lv. {lv.level}</span>
                        <div className="mini-xp-track">
                          <div
                            className="mini-xp-fill"
                            style={{
                              width: `${Math.max(prog.matches > 0 ? 10 : 0, Math.round(lv.progressRatio * 100))}%`,
                              background: hub.color,
                            }}
                          />
                        </div>
                      </div>
                      <span className="play-chip">
                        {prog.bestScore > 0 ? `Best ${prog.bestScore}/160` : 'Play'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
