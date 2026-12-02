/* Skyhold — the eight sky crops of the floating garden.
   Each crop ripens on its own schedule, loves one season (1.5x growth
   there), and pays a different price, so the choice of what to plant
   now is the whole game. */
const CROPS = {
  skybean:       { id: 'skybean',       name: 'Skybean',       icon: '🫘', seedCost: 3,  sell: 8,  days: 3, favSeason: 'Spring', kind: 'bean',   blurb: 'Quick bean · 3 days' },
  cloudberry:    { id: 'cloudberry',    name: 'Cloudberry',    icon: '🫐', seedCost: 5,  sell: 13, days: 4, favSeason: 'Summer', kind: 'berry',  blurb: 'Jam berry · 4 days' },
  windmint:      { id: 'windmint',      name: 'Windmint',      icon: '🌿', seedCost: 6,  sell: 15, days: 5, favSeason: 'Spring', kind: 'herb',   blurb: 'Tea herb · 5 days' },
  starcarrot:    { id: 'starcarrot',    name: 'Starcarrot',    icon: '🥕', seedCost: 5,  sell: 12, days: 5, favSeason: 'Autumn', kind: 'root',   blurb: 'Steady root · 5 days' },
  sunpetal:      { id: 'sunpetal',      name: 'Sunpetal',      icon: '🌻', seedCost: 7,  sell: 18, days: 6, favSeason: 'Summer', kind: 'flower', blurb: 'Tall & sunny · 6 days' },
  moonmelon:     { id: 'moonmelon',     name: 'Moonmelon',     icon: '🍈', seedCost: 9,  sell: 26, days: 7, favSeason: 'Summer', kind: 'fruit',  blurb: 'Night-sweet · 7 days' },
  frostlavender: { id: 'frostlavender', name: 'Frostlavender', icon: '💜', seedCost: 9,  sell: 25, days: 7, favSeason: 'Winter', kind: 'flower', blurb: 'Winter-hardy · 7 days' },
  stormpumpkin:  { id: 'stormpumpkin',  name: 'Stormpumpkin',  icon: '🎃', seedCost: 10, sell: 30, days: 8, favSeason: 'Autumn', kind: 'fruit',  blurb: 'Slow & fat · 8 days' },
};
const CROP_ORDER = ['skybean', 'cloudberry', 'windmint', 'starcarrot', 'sunpetal', 'moonmelon', 'frostlavender', 'stormpumpkin'];

/* Growth stages, shared by every crop: the plant icon changes at each
   stage so a bed is readable at a glance. */
const STAGES = [
  { name: 'seed',     icon: '·',  label: 'Seed' },
  { name: 'sprout',   icon: '🌱', label: 'Sprout' },
  { name: 'growing',  icon: '🌿', label: 'Growing' },
  { name: 'blooming', icon: '🌸', label: 'Blooming' },
  { name: 'ripe',     icon: null, label: 'RIPE!' },
];

/* Fraction of the ripening time reached -> stage index. */
function stageIndexFor(crop, progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.75) return 3;
  if (progress >= 0.45) return 2;
  if (progress >= 0.15) return 1;
  return 0;
}

/* Icon to draw for a bed: ripe beds show the crop itself. */
function cropStageIcon(crop, progress) {
  const i = stageIndexFor(crop, progress);
  if (i === 4) return crop.icon;
  return STAGES[i].icon;
}

function cropStageLabel(crop, progress) {
  return STAGES[stageIndexFor(crop, progress)].label;
}

/* Days a crop still needs, counting the season bonus. */
function daysLeftFor(bed, season) {
  const crop = CROPS[bed.crop];
  const rate = crop.favSeason === season ? 1.5 : 1;
  const remaining = crop.days - bed.progress * crop.days;
  return Math.max(0, Math.ceil(remaining / rate));
}
