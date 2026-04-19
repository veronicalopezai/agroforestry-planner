import { GuildMember, PermacultureLayer, PlantGuild } from '@/types/guild';
import { TreeSpecies } from '@/types/farm';

// Lookup keyed by lowercase common name (or partial match).
// Covers the species most likely to appear in a permaculture tree_species database.
const GUILD_MEMBERS: Record<string, GuildMember> = {
  // ── CANOPY (10 m+) ──────────────────────────────────────────────────────
  walnut: {
    commonName: 'Walnut',
    layer: 'canopy',
    functions: ['food-producer', 'windbreak'],
    treeCompanions: ['Alder', 'Mulberry', 'Black Locust'],
    understoryCompanions: ['Comfrey', 'Yarrow', 'Clover'],
    incompatible: ['Apple', 'Pear', 'Cherry', 'Plum', 'Blueberry'],
    notes: 'Produces juglone — keep at least 15 m from susceptible species.',
  },
  chestnut: {
    commonName: 'Chestnut',
    layer: 'canopy',
    functions: ['food-producer', 'soil-builder', 'windbreak'],
    treeCompanions: ['Alder', 'Oak', 'Hazel', 'Apple'],
    understoryCompanions: ['Comfrey', 'Yarrow', 'Clover', 'Borage'],
    incompatible: [],
    notes: 'Excellent canopy anchor. Deep roots break up compacted soil.',
  },
  oak: {
    commonName: 'Oak',
    layer: 'canopy',
    functions: ['soil-builder', 'windbreak', 'mulch-provider'],
    treeCompanions: ['Chestnut', 'Alder', 'Apple', 'Cherry'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow'],
    incompatible: [],
    notes: 'Long-lived structural anchor; acorns feed wildlife, leaf litter builds humus.',
  },
  alder: {
    commonName: 'Alder',
    layer: 'canopy',
    functions: ['nitrogen-fixer', 'soil-builder', 'dynamic-accumulator', 'windbreak'],
    treeCompanions: ['Apple', 'Pear', 'Walnut', 'Chestnut', 'Oak'],
    understoryCompanions: ['Comfrey', 'Clover'],
    incompatible: [],
    notes: 'Fixes 40–100 kg N/ha/yr. Ideal pioneer for improving poor soils.',
  },
  'black locust': {
    commonName: 'Black Locust',
    layer: 'canopy',
    functions: ['nitrogen-fixer', 'soil-builder', 'mulch-provider', 'windbreak'],
    treeCompanions: ['Apple', 'Pear', 'Chestnut', 'Cherry'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow'],
    incompatible: [],
    notes: 'Fast-growing nitrogen fixer. Coppices well for chop-and-drop mulch.',
  },
  mulberry: {
    commonName: 'Mulberry',
    layer: 'canopy',
    functions: ['food-producer', 'pollinator-attractor', 'mulch-provider'],
    treeCompanions: ['Fig', 'Persimmon', 'Alder', 'Elder'],
    understoryCompanions: ['Comfrey', 'Borage', 'Yarrow', 'Mint'],
    incompatible: [],
    notes: 'Abundant fruit for humans and wildlife. Tolerates heavy pruning.',
  },
  pecan: {
    commonName: 'Pecan',
    layer: 'canopy',
    functions: ['food-producer', 'soil-builder'],
    treeCompanions: ['Alder', 'Black Locust', 'Elder'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow'],
    incompatible: [],
    notes: 'Needs deep, moist soils. Pair with nitrogen fixers for best growth.',
  },
  pine: {
    commonName: 'Pine',
    layer: 'canopy',
    functions: ['windbreak', 'mulch-provider', 'soil-builder'],
    treeCompanions: ['Oak', 'Chestnut', 'Alder'],
    understoryCompanions: ['Blueberry', 'Lingonberry', 'Comfrey'],
    incompatible: [],
    notes: 'Needle litter acidifies soil — good for acid-loving understorey species.',
  },
  maple: {
    commonName: 'Maple',
    layer: 'canopy',
    functions: ['food-producer', 'soil-builder', 'windbreak'],
    treeCompanions: ['Oak', 'Alder', 'Apple'],
    understoryCompanions: ['Clover', 'Comfrey', 'Yarrow'],
    incompatible: [],
    notes: 'Sap can be tapped; leaf litter excellent for compost.',
  },
  eucalyptus: {
    commonName: 'Eucalyptus',
    layer: 'canopy',
    functions: ['windbreak', 'mulch-provider'],
    treeCompanions: ['Acacia', 'Black Locust'],
    understoryCompanions: [],
    incompatible: ['Apple', 'Pear', 'Cherry'],
    notes: 'Allelopathic — keep away from fruit trees. Use as windbreak perimeter only.',
  },
  mango: {
    commonName: 'Mango',
    layer: 'canopy',
    functions: ['food-producer'],
    treeCompanions: ['Avocado', 'Banana', 'Papaya', 'Moringa'],
    understoryCompanions: ['Comfrey', 'Lemongrass', 'Basil'],
    incompatible: [],
    notes: 'Tropical canopy anchor. Interplant with nitrogen-fixing trees during establishment.',
  },
  moringa: {
    commonName: 'Moringa',
    layer: 'canopy',
    functions: ['food-producer', 'dynamic-accumulator', 'nitrogen-fixer', 'mulch-provider'],
    treeCompanions: ['Mango', 'Banana', 'Papaya'],
    understoryCompanions: ['Comfrey', 'Lemongrass'],
    incompatible: [],
    notes: 'Rapid-growing multipurpose tree. Chop-and-drop mulch is highly nutritious.',
  },
  coconut: {
    commonName: 'Coconut',
    layer: 'canopy',
    functions: ['food-producer'],
    treeCompanions: ['Banana', 'Papaya', 'Moringa', 'Cacao'],
    understoryCompanions: ['Comfrey', 'Pineapple', 'Ginger', 'Turmeric'],
    incompatible: [],
    notes: 'Classic tropical canopy; intercropping with cacao or banana maximises yields.',
  },

  // ── SUB-CANOPY (4–10 m) ─────────────────────────────────────────────────
  apple: {
    commonName: 'Apple',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Chestnut', 'Hazel', 'Elder', 'Cherry', 'Alder'],
    understoryCompanions: ['Comfrey', 'Chives', 'Nasturtium', 'Yarrow', 'Borage', 'Clover'],
    incompatible: ['Walnut'],
    notes: 'Cornerstone of temperate food forests. Comfrey and chives repel pests.',
  },
  pear: {
    commonName: 'Pear',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Chestnut', 'Hazel', 'Elder'],
    understoryCompanions: ['Comfrey', 'Borage', 'Lavender', 'Clover', 'Yarrow'],
    incompatible: ['Walnut'],
    notes: 'Pairs well with apple for cross-pollination. Nitrogen-fixing neighbours boost yields.',
  },
  plum: {
    commonName: 'Plum',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Cherry', 'Alder', 'Elder', 'Apple'],
    understoryCompanions: ['Garlic', 'Chives', 'Comfrey', 'Tansy'],
    incompatible: ['Walnut'],
    notes: 'Garlic and chives planted at the drip line deter aphids and plum moth.',
  },
  cherry: {
    commonName: 'Cherry',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Plum', 'Elder', 'Hazel'],
    understoryCompanions: ['Clover', 'Borage', 'Yarrow', 'Comfrey'],
    incompatible: ['Walnut'],
    notes: 'Sweet cherry needs 2+ varieties. Borage and yarrow attract beneficial insects.',
  },
  peach: {
    commonName: 'Peach',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Alder', 'Elder', 'Cherry'],
    understoryCompanions: ['Basil', 'Comfrey', 'Garlic', 'Clover'],
    incompatible: ['Walnut'],
    notes: 'Avoid planting near fennel. Basil reportedly improves fruit flavour.',
  },
  apricot: {
    commonName: 'Apricot',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Alder', 'Cherry', 'Plum'],
    understoryCompanions: ['Comfrey', 'Garlic', 'Yarrow', 'Borage'],
    incompatible: ['Walnut'],
    notes: 'Needs good drainage and shelter from late frosts. Sunny aspect preferred.',
  },
  fig: {
    commonName: 'Fig',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Mulberry', 'Olive', 'Persimmon'],
    understoryCompanions: ['Rue', 'Comfrey', 'Yarrow'],
    incompatible: [],
    notes: 'Drought-tolerant once established. Rue planted nearby is a traditional companion.',
  },
  olive: {
    commonName: 'Olive',
    layer: 'sub-canopy',
    functions: ['food-producer', 'windbreak'],
    treeCompanions: ['Fig', 'Almond', 'Pomegranate', 'Lavender'],
    understoryCompanions: ['Lavender', 'Rosemary', 'Thyme', 'Clover'],
    incompatible: [],
    notes: 'Mediterranean staple. Mediterranean herbs as ground layer repel olive fly.',
  },
  persimmon: {
    commonName: 'Persimmon',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Mulberry', 'Fig', 'Elder', 'Alder'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow'],
    incompatible: [],
    notes: 'Self-fertile varieties exist. Late-fruiting extends harvest season.',
  },
  loquat: {
    commonName: 'Loquat',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor', 'windbreak'],
    treeCompanions: ['Fig', 'Citrus', 'Olive'],
    understoryCompanions: ['Comfrey', 'Borage', 'Lavender'],
    incompatible: [],
    notes: 'Flowers in winter — valuable early pollen source for bees.',
  },
  quince: {
    commonName: 'Quince',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Apple', 'Pear', 'Elder'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow'],
    incompatible: [],
    notes: 'Often used as dwarfing rootstock for pears. Tolerates wet soils.',
  },
  avocado: {
    commonName: 'Avocado',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Mango', 'Banana', 'Moringa', 'Papaya'],
    understoryCompanions: ['Comfrey', 'Basil', 'Lemongrass'],
    incompatible: [],
    notes: 'Needs A + B variety pairing for good pollination. Shallow roots — mulch heavily.',
  },
  banana: {
    commonName: 'Banana',
    layer: 'sub-canopy',
    functions: ['food-producer', 'dynamic-accumulator', 'mulch-provider'],
    treeCompanions: ['Papaya', 'Moringa', 'Avocado', 'Cacao'],
    understoryCompanions: ['Comfrey', 'Ginger', 'Turmeric', 'Taro'],
    incompatible: [],
    notes: 'Leaves and pseudostems provide massive mulch. Coppice spent stems immediately.',
  },
  papaya: {
    commonName: 'Papaya',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Banana', 'Moringa', 'Mango'],
    understoryCompanions: ['Comfrey', 'Basil', 'Lemongrass'],
    incompatible: [],
    notes: 'Fast pioneer in tropics. Short-lived (5–8 yr) — good for establishment phase.',
  },
  elderberry: {
    commonName: 'Elderberry',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor', 'pest-repellent', 'dynamic-accumulator'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Hazel'],
    understoryCompanions: ['Comfrey', 'Yarrow', 'Clover'],
    incompatible: [],
    notes: 'Excellent companion for fruit trees — attracts predatory insects and repels pests.',
  },
  hazel: {
    commonName: 'Hazel',
    layer: 'sub-canopy',
    functions: ['food-producer', 'windbreak', 'mulch-provider'],
    treeCompanions: ['Apple', 'Pear', 'Chestnut', 'Elder'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow'],
    incompatible: [],
    notes: 'Coppices every 7–10 years for sustainable biomass. Excellent windbreak species.',
  },
  almond: {
    commonName: 'Almond',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Olive', 'Fig', 'Alder', 'Pomegranate'],
    understoryCompanions: ['Clover', 'Lavender', 'Rosemary', 'Thyme'],
    incompatible: [],
    notes: 'Earliest flowering nut tree — vital pollen for early bees. Needs dry summers.',
  },
  pomegranate: {
    commonName: 'Pomegranate',
    layer: 'sub-canopy',
    functions: ['food-producer', 'windbreak'],
    treeCompanions: ['Almond', 'Olive', 'Fig'],
    understoryCompanions: ['Lavender', 'Rosemary', 'Comfrey'],
    incompatible: [],
    notes: 'Tolerates drought and poor soils. Excellent in Mediterranean guilds.',
  },
  lemon: {
    commonName: 'Lemon',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Orange', 'Lime', 'Olive', 'Loquat', 'Alder'],
    understoryCompanions: ['Comfrey', 'Basil', 'Yarrow', 'Lavender'],
    incompatible: [],
    notes: 'Citrus guild: mix varieties for year-round harvest. Nitrogen fixers accelerate growth.',
  },
  orange: {
    commonName: 'Orange',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Lemon', 'Lime', 'Loquat', 'Alder'],
    understoryCompanions: ['Comfrey', 'Yarrow', 'Lavender', 'Clover'],
    incompatible: [],
    notes: 'Interplant with nitrogen fixers during the first 3 years for faster establishment.',
  },
  lime: {
    commonName: 'Lime',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Lemon', 'Orange', 'Loquat'],
    understoryCompanions: ['Comfrey', 'Basil', 'Yarrow'],
    incompatible: [],
    notes: 'Most frost-sensitive citrus — shelter from cold winds is essential.',
  },
  cacao: {
    commonName: 'Cacao',
    layer: 'sub-canopy',
    functions: ['food-producer'],
    treeCompanions: ['Banana', 'Coconut', 'Moringa'],
    understoryCompanions: ['Ginger', 'Turmeric', 'Comfrey'],
    incompatible: [],
    notes: 'Shade-loving understory; classic companion of coconut and banana.',
  },
  serviceberry: {
    commonName: 'Serviceberry',
    layer: 'sub-canopy',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Hazel'],
    understoryCompanions: ['Comfrey', 'Clover', 'Yarrow', 'Borage'],
    incompatible: [],
    notes: 'One of the first fruits to ripen. Bridges the "hungry gap" in early summer.',
  },

  // ── SHRUB (1–4 m) ───────────────────────────────────────────────────────
  elder: {
    commonName: 'Elder',
    layer: 'shrub',
    functions: ['food-producer', 'pollinator-attractor', 'pest-repellent'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Hazel'],
    understoryCompanions: ['Yarrow', 'Comfrey'],
    incompatible: [],
    notes: 'Protects nearby plants from aphids. Do not plant near walnut.',
  },
  rosemary: {
    commonName: 'Rosemary',
    layer: 'shrub',
    functions: ['pest-repellent', 'pollinator-attractor'],
    treeCompanions: ['Olive', 'Almond', 'Fig', 'Lavender'],
    understoryCompanions: ['Thyme', 'Sage', 'Yarrow'],
    incompatible: [],
    notes: 'Mediterranean native. Repels cabbage moths and carrot fly.',
  },
  lavender: {
    commonName: 'Lavender',
    layer: 'shrub',
    functions: ['pollinator-attractor', 'pest-repellent'],
    treeCompanions: ['Olive', 'Rosemary', 'Almond'],
    understoryCompanions: ['Thyme', 'Sage'],
    incompatible: [],
    notes: 'Powerful pollinator magnet. Deters slugs and moths.',
  },
  gooseberry: {
    commonName: 'Gooseberry',
    layer: 'shrub',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Pear', 'Cherry'],
    understoryCompanions: ['Comfrey', 'Clover', 'Tansy'],
    incompatible: [],
    notes: 'Thrives in dappled shade under fruit trees.',
  },
  currant: {
    commonName: 'Currant',
    layer: 'shrub',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Pear', 'Plum'],
    understoryCompanions: ['Comfrey', 'Clover'],
    incompatible: [],
    notes: 'Black, red, and white currants — all work well under canopy trees.',
  },

  // ── GROUND COVER (<1 m) ─────────────────────────────────────────────────
  comfrey: {
    commonName: 'Comfrey',
    layer: 'ground-cover',
    functions: ['dynamic-accumulator', 'mulch-provider', 'pollinator-attractor', 'soil-builder'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Plum', 'Oak', 'Chestnut'],
    understoryCompanions: ['Yarrow', 'Clover', 'Borage'],
    incompatible: [],
    notes: 'The ultimate dynamic accumulator. Chop-and-drop for mineral-rich mulch.',
  },
  yarrow: {
    commonName: 'Yarrow',
    layer: 'ground-cover',
    functions: ['dynamic-accumulator', 'pollinator-attractor', 'pest-repellent'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Walnut', 'Chestnut'],
    understoryCompanions: ['Comfrey', 'Clover', 'Borage'],
    incompatible: [],
    notes: 'Activates compost, repels aphids, feeds beneficial insects.',
  },
  clover: {
    commonName: 'Clover',
    layer: 'ground-cover',
    functions: ['nitrogen-fixer', 'pollinator-attractor', 'soil-builder'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Alder', 'Oak'],
    understoryCompanions: ['Yarrow', 'Comfrey'],
    incompatible: [],
    notes: 'White or red clover fixes nitrogen and feeds bees. Classic living mulch.',
  },
  borage: {
    commonName: 'Borage',
    layer: 'ground-cover',
    functions: ['pollinator-attractor', 'dynamic-accumulator', 'pest-repellent'],
    treeCompanions: ['Apple', 'Strawberry', 'Cherry'],
    understoryCompanions: ['Comfrey', 'Yarrow', 'Clover'],
    incompatible: [],
    notes: 'Edible flowers. Repels tomato hornworm. Self-seeds freely.',
  },
  tansy: {
    commonName: 'Tansy',
    layer: 'ground-cover',
    functions: ['pest-repellent', 'dynamic-accumulator'],
    treeCompanions: ['Apple', 'Pear', 'Cherry', 'Plum'],
    understoryCompanions: ['Comfrey', 'Yarrow'],
    incompatible: [],
    notes: 'Repels ants, flies and moths. Toxic if consumed in large quantity — ornamental use.',
  },
  mint: {
    commonName: 'Mint',
    layer: 'ground-cover',
    functions: ['pest-repellent', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Pear', 'Cabbage'],
    understoryCompanions: ['Borage', 'Yarrow'],
    incompatible: [],
    notes: 'Spreading — keep in containers or use as a barrier. Deters aphids and ants.',
  },

  // ── ROOT LAYER ──────────────────────────────────────────────────────────
  'jerusalem artichoke': {
    commonName: 'Jerusalem Artichoke',
    layer: 'root',
    functions: ['food-producer', 'dynamic-accumulator', 'soil-builder'],
    treeCompanions: ['Alder', 'Chestnut', 'Walnut'],
    understoryCompanions: ['Comfrey', 'Clover'],
    incompatible: [],
    notes: 'Deep tubers break up hardpan. Tolerates shade. Highly productive.',
  },
  horseradish: {
    commonName: 'Horseradish',
    layer: 'root',
    functions: ['pest-repellent', 'dynamic-accumulator'],
    treeCompanions: ['Apple', 'Pear', 'Cherry'],
    understoryCompanions: ['Comfrey', 'Yarrow'],
    incompatible: [],
    notes: 'Plant at drip line of fruit trees. Repels brown rot fungus.',
  },
  chicory: {
    commonName: 'Chicory',
    layer: 'root',
    functions: ['dynamic-accumulator', 'pollinator-attractor'],
    treeCompanions: ['Apple', 'Cherry', 'Oak'],
    understoryCompanions: ['Yarrow', 'Comfrey'],
    incompatible: [],
    notes: 'Deep taproot mines minerals and improves soil structure.',
  },

  // ── FUNGI / MULCH ───────────────────────────────────────────────────────
  'wine cap mushroom': {
    commonName: 'Wine Cap Mushroom',
    layer: 'fungi-mulch',
    functions: ['soil-builder', 'food-producer'],
    treeCompanions: ['Oak', 'Chestnut', 'Alder', 'Apple'],
    understoryCompanions: ['Comfrey', 'Wood chip beds'],
    incompatible: [],
    notes: 'Grows in wood chip mulch. Edible, improves soil mycorrhizal network.',
  },
  'oyster mushroom': {
    commonName: 'Oyster Mushroom',
    layer: 'fungi-mulch',
    functions: ['soil-builder', 'food-producer'],
    treeCompanions: ['Alder', 'Oak', 'Poplar'],
    understoryCompanions: ['Straw mulch'],
    incompatible: [],
    notes: 'Grows on straw or hardwood logs. Fast fruiting, high protein.',
  },

  // ── CLIMBERS ───────────────────────────────────────────────────────────
  grape: {
    commonName: 'Grape',
    layer: 'climber',
    functions: ['food-producer', 'pollinator-attractor', 'mulch-provider'],
    treeCompanions: ['Mulberry', 'Fig', 'Olive', 'Elm'],
    understoryCompanions: ['Hyssop', 'Clover', 'Comfrey', 'Yarrow'],
    incompatible: ['Walnut'],
    notes: 'Hyssop is a classic grape companion — improves yield and repels moth.',
  },
  kiwi: {
    commonName: 'Kiwi',
    layer: 'climber',
    functions: ['food-producer'],
    treeCompanions: ['Alder', 'Chestnut', 'Oak'],
    understoryCompanions: ['Comfrey', 'Clover', 'Borage'],
    incompatible: [],
    notes: 'Needs male + female plants. Vigorous — provide strong support structure.',
  },
  passionfruit: {
    commonName: 'Passionfruit',
    layer: 'climber',
    functions: ['food-producer', 'pollinator-attractor'],
    treeCompanions: ['Banana', 'Papaya', 'Mango'],
    understoryCompanions: ['Comfrey', 'Basil'],
    incompatible: [],
    notes: 'Fast-growing tropical climber. Attracts specialist pollinators.',
  },
};

/** All non-tree companion species grouped by layer — for UI suggestions */
export function getSpeciesByLayer(layer: PermacultureLayer): GuildMember[] {
  return Object.values(GUILD_MEMBERS).filter(m => m.layer === layer);
}

// Normalise a species name for lookup (lowercase, trim)
function normalise(name: string): string {
  return name.toLowerCase().trim();
}

export function getGuildMember(commonName: string): GuildMember | null {
  const key = normalise(commonName);
  if (GUILD_MEMBERS[key]) return GUILD_MEMBERS[key];

  // Partial match — handle "Sweet Cherry", "Black Walnut", etc.
  const partialKey = Object.keys(GUILD_MEMBERS).find(k => key.includes(k) || k.includes(key));
  return partialKey ? GUILD_MEMBERS[partialKey] : null;
}

// Default layer by DB category when a species has no guild entry
export function getDefaultLayer(category: string): PermacultureLayer {
  switch (category) {
    case 'timber': return 'canopy';
    case 'nut':    return 'canopy';
    case 'fruit':  return 'sub-canopy';
    default:       return 'sub-canopy';
  }
}

// Group a set of species by their permaculture layer
export function groupByLayer(
  species: TreeSpecies[]
): Map<PermacultureLayer, { species: TreeSpecies; member: GuildMember | null }[]> {
  const map = new Map<PermacultureLayer, { species: TreeSpecies; member: GuildMember | null }[]>();

  for (const s of species) {
    const member = getGuildMember(s.common_name);
    const layer = member?.layer ?? getDefaultLayer(s.category);
    if (!map.has(layer)) map.set(layer, []);
    map.get(layer)!.push({ species: s, member });
  }

  return map;
}

// Classic pre-defined guild templates users can apply directly
export function getGuildTemplates(): PlantGuild[] {
  return [
    {
      name: 'Temperate Apple Guild',
      description: 'The foundational food forest guild for temperate climates.',
      centerpieceName: 'Apple',
      members: [
        GUILD_MEMBERS['apple'],
        GUILD_MEMBERS['elderberry'],
        GUILD_MEMBERS['hazel'],
      ],
    },
    {
      name: 'Mediterranean Olive Guild',
      description: 'Drought-hardy guild for hot, dry summers and mild winters.',
      centerpieceName: 'Olive',
      members: [
        GUILD_MEMBERS['olive'],
        GUILD_MEMBERS['almond'],
        GUILD_MEMBERS['pomegranate'],
      ],
    },
    {
      name: 'Tropical Mango Guild',
      description: 'High-yield tropical system with complementary nitrogen fixers.',
      centerpieceName: 'Mango',
      members: [
        GUILD_MEMBERS['mango'],
        GUILD_MEMBERS['moringa'],
        GUILD_MEMBERS['banana'],
        GUILD_MEMBERS['papaya'],
      ],
    },
    {
      name: 'Nut Canopy Guild',
      description: 'Long-lived canopy system anchored by nitrogen-fixing pioneers.',
      centerpieceName: 'Chestnut',
      members: [
        GUILD_MEMBERS['chestnut'],
        GUILD_MEMBERS['alder'],
        GUILD_MEMBERS['hazel'],
        GUILD_MEMBERS['elderberry'],
      ],
    },
  ];
}
