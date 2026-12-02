/* Skyhold — render.js: turns the game state into the page.
   One job: draw. It never changes the rules. */
let logTimer = null;

function el(id) { return document.getElementById(id); }

function renderAll(state) {
  renderTopbar(state);
  renderCalendar(state);
  renderCan(state);
  renderSeeds(state);
  renderBasket(state);
  renderBeds(state);
  renderMarket(state);
  renderKitchen(state);
  renderUpgrades(state);
  renderSeasons(state);
  renderTools(state);
  renderBanner(state);
}

function renderTopbar(state) {
  const info = seasonForDay(state.day);
  el('day-num').textContent = state.day;
  el('season-name').textContent = info.season.name;
  el('season-icon').textContent = info.season.icon;
  el('coins').textContent = state.coins;
  el('goal-fill').style.width = Math.min(100, (state.coins / 400) * 100) + '%';
  el('goal-text').textContent = state.coins + ' / 400';
  const nextFest = state.day + (FESTIVAL_EVERY - (state.day % FESTIVAL_EVERY)) % FESTIVAL_EVERY;
  el('festival-day').textContent = isFestivalDay(state.day) ? 'TODAY!' : nextFest;
  el('weather-now').textContent = weatherIcon(state.weather) + ' ' + state.weather[0].toUpperCase() + state.weather.slice(1);
  el('sky-text').innerHTML = '<b>The Cloud Cistern</b> drips <b>+3 💧 a day</b> into your can. Rain soaks the open beds; storms bruise them.';
  el('critter-strip').textContent = beeStrip(state);
  document.body.className = 'weather-' + state.weather + ' season-' + info.season.name.toLowerCase();
}

function renderCalendar(state) {
  const info = seasonForDay(state.day);
  const cal = el('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= 28; d++) {
    const cell = document.createElement('span');
    cell.className = 'cal-day' + (d === info.dayInSeason ? ' today' : '') + (d < info.dayInSeason ? ' past' : '');
    cell.textContent = d;
    cell.title = info.season.name + ' day ' + d;
    cal.appendChild(cell);
  }
  const label = document.createElement('span');
  label.className = 'cal-label';
  label.textContent = info.season.name + ' · day ' + info.dayInSeason + ' of 28';
  cal.appendChild(label);
  // 3-day forecast under the calendar.
  const fl = el('forecast-line');
  const days = ['Tomorrow', 'Day +' + 2, 'Day +' + 3];
  fl.innerHTML = '<b>Forecast:</b> ' + state.forecast.map((w, i) =>
    days[i] + ' ' + weatherIcon(w) + ' ' + w).join(' · ');
}

function renderCan(state) {
  const can = CAN_LEVELS[state.canLevel];
  el('can-name').textContent = can.name + (state.sprinkler ? ' + Sprinkler 💦' : '');
  el('can-fill').style.width = (state.canWater / can.max) * 100 + '%';
  el('can-text').textContent = 'Water in can: ' + state.canWater + ' / ' + can.max + ' — click a bed to water it';
}

function renderSeeds(state) {
  const list = el('seed-list');
  list.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const btn = document.createElement('button');
    btn.className = 'seed-btn' + (state.selectedCrop === id && state.tool === 'seed' ? ' selected' : '');
    const fav = crop.favSeason === seasonForDay(state.day).season.name;
    btn.innerHTML = '<span class="seed-icon">' + crop.icon + '</span>' +
      '<span class="seed-name"><b>' + crop.name + (fav ? ' ★' : '') + '</b> <span class="seed-meta">' + crop.blurb + '</span></span>' +
      '<span class="seed-price">🌱 ' + crop.seedCost + 'c · ' + crop.sell + 'c' + (fav ? ' · 1.5×!' : '') + '</span>';
    btn.onclick = () => { state.tool = 'seed'; state.selectedCrop = id; ensureAudio(); soundPlant(); renderAll(state); };
    list.appendChild(btn);
  }
  el('pouch-count').textContent = '— click a seed, then a bed';
}

function renderBasket(state) {
  const list = el('basket-list');
  const entries = Object.keys(state.basket).filter(id => state.basket[id] > 0);
  const preserveEntries = RECIPE_ORDER.filter(id => (state.preserves[id] || 0) > 0);
  if (entries.length === 0 && preserveEntries.length === 0) {
    list.innerHTML = '<div class="empty-note">Empty — harvest ripe crops with the basket.</div>';
  } else {
    list.innerHTML = '';
    for (const id of entries) {
      const row = document.createElement('div');
      row.className = 'basket-row';
      row.innerHTML = '<span>' + CROPS[id].icon + ' ' + CROPS[id].name + ' × ' + state.basket[id] + '</span><span>' + (state.basket[id] * CROPS[id].sell) + 'c</span>';
      list.appendChild(row);
    }
    for (const id of preserveEntries) {
      const row = document.createElement('div');
      row.className = 'basket-row preserve-row';
      row.innerHTML = '<span>' + RECIPES[id].icon + ' ' + RECIPES[id].name + ' × ' + state.preserves[id] + '</span><span>' + (state.preserves[id] * RECIPES[id].value) + 'c</span>';
      list.appendChild(row);
    }
  }
  el('basket-value').textContent = basketValue(state);
}

function bedDiv(state, bed, i) {
  const info = seasonForDay(state.day);
  const div = document.createElement('div');
  div.className = 'bed' + (bed.crop ? ' planted' : ' empty') + (bed.moisture > 0 ? ' wet' : ' dry') + (bed.pest ? ' pest' : '') + (bed.greenhouse ? ' greenhouse' : '');
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const ripe = bed.progress >= 1;
    div.classList.add(ripe ? 'ripe' : 'growing');
    const fav = crop.favSeason === info.season.name;
    div.innerHTML =
      '<div class="bed-top"><span class="bed-num">Bed ' + (i + 1) + '</span>' +
      (bed.pest ? '<span class="pest-tag">🐛 aphids!</span>' : '') +
      (bed.pollinated ? '<span class="bee-tag">🐝</span>' : '') +
      (bed.fertilized ? '<span class="feed-tag">🌿</span>' : '') +
      (fav ? '<span class="fav-tag">★ ' + crop.favSeason + '</span>' : '') + '</div>' +
      '<div class="plant">' + cropStageIcon(crop, bed.progress) + '</div>' +
      '<div class="bed-name">' + crop.icon + ' ' + crop.name + '</div>' +
      '<div class="bed-stage">' + (ripe ? '✨ RIPE! — harvest!' : cropStageLabel(crop, bed.progress) + ' · ' + daysLeftFor(bed, info.season.name) + 'd left') + '</div>' +
      '<div class="moist"><div class="moist-fill" style="width:' + (bed.moisture / 3 * 100) + '%"></div></div>' +
      '<div class="bed-moist">' + (bed.moisture > 0 ? '💧 watered' : '🏜️ thirsty — water me!') + '</div>';
  } else {
    div.innerHTML =
      '<div class="bed-top"><span class="bed-num">Bed ' + (i + 1) + '</span>' + (bed.greenhouse ? '<span class="fav-tag">🏠 glass</span>' : '') + '</div>' +
      '<div class="plant empty-plant">🟫</div>' +
      '<div class="bed-name">Empty bed</div>' +
      '<div class="bed-stage">Click with a seed to plant</div>' +
      '<div class="moist"><div class="moist-fill" style="width:' + (bed.moisture / 3 * 100) + '%"></div></div>' +
      '<div class="bed-moist">' + (bed.moisture > 0 ? '💧 damp soil' : 'dry soil') + '</div>';
  }
  div.onclick = () => window.skyholdBedClick(i);
  return div;
}

function renderBeds(state) {
  const wrap = el('beds');
  wrap.innerHTML = '';
  for (let i = 0; i < OUTDOOR_BEDS; i++) wrap.appendChild(bedDiv(state, state.beds[i], i));
  const gh = el('greenhouse-beds');
  gh.innerHTML = '';
  for (let i = OUTDOOR_BEDS; i < BED_COUNT; i++) gh.appendChild(bedDiv(state, state.beds[i], i));
}

function renderMarket(state) {
  const badge = el('market-day-badge');
  const festival = isFestivalDay(state.day);
  badge.textContent = festival ? '🎪 SKY FESTIVAL — double bonuses!' : (isMarketDay(state.day) ? '🎉 MARKET DAY!' : '');
  badge.className = festival ? 'festival' : '';
  el('market-countdown').textContent = festival
    ? 'Festival day is TODAY — fill the grand orders for double bonuses!'
    : (isMarketDay(state.day)
      ? 'Market day is TODAY — fill orders for bonus coins!'
      : 'Next market day: Day ' + (state.day + (MARKET_EVERY - (state.day % MARKET_EVERY))) + ' (every 7th day)');
  const list = el('order-list');
  list.innerHTML = '';
  state.orders.forEach((order, i) => {
    const crop = CROPS[order.crop];
    const have = state.basket[order.crop] || 0;
    const row = document.createElement('div');
    row.className = 'order-row' + (order.done ? ' done' : '') + (order.festival ? ' festival-order' : '');
    row.innerHTML = '<span>' + (order.festival ? '🎪 ' : '') + crop.icon + ' ' + order.qty + '× ' + crop.name + ' <b>+' + (order.qty * crop.sell + order.bonus) + 'c</b></span>' +
      (order.done ? '<span class="order-done">✓ filled</span>'
        : '<button class="order-btn" ' + (have >= order.qty ? '' : 'disabled') + ' data-order="' + i + '">Fill (' + have + '/' + order.qty + ')</button>');
    list.appendChild(row);
  });
  list.querySelectorAll('.order-btn').forEach(btn => {
    btn.onclick = () => window.skyholdFillOrder(parseInt(btn.dataset.order, 10));
  });
}

function renderKitchen(state) {
  const list = el('recipe-list');
  list.innerHTML = '';
  for (const id of RECIPE_ORDER) {
    const r = RECIPES[id];
    const can = canMakeRecipe(state, id);
    const row = document.createElement('div');
    row.className = 'recipe-row';
    row.innerHTML = '<span><span class="recipe-name">' + r.icon + ' ' + r.name + '</span><br>' + recipeNeedsText(id) + ' → sells ' + r.value + 'c</span>' +
      '<button class="recipe-btn" ' + (can ? '' : 'disabled') + ' data-recipe="' + id + '">Cook</button>';
    list.appendChild(row);
  }
  list.querySelectorAll('.recipe-btn').forEach(btn => {
    btn.onclick = () => window.skyholdCook(btn.dataset.recipe);
  });
  const total = RECIPE_ORDER.reduce((s, id) => s + (state.preserves[id] || 0), 0);
  el('preserve-count').textContent = total + (total === 1 ? ' jar' : ' jars');
}

function renderUpgrades(state) {
  const list = el('upgrade-list');
  list.innerHTML = '';
  const nextCan = CAN_LEVELS[state.canLevel + 1];
  const rows = [];
  if (nextCan) {
    rows.push({ name: '🚰 ' + nextCan.name + ' (' + nextCan.max + ' 💧)', cost: nextCan.cost, can: state.coins >= nextCan.cost, act: 'can' });
  } else {
    rows.push({ name: '🚰 Golden Can — best can!', owned: true });
  }
  if (state.sprinkler) rows.push({ name: '💦 Sprinkler — waters open beds daily', owned: true });
  else rows.push({ name: '💦 Sprinkler — auto-waters 12 open beds', cost: SPRINKLER_COST, can: state.coins >= SPRINKLER_COST, act: 'sprinkler' });
  if (state.bees >= MAX_BEES) rows.push({ name: '🐝 Beehives — ' + state.bees + ' bees (max)', owned: true });
  else rows.push({ name: '🐝 Beehive — +1 bee pollinator', cost: HIVE_COST, can: state.coins >= HIVE_COST, act: 'hive' });
  if (state.ladybugs >= MAX_LADYBUGS) rows.push({ name: '🐞 Ladybugs — ' + state.ladybugs + ' (max)', owned: true });
  else rows.push({ name: '🐞 Ladybug — eats 1 aphid a night', cost: LADYBUG_COST, can: state.coins >= LADYBUG_COST, act: 'ladybug' });
  rows.push({ name: '🌿 Compost — 2 basket crops → 1 fertilizer', cost: 0, can: true, act: 'compost', free: true });
  for (const r of rows) {
    const row = document.createElement('div');
    row.className = 'upgrade-row';
    if (r.owned) {
      row.innerHTML = '<span class="up-name">' + r.name + '</span><span class="upgrade-owned">✓ owned</span>';
    } else {
      row.innerHTML = '<span class="up-name">' + r.name + '</span>' +
        '<button class="upgrade-btn" ' + (r.can ? '' : 'disabled') + ' data-act="' + r.act + '">' + (r.free ? 'Compost' : 'Buy ' + r.cost + 'c') + '</button>';
    }
    list.appendChild(row);
  }
  list.querySelectorAll('.upgrade-btn').forEach(btn => {
    btn.onclick = () => window.skyholdUpgrade(btn.dataset.act);
  });
  el('fertilizer-count').textContent = state.fertilizer;
}

function renderSeasons(state) {
  const info = seasonForDay(state.day);
  const list = el('season-list');
  list.innerHTML = '';
  SEASONS.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'season-row' + (i === info.index ? ' current' : '') + (i < info.index ? ' past-season' : '');
    row.innerHTML = '<span>' + s.icon + ' ' + s.name + '</span><span>' + (i === info.index ? '← now · day ' + info.dayInSeason + '/28' : 'days ' + (i * 28 + 1) + '–' + ((i + 1) * 28)) + '</span>';
    list.appendChild(row);
  });
}

function renderTools(state) {
  document.querySelectorAll('.tool-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  });
  const names = { can: 'Watering Can', seed: 'Seeds', basket: 'Harvest Basket', shovel: 'Shovel', fertilizer: 'Compost Fertilizer' };
  el('tool-name').textContent = names[state.tool] || state.tool;
}

function renderBanner(state) {
  let banner = el('end-banner');
  if (!state.over) { if (banner) banner.remove(); return; }
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'end-banner';
    const wrap = el('garden-wrap');
    wrap.insertBefore(banner, wrap.firstChild);
  }
  banner.className = state.won ? '' : 'lost';
  banner.id = 'end-banner';
  banner.textContent = state.won
    ? '🏆 SKYHOLD THRIVES! ' + state.coins + ' coins by Day 112 — the floating garden feeds the whole sky! (R to play again)'
    : 'The year ends at ' + state.coins + ' coins — short of 400. The garden will try again next spring. (R to restart)';
}

function showLog(state, text) {
  state.log = text;
  el('log').textContent = text;
}
