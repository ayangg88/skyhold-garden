/* Skyhold — seasons, sky weather and the 3-day forecast.
   The floating garden hangs in the clouds, so the weather matters
   more than on the ground: rain soaks the open beds for free, storms
   bruise them, snow keeps them damp but slow. The greenhouse roof
   keeps storms and rain out entirely. */
const SEASONS = [
  { name: 'Spring', icon: '🌸', days: 28 },
  { name: 'Summer', icon: '☀️', days: 28 },
  { name: 'Autumn', icon: '🍂', days: 28 },
  { name: 'Winter', icon: '❄️', days: 28 },
];
const TOTAL_DAYS = 112;
const CISTERN_PER_DAY = 3;

/* Day number (1-based) -> season object and day-of-season. */
function seasonForDay(day) {
  const idx = Math.min(3, Math.floor((day - 1) / 28));
  return { season: SEASONS[idx], index: idx, dayInSeason: ((day - 1) % 28) + 1 };
}

/* Roll the weather for a new day. Rain is likelier in Spring/Autumn,
   storms ride in on Summer afternoons, snow only in Winter. */
function rollWeather(seasonName) {
  const r = Math.random();
  if (seasonName === 'Winter' && r < 0.25) return 'snow';
  if (seasonName === 'Summer' && r < 0.12) return 'storm';
  const rainChance = seasonName === 'Spring' || seasonName === 'Autumn' ? 0.35 : 0.2;
  if (r < rainChance + (seasonName === 'Summer' ? 0.12 : 0)) return 'rain';
  if (r < 0.85) return 'sun';
  return 'cloud';
}

function weatherText(weather) {
  if (weather === 'rain') return '🌧️ Rainy — every open bed soaked for free, can refilled!';
  if (weather === 'storm') return '⛈️ Storm! Open beds bruised — the greenhouse is safe.';
  if (weather === 'snow') return '❄️ Snow — slow growing day, beds stay damp.';
  if (weather === 'cloud') return '☁️ Cloudy — gentle day, steady growing.';
  return '☀️ Sunny · the cloud cistern drips';
}

function weatherIcon(weather) {
  return { sun: '☀️', cloud: '☁️', rain: '🌧️', storm: '⛈️', snow: '❄️' }[weather] || '☀️';
}

/* The forecast: weather for the next three days, rolled ahead so the
   player can plan watering around rain and storms. */
function makeForecast(seasonName) {
  const f = [];
  for (let i = 0; i < 3; i++) f.push(rollWeather(seasonName));
  return f;
}

/* Morning water: the cloud cistern drips water into the can, rain
   fills it and soaks the open beds, the sprinkler waters the open
   beds, and a storm bruises open crops (greenhouse beds are safe). */
function morningWater(state, weather) {
  const canMax = CAN_LEVELS[state.canLevel].max;
  state.canWater = Math.min(canMax, state.canWater + CISTERN_PER_DAY);
  if (weather === 'rain') {
    state.canWater = canMax;
    for (let i = 0; i < OUTDOOR_BEDS; i++) state.beds[i].moisture = 3;
  }
  if (weather === 'snow') {
    for (const bed of state.beds) if (bed.moisture < 1) bed.moisture = 1;
  }
  if (weather === 'storm') {
    for (let i = 0; i < OUTDOOR_BEDS; i++) {
      const bed = state.beds[i];
      if (bed.crop) bed.progress = Math.max(0, bed.progress - 0.15);
    }
  }
  if (state.sprinkler) {
    for (let i = 0; i < OUTDOOR_BEDS; i++) state.beds[i].moisture = 3;
  }
}
