/* Skyhold — main.js: game state, input, the day cycle, and the
   ?shot= staging that sets up each screenshot scene. */
function newGameState() {
  const s = {
    day: 1,
    coins: 60,
    canWater: 6,
    canLevel: 0,
    sprinkler: false,
    bees: 2,
    ladybugs: 2,
    fertilizer: 2,
    weather: 'sun',
    forecast: ['sun', 'rain', 'sun'],
    tool: 'can',
    selectedCrop: 'skybean',
    beds: makeBeds(),
    basket: {},
    preserves: { jam: 0, tea: 0, chutney: 0 },
    orders: makeOrders(false),
    log: 'Welcome to Skyhold! Plant seeds, keep the soil wet, harvest ripe crops.',
    won: false,
    over: false,
  };
  return s;
}

let state = newGameState();

/* Click a bed with the current tool in hand. */
function bedClick(index) {
  if (state.over) return;
  ensureAudio();
  const bed = state.beds[index];
  if (state.tool === 'seed') {
    if (!bed.crop) {
      if (state.coins < CROPS[state.selectedCrop].seedCost) { showLog(state, 'Not enough coins for ' + CROPS[state.selectedCrop].name + ' seeds!'); soundError(); renderAll(state); return; }
      plantSeed(state, index, state.selectedCrop);
      soundPlant();
      showLog(state, 'Planted ' + CROPS[state.selectedCrop].name + ' in bed ' + (index + 1) + ' — water it so it grows!');
    } else { showLog(state, 'Bed ' + (index + 1) + ' is already planted.'); soundError(); }
  } else if (state.tool === 'can') {
    if (!bed.crop) { showLog(state, 'Nothing to water in bed ' + (index + 1) + ' — plant a seed first.'); soundError(); }
    else if (waterBed(state, index)) { soundWater(); showLog(state, 'Watered the ' + CROPS[bed.crop].name + ' in bed ' + (index + 1) + '. 💧'); }
    else { showLog(state, 'The can is empty! End the day — the cistern drips +3 💧.'); soundError(); }
  } else if (state.tool === 'basket') {
    const got = harvestBed(state, index);
    if (got) { soundHarvest(); showLog(state, 'Harvested a ' + CROPS[got].name + '! Into the basket it goes. 🧺'); }
    else { showLog(state, bed.crop ? 'Not ripe yet — give it a few more days.' : 'Nothing to harvest in bed ' + (index + 1) + '.'); soundError(); }
  } else if (state.tool === 'shovel') {
    if (clearBed(state, index)) { soundPlant(); showLog(state, 'Cleared bed ' + (index + 1) + '. Fresh soil, ready to plant.'); }
    else { showLog(state, 'Bed ' + (index + 1) + ' is already empty.'); soundError(); }
  } else if (state.tool === 'fertilizer') {
    if (!bed.crop) { showLog(state, 'Nothing to feed in bed ' + (index + 1) + ' — plant a seed first.'); soundError(); }
    else if (fertilizeBed(state, index)) { soundPlant(); showLog(state, 'Fed the ' + CROPS[bed.crop].name + ' in bed ' + (index + 1) + ' with compost — +30% growth! 🌿'); }
    else { showLog(state, bed.fertilized ? 'Bed ' + (index + 1) + ' is already fed.' : 'Out of fertilizer! Compost 2 basket crops in Upgrades.'); soundError(); }
  }
  renderAll(state);
}

/* End the day: crops grow, aphids and ladybugs act, the cistern drips,
   bees pollinate, new weather and forecast roll in, and market orders
   refresh on market day (festival orders on festival day). */
function endDay() {
  if (state.over) return;
  const info = seasonForDay(state.day);
  const events = overnightBeds(state, info.season.name);
  state.day += 1;
  if (state.day > TOTAL_DAYS) { state.day = TOTAL_DAYS; state.over = true; finishYear(); renderAll(state); return; }
  const next = seasonForDay(state.day);
  state.weather = state.forecast[0];
  state.forecast = [state.forecast[1], state.forecast[2], rollWeather(next.season.name)];
  morningWater(state, state.weather);
  const visited = morningBees(state);
  if (isMarketDay(state.day) || isFestivalDay(state.day)) state.orders = makeOrders(isFestivalDay(state.day));
  if (isFestivalDay(state.day)) {
    soundFestival();
    showLog(state, '🎪 SKY FESTIVAL! Day ' + state.day + ' — grand orders pay DOUBLE bonuses! The whole island celebrates!');
  } else if (state.day === 29 || state.day === 57 || state.day === 85) {
    showLog(state, '🍂 A new season begins: ' + next.season.name + '! Crops that love it grow 1.5× faster.');
  } else if (visited.length) {
    soundBee();
    showLog(state, '🐝 The bees pollinated ' + visited.length + ' blooming bed' + (visited.length > 1 ? 's' : '') + ' — +25% growth tonight!' + (state.weather === 'rain' ? ' 🌧️ Rain soaked every open bed!' : ''));
  } else if (events.length) {
    showLog(state, events[events.length - 1] + (state.weather === 'rain' ? ' 🌧️ Rain soaked every open bed!' : ''));
  } else if (state.weather === 'rain') {
    showLog(state, '🌧️ Rainy morning — every open bed soaked for free, can refilled!');
  } else if (state.weather === 'storm') {
    showLog(state, '⛈️ Stormy morning — open beds bruised, the greenhouse held safe. Check the forecast!');
  } else {
    showLog(state, 'Day ' + state.day + ' dawns in ' + next.season.name + '. The cistern dripped: +3 💧.');
  }
  soundDawn();
  renderAll(state);
}

function finishYear() {
  if (state.coins >= 400) {
    state.won = true;
    showLog(state, '🏆 You did it! ' + state.coins + ' coins — Skyhold thrives. A golden year in the clouds!');
  } else {
    showLog(state, 'The year ends at ' + state.coins + ' coins — short of 400. The garden will try again next spring. (R to restart)');
  }
}

function restart() {
  state = newGameState();
  applyShot(new URLSearchParams(window.location.search).get('shot'));
  renderAll(state);
}

/* ---- Screenshot staging: ?shot=cover|play|harvest|festival ---- */
function setBed(i, cropId, progress, moisture, pest, fertilized, pollinated) {
  state.beds[i] = { crop: cropId, progress, moisture, pest: !!pest, fertilized: !!fertilized, pollinated: !!pollinated, greenhouse: i >= OUTDOOR_BEDS, ripeNoted: progress >= 1 };
}

function applyShot(shot) {
  if (!shot) return;
  if (shot === 'play') {
    // Early planting: Day 4, Spring, fresh sprouts, rain in the forecast.
    state.day = 4; state.coins = 45; state.weather = 'cloud';
    state.forecast = ['rain', 'sun', 'storm'];
    setBed(0, 'skybean', 0.2, 2, false);
    setBed(1, 'skybean', 0.1, 2, false);
    setBed(2, 'windmint', 0.05, 3, false);
    setBed(3, 'cloudberry', 0.12, 1, false);
    setBed(12, 'skybean', 0.3, 2, false);
    state.tool = 'seed'; state.selectedCrop = 'cloudberry';
    state.orders = [{ crop: 'skybean', qty: 2, bonus: 6, done: false, festival: false }, { crop: 'windmint', qty: 1, bonus: 10, done: false, festival: false }, { crop: 'cloudberry', qty: 1, bonus: 14, done: false, festival: false }];
    showLog(state, 'Day 4 — plant Cloudberries now: they love the coming Summer and grow 1.5×! Rain tomorrow — save your water!');
  } else if (shot === 'harvest') {
    // Ripe harvest morning: Day 24, basket full, preserves cooked, aphid + ladybug in view.
    state.day = 24; state.coins = 128; state.weather = 'sun';
    state.forecast = ['sun', 'cloud', 'rain'];
    setBed(0, 'skybean', 1, 2, false);
    setBed(1, 'cloudberry', 1, 2, false);
    setBed(2, 'starcarrot', 1, 1, false);
    setBed(3, 'sunpetal', 0.8, 2, false, true);
    setBed(4, 'cloudberry', 1, 3, false, false, true);
    setBed(5, 'skybean', 0.55, 2, false);
    setBed(6, 'moonmelon', 0.45, 3, false);
    setBed(7, 'starcarrot', 0.7, 1, true);
    setBed(8, 'windmint', 0.3, 2, false);
    setBed(9, 'sunpetal', 1, 2, false);
    setBed(10, 'stormpumpkin', 0.25, 3, false);
    setBed(11, 'frostlavender', 0.4, 2, false);
    setBed(12, 'frostlavender', 0.6, 2, false);
    setBed(13, 'cloudberry', 1, 2, false);
    state.basket = { skybean: 2, cloudberry: 4, starcarrot: 1 };
    state.preserves = { jam: 1, tea: 0, chutney: 0 };
    state.fertilizer = 3;
    state.tool = 'basket';
    state.orders = [{ crop: 'cloudberry', qty: 2, bonus: 10, done: false, festival: false }, { crop: 'skybean', qty: 2, bonus: 6, done: false, festival: false }, { crop: 'starcarrot', qty: 1, bonus: 14, done: false, festival: false }];
    showLog(state, '✨ Five beds are RIPE! Harvest with the basket — a ladybug is on the aphids, and the bees did their work!');
  } else if (shot === 'festival') {
    // Sky Festival: Day 56, grand double-bonus orders, preserves stocked, sprinkler + silver can owned.
    state.day = 56; state.coins = 236; state.weather = 'sun';
    state.forecast = ['sun', 'rain', 'sun'];
    state.canLevel = 1; state.canWater = 10; state.sprinkler = true; state.bees = 3; state.ladybugs = 3;
    setBed(0, 'cloudberry', 1, 3, false);
    setBed(1, 'sunpetal', 1, 3, false, true);
    setBed(2, 'moonmelon', 0.85, 3, false);
    setBed(3, 'starcarrot', 1, 3, false);
    setBed(4, 'stormpumpkin', 0.5, 3, false);
    setBed(5, 'windmint', 1, 3, false, false, true);
    setBed(6, 'skybean', 0.35, 3, false);
    setBed(7, 'cloudberry', 0.6, 3, false);
    setBed(8, 'sunpetal', 0.75, 3, false);
    setBed(9, 'moonmelon', 0.3, 3, false);
    setBed(10, 'frostlavender', 0.55, 3, false);
    setBed(11, 'skybean', 1, 3, false);
    setBed(12, 'frostlavender', 1, 2, false);
    setBed(13, 'cloudberry', 0.9, 2, false);
    setBed(14, 'moonmelon', 0.65, 2, false);
    setBed(15, 'windmint', 1, 2, false);
    state.basket = { cloudberry: 3, sunpetal: 2, windmint: 2, starcarrot: 1 };
    state.preserves = { jam: 1, tea: 1, chutney: 1 };
    state.fertilizer = 2;
    state.tool = 'basket';
    state.orders = makeOrders(true);
    showLog(state, '🎪 SKY FESTIVAL! Day 56 — grand orders pay DOUBLE bonuses! The sprinkler waters the open beds while you celebrate!');
  } else {
    // Cover: mid-game Summer, Day 40 — crops at every stage, can in hand, bees at work.
    state.day = 40; state.coins = 172; state.weather = 'sun';
    state.forecast = ['sun', 'rain', 'cloud'];
    setBed(0, 'skybean', 1, 2, false);
    setBed(1, 'cloudberry', 1, 3, false);
    setBed(2, 'starcarrot', 0.85, 2, false);
    setBed(3, 'sunpetal', 1, 2, false, true);
    setBed(4, 'moonmelon', 0.5, 3, false);
    setBed(5, 'windmint', 0.65, 1, false);
    setBed(6, 'cloudberry', 0.25, 3, false, false, true);
    setBed(7, 'skybean', 0.45, 2, true);
    setBed(8, 'starcarrot', 0.15, 2, false);
    setBed(9, 'sunpetal', 0.6, 2, false);
    setBed(10, 'stormpumpkin', 0.2, 3, false);
    setBed(11, 'frostlavender', 1, 2, false);
    setBed(12, 'frostlavender', 0.7, 2, false);
    setBed(13, 'cloudberry', 0.9, 2, false);
    setBed(14, 'moonmelon', 0.35, 2, false);
    setBed(15, 'skybean', 0.55, 2, false);
    state.basket = { skybean: 2, cloudberry: 3, starcarrot: 2, sunpetal: 1 };
    state.preserves = { jam: 1, tea: 0, chutney: 0 };
    state.tool = 'can';
    state.orders = [{ crop: 'cloudberry', qty: 2, bonus: 10, done: false, festival: false }, { crop: 'sunpetal', qty: 1, bonus: 14, done: false, festival: false }, { crop: 'skybean', qty: 2, bonus: 6, done: true, festival: false }];
    showLog(state, '☀️ Summer, Day 40 — Cloudberries & Sunpetals love this season (1.5× growth)! Water the thirsty beds, harvest the ripe ones.');
  }
  morningWater(state, state.weather);
}

/* ---- Wiring ---- */
window.skyholdBedClick = bedClick;
window.skyholdFillOrder = function (i) {
  const earned = fillOrder(state, i);
  if (earned > 0) { soundCoins(); showLog(state, 'Order filled! +' + earned + ' coins. Thank you for shopping at the Sky Market! 🧺'); }
  else { soundError(); showLog(state, 'Not enough of that crop in the basket yet.'); }
  renderAll(state);
};
window.skyholdCook = function (recipeId) {
  if (makeRecipe(state, recipeId)) { soundCoins(); showLog(state, RECIPES[recipeId].icon + ' ' + RECIPES[recipeId].name + ' cooked! Worth ' + RECIPES[recipeId].value + ' coins.'); }
  else { soundError(); showLog(state, 'Not enough ingredients in the basket for ' + RECIPES[recipeId].name + '.'); }
  renderAll(state);
};
window.skyholdUpgrade = function (act) {
  let ok = false; let msg = '';
  if (act === 'can') { ok = buyCanUpgrade(state); msg = ok ? 'Upgraded to the ' + CAN_LEVELS[state.canLevel].name + ' — ' + CAN_LEVELS[state.canLevel].max + ' 💧 per fill!' : 'Not enough coins for a better can yet.'; }
  else if (act === 'sprinkler') { ok = buySprinkler(state); msg = ok ? '💦 Sprinkler installed! It waters all 12 open beds every morning.' : 'Not enough coins for the sprinkler yet.'; }
  else if (act === 'hive') { ok = buyHive(state); msg = ok ? '🐝 A new beehive! ' + state.bees + ' bees now pollinate your blooms.' : 'Not enough coins for a beehive yet.'; }
  else if (act === 'ladybug') { ok = buyLadybug(state); msg = ok ? '🐞 A new ladybug joins the patrol — ' + state.ladybugs + ' aphid-eaters now.' : 'Not enough coins for a ladybug yet.'; }
  else if (act === 'compost') {
    const used = makeCompost(state);
    ok = !!used;
    msg = ok ? '🌿 Composted 2 ' + CROPS[used].name + ' into 1 fertilizer!' : 'Need at least 2 of one crop in the basket to compost.';
  }
  if (ok) soundCoins(); else soundError();
  showLog(state, msg);
  renderAll(state);
};

window.addEventListener('DOMContentLoaded', () => {
  applyShot(new URLSearchParams(window.location.search).get('shot'));
  renderAll(state);
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.onclick = () => { state.tool = btn.dataset.tool; ensureAudio(); renderAll(state); };
  });
  el('sell-btn').onclick = () => {
    const earned = sellBasket(state);
    if (earned > 0) { soundCoins(); showLog(state, 'Sold the basket for ' + earned + ' coins! 🪙'); }
    else { soundError(); showLog(state, 'The basket is empty — harvest something first.'); }
    renderAll(state);
  };
  el('end-day-btn').onclick = () => endDay();
  document.addEventListener('keydown', (e) => {
    if (e.key === '1') { state.tool = 'can'; renderAll(state); }
    else if (e.key === '2') { state.tool = 'seed'; renderAll(state); }
    else if (e.key === '3') { state.tool = 'basket'; renderAll(state); }
    else if (e.key === '4') { state.tool = 'shovel'; renderAll(state); }
    else if (e.key === '5') { state.tool = 'fertilizer'; renderAll(state); }
    else if (e.key === ' ') { e.preventDefault(); endDay(); }
    else if (e.key === 's' || e.key === 'S') { el('sell-btn').click(); }
    else if (e.key === 'r' || e.key === 'R') { restart(); }
  });
});
