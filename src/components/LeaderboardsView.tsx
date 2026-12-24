import { useMemo, useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import { HUB_MAP } from '../data/hubs';
import type { Category, SaveState } from '../types/game';
import { buildCategoryLeaderboard } from '../engine/storage';

interface LeaderboardsViewProps {
  save: SaveState;
  onQuickPlay: (category: Category) => void;
}

export function LeaderboardsView({ save, onQuickPlay }: LeaderboardsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(CATEGORIES[0].id);

  const category = CATEGORY_MAP[selectedId] ?? CATEGORIES[0];
  const hub = HUB_MAP[category.hubId];

  const entries = useMemo(
    () => buildCategoryLeaderboard(category, save),
    [category, save],
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leaderboards</h1>
          <p className="page-sub">
            Compare your topic XP and level against global contenders in every category.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="Choose category leaderboard"
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-surface)',
              fontSize: 14,
              fontWeight: 600,
              minWidth: 250,
            }}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn-primary"
            style={{ padding: '10px 16px', fontSize: 14 }}
            onClick={() => onQuickPlay(category)}
          >
            <Play size={15} fill="currentColor" />
            Play {category.name}
          </button>
        </div>
      </div>

      <div className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-hairline)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div
            className="category-emblem"
            style={{ background: hub.softBg, color: hub.color }}
          >
            {category.icon}
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
              {category.name} — Global Rankings
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
              {hub.name} • Top 10 contenders plus your live standing
            </div>
          </div>
          <Trophy size={22} color="#f59f00" style={{ marginLeft: 'auto' }} />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Title</th>
                <th>Level</th>
                <th style={{ textAlign: 'right' }}>Topic XP</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={`${entry.rank}-${entry.name}`}
                  className={entry.isPlayer ? 'leaderboard-row-player' : ''}
                >
                  <td style={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                    {entry.rank === 1
                      ? '🥇 #1'
                      : entry.rank === 2
                        ? '🥈 #2'
                        : entry.rank === 3
                          ? '🥉 #3'
                          : `#${entry.rank}`}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        className="avatar-circle"
                        style={{
                          width: 30,
                          height: 30,
                          fontSize: 15,
                          background: entry.avatarColor,
                        }}
                      >
                        {entry.avatarEmoji}
                      </span>
                      <span style={{ fontWeight: 700 }}>
                        {entry.flag} {entry.name} {entry.isPlayer ? '(You)' : ''}
                      </span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{entry.title}</td>
                  <td style={{ fontWeight: 700 }}>Lv. {entry.level}</td>
                  <td style={{ textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                    {entry.xp.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
