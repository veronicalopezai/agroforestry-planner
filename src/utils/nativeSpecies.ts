// Mediterranean basin and European native/naturalised species
// Matched against common_name (case-insensitive substring)
const MEDITERRANEAN_NATIVES = new Set([
  'olive', 'fig', 'almond', 'carob', 'pomegranate', 'quince',
  'cork oak', 'holm oak', 'kermes oak', 'strawberry tree', 'arbutus',
  'mastic', 'lentisk', 'cistus', 'rosemary', 'lavender', 'thyme',
  'sage', 'fennel', 'wild fennel', 'myrtle', 'bay laurel', 'laurel',
  'pistachio', 'terebinth', 'judas tree', 'medlar', 'service tree',
  'wild service', 'hawthorn', 'blackthorn', 'elder', 'elderberry',
  'walnut', 'sweet chestnut', 'chestnut', 'hazel', 'cornelian cherry',
  'dogwood', 'mulberry', 'white mulberry', 'black mulberry',
  'apricot', 'peach', 'plum', 'cherry', 'pear', 'apple', 'grape', 'vine',
  'lemon', 'orange', 'citrus', 'bergamot', 'clementine',
  'stone pine', 'maritime pine', 'aleppo pine', 'scots pine',
  'cedar', 'cypress', 'juniper', 'argan',
  'borage', 'comfrey', 'yarrow', 'chamomile', 'calendula',
  'clover', 'vetch', 'lupin', 'alfalfa', 'sainfoin',
  'blackcurrant', 'redcurrant', 'gooseberry',
  'raspberry', 'blackberry', 'strawberry',
  'asparagus', 'artichoke', 'globe artichoke',
  'sorrel', 'dandelion', 'chicory', 'wild chicory',
]);

export function isNativeMediterranean(commonName: string): boolean {
  const lower = commonName.toLowerCase();
  for (const native of MEDITERRANEAN_NATIVES) {
    if (lower.includes(native) || native.includes(lower)) return true;
  }
  return false;
}
