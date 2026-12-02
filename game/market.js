/* Skyhold — the Sky Market, the Preserving Kitchen and the Sky Festival.
   Market day comes every 7th day with three special orders that pay a
   bonus over the sell price. Every 28th day is the Sky Festival: four
   grand orders pay DOUBLE bonus, and the whole island celebrates.
   The kitchen turns raw harvests into preserves worth far more. */
const MARKET_EVERY = 7;
const FESTIVAL_EVERY = 28;

const RECIPES = {
  jam:      { id: 'jam',      name: 'Cloudberry Jam',      icon: '🍓', needs: { cloudberry: 3 },                 value: 45 },
  tea:      { id: 'tea',      name: 'Sunpetal Tea',        icon: '🍵', needs: { sunpetal: 2, windmint: 1 },    value: 60 },
  chutney:  { id: 'chutney',  name: 'Moonmelon Chutney',   icon: '🥫', needs: { moonmelon: 2, starcarrot: 1 }, value: 75 },
};
const RECIPE_ORDER = ['jam', 'tea', 'chutney'];

function isMarketDay(day) { return day % MARKET_EVERY === 0; }
function isFestivalDay(day) { return day % FESTIVAL_EVERY === 0; }

/* Fresh orders: a crop, a quantity, and a bonus over the sell price.
   Festival orders are four, and pay double bonus. */
function makeOrders(festival) {
  const ids = CROP_ORDER.slice().sort(() => Math.random() - 0.5).slice(0, festival ? 4 : 3);
  return ids.map((id, i) => ({
    crop: id,
    qty: 1 + (i % 2),
    bonus: (6 + i * 4) * (festival ? 2 : 1),
    done: false,
    festival: !!festival,
  }));
}

/* Basket value if everything were sold at plain prices (preserves included). */
function basketValue(state) {
  let total = 0;
  for (const id in state.basket) total += (state.basket[id] || 0) * CROPS[id].sell;
  for (const id of RECIPE_ORDER) total += (state.preserves[id] || 0) * RECIPES[id].value;
  return total;
}

/* Sell the whole basket. Returns coins earned. */
function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return 0;
  state.coins += value;
  state.basket = {};
  state.preserves = { jam: 0, tea: 0, chutney: 0 };
  return value;
}

/* Fill one market order from the basket. Returns coins earned or 0. */
function fillOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order || order.done) return 0;
  if ((state.basket[order.crop] || 0) < order.qty) return 0;
  state.basket[order.crop] -= order.qty;
  const earned = order.qty * CROPS[order.crop].sell + order.bonus;
  state.coins += earned;
  order.done = true;
  return earned;
}

/* Can the kitchen make this preserve from the basket right now? */
function canMakeRecipe(state, recipeId) {
  const r = RECIPES[recipeId];
  for (const cropId in r.needs) {
    if ((state.basket[cropId] || 0) < r.needs[cropId]) return false;
  }
  return true;
}

/* Cook one preserve. Returns true when it worked. */
function makeRecipe(state, recipeId) {
  if (!canMakeRecipe(state, recipeId)) return false;
  const r = RECIPES[recipeId];
  for (const cropId in r.needs) state.basket[cropId] -= r.needs[cropId];
  state.preserves[recipeId] = (state.preserves[recipeId] || 0) + 1;
  return true;
}

function recipeNeedsText(recipeId) {
  const r = RECIPES[recipeId];
  return Object.keys(r.needs).map(id => r.needs[id] + '× ' + CROPS[id].name).join(' + ');
}
