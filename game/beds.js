/* Skyhold — the beds: 12 open sky beds on the floating island plus
   4 greenhouse beds under glass. Greenhouse beds are safe from aphids
   and storms and dry out half as fast, but rain never reaches them. */
const OUTDOOR_BEDS = 12;
const GREENHOUSE_BEDS = 4;
const BED_COUNT = OUTDOOR_BEDS + GREENHOUSE_BEDS;

function makeEmptyBed(greenhouse) {
  return { crop: null, progress: 0, moisture: 0, pest: false, fertilized: false, pollinated: false, greenhouse: !!greenhouse, ripeNoted: false };
}

function makeBeds() {
  const beds = [];
  for (let i = 0; i < OUTDOOR_BEDS; i++) beds.push(makeEmptyBed(false));
  for (let i = 0; i < GREENHOUSE_BEDS; i++) beds.push(makeEmptyBed(true));
  return beds;
}

/* Plant a seed in an empty bed. Returns true when it took. */
function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  bed.crop = cropId;
  bed.progress = 0;
  bed.moisture = Math.max(bed.moisture, 1);
  bed.pest = false;
  bed.fertilized = false;
  bed.pollinated = false;
  bed.ripeNoted = false;
  return true;
}

/* Water a bed: costs 1 from the can, soaks the soil for 3 days. */
function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || state.canWater <= 0) return false;
  state.canWater -= 1;
  bed.moisture = 3;
  return true;
}

/* Sprinkle compost fertilizer on a bed: +30% growth until harvest. */
function fertilizeBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || bed.fertilized || state.fertilizer <= 0) return false;
  state.fertilizer -= 1;
  bed.fertilized = true;
  return true;
}

/* Harvest a ripe bed into the basket. */
function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop || bed.progress < 1) return null;
  const cropId = bed.crop;
  state.basket[cropId] = (state.basket[cropId] || 0) + 1;
  const wasGreenhouse = bed.greenhouse;
  state.beds[bedIndex] = makeEmptyBed(wasGreenhouse);
  state.beds[bedIndex].moisture = 1; // worked soil keeps a little damp
  return cropId;
}

/* Clear a bed with the shovel (removes a withered or unwanted crop). */
function clearBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  const wasGreenhouse = bed.greenhouse;
  state.beds[bedIndex] = makeEmptyBed(wasGreenhouse);
  return true;
}

/* One night passes: crops grow on wet soil, aphids nibble, ladybugs
   eat aphids, bees' pollination pays off, moisture dries by one
   (greenhouse beds only every second night). Returns overnight events. */
function overnightBeds(state, season) {
  const events = [];
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.crop) { if (bed.moisture > 0 && (!bed.greenhouse || state.day % 2 === 0)) bed.moisture -= 1; continue; }
    const crop = CROPS[bed.crop];
    let rate = bed.moisture > 0 ? 1 : 0.25;
    if (crop.favSeason === season) rate *= 1.5;
    if (bed.pest) rate *= 0.5;
    if (bed.fertilized) rate *= 1.3;
    if (bed.pollinated) rate *= 1.25;
    bed.progress = Math.min(1, bed.progress + rate / crop.days);
    bed.pollinated = false;
    if (bed.moisture > 0 && (!bed.greenhouse || state.day % 2 === 0)) bed.moisture -= 1;
    if (bed.progress >= 1 && !bed.ripeNoted) { bed.ripeNoted = true; events.push(crop.name + ' is ripe in bed ' + (i + 1) + '!'); }
  }
  // Aphids arrive on random OUTDOOR planted beds (never the greenhouse);
  // likelier in Summer. Each ladybug then eats one aphid.
  const aphidChance = season === 'Summer' ? 0.16 : 0.10;
  for (let i = 0; i < OUTDOOR_BEDS; i++) {
    const bed = state.beds[i];
    if (bed.crop && !bed.pest && Math.random() < aphidChance) { bed.pest = true; events.push('🐛 Aphids nibbling the ' + CROPS[bed.crop].name + ' in bed ' + (i + 1) + '!'); }
  }
  let bugsLeft = state.ladybugs;
  for (let i = 0; i < state.beds.length && bugsLeft > 0; i++) {
    if (state.beds[i].pest) { state.beds[i].pest = false; bugsLeft -= 1; events.push('🐞 A ladybug gobbled the aphids in bed ' + (i + 1) + '.'); }
  }
  return events;
}
