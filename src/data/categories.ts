import type { Category } from '../types/game';

/**
 * 114 distinct QuizUp Revival categories across 12 Topic Hubs.
 */
export const CATEGORIES: Category[] = [
  // 1. General Knowledge & Logic (12)
  { id: 'english-grammar', name: 'English Grammar', hubId: 'general', icon: '✍️', tagline: 'Tenses, clauses, punctuation, and crisp usage.' },
  { id: 'english-vocabulary', name: 'English Vocabulary', hubId: 'general', icon: '📖', tagline: 'Synonyms, nuances, and sharp English words.' },
  { id: 'english-tenses', name: 'English Tenses', hubId: 'general', icon: '⏳', tagline: 'Past, present, future, perfect, and continuous mastery.' },
  { id: 'general-knowledge', name: 'General Knowledge', hubId: 'general', icon: '💡', tagline: 'A rapid-fire mix of everything under the sun.' },
  { id: 'world-trivia-classics', name: 'World Trivia Classics', hubId: 'general', icon: '🌐', tagline: 'Timeless facts every trivia buff should know.' },
  { id: 'logos-and-brands', name: 'Logos & Brands', hubId: 'general', icon: '🏷️', tagline: 'Slogans, origins, and iconic global companies.' },
  { id: 'famous-quotes', name: 'Famous Quotes', hubId: 'general', icon: '💬', tagline: 'Match legendary words to the voices behind them.' },
  { id: 'riddles-and-brainteasers', name: 'Riddles & Brainteasers', hubId: 'general', icon: '🧩', tagline: 'Lateral thinking, wordplay, and logic puzzles.' },
  { id: 'common-misconceptions', name: 'Common Misconceptions', hubId: 'general', icon: '🕵️', tagline: 'Separate stubborn myths from verified truth.' },
  { id: 'wordplay-and-vocabulary', name: 'Wordplay & Vocabulary', hubId: 'general', icon: '🔤', tagline: 'Rare definitions, root words, and lexical gems.' },
  { id: 'idioms-and-proverbs', name: 'Idioms & Proverbs', hubId: 'general', icon: '📜', tagline: 'Everyday sayings and where they came from.' },
  { id: 'record-breakers', name: 'Record Breakers', hubId: 'general', icon: '🥇', tagline: 'The tallest, fastest, oldest, and strangest extremes.' },

  // 2. Science & Nature (9)
  { id: 'physics', name: 'Physics', hubId: 'science', icon: '⚛️', tagline: 'Forces, relativity, optics, and quantum leaps.' },
  { id: 'chemistry-periodic', name: 'Chemistry & Periodic Table', hubId: 'science', icon: '🧪', tagline: 'Elements, symbols, reactions, and molecular bonds.' },
  { id: 'biology', name: 'Biology', hubId: 'science', icon: '🧬', tagline: 'Cells, genetics, ecosystems, and evolution.' },
  { id: 'astronomy-space', name: 'Astronomy & Space', hubId: 'science', icon: '🪐', tagline: 'Planets, nebulae, moons, and deep-space wonders.' },
  { id: 'human-anatomy', name: 'Human Anatomy', hubId: 'science', icon: '🫀', tagline: 'Bones, organs, nerves, and the body in motion.' },
  { id: 'earth-geology', name: 'Earth & Geology', hubId: 'science', icon: '🌋', tagline: 'Minerals, tectonic plates, fossils, and volcanoes.' },
  { id: 'animals-wildlife', name: 'Animals & Wildlife', hubId: 'science', icon: '🦁', tagline: 'Remarkable creatures from ocean trenches to savannas.' },
  { id: 'dinosaurs-prehistory', name: 'Dinosaurs & Prehistory', hubId: 'science', icon: '🦖', tagline: 'Triassic giants, Ice Age beasts, and fossil finds.' },
  { id: 'weather-climate', name: 'Weather & Climate', hubId: 'science', icon: '⛈️', tagline: 'Storm systems, clouds, currents, and atmospheric extremes.' },

  // 3. History & Civilization (9)
  { id: 'world-history', name: 'World History', hubId: 'history', icon: '🧭', tagline: 'Major milestones across every continent and century.' },
  { id: 'ancient-egypt', name: 'Ancient Egypt', hubId: 'history', icon: '🏺', tagline: 'Pharaohs, pyramids, hieroglyphs, and Nile dynasties.' },
  { id: 'ancient-greece', name: 'Ancient Greece', hubId: 'history', icon: '🏛️', tagline: 'Athens, Sparta, philosophers, and Olympic origins.' },
  { id: 'roman-empire', name: 'Roman Empire', hubId: 'history', icon: '🛡️', tagline: 'Senators, legions, emperors, and imperial roads.' },
  { id: 'medieval-era', name: 'Medieval Era', hubId: 'history', icon: '⚔️', tagline: 'Castles, guilds, Magna Carta, and feudal kingdoms.' },
  { id: 'world-war-ii', name: 'World War II', hubId: 'history', icon: '✈️', tagline: 'Key campaigns, codebreakers, and 1939–1945 history.' },
  { id: 'us-history', name: 'US History', hubId: 'history', icon: '🗽', tagline: 'Founding debates, presidents, and pivotal American eras.' },
  { id: 'modern-history', name: 'Modern History (1945–Present)', hubId: 'history', icon: '📰', tagline: 'Cold War shifts, decolonization, and the 21st century.' },
  { id: 'famous-inventions', name: 'Famous Inventions & Inventors', hubId: 'history', icon: '⚙️', tagline: 'Breakthroughs that reshaped how humanity lives.' },

  // 4. Geography & Travel (9)
  { id: 'world-capitals', name: 'World Capitals', hubId: 'geography', icon: '🗺️', tagline: 'Name the capital cities from Reykjavik to Canberra.' },
  { id: 'flags-of-the-world', name: 'Flags of the World', hubId: 'geography', icon: '🚩', tagline: 'Identify national flags, emblems, and colors fast.' },
  { id: 'us-states-capitals', name: 'US States & Capitals', hubId: 'geography', icon: '⭐', tagline: 'State nicknames, capitals, borders, and geography.' },
  { id: 'european-geography', name: 'European Geography', hubId: 'geography', icon: '🏰', tagline: 'Rivers, peninsulas, microstates, and European cities.' },
  { id: 'asian-geography', name: 'Asian Geography', hubId: 'geography', icon: '🗻', tagline: 'Mega-cities, straits, plateaus, and Asian nations.' },
  { id: 'landmarks-wonders', name: 'Landmarks & Wonders', hubId: 'geography', icon: '🗼', tagline: 'Monuments ancient and modern around the globe.' },
  { id: 'mountains-rivers-oceans', name: 'Mountains, Rivers & Oceans', hubId: 'geography', icon: '🏔️', tagline: 'Peaks, trenches, deltas, and physical geography.' },
  { id: 'world-currencies', name: 'World Currencies', hubId: 'geography', icon: '💱', tagline: 'Yen, kroner, rand, and currencies across every region.' },
  { id: 'islands-archipelagos', name: 'Islands & Archipelagos', hubId: 'geography', icon: '🏝️', tagline: 'Atolls, volcanic chains, and famous island nations.' },

  // 5. Movies & Cinema (11)
  { id: 'rocky-trivia', name: 'Rocky Trivia', hubId: 'movies', icon: '🥊', tagline: 'Balboa, Apollo Creed, Drago, and Philly boxing lore.' },
  { id: 'harry-potter-trivia', name: 'Harry Potter Trivia', hubId: 'movies', icon: '⚡', tagline: 'Hogwarts houses, spells, Horcruxes, and wizarding lore.' },
  { id: 'movies-general', name: 'Movies', hubId: 'movies', icon: '🎬', tagline: 'Essential cinema from golden classics to modern hits.' },
  { id: 'oscar-winners', name: 'Oscar Winners', hubId: 'movies', icon: '🏆', tagline: 'Best Picture triumphs, acting sweeps, and Academy lore.' },
  { id: 'marvel-mcu', name: 'Marvel Cinematic Universe', hubId: 'movies', icon: '🦸', tagline: 'Avengers, Infinity Stones, and every MCU phase.' },
  { id: 'star-wars', name: 'Star Wars', hubId: 'movies', icon: '✨', tagline: 'Jedi, Sith, starships, and planets far, far away.' },
  { id: 'disney-pixar', name: 'Disney & Pixar', hubId: 'movies', icon: '🪄', tagline: 'Animated classics, sidekicks, songs, and Pixar worlds.' },
  { id: 'horror-movies', name: 'Horror Movies', hubId: 'movies', icon: '👻', tagline: 'Slashers, supernatural chills, and genre landmarks.' },
  { id: 'scifi-cinema', name: 'Sci-Fi Cinema', hubId: 'movies', icon: '🛸', tagline: 'Cyberpunk futures, time loops, and space odysseys.' },
  { id: '90s-2000s-movies', name: '90s & 2000s Movies', hubId: 'movies', icon: '📼', tagline: 'Box-office legends and quotable cult hits.' },
  { id: 'famous-directors', name: 'Famous Directors & Filmmakers', hubId: 'movies', icon: '🎥', tagline: 'Signature shots, filmographies, and auteur trivia.' },

  // 6. Television & Streaming (10)
  { id: 'tv-shows-general', name: 'TV Series', hubId: 'tv', icon: '📺', tagline: 'Iconic series, finales, and Emmy-winning television.' },
  { id: 'friends-tv', name: 'Friends (TV Series)', hubId: 'tv', icon: '🛋️', tagline: 'Central Perk, Pivot!, Smelly Cat, and NYC roommates.' },
  { id: 'sitcoms-classics', name: 'Sitcoms Classics', hubId: 'tv', icon: '😂', tagline: 'Catchphrases, living rooms, and beloved comedy casts.' },
  { id: 'breaking-bad-bcs', name: 'Breaking Bad & Better Call Saul', hubId: 'tv', icon: '⚗️', tagline: 'Albuquerque schemes, quotes, and Heisenberg lore.' },
  { id: 'game-of-thrones', name: 'Game of Thrones', hubId: 'tv', icon: '🐉', tagline: 'Great Houses, Westeros battles, and Iron Throne intrigue.' },
  { id: 'friends-the-office', name: 'Friends & The Office', hubId: 'tv', icon: '☕', tagline: 'Central Perk couches and Dunder Mifflin pranks.' },
  { id: 'stranger-things-scifi-tv', name: 'Stranger Things & Sci-Fi TV', hubId: 'tv', icon: '🔦', tagline: 'The Upside Down, Time Lords, and mind-bending series.' },
  { id: 'reality-game-shows', name: 'Reality TV & Game Shows', hubId: 'tv', icon: '🎤', tagline: 'Tribal councils, trivia stages, and viral competitions.' },
  { id: 'animated-series', name: 'Animated Series', hubId: 'tv', icon: '🎨', tagline: 'Springfield, Bikini Bottom, Avatar, and cartoon greats.' },
  { id: 'crime-mystery-dramas', name: 'Crime & Mystery Dramas', hubId: 'tv', icon: '🔎', tagline: 'Detectives, whodunits, and prestige crime sagas.' },

  // 7. Music & Audio (9)
  { id: 'music-general', name: 'Music: General', hubId: 'music', icon: '🎵', tagline: 'Chart toppers, Grammys, lyrics, and global hits.' },
  { id: 'classic-rock', name: 'Classic Rock', hubId: 'music', icon: '🎸', tagline: 'Riffs, stadiums, and rock royalty from the 60s to 80s.' },
  { id: 'pop-hits', name: 'Pop Hits', hubId: 'music', icon: '🎧', tagline: 'Billboard smashes, debut albums, and pop superstars.' },
  { id: 'hip-hop-rap', name: 'Hip-Hop & Rap', hubId: 'music', icon: '🎙️', tagline: 'Golden-era bars, iconic producers, and classic LPs.' },
  { id: '80s-music', name: '80s Music', hubId: 'music', icon: '📻', tagline: 'Synth-pop, MTV premieres, and neon anthems.' },
  { id: '90s-music', name: '90s Music', hubId: 'music', icon: '💿', tagline: 'Grunge, Britpop, R&B classics, and CD-era smashes.' },
  { id: 'classical-composers', name: 'Classical Music & Composers', hubId: 'music', icon: '🎻', tagline: 'Symphonies, concertos, operas, and baroque masters.' },
  { id: 'music-theory-instruments', name: 'Music Theory & Instruments', hubId: 'music', icon: '🎹', tagline: 'Scales, tempos, chords, and orchestral families.' },
  { id: 'eurovision-world-music', name: 'Eurovision & World Music', hubId: 'music', icon: '🌍', tagline: 'Douze points, global genres, and musical traditions.' },

  // 8. Sports & Athletics (9)
  { id: 'football-soccer', name: 'Football / Soccer', hubId: 'sports', icon: '⚽', tagline: 'Clubs, Champions League nights, and Ballon d’Or greats.' },
  { id: 'world-cup-history', name: 'World Cup History', hubId: 'sports', icon: '🥅', tagline: 'Finals, Golden Boots, hosts, and unforgettable upsets.' },
  { id: 'basketball-nba', name: 'Basketball & NBA', hubId: 'sports', icon: '🏀', tagline: 'Dynasties, MVPs, buzzer-beaters, and court records.' },
  { id: 'tennis', name: 'Tennis', hubId: 'sports', icon: '🎾', tagline: 'Grand Slams, clay kings, grass courts, and scoring lore.' },
  { id: 'formula-1-motorsport', name: 'Formula 1 & Motorsport', hubId: 'sports', icon: '🏎️', tagline: 'Circuits, constructors, world champions, and pit strategy.' },
  { id: 'olympic-games', name: 'Olympic Games', hubId: 'sports', icon: '🏅', tagline: 'Summer & Winter legends, host cities, and medal records.' },
  { id: 'american-football-nfl', name: 'American Football & NFL', hubId: 'sports', icon: '🏈', tagline: 'Super Bowls, franchises, quarterbacks, and gridiron rules.' },
  { id: 'boxing-mma-combat', name: 'Boxing, MMA & Combat Sports', hubId: 'sports', icon: '🥊', tagline: 'Heavyweight bouts, octagon belts, and martial arts.' },
  { id: 'baseball-cricket-golf', name: 'Baseball, Cricket & Golf', hubId: 'sports', icon: '⛳', tagline: 'World Series, Test matches, green jackets, and majors.' },

  // 9. Video Games & Esports (9)
  { id: 'video-games-general', name: 'Video Games: General', hubId: 'games', icon: '🎮', tagline: 'Consoles, Game of the Year winners, and studio classics.' },
  { id: 'nintendo-mario', name: 'Nintendo & Mario', hubId: 'games', icon: '🍄', tagline: 'Mushroom Kingdom, Hyrule, Metroid, and Nintendo history.' },
  { id: 'pokemon', name: 'Pokémon', hubId: 'games', icon: '⚡', tagline: 'Regions, types, evolutions, gym leaders, and Pokédex lore.' },
  { id: 'playstation-xbox-classics', name: 'PlayStation & Xbox Classics', hubId: 'games', icon: '🕹️', tagline: 'Halo, God of War, The Last of Us, and console milestones.' },
  { id: 'rpgs-fantasy-games', name: 'RPGs & Fantasy Games', hubId: 'games', icon: '🗡️', tagline: 'Final Fantasy, Elder Scrolls, Witcher, and Baldur’s Gate.' },
  { id: 'minecraft-sandbox', name: 'Minecraft & Sandbox Games', hubId: 'games', icon: '🧱', tagline: 'Redstone, Nether biomes, Terraria, and open-world crafting.' },
  { id: 'retro-arcade-8bit', name: 'Retro Arcade & 8-Bit Era', hubId: 'games', icon: '👾', tagline: 'Pac-Man, Tetris, cabinets, and pixel-art pioneers.' },
  { id: 'esports-competitive', name: 'Esports & Competitive Gaming', hubId: 'games', icon: '🏟️', tagline: 'League, Counter-Strike, Dota 2, and tournament champions.' },
  { id: 'board-games-chess', name: 'Board Games & Chess', hubId: 'games', icon: '♟️', tagline: 'Grandmasters, openings, Catan, and tabletop strategy.' },

  // 10. Literature, Myth & Arts (9)
  { id: 'classic-literature', name: 'Classic Literature', hubId: 'arts', icon: '📖', tagline: 'Novels, opening lines, and unforgettable literary worlds.' },
  { id: 'harry-potter-fantasy', name: 'Harry Potter & Fantasy Books', hubId: 'arts', icon: '🧙', tagline: 'Hogwarts spells, Middle-earth, and epic fantasy sagas.' },
  { id: 'greek-mythology', name: 'Greek Mythology', hubId: 'arts', icon: '⚡', tagline: 'Olympians, heroes, monsters, and Homeric epics.' },
  { id: 'norse-world-mythology', name: 'Norse & World Mythology', hubId: 'arts', icon: '🪶', tagline: 'Asgard, Egyptian deities, Japanese kami, and folklore.' },
  { id: 'fine-art-painters', name: 'Fine Art & Painters', hubId: 'arts', icon: '🖼️', tagline: 'Masterpieces, movements, museums, and brushwork.' },
  { id: 'architecture-design', name: 'Architecture & Design', hubId: 'arts', icon: '📐', tagline: 'Gothic arches, Bauhaus, skyscrapers, and design icons.' },
  { id: 'shakespeare-theater', name: 'Shakespeare & Theater', hubId: 'arts', icon: '🎭', tagline: 'Tragedies, comedies, Broadway musicals, and stage craft.' },
  { id: 'philosophy-thinkers', name: 'Philosophy & Thinkers', hubId: 'arts', icon: '🦉', tagline: 'Stoics, Enlightenment ideas, paradoxes, and ethics.' },
  { id: 'comics-superheroes', name: 'Comics & Superheroes', hubId: 'arts', icon: '💥', tagline: 'Secret identities, DC & Marvel lore, and graphic novels.' },

  // 11. Tech, Math & Business (9)
  { id: 'computer-science-coding', name: 'Computer Science & Coding', hubId: 'tech', icon: '💻', tagline: 'Algorithms, languages, data structures, and computing lore.' },
  { id: 'internet-tech-history', name: 'Internet & Tech History', hubId: 'tech', icon: '🌐', tagline: 'ARPANET, browsers, silicon pioneers, and dot-com milestones.' },
  { id: 'ai-robotics', name: 'Artificial Intelligence & Robotics', hubId: 'tech', icon: '🤖', tagline: 'Turing tests, neural nets, chess engines, and autonomy.' },
  { id: 'mathematics-numbers', name: 'Mathematics & Numbers', hubId: 'tech', icon: '∑', tagline: 'Primes, geometry, theorems, and famous mathematicians.' },
  { id: 'mental-math-speedrun', name: 'Mental Math Speedrun', hubId: 'tech', icon: '🔢', tagline: 'Fast arithmetic, squares, percentages, and number sprints.' },
  { id: 'economics-finance', name: 'Economics & Finance', hubId: 'tech', icon: '📈', tagline: 'Markets, central banks, GDP, and economic concepts.' },
  { id: 'automobiles-engineering', name: 'Automobiles & Engineering', hubId: 'tech', icon: '🚗', tagline: 'Marques, engines, supercars, and mechanical breakthroughs.' },
  { id: 'aviation-trains', name: 'Aviation & Trains', hubId: 'tech', icon: '🛫', tagline: 'Aircraft, rail records, airport codes, and flight history.' },
  { id: 'cybersecurity-cryptography', name: 'Cybersecurity & Cryptography', hubId: 'tech', icon: '🔐', tagline: 'Ciphers, Enigma, hashing, protocols, and digital defense.' },

  // 12. Food, Culture & Lifestyle (9)
  { id: 'world-cuisine', name: 'World Cuisine', hubId: 'lifestyle', icon: '🍜', tagline: 'Signature dishes, spices, and culinary traditions.' },
  { id: 'coffee-tea-cocktails', name: 'Coffee, Tea & Cocktails', hubId: 'lifestyle', icon: '☕', tagline: 'Espresso ratios, tea regions, and classic mixology.' },
  { id: 'desserts-baking', name: 'Desserts & Baking', hubId: 'lifestyle', icon: '🥐', tagline: 'Pastries, chocolates, cakes, and sweet chemistry.' },
  { id: 'anime-manga', name: 'Anime & Manga', hubId: 'lifestyle', icon: '⛩️', tagline: 'Studio Ghibli, shonen epics, mangaka, and anime classics.' },
  { id: 'fashion-style', name: 'Fashion & Style', hubId: 'lifestyle', icon: '👗', tagline: 'Couture houses, textiles, eras, and runway icons.' },
  { id: 'languages-etymology', name: 'Languages & Etymology', hubId: 'lifestyle', icon: '🗣️', tagline: 'Scripts, loanwords, language families, and linguistics.' },
  { id: 'psychology-mind', name: 'Psychology & Human Mind', hubId: 'lifestyle', icon: '🧠', tagline: 'Cognitive biases, memory, famous experiments, and perception.' },
  { id: 'spaceflight-rockets', name: 'Spaceflight & Rockets', hubId: 'lifestyle', icon: '🚀', tagline: 'Apollo missions, orbital stations, rovers, and launch vehicles.' },
  { id: 'cryptids-folklore', name: 'Cryptids, Folklore & Urban Legends', hubId: 'lifestyle', icon: '👣', tagline: 'Loch Ness, Bigfoot, folk creatures, and mysterious tales.' },
];

export const CATEGORY_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
);
