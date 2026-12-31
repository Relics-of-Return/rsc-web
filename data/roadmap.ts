import type {
  RoadmapArea,
  RoadmapItem,
  RoadmapStage,
} from "@/lib/roadmap-types";

export const stageInfo: Record<
  RoadmapStage,
  { label: string; world: string; blurb: string; tone: string }
> = {
  dev: {
    label: "In development",
    world: "World 4 (private)",
    blurb: "",
    tone: "text-rune-blue border-rune-blue/40 bg-rune-blue/10",
  },
  beta: {
    label: "Beta",
    world: "World 3",
    blurb: "",
    tone: "text-gold-500 border-gold-500/40 bg-gold-500/10",
  },
  live: {
    label: "Live",
    world: "Worlds 1 & 2",
    blurb: "",
    tone: "text-moss border-moss/40 bg-moss/10",
  },
  planned: {
    label: "Planned",
    world: "Not started",
    blurb: "",
    tone: "text-text-secondary border-stone-600 bg-stone-700/30",
  },
};

export const stageOrder: RoadmapStage[] = ["dev", "beta", "live", "planned"];

export const areaLabels: Record<RoadmapArea, string> = {
  gameplay: "Gameplay",
  client: "Client & graphics",
  world: "World & content",
  economy: "Economy",
  community: "Community & site",
  tools: "Tools",
};

export const roadmapItems: RoadmapItem[] = [
  // DEVELOPMENT (World 4)
  {
    id: "deaths-domain",
    title: "Death's Domain",
    stage: "dev",
    area: "gameplay",
    summary:
      "Dying takes you to Death's office between worlds: a gravestone keeps your items for 5 minutes, and Death keeps what's left for you.",
    highlights: [
      "Reclaim items from Death, free under 100,000 coins or 5% of their value (halved for Ironmen)",
      "A Portal out to Lumbridge, Draynor Village, Varrock or Falador",
      "Death animations from the Lumbridge priest: Trailblazer, Raging Echoes or our own Return",
    ],
  },
  {
    id: "macs-capes",
    title: "Mac's Capes: cape emotes, Max and Completionist capes",
    stage: "dev",
    area: "gameplay",
    summary:
      "Mac in the Hall of Valor sells every skill cape at level 99, each with its Old School emote.",
    highlights: [
      "The Max cape, for 99,000 coins per skill, once every released skill is 99",
      "The Completionist cape, free for every 99, every quest and every Achievement Diary",
      "New skills, quests and diaries must be finished before these capes can be worn again",
    ],
    remaining: ["Trimmed Max and Completionist capes"],
  },
  {
    id: "foresters-campfire",
    title: "Forester's Campfire and resting",
    stage: "dev",
    area: "gameplay",
    summary:
      "Use logs on any fire to build a Forester's Campfire, tend it for full Firemaking experience, and rest beside it.",
    highlights: [
      "Each log keeps it burning longer, up to three minutes, from plain logs to magic logs",
      "Rest at a fire with a cup of tea, or anywhere from the Run orb",
      "The Resting plugin adds Lounge and Meditate poses, and other players see you rest",
    ],
    remaining: ["Creating smooth 2D animations"],
  },
  {
    id: "realm-events",
    title: "Realm events and Double XP",
    stage: "dev",
    area: "community",
    summary:
      "Double XP and events run by the team, shown on the website's front page and in game.",
    highlights: [
      "The front page and ticker already show live and upcoming events",
      "In game, Double XP shows above the chatbox and in the Events tab",
    ],
  },
  {
    id: "launcher",
    title: "Windows launcher",
    stage: "dev",
    area: "client",
    summary:
      "A desktop app that opens the game in its own window, keeps it up to date and logs you in when you press Play.",
    highlights: [
      "Repair and Roll back, every world with its players and ping, and the latest news",
      "Discord status, and HD graphics on cards the browser engine refuses",
      "Join the beta to see and play the beta world",
    ],
  },
  {
    id: "agility-guild",
    title: "Agility Guild",
    stage: "dev",
    area: "gameplay",
    summary:
      "The Footless Spire in Solmara: courier dispatches, the High Skywalk and timed Spire Trials, opening with Solmara.",
  },
  {
    id: "bard",
    title: "New Skill: Bard",
    stage: "dev",
    area: "gameplay",
    summary:
      "Craft and tune medieval instruments, play for regional Bardic Influence, battle in turn-based duels and perform to the music synth.",
    highlights: [
    ],
    remaining: [
      "Instruments, tuning, Playing, Bardic Influence, Bard Battles and Performing",
    ],
  },
  {
    id: "construction",
    title: "New Skill: Construction",
    stage: "dev",
    area: "gameplay",
    summary:
      "Own plots in real-world wards, build and furnish structures in place, and open them to other players.",
    highlights: [
      "Sawmill operator, builders’ merchant, stonemason and build menu foundation",
      "Early instanced house retired ahead of the real-world wards rework",
    ],
    remaining: ["Real-world housing wards, plots, rooms and furniture"],
  },
  {
    id: "exploration",
    title: "New Skill: Exploration",
    stage: "dev",
    area: "gameplay",
    summary:
      "A new skill for charting forgotten islands, underground caverns and ruins on expeditions.",
  },
    {
    id: "solmara",
    title: "New Continent: Solmara",
    stage: "dev",
    area: "world",
    summary:
      "",
  },

  // LIVE (Worlds 1 & 2)
  {
    id: "godwarsdungeon",
    title: "God Wars Dungeon",
    stage: "live",
    area: "gameplay",
    summary:
      "Old school's God Wars Dungeon under White Wolf Mountain: four factions, their generals and the kill counts that open each lair.",
    highlights: [
      "General Graardor, Kree'arra, Commander Zilyana and K'ril Tsutsaroth, each with their bodyguards and mechanics",
      "Faction areas with their own ways in, a kill count box and altars that recharge prayer",
      "Armadyl, Bandos and Saradomin gear, godswords and the rest of the loot table, at old school's exact drop rates",
      "Shown on the world map's dungeons view",
    ],
    remaining: [
      "Multi-combat in the boss rooms, Nex and the Ancient Prison, Ecumenical keys and instanced rooms",
    ],
  },
  {
    id: "kbd-lair",
    title: "King Black Dragon's new lair",
    stage: "live",
    area: "world",
    summary:
      "The King Black Dragon moves into old school's lava-lit lair, drawn from its three-headed model.",
  },
  {
    id: "special-attacks",
    title: "Special attacks",
    stage: "live",
    area: "gameplay",
    summary:
      "A special attack bar in the combat tab, with old school's animations and effects for the weapons that have one.",
    highlights: [
      "Dragon sword, battleaxe, pickaxe and axe, Excalibur, magic bows, Armadyl crossbow and godswords",
    ],
  },
  {
    id: "rooftop-agility",
    title: "Rooftop agility",
    stage: "live",
    area: "gameplay",
    summary:
      "City rooftop courses from Lumbridge (level 1) to Solmara (95+), with Footless symbols as rewards.",
    highlights: [
      "Lumbridge rooftop course: 12 obstacles across the town's roofs, in classic and HD",
      "Grace sells the six-piece Footless outfit, with dyes unlocked by the harder courses",
    ],
    remaining: ["The remaining 11 city courses, and the Agility Guild"],
  },
  {
    id: "diaries-expansion",
    title: "Achievement diaries: Kandarin, Solmara and contracts",
    stage: "live",
    area: "gameplay",
    summary:
      "Two more regions, gear from every tier, the Achievement diary cape, and daily and weekly contracts.",
    highlights: [
      "Kandarin (Wedge, Seers' Village) and Solmara (Herald Lyra)",
      "Wearable rewards per region, an experience lamp and 2 bank slots per tier",
      "A redesigned diary window with Regions, Contracts and Perks & Powers",
    ],
  },
  {
    id: "collection-log-rewards",
    title: "Collection log rewards",
    stage: "live",
    area: "gameplay",
    summary:
      "The Collector in Varrock Museum rewards finished pages, with ranks from Bronze to Gilded and titles to wear.",
    highlights: [
      "Claim buttons in the log, world announcements and page seals for boosters or bonus experience",
      "Ranks give the Collection log book, Staff of collection, bank space and the Collector cape",
      "Ranks, titles and first completions on the hiscores' Collection log tab",
    ],
  },
  {
    id: "world-select",
    title: "World select",
    stage: "live",
    area: "client",
    summary:
      "A full world list on the login screen: sortable columns, favourites, player counts and friends on each world.",
  },
  {
    id: "makeovers",
    title: "Thessalia's makeovers",
    stage: "live",
    area: "gameplay",
    summary:
      "Thessalia in Varrock changes hair, beards, clothes and colours in one window, paid only for what changes.",
  },
  {
    id: "yell-news",
    title: "Yell and world news",
    stage: "live",
    area: "community",
    summary:
      "::yell talks to the whole world, and news lines announce big drops, 99s and finished collection logs.",
  },
  {
    id: "interface-dev",
    title: "Drop tables, smithing window and one font",
    stage: "live",
    area: "client",
    summary: "Smaller interface additions.",
    highlights: [
      "Drop table viewer from Examine or ::drops",
      "Old school's smithing window at anvils",
      "Server and player info page in the quests tab",
      "All in-game text in the chat box's font",
    ],
  },
  {
    id: "farming",
    title: "Skill: Farming",
    stage: "live",
    area: "gameplay",
    summary:
      "Allotment, flower, herb, bush, tree, fruit tree and hops patches across Falador, Catherby, Ardougne, Varrock and Solmara.",
    highlights: [
      "45+ crops with Old School patch models, stone borders, real soil and work animations",
      "Saplings in plant pots, scarecrows, disease, compost and offline growth",
      "Tool leprechauns at every site for tool storage and noted harvests, plus Master Farmers for seeds",
    ],
  },
  {
    id: "runecraft",
    title: "Skill: Runecraft",
    stage: "live",
    area: "gameplay",
    summary:
      "Mine rune and pure essence, craft runes at elemental and catalytic altars, or brave the Abyss and Ourania.",
    highlights: [
      "10 altar ruins plus Death altar via the Abyss, with talismans, tiaras and Entrana transit",
      "Combination runes with the binding necklace, 4 essence pouches and the Ourania altar",
      "Old School’s essence mine, Abyss and Ourania layouts with the bind glow animation",
    ],
  },
  {
    id: "run-energy",
    title: "Run energy",
    stage: "live",
    area: "gameplay",
    summary:
      "Fatigue and sleeping are gone from every world, replaced by Old School’s run energy and sprint toggle.",
    highlights: [
      "Run orb by the minimap, moving two tiles a tick and recovering faster with Agility",
      "Old School’s run animation in classic and HD graphics, plus Status Bars and diary perk integration",
    ],
  },
  {
    id: "idlers-yard",
    title: "Idler’s Yard (AFK Zone)",
    stage: "live",
    area: "world",
    summary:
      "A walled district east of Varrock where vote tokens buy continuous, supply-free training across 14 skills.",
    highlights: [
      "14 training spots with custom Old School animations and frame-synced sounds",
      "AFK Master selling up to 24 hours of training time for vote tokens (6 hours per token)",
      "Earn AFK tokens for untradeable Idler’s and Daydreamer’s outfits",
    ],
  },
  {
    id: "tutorial-island",
    title: "Tutorial Island and character creator",
    stage: "live",
    area: "world",
    summary:
      "Old School’s Tutorial Island rebuilt south of the Wizards’ Tower, opening with a 3D character designer.",
    highlights: [
      "Nine instructors teaching every starting skill with Old School chatheads and click-to-continue dialogue",
      "Skip option for veterans, plus choice of Lumbridge or Varrock east docks at departure",
    ],
  },
  {
    id: "game-modes",
    title: "Game modes: tiers and paths",
    stage: "live",
    area: "gameplay",
    summary:
      "Pick an experience tier (Normal, Hard, Extreme or Realism) and a path perk (Gatherer, Artisan, Skiller or Noble).",
    highlights: [
      "Tier and path icons before names in chat, with a Game Modes plugin to customise display",
      "Secondary Gielinor Guide in Lumbridge to step to faster tiers or switch paths",
    ],
    remaining: ["Gladiator, Templar and Shaman combat paths"],
  },
  {
    id: "skill-capes",
    title: "Capes of accomplishment",
    stage: "live",
    area: "gameplay",
    summary:
      "Skill, achievement, quest, music, maxing and completionist capes.",
    image: {
      src: "/roadmap/skill-capes.png",
      alt: "Skill capes",
      width: 250,
      height: 250,
    },
    highlights: [
      "Capes for all current skills plus Farming, Runecraft, Hunter, Slayer and Exploration",
      "Max, imbued god, Fire, Infernal and glowing Completionist variants",
    ],
    remaining: ["Ways to earn non-skill capes"],
  },
  {
    id: "wieldable-tools",
    title: "Wieldable skilling tools and dragon tier",
    stage: "live",
    area: "gameplay",
    summary:
      "Equip axes and pickaxes in the right hand, including the Old School dragon axe and dragon pickaxe.",
    highlights: [
      "Pickaxes from bronze to dragon with Old School hip-sheathed wield models",
      "Distinct dragon axe (separate from the dragon battleaxe) with walk-cycle swing animation",
    ],
  },
  {
    id: "well-of-goodwill",
    title: "Well of Goodwill",
    stage: "live",
    area: "world",
    summary:
      "Donate coins or items to the world’s well; every 50M activates an hour of 1.5x XP and 2% better drop rates.",
    highlights: [
      "World-wide announcements, donation progress window and Highest Donations leaderboard",
    ],
    remaining: ["5% pet chance boost"],
  },
  {
    id: "voting",
    title: "Voting rewards",
    stage: "live",
    area: "community",
    summary:
      "Vote on the RSC Server List once every 24 hours to claim 250,000 coins and a tradeable Vote token in game.",
    highlights: [
      "::vote opens the ballot with your name filled in; ::claim collects waiting rewards on any world",
      "Voting panel on the account page and Votes card on hiscores profiles",
    ],
  },
  {
    id: "polling",
    title: "Polling system",
    stage: "live",
    area: "community",
    summary:
      "Poll booths in bank cities open an in-game ballot for staff-authored polls, with a 70% pass threshold.",
    highlights: [
      "One ballot per account (up to three per connection) for characters with 5 hours played and 100 total level",
      "Hidden results until poll close, login reminders and Town Crier announcements",
    ],
  },
  {
    id: "collection-log",
    title: "Collection log",
    stage: "live",
    area: "client",
    summary:
      "Every collectible item you have received, and where it came from, shown over the game without stopping play.",
    highlights: [
      "27 sources so far across monsters and skilling, with counts and first-drop dates",
    ],
    remaining: [
      "Quests and Other categories, plus planned expansion to per-item tracking, kill counts and ranks",
    ],
  },
  {
    id: "hiscore-records",
    title: "Hiscore records and collection log leaderboard",
    stage: "live",
    area: "community",
    summary:
      "Two hiscore tabs: who reached 99 and 200 million experience in each skill, and who has completed the most of the collection log.",
    highlights: [
      "Separate World 1 and World 2 rankings, game-mode filters and per-player cards",
    ],
  },
  {
    id: "music-system",
    title: "Music player and title theme",
    stage: "live",
    area: "client",
    summary:
      "876 Old School tracks synthesised in the browser, unlocked by exploring towns and dungeons, plus a looping login title theme.",
    highlights: [
      "Area, Shuffle and Single playback modes with persistent volume and unlock hints",
    ],
  },
  {
    id: "skill-guides-shop",
    title: "Skill guides, Old School shop and stretched mode",
    stage: "live",
    area: "client",
    summary:
      "Click any skill to open its unlock guide in Oldschool, Modern or Codex style, alongside an Old School shop window and stretched UI scaling.",
    highlights: [
      "Relics of Return plugin with Skill Guide, Shop and redrawn Skill Icons options",
      "Stretched mode (125%, 150%, 200%) for resizable desktop layouts",
    ],
  },
  {
    id: "mobile-overhaul",
    title: "Mobile and tablet overhaul",
    stage: "live",
    area: "client",
    summary:
      "An Old School-styled mobile interface with Portrait 2 as default, see-through landscape chat and tablet resizable support.",
    highlights: [
      "Curved minimap orbs, globe world map, WIKI button, battery and signal indicators",
      "Touch-tuned scrolling, keyboard handling and automatic orientation switching",
    ],
  },
  {
    id: "solmara-desert",
    title: "Solmara continent and Kharidian Desert",
    stage: "live",
    area: "world",
    summary:
      "A new eastern continent across the sea with 104 mapped locations and a ship from Varrock east pier to Thorndale, plus a redrawn Kharidian Desert.",
    remaining: [
      "Solmara scenery, NPCs, shops and dungeons are still being populated",
    ],
  },
  {
    id: "evil-tree",
    title: "Global activity – Evil tree",
    stage: "live",
    area: "world",
    summary:
      "A strange sapling sprouts near Lumbridge every two hours or so, and everyone who gathers round it brings the tree down together.",
    highlights: [
      "A sprout, a sapling and a young tree, nursed into an evil tree in three minutes",
      "Half an hour to fell it, and up to 25,000 points for chopping and burning",
      "Four roots that stun whoever works their side for four to six seconds",
      "Kindling to set alight against it, and a face that lunges at whoever stands before it",
      "A leprechaun’s reward of Woodcutting and Firemaking experience and noted logs",
    ],
    remaining: [
      "Two trees a day each, and cutting roots alone counts as one",
      "Only the normal tree so far: machetes, Farming and other kinds are not in yet",
      "Its skin is an early one and will be polished",
    ],
  },
  {
    id: "tcg",
    title: "Trading card game (TCG)",
    stage: "live",
    area: "gameplay",
    summary:
      "A 742-card game played while you play, with packs, foils and trading between players.",
    highlights: [
      "548 item cards and 194 monster cards, each painted from its own sprite or model",
      "Credits from skilling and kills, and 16 booster packs from 2,000 to 6,800 credits",
      "Seven rarities, grades S to E, foils and a god pack in every thousand packs",
      "A panel for the collection, the shop and trades of up to 100 cards",
    ],
    remaining: ["Cards are for fun: they have no value in or out of the game"],
  },
  {
    id: "bank-rework",
    title: "Bank rework",
    stage: "live",
    area: "client",
    summary:
      "The bank rebuilt to Old School’s shape: tabs, a scrolling grid, withdrawals as notes, placeholders and expanded capacity.",
    image: {
      src: "/roadmap/bank-tabs.png",
      alt: "Bank tabs",
      width: 781,
      height: 489,
    },
    highlights: [
      "All first, then up to nine tabs of your own, each shown by its first item",
      "Up to 1,800 bank slots (192 base slots plus expandable capacity)",
      "Withdraw as notes: 892 note twins, a stack to a slot and no size limit",
      "Placeholders keep an emptied item’s slot, and the padlock clears them",
      "A bank on Lumbridge Castle’s upper floor and a deposit box on the Karamja dock",
    ],
    remaining: [
      "The classic interface’s bank still turns pages and has no tabs",
    ],
  },
  {
    id: "day-night",
    title: "Day and night",
    stage: "live",
    area: "client",
    summary:
      "The world keeps its own clock: a whole day in an hour, a sun that crosses the sky and a moon that keeps its phase.",
    highlights: [
      "The clock is the world’s, so everyone on it shares the light",
      "The sun rising in the south-east and setting in the north-west, the sky reddening towards sunset",
      "The moon showing its phase, the stars, the Milky Way and the odd shooting star",
      "Night brightness and Stars settings, with Day, Dusk, Night and Classic retained",
    ],
    remaining: [
      "The sun and the stars need HD graphics with Enhanced lighting",
    ],
  },
  {
    id: "weather",
    title: "Dynamic weather system and seasons",
    stage: "live",
    area: "client",
    summary:
      "Rain, cloud and storms that everyone shares, with snow, deep snow and ice in winter.",
    highlights: [
      "Clear skies, cloud, rain and storms, or a fixed setting of Off, Rain, Storm, Snow or Blizzard",
      "Blizzard: a gale, a white-out and snow piling three times as fast",
      "Winter snow on fields, roofs and treetops, deep snow and frozen lakes and fountains",
      "A drifting cloud layer whose shadows pass over the ground and reflect in the water",
    ],
  },
  {
    id: "gathering",
    title: "Automated gathering",
    stage: "live",
    area: "gameplay",
    summary:
      "One click keeps Woodcutting, Mining, Fishing and Thieving going until something ends it.",
    highlights: [
      "Each skill keeps its own cadence: three ticks per swing, two for a stall and one for a lock",
    ],
  },
  {
    id: "skilling-animations",
    title: "Work animations",
    stage: "live",
    area: "client",
    summary:
      "Custom work animations across multiple skills, making skilling actions feel more immersive and responsive.",
    image: {
      src: "/roadmap/mining-animation.gif",
      alt: "Mining animation",
      width: 250,
      height: 250,
    },
    highlights: [
      "Woodcutting, Mining, Firemaking, Fishing, Cooking, Farming, Runecraft and Idler’s Yard skilling spots",
    ],
    remaining: [
      "Thieving",
      "Hunter",
      "Construction",
      "Fletching",
      "Agility",
      "Prayer",
      "Herblaw",
      "Crafting",
      "Smithing",
      "A few Magic spells, e.g. High level alchemy",
      "Slayer",
    ],
  },
  {
    id: "hd-graphics",
    title: "HD graphics",
    stage: "live",
    area: "client",
    summary:
      "A GPU renderer with lit scenery, photo ground, reflections, weather and seasons.",
    image: {
      src: "/roadmap/hd-graphics.png",
      alt: "HD graphics",
      width: 781,
      height: 489,
    },
    highlights: [
      "Enhanced lighting with bloom and tone mapping",
      "Photo ground at 512, 1024, 2048 or 4096, blended across tiles",
      "Photo materials on scenery and floors, and a fabric weave on the stall cloth",
      "Reflective water, swaying trees, winter snow and ice, autumn leaves",
      "Fifteen more effect switches, from particles and mist to vignette and film grain",
      "Parchment dialogues, option menus and level-ups",
    ],
    remaining: [
      "A browser without WebGL 2 falls back to the classic view and boxes",
    ],
  },
  {
    id: "travel-maps",
    title: "Travel maps",
    stage: "live",
    area: "client",
    summary:
      "Travel destinations on an interactive map, with fares beneath each location and your current position highlighted.",
    highlights: [
      "Click a destination or use its number key to instantly zoom the map",
      "Travel Maps is enabled by default",
      "Crandor Isle appears while Dragon Slayer is in progress",
    ],
    remaining: [
      "When disabled, the interface reverts to the traditional destination list",
    ],
  },
  {
    id: "profile-page",
    title: "Time played and the Profile page",
    stage: "live",
    area: "client",
    summary:
      "A Profile page on the quests tab, after Old School’s character summary, with time played tracked on every world.",
    highlights: [
      "Combat and total level, total experience, quests, quest points, diary tasks and time played",
      "The quest and diary boxes on it open their pages",
      "The tab’s stone shows the open page’s icon, the compass for the Profile page",
    ],
    remaining: ["Every account starts counting time played from this update"],
  },
  {
    id: "interface-updates",
    title: "Prayers, spellbook and XP drops",
    stage: "live",
    area: "client",
    summary:
      "Prayers and spells as grids of Old School’s icons with filters, and XP drops configured RuneLite-style.",
    highlights: [
      "Prayers five across, with Old School’s glow and greyed pictures, and a Filters button",
      "48 spells, seven across, with the runes you have against the runes a spell needs",
      "XP drops in three positions and three sizes, an eight-colour palette, counters and a progress bar",
      "A switch for every skill under XP drops, Construction, Farming and Runecraft included",
      "Items in the inventory can be dragged about to rearrange them",
    ],
  },
  {
    id: "plugins",
    title: "Plugins and Discord Rich Presence",
    stage: "live",
    area: "client",
    summary:
      "A RuneLite-style plugin system with Discord Rich Presence showing what you are doing.",
    image: {
      src: "/roadmap/discord-rich-presence.png",
      alt: "Plugins and Discord Rich Presence",
      width: 250,
      height: 250,
    },
    highlights: [
      "Storage Interactions, Expanded Bank, Option Hotkeys, Travel Maps and Relics of Return",
      "Status Bars, Resource Packs, Game Modes and Interface Layout with Compact Orbs presets",
      "Discord Rich Presence that never names the Wilderness",
      "TCG: panel, pack opening and your cards",
    ],
  },
  {
    id: "scenery",
    title: "New scenery and interfaces",
    stage: "live",
    area: "world",
    summary: "Things the world was missing, or that needed an update.",
    highlights: [
      "Barbarian Village rebuilt from Old School, plus Old School ore rocks and animated scenery",
      "Bank booths, deposit boxes, portraits, poll booths and the in-game Newsletter stand",
      "Evergreen, oak, willow, maple, yew and magic trees",
      "Frameless login screen and Old School welcome screen with the message of the week",
    ],
  },
  {
    id: "random-event",
    title: "Random events",
    stage: "live",
    area: "world",
    summary: "Animated random-event NPCs that turn up while you train.",
    highlights: ["Mining, Woodcutting, Fishing and Prayer"],
  },
  {
    id: "ironman",
    title: "Ironman mode",
    stage: "live",
    area: "gameplay",
    summary: "Tempered Iron: play on your own, with a helm that shows it.",
    highlights: [
      "Chosen at registration or from Paul in Lumbridge",
      "No trading, staking or Tradepost; private shop stock",
      "Ironman armour and a hiscores filter",
    ],
    remaining: ["Hardcore and Ultimate variants"],
  },
  {
    id: "diaries",
    title: "Achievement diaries",
    stage: "live",
    area: "gameplay",
    summary: "Four diaries in Old School’s style, with rewards.",
    highlights: ["Shown on the hiscores panel with quest points"],
  },
  {
    id: "orthographic-camera",
    title: "Orthographic camera mode",
    stage: "live",
    area: "client",
    summary:
      "A parallel-projection view mode that presents the world in a clean, classic isometric perspective.",
    highlights: [
      "In the options tab and under Performance in the settings tab",
      "Off by default, and working in classic and HD graphics alike",
      "Field of view is its zoom, since a parallel view has one scale",
    ],
  },
  {
    id: "npc-improvements",
    title: "NPC improvements and baked models",
    stage: "live",
    area: "gameplay",
    summary:
      "NPCs converse with several players at once, pass through tight corridors, face their placed direction and render with RSC-matched lighting.",
    highlights: [
      "Baked Old School NPCs walk with alternating legs and can toggle 3D rendering in HD",
      "Click-to-continue NPC dialogue in modern layouts",
    ],
  },
  {
    id: "account-page",
    title: "Account hub and play-anywhere logins",
    stage: "live",
    area: "community",
    summary:
      "Every world’s character in one place, with a first login on any world creating the character for you.",
    highlights: [
      "Overview, Character, Worlds, Security and Linked accounts",
      "A new password checked as it is typed and applied on every world",
      "A player’s first login on Worlds 2, 3 or 4 needs no prior website login",
    ],
    remaining: [
      "A different password for a character that a world already has is still refused",
    ],
  },
  {
    id: "tradepost",
    title: "Tradepost",
    stage: "live",
    area: "economy",
    summary:
      "Player-driven market with price history, per-world markets and a public API.",
    image: {
      src: "/roadmap/tradepost.png",
      alt: "Tradepost",
      width: 781,
      height: 489,
    },
  },
  {
    id: "equipment",
    title: "Worn equipment tab",
    stage: "live",
    area: "gameplay",
    summary:
      "Eleven slots with bonuses and an ammo slot, keeping RSC’s equip rules.",
    image: {
      src: "/roadmap/worn-equipment-tab.png",
      alt: "Worn equipment",
      width: 781,
      height: 489,
    },
  },
  {
    id: "interface",
    title: "Client interface rework",
    stage: "live",
    area: "client",
    summary: "Fixed, resizable and classic layouts.",
  },
  {
    id: "themes",
    title: "Seasonal login themes",
    stage: "live",
    area: "client",
    summary:
      "Stone Hall, Halloween, Christmas and Easter scenes that follow the calendar.",
  },
  {
    id: "black-hole",
    title: "Black Hole (player punishment system)",
    stage: "live",
    area: "world",
    summary:
      "The historic realm for mischievous players, accessible through the Disk of Returning.",
  },
  {
    id: "hiscores",
    title: "Hiscores, avatars and world map",
    stage: "live",
    area: "community",
    summary:
      "All skills ranked, character portraits and the interactive world map.",
  },
  {
    id: "trackers",
    title: "Loot and XP trackers",
    stage: "live",
    area: "client",
    summary: "Track drops and set experience goals from the client.",
  },

  // PLANNED (not started)
  {
    id: "clans",
    title: "Clan system",
    stage: "planned",
    area: "community",
    summary:
      "A clan is an organised group of players who participate together in group activities such as player killing, training skills, boss killing, minigames or simply existing as a community of friends. Clans in Old School RuneScape have access to a number of clan-specific features.",
  },
  {
    id: "hc-ironman",
    title: "Hardcore and Ultimate Ironman",
    stage: "planned",
    area: "gameplay",
    summary: "The badges are reserved. The rules are not built.",
  },
  {
    id: "anti-macro",
    title: "Anti-macro and botting mitigation",
    stage: "planned",
    area: "tools",
    summary:
      "Detection systems and server heuristics to prevent automation and protect the economy.",
  },
  {
    id: "i18n",
    title: "Multi-language client support (i18n)",
    stage: "planned",
    area: "client",
    summary:
      "Localisation framework supporting multiple languages across menus, dialogues and interface text.",
  },
  {
    id: "agility-shortcuts",
    title: "Agility shortcuts and 3D obstacles",
    stage: "planned",
    area: "world",
    summary:
      "New 3D interactive obstacle models, fence vaults and map shortcuts across RuneScape.",
  },
  {
    id: "seasonal-events",
    title: "In-game seasonal events",
    stage: "planned",
    area: "world",
    summary:
      "Seasonal holiday events, festive world transformations and unique event items for Halloween, Christmas and Easter.",
  },
];
