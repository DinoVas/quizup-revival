import { useEffect, useState } from 'react';
import { Compass, Layers, Trophy, User, Users, Volume2, VolumeX } from 'lucide-react';
import type {
  BotTier,
  Category,
  MatchMode,
  MatchSummary,
  OpponentProfile,
  PartnerProfile,
  PlayerProfile,
  SaveState,
} from './types/game';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import {
  createDefaultSaveState,
  loadSaveState,
  persistSaveState,
  recordMatchInSave,
} from './engine/storage';
import { soundEngine } from './engine/sound';
import { ExploreView } from './components/ExploreView';
import { TwoPlayerView } from './components/TwoPlayerView';
import { TopicDetailModal } from './components/TopicDetailModal';
import { MatchArena } from './components/MatchArena';
import { MatchSummaryView } from './components/MatchSummaryView';
import { MyTopicsView } from './components/MyTopicsView';
import { LeaderboardsView } from './components/LeaderboardsView';
import { ProfileView } from './components/ProfileView';

type NavTab = 'explore' | 'two-player' | 'my-topics' | 'leaderboards' | 'profile';

interface ActiveMatchSession {
  key: number;
  category: Category;
  mode: MatchMode;
  tier: BotTier;
  rematchOpponent?: OpponentProfile | null;
}

interface CompletedMatchState {
  summary: MatchSummary;
  category: Category;
  mode: MatchMode;
  tier: BotTier;
  opponent: OpponentProfile | null;
}

export function App() {
  const [save, setSave] = useState<SaveState>(() => loadSaveState());
  const [activeTab, setActiveTab] = useState<NavTab>('explore');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [activeMatch, setActiveMatch] = useState<ActiveMatchSession | null>(null);
  const [completedMatch, setCompletedMatch] = useState<CompletedMatchState | null>(null);

  useEffect(() => {
    soundEngine.setEnabled(save.profile.soundEnabled);
    persistSaveState(save);
  }, [save]);

  const updateProfile = (patch: Partial<PlayerProfile>) => {
    setSave((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  };

  const updatePartner = (patch: Partial<PartnerProfile>) => {
    setSave((prev) => ({
      ...prev,
      partner: {
        ...prev.partner,
        ...patch,
      },
    }));
  };

  const toggleFavorite = (categoryId: string) => {
    setSave((prev) => {
      const exists = prev.favorites.includes(categoryId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== categoryId)
          : [...prev.favorites, categoryId],
      };
    });
  };

  const startMatch = (
    category: Category,
    mode: MatchMode,
    tier: BotTier,
    rematchOpponent: OpponentProfile | null = null,
  ) => {
    updateProfile({ preferredBotTier: tier });
    setSelectedCategory(null);
    setCompletedMatch(null);
    setActiveMatch({
      key: Date.now(),
      category,
      mode,
      tier,
      rematchOpponent,
    });
  };

  const handleQuickPlay = (category: Category) => {
    startMatch(category, 'versus', save.profile.preferredBotTier);
  };

  const handleMatchComplete = (summary: MatchSummary, opponent: OpponentProfile | null) => {
    const { nextState, newlyUnlockedBadges } = recordMatchInSave(save, summary);
    setSave(nextState);
    const cat = CATEGORY_MAP[summary.categoryId] ?? activeMatch?.category ?? CATEGORIES[0];
    setCompletedMatch({
      summary: { ...summary, newlyUnlockedBadges },
      category: cat,
      mode: activeMatch?.mode ?? summary.mode,
      tier: activeMatch?.tier ?? save.profile.preferredBotTier,
      opponent,
    });
    setActiveMatch(null);
  };

  // Fullscreen Match Arena view
  if (activeMatch) {
    return (
      <MatchArena
        key={activeMatch.key}
        category={activeMatch.category}
        mode={activeMatch.mode}
        tier={activeMatch.tier}
        save={save}
        rematchOpponent={activeMatch.rematchOpponent}
        onToggleSound={() => updateProfile({ soundEnabled: !save.profile.soundEnabled })}
        onExit={() => setActiveMatch(null)}
        onComplete={handleMatchComplete}
      />
    );
  }

  // Fullscreen Post-Match Summary view
  if (completedMatch) {
    return (
      <MatchSummaryView
        summary={completedMatch.summary}
        category={completedMatch.category}
        save={save}
        onRematch={() =>
          startMatch(
            completedMatch.category,
            completedMatch.mode,
            completedMatch.tier,
            completedMatch.opponent,
          )
        }
        onNewOpponent={() =>
          startMatch(completedMatch.category, completedMatch.mode, completedMatch.tier, null)
        }
        onBackToTopics={() => {
          const was2P =
            completedMatch.mode === 'local-duel' || completedMatch.mode === 'local-pass';
          setCompletedMatch(null);
          if (was2P) setActiveTab('two-player');
        }}
        onEquipTitle={(title) => updateProfile({ equippedTitle: title })}
      />
    );
  }

  const playedCount = Object.values(save.categories).filter((c) => c.matches > 0).length;

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">Q</div>
          <div>
            <div className="brand-name">QuizUp</div>
            <div className="brand-sub">Revival • {CATEGORIES.length} topics</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'explore' ? 'active' : ''}`}
            onClick={() => setActiveTab('explore')}
          >
            <Compass size={18} />
            Explore topics
            <span className="nav-badge">{CATEGORIES.length}</span>
          </button>

          <button
            type="button"
            className={`nav-btn ${activeTab === 'two-player' ? 'active' : ''}`}
            onClick={() => setActiveTab('two-player')}
          >
            <Users size={18} />
            2-Player mode
            <span className="nav-badge">
              {save.twoPlayerSeries.p1Wins}-{save.twoPlayerSeries.p2Wins}
            </span>
          </button>

          <button
            type="button"
            className={`nav-btn ${activeTab === 'my-topics' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-topics')}
          >
            <Layers size={18} />
            My topics
            <span className="nav-badge">{playedCount}</span>
          </button>

          <button
            type="button"
            className={`nav-btn ${activeTab === 'leaderboards' ? 'active' : ''}`}
            onClick={() => setActiveTab('leaderboards')}
          >
            <Trophy size={18} />
            Leaderboards
          </button>

          <button
            type="button"
            className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={18} />
            Profile &amp; badges
            <span className="nav-badge">{save.unlockedBadges.length}</span>
          </button>
        </nav>

        <div className="sidebar-quick-actions">
          <button
            type="button"
            className="icon-toggle-btn"
            onClick={() => updateProfile({ soundEnabled: !save.profile.soundEnabled })}
          >
            {save.profile.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {save.profile.soundEnabled ? 'Sound on' : 'Muted'}
          </button>
        </div>

        <button
          type="button"
          className="sidebar-profile-card"
          onClick={() => setActiveTab('profile')}
        >
          <span
            className="avatar-circle"
            style={{ width: 38, height: 38, fontSize: 18, background: save.profile.avatarColor }}
          >
            {save.profile.avatarEmoji}
          </span>
          <span className="sidebar-profile-meta">
            <div className="sidebar-profile-name">
              {save.profile.countryFlag} {save.profile.name}
            </div>
            <div className="sidebar-profile-title">{save.profile.equippedTitle}</div>
          </span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'explore' && (
          <ExploreView
            save={save}
            onSelectCategory={setSelectedCategory}
            onQuickPlayCategory={handleQuickPlay}
            onToggleFavorite={toggleFavorite}
            onOpenTwoPlayer={() => setActiveTab('two-player')}
          />
        )}

        {activeTab === 'two-player' && (
          <TwoPlayerView
            save={save}
            onUpdateProfile={updateProfile}
            onUpdatePartner={updatePartner}
            onChangePreferred2PMode={(mode) =>
              setSave((prev) => ({ ...prev, twoPlayerPreferredMode: mode }))
            }
            onResetSeries={() =>
              setSave((prev) => ({
                ...prev,
                twoPlayerSeries: { p1Wins: 0, p2Wins: 0, ties: 0, matchesPlayed: 0 },
              }))
            }
            onStartTwoPlayerMatch={(cat, mode) =>
              startMatch(cat, mode, save.profile.preferredBotTier)
            }
          />
        )}

        {activeTab === 'my-topics' && (
          <MyTopicsView
            save={save}
            onSelectCategory={setSelectedCategory}
            onQuickPlay={handleQuickPlay}
            onToggleFavorite={toggleFavorite}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}

        {activeTab === 'leaderboards' && (
          <LeaderboardsView save={save} onQuickPlay={handleQuickPlay} />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            save={save}
            onUpdateProfile={updateProfile}
            onResetProgress={() => setSave(createDefaultSaveState())}
          />
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'explore' ? 'active' : ''}`}
          onClick={() => setActiveTab('explore')}
        >
          <Compass size={20} />
          Explore
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'two-player' ? 'active' : ''}`}
          onClick={() => setActiveTab('two-player')}
        >
          <Users size={20} />
          2-Player
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'my-topics' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-topics')}
        >
          <Layers size={20} />
          My topics
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'leaderboards' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboards')}
        >
          <Trophy size={20} />
          Ranks
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <User size={20} />
          Profile
        </button>
      </nav>

      {/* Topic Detail Sheet */}
      {selectedCategory && (
        <TopicDetailModal
          category={selectedCategory}
          save={save}
          onClose={() => setSelectedCategory(null)}
          onStartMatch={(cat, mode, tier) => startMatch(cat, mode, tier)}
          onToggleFavorite={toggleFavorite}
          onEquipTitle={(title) => updateProfile({ equippedTitle: title })}
        />
      )}
    </div>
  );
}

export default App;
