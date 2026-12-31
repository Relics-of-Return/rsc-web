export type DiaryTierIndex = 0 | 1 | 2 | 3

export interface DiaryTaskDefinition {
  id: string
  tier: DiaryTierIndex
  text: string
  hint: string
}

export interface DiaryRegionDefinition {
  id: string
  name: string
  shortName: string
  taskmasterLocation: string
  expansion: boolean
  temper: boolean
  rewards: readonly [string, string, string, string]
  tasks: DiaryTaskDefinition[]
}

export const DIARY_TIER_LABELS = ['Easy', 'Medium', 'Hard', 'Elite'] as const

/**
 * All 6 Achievement Diary regions and 99 tasks, mirroring
 * `rsc-server-dev/data/diaries.json`.
 */
export const DIARY_CATALOG: DiaryRegionDefinition[] = [
  {
    id: 'lumbridge',
    name: 'Lumbridge & Draynor',
    shortName: 'Lumbridge',
    taskmasterLocation: 'Lumbridge Castle courtyard',
    expansion: false,
    temper: true,
    rewards: [
      "Explorer's ring 1, free Al Kharid gate & 10% extra logs",
      "Explorer's ring 2, 12% extra logs up to willow & teleport",
      "Explorer's ring 3, 15% extra logs up to yew & 3x run refill",
      "Explorer's ring 4, 18% extra all logs & unlim. Lumbridge TP",
    ],
    tasks: [
      {
        id: 'lum-e-shrimp',
        tier: 0,
        text: 'Catch some shrimp near Lumbridge',
        hint: 'Use a small fishing net at the Lumbridge Swamp spots.',
      },
      {
        id: 'lum-e-oak',
        tier: 0,
        text: 'Chop some oak logs around Lumbridge',
        hint: 'Oak trees grow behind Lumbridge Castle and near Draynor.',
      },
      {
        id: 'lum-e-bread',
        tier: 0,
        text: 'Bake some bread on the Lumbridge castle range',
        hint: 'Use bread dough on the range in Lumbridge Castle kitchen.',
      },
      {
        id: 'lum-e-wool',
        tier: 0,
        text: 'Spin a ball of wool upstairs in Lumbridge castle',
        hint: 'Use wool on the spinning wheel upstairs in Lumbridge Castle.',
      },
      {
        id: 'lum-e-pickpocket',
        tier: 0,
        text: 'Pickpocket a man in Lumbridge',
        hint: 'Pickpocket any man wandering around Lumbridge.',
      },
      {
        id: 'lum-m-trout',
        tier: 1,
        text: 'Catch a trout or salmon in the river north of Lumbridge',
        hint: 'Fly fish with a rod and feathers north of Lumbridge.',
      },
      {
        id: 'lum-m-teleport',
        tier: 1,
        text: 'Cast the Lumbridge Teleport spell',
        hint: 'Cast Lumbridge Teleport from the Magic spellbook.',
      },
      {
        id: 'lum-m-iron',
        tier: 1,
        text: 'Mine some iron ore at the Al Kharid mine',
        hint: 'Mine iron rocks in the scorpion chasm north of Al Kharid.',
      },
      {
        id: 'lum-h-swordfish',
        tier: 2,
        text: 'Cook a swordfish on the Lumbridge castle range',
        hint: 'Cook a raw swordfish on the Lumbridge Castle kitchen range.',
      },
      {
        id: 'lum-l-magic',
        tier: 3,
        text: 'Chop some magic logs in Al Kharid',
        hint: 'Magic trees grow south-west of Al Kharid.',
      },
      {
        id: 'lum-l-runite',
        tier: 3,
        text: 'Smelt a runite bar in Al Kharid',
        hint: 'Use runite ore and coal on the Al Kharid furnace.',
      },
      {
        id: 'lum-l-shark',
        tier: 3,
        text: 'Cook a shark on the Lumbridge castle range',
        hint: 'Cook a raw shark on the Lumbridge Castle kitchen range.',
      },
      {
        id: 'lum-e-rooftop',
        tier: 0,
        text: 'Complete a lap of the Lumbridge rooftop course',
        hint: 'Climb onto the rooftops beside Lumbridge Castle.',
      },
      {
        id: 'lum-m-tcg',
        tier: 1,
        text: 'Open a TCG booster pack',
        hint: 'Open any Relics TCG booster pack from the TCG interface.',
      },
      {
        id: 'lum-h-alch',
        tier: 2,
        text: 'Cast High Level Alchemy',
        hint: 'Cast High Level Alchemy on any item in your inventory.',
      },
      {
        id: 'lum-h-rooftops',
        tier: 2,
        text: 'Complete 10 laps of the Lumbridge rooftop course',
        hint: 'Finish 10 full laps on the Lumbridge rooftop agility course.',
      },
    ],
  },
  {
    id: 'varrock',
    name: 'Varrock',
    shortName: 'Varrock',
    taskmasterLocation: 'Varrock Square',
    expansion: false,
    temper: true,
    rewards: [
      'Varrock armour 1, daily 10 Coal supply & 10% extra base ores',
      'Varrock armour 2, 10% Sawmill discount & 12% extra mid ores',
      'Varrock armour 3, 20% Sawmill discount & 15% extra ores to addy',
      'Varrock armour 4, 30% Sawmill discount & 18% extra all ores',
    ],
    tasks: [
      {
        id: 'var-e-iron',
        tier: 0,
        text: 'Mine some iron ore in the south-east Varrock mine',
        hint: 'Mine iron rocks outside the south-east gate of Varrock.',
      },
      {
        id: 'var-e-tea',
        tier: 0,
        text: 'Steal from the tea stall',
        hint: 'Steal a cup of tea from the stall in south-east Varrock.',
      },
      {
        id: 'var-e-pot',
        tier: 0,
        text: "Make a pot on the potter's wheel in Barbarian Village",
        hint: "Use soft clay on a potter's wheel in Barbarian Village.",
      },
      {
        id: 'var-e-trout',
        tier: 0,
        text: 'Catch a trout in the river at Barbarian Village',
        hint: 'Fly fish along the river east of Barbarian Village.',
      },
      {
        id: 'var-e-zaff',
        tier: 0,
        text: "Buy something from Zaff's staff shop",
        hint: 'Purchase any staff from Zaff north-west of Varrock Square.',
      },
      {
        id: 'var-m-teleport',
        tier: 1,
        text: 'Cast the Varrock Teleport spell',
        hint: 'Cast Varrock Teleport from the Magic spellbook.',
      },
      {
        id: 'var-m-champions',
        tier: 1,
        text: "Enter the Champions' Guild",
        hint: 'Pass through the doors south of Varrock.',
      },
      {
        id: 'var-m-moss',
        tier: 1,
        text: 'Kill a moss giant in the Varrock sewers',
        hint: 'Slay a moss giant in the northern Varrock sewers.',
      },
      {
        id: 'var-h-guard',
        tier: 2,
        text: 'Pickpocket a Varrock guard',
        hint: 'Pickpocket any Varrock guard patrol.',
      },
      {
        id: 'var-h-lobster',
        tier: 2,
        text: "Cook a lobster in the Cooks' Guild",
        hint: "Wear a chef's hat and cook a raw lobster inside Cooks' Guild.",
      },
      {
        id: 'var-h-mithril',
        tier: 2,
        text: 'Smith a mithril platebody in Varrock',
        hint: 'Hammer 5 mithril bars on the anvil south of Varrock west bank.',
      },
      {
        id: 'var-h-yew',
        tier: 2,
        text: 'Fletch a yew longbow in Varrock',
        hint: 'Cut and string a yew longbow anywhere inside Varrock.',
      },
      {
        id: 'var-l-rune',
        tier: 3,
        text: 'Smith a rune platebody in Varrock',
        hint: 'Smith 5 runite bars at a Varrock anvil.',
      },
      {
        id: 'var-l-magic',
        tier: 3,
        text: 'Fletch a magic longbow in Varrock',
        hint: 'Cut or string a magic longbow anywhere inside Varrock.',
      },
      {
        id: 'var-l-runite',
        tier: 3,
        text: 'Mine some runite ore in the Wilderness',
        hint: 'Mine a runite rock inside the Wilderness.',
      },
      {
        id: 'var-e-plank',
        tier: 0,
        text: 'Have the Varrock sawmill saw a plank',
        hint: 'Bring logs and coins to the Sawmill Operator north-east of Varrock.',
      },
      {
        id: 'var-m-compost',
        tier: 1,
        text: 'Close a filled compost bin in Varrock',
        hint: 'Fill the Varrock compost bin with 15 crops or weeds and close it.',
      },
      {
        id: 'var-h-abyss',
        tier: 2,
        text: 'Craft runes via the Abyss',
        hint: 'Enter an altar through the Abyss rifts and craft runes.',
      },
      {
        id: 'var-l-eviltree',
        tier: 3,
        text: 'Claim rewards from an Evil Tree',
        hint: 'Help fell an Evil Tree and claim your reward from the leprechaun.',
      },
    ],
  },
  {
    id: 'falador',
    name: 'Falador',
    shortName: 'Falador',
    taskmasterLocation: 'Falador Castle entrance',
    expansion: false,
    temper: true,
    rewards: [
      'Falador shield 1, -5% Prayer drain & +15% mining gem chance',
      'Falador shield 2, -10% Prayer drain & +5% farming harvest yield',
      'Falador shield 3, -15% Prayer drain & 100% shield prayer refill',
      'Falador shield 4, -20% Prayer drain & 2x/day shield prayer',
    ],
    tasks: [
      {
        id: 'fal-e-wall',
        tier: 0,
        text: "Climb the handholds in Falador's western wall",
        hint: 'Use the crumbling wall shortcut along west Falador.',
      },
      {
        id: 'fal-e-wayne',
        tier: 0,
        text: "Buy something from Wayne's Chains",
        hint: 'Buy any chainbody from Wayne south of Falador.',
      },
      {
        id: 'fal-e-rimmington',
        tier: 0,
        text: 'Mine some ore in the Rimmington mine',
        hint: 'Mine any rock in the Rimmington mine north-east of Rimmington.',
      },
      {
        id: 'fal-e-dwarf',
        tier: 0,
        text: 'Kill a dwarf in the Dwarven Mine',
        hint: 'Enter the Dwarven Mine south of Ice Mountain and kill a dwarf.',
      },
      {
        id: 'fal-m-teleport',
        tier: 1,
        text: 'Cast the Falador Teleport spell',
        hint: 'Cast Falador Teleport from the Magic spellbook.',
      },
      {
        id: 'fal-m-crafting',
        tier: 1,
        text: 'Enter the Crafting Guild',
        hint: 'Wear a brown apron and enter the Crafting Guild.',
      },
      {
        id: 'fal-m-steel',
        tier: 1,
        text: 'Smelt a steel bar in Falador',
        hint: 'Use iron ore and 2 coal on the Falador furnace.',
      },
      {
        id: 'fal-h-mithril',
        tier: 2,
        text: 'Mine some mithril ore in the Mining Guild',
        hint: 'Climb down the Mining Guild ladder in south Falador.',
      },
      {
        id: 'fal-h-ice',
        tier: 2,
        text: 'Kill an ice giant in the Asgarnian Ice Dungeon',
        hint: 'Climb down the trapdoor on Mudskipper Point and fight ice giants.',
      },
      {
        id: 'fal-h-baby',
        tier: 2,
        text: 'Kill a baby blue dragon in Taverley Dungeon',
        hint: 'Traverse Taverley Dungeon to the blue dragon cavern.',
      },
      {
        id: 'fal-l-blue',
        tier: 3,
        text: 'Kill a blue dragon in Taverley Dungeon',
        hint: 'Slay an adult blue dragon in Taverley Dungeon.',
      },
      {
        id: 'fal-l-demon',
        tier: 3,
        text: 'Kill a black demon in Taverley Dungeon',
        hint: 'Venture past the chaos druids to Taverley black demons.',
      },
      {
        id: 'fal-l-adamant',
        tier: 3,
        text: 'Mine some adamantite ore in the Dwarven Mine',
        hint: 'Mine adamantite rocks inside the Dwarven Mine.',
      },
      {
        id: 'fal-e-plant',
        tier: 0,
        text: 'Plant a crop at Falador farm',
        hint: 'Rake a patch and plant seeds at the Falador farm south-east.',
      },
      {
        id: 'fal-m-scarecrow',
        tier: 1,
        text: 'Place a scarecrow at Falador farm',
        hint: 'Use a scarecrow on the flower patch at Falador farm.',
      },
      {
        id: 'fal-h-gwd-altar',
        tier: 2,
        text: 'Pray at a God Wars Dungeon altar',
        hint: 'Enter any God Wars boss room and pray at its altar.',
      },
      {
        id: 'fal-l-gwd-boss',
        tier: 3,
        text: 'Defeat a God Wars Dungeon general',
        hint: "Slay Graardor, Kree'arra, K'ril Tsutsaroth, or Zilyana.",
      },
    ],
  },
  {
    id: 'karamja',
    name: 'Karamja',
    shortName: 'Karamja',
    taskmasterLocation: 'Brimhaven Agility Arena',
    expansion: false,
    temper: true,
    rewards: [
      'Karamja gloves 1, free boats, 3% shop rebate & 10% extra fish',
      'Karamja gloves 2, 5% shop rebate & 12% extra fish to lobster',
      'Karamja gloves 3, 8% shop rebate & never fail Karamja shortcuts',
      'Karamja gloves 4, 10% shop rebate, unlim. TP & 18% extra fish',
    ],
    tasks: [
      {
        id: 'kar-e-banana',
        tier: 0,
        text: 'Pick a banana on Karamja',
        hint: 'Pick a banana from a tree at the Musa Point plantation.',
      },
      {
        id: 'kar-e-crate',
        tier: 0,
        text: 'Fill a crate with bananas for Luthas',
        hint: 'Talk to Luthas, fill his crate with 10 bananas, and report back.',
      },
      {
        id: 'kar-e-rum',
        tier: 0,
        text: 'Buy a bottle of Karamja rum from Zambo',
        hint: "Visit Zambo's bar at Musa Point.",
      },
      {
        id: 'kar-e-fish',
        tier: 0,
        text: 'Catch a fish at Musa Point',
        hint: 'Fish from the wooden jetty at Musa Point.',
      },
      {
        id: 'kar-e-volcano',
        tier: 0,
        text: 'Enter the Karamja volcano',
        hint: 'Climb down the rocks on Karamja volcano.',
      },
      {
        id: 'kar-m-gold',
        tier: 1,
        text: 'Mine some gold on Karamja',
        hint: 'Mine gold rocks in north-west Karamja.',
      },
      {
        id: 'kar-m-lobster',
        tier: 1,
        text: 'Catch a lobster at Musa Point',
        hint: 'Use a lobster pot on the Musa Point pier.',
      },
      {
        id: 'kar-m-demon',
        tier: 1,
        text: 'Kill a lesser demon in the Karamja volcano',
        hint: 'Fight a lesser demon inside the Karamja volcano.',
      },
      {
        id: 'kar-m-jogre',
        tier: 1,
        text: 'Kill a jogre on Karamja',
        hint: 'Jogres roam the Karamja jungle south of Brimhaven.',
      },
      {
        id: 'kar-h-swordfish',
        tier: 2,
        text: 'Catch a swordfish at Musa Point',
        hint: 'Harpoon a swordfish at Musa Point.',
      },
      {
        id: 'kar-h-bridge',
        tier: 2,
        text: 'Balance across the log bridge in the Karamja jungle',
        hint: 'Cross the slippery log bridge over the river in eastern Karamja.',
      },
      {
        id: 'kar-l-adamant',
        tier: 3,
        text: 'Mine some adamantite ore on Karamja',
        hint: 'Mine adamantite ore north of Shilo Village.',
      },
      {
        id: 'kar-l-swordfish',
        tier: 3,
        text: 'Catch 50 swordfish at Musa Point',
        hint: 'Harpoon 50 swordfish from the Musa Point docks.',
      },
      {
        id: 'kar-l-demons',
        tier: 3,
        text: 'Slay 25 lesser demons in the Karamja volcano',
        hint: 'Slay 25 lesser demons deep inside Karamja volcano.',
      },
      {
        id: 'kar-m-stones',
        tier: 1,
        text: 'Jump the stepping stones in Karamja',
        hint: 'Jump across the stepping stones over the river in southern Karamja.',
      },
      {
        id: 'kar-h-gemrock',
        tier: 2,
        text: 'Mine a gem rock on Karamja',
        hint: 'Mine the gem rocks in Shilo Village.',
      },
      {
        id: 'kar-l-collection',
        tier: 3,
        text: 'Log a new item in the Collection Log',
        hint: 'Earn any brand-new Collection Log unlock anywhere.',
      },
    ],
  },
  {
    id: 'kandarin',
    name: 'Kandarin',
    shortName: 'Kandarin',
    taskmasterLocation: "Seers' Village",
    expansion: false,
    temper: false,
    rewards: [
      "Kandarin headgear 1, Seers' Village TP & +4% pickpocket rate",
      'Kandarin headgear 2, 25% pouch save & +7% pickpocket success',
      'Kandarin headgear 3, pouch mend power & +5% bonus Runecraft runes',
      'Kandarin headgear 4, pouches never decay & +10% bonus runes',
    ],
    tasks: [
      {
        id: 'kan-e-flax',
        tier: 0,
        text: "Pick some flax near Seers' Village",
        hint: "Pick flax south of Seers' Village.",
      },
      {
        id: 'kan-e-bowstring',
        tier: 0,
        text: "Spin a bowstring in Seers' Village",
        hint: "Spin flax on the wheel upstairs south of Seers' Village bank.",
      },
      {
        id: 'kan-e-cake',
        tier: 0,
        text: "Steal from the Ardougne baker's stall",
        hint: "Steal from the baker's stall in East Ardougne market.",
      },
      {
        id: 'kan-e-hickton',
        tier: 0,
        text: "Buy something from Hickton's Archery Emporium",
        hint: 'Purchase arrows or bows in Catherby.',
      },
      {
        id: 'kan-m-camelot',
        tier: 1,
        text: 'Cast the Camelot Teleport spell',
        hint: 'Cast Camelot Teleport from the Magic spellbook.',
      },
      {
        id: 'kan-m-maple',
        tier: 1,
        text: 'Chop some maple logs in Kandarin',
        hint: "Chop maple trees behind Seers' Village bank.",
      },
      {
        id: 'kan-m-coal',
        tier: 1,
        text: 'Mine some coal in Kandarin',
        hint: "Mine coal near McGrubor's Wood or Coal Trucks.",
      },
      {
        id: 'kan-m-catherby-farm',
        tier: 1,
        text: 'Harvest a crop in Catherby',
        hint: 'Harvest any grown crop at the Catherby farming allotments.',
      },
      {
        id: 'kan-h-ardougne',
        tier: 2,
        text: 'Cast the Ardougne Teleport spell',
        hint: 'Cast Ardougne Teleport from the Magic spellbook.',
      },
      {
        id: 'kan-h-knight',
        tier: 2,
        text: 'Pickpocket a Knight of Ardougne',
        hint: 'Pickpocket knights patrolling East Ardougne market.',
      },
      {
        id: 'kan-h-yew',
        tier: 2,
        text: 'Chop some yew logs in Kandarin',
        hint: "Cut yew trees south of Seers' Village or Catherby.",
      },
      {
        id: 'kan-h-ourania',
        tier: 2,
        text: 'Craft runes at the Ourania Altar',
        hint: 'Climb down the Ourania ladder west of West Ardougne.',
      },
      {
        id: 'kan-l-shark',
        tier: 3,
        text: 'Catch a shark at the Fishing Guild',
        hint: 'Harpoon sharks on the Fishing Guild docks north of Ardougne.',
      },
      {
        id: 'kan-l-magic',
        tier: 3,
        text: 'Chop some magic logs in Kandarin',
        hint: "Chop magic trees near Sorcerer's Tower.",
      },
      {
        id: 'kan-l-wizards',
        tier: 3,
        text: "Enter the Wizards' Guild in Yanille",
        hint: "Open the Wizards' Guild door in Yanille.",
      },
      {
        id: 'kan-l-hero',
        tier: 3,
        text: 'Pickpocket a Hero in Ardougne',
        hint: 'Pickpocket a Hero roaming East Ardougne.',
      },
    ],
  },
  {
    id: 'solmara',
    name: 'Solmara',
    shortName: 'Solmara',
    taskmasterLocation: 'Thorndale Harbour',
    expansion: true,
    temper: false,
    rewards: [
      'Solmara sea boots 1, Thorndale TP & +8% faster run restore',
      'Solmara sea boots 2, +16% run restore & +2% Footless symbols',
      'Solmara sea boots 3, +10% rooftop lap XP & Sea Breeze power',
      'Solmara sea boots 4, +15% rooftop lap XP & +35% run restore',
    ],
    tasks: [
      {
        id: 'sol-e-arrive',
        tier: 0,
        text: 'Set foot on the island of Solmara',
        hint: 'Board the Solmara charter ship from Port Sarim or Musa Point.',
      },
      {
        id: 'sol-e-cabbage',
        tier: 0,
        text: 'Pick a cabbage on Solmara',
        hint: 'Pick a cabbage from the field south-west of Thorndale Harbour.',
      },
      {
        id: 'sol-e-willow',
        tier: 0,
        text: 'Chop willow logs at Thorndale Harbour',
        hint: 'Cut the willow tree near the Thorndale bank chest.',
      },
      {
        id: 'sol-e-cook',
        tier: 0,
        text: 'Cook food on the Thorndale Harbour fire',
        hint: 'Use raw food on the permanent fire at Thorndale Harbour.',
      },
      {
        id: 'sol-m-herb',
        tier: 1,
        text: 'Plant a herb at the Solmara herb patch',
        hint: "Rake and plant a herb seed at Thorndale's herb patch.",
      },
      {
        id: 'sol-m-well',
        tier: 1,
        text: 'Donate to the Well of Goodwill on Solmara',
        hint: 'Donate coins or items at the Solmara Well of Goodwill.',
      },
      {
        id: 'sol-m-guild',
        tier: 1,
        text: 'Enter the Agility Guild on Solmara',
        hint: 'Pass through The Footless Gate west of Thorndale.',
      },
      {
        id: 'sol-m-grace',
        tier: 1,
        text: "Buy something from Grace's shop on Solmara",
        hint: 'Trade with Grace inside the Agility Guild courtyard.',
      },
      {
        id: 'sol-h-dispatch',
        tier: 2,
        text: 'Complete an Agility Guild dispatch',
        hint: 'Take a dispatch contract at the Agility Guild and seal it.',
      },
      {
        id: 'sol-h-shrine',
        tier: 2,
        text: 'Offer Footless symbols at the Wind shrine',
        hint: 'Offer Footless symbols at the shrine on the Agility Guild spire.',
      },
      {
        id: 'sol-h-trial',
        tier: 2,
        text: 'Complete an Agility Guild Spire Trial',
        hint: 'Race the Adept or Master Spire Trial and claim the chest.',
      },
      {
        id: 'sol-l-skywalk',
        tier: 3,
        text: 'Complete a lap of the Agility Guild Skywalk',
        hint: 'Finish a full lap on the high skywalk course.',
      },
      {
        id: 'sol-l-skywalks',
        tier: 3,
        text: 'Complete 10 laps of the Agility Guild Skywalk',
        hint: 'Complete 10 full laps on the Agility Guild Skywalk.',
      },
      {
        id: 'sol-l-dispatches',
        tier: 3,
        text: 'Complete 5 Agility Guild dispatches',
        hint: 'Turn in 5 sealed Agility Guild dispatches.',
      },
    ],
  },
]

export const TOTAL_DIARY_TASKS = DIARY_CATALOG.reduce(
  (sum, region) => sum + region.tasks.length,
  0,
)
export const TOTAL_DIARY_TIERS = DIARY_CATALOG.length * 4
