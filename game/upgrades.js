/* Skyhold — upgrades: a better watering can, a sprinkler for the open
   beds, more beehives and ladybugs, and the compost bin that turns
   spare harvests into fertilizer. */
const CAN_LEVELS = [
  { name: 'Copper Can',  max: 6,  cost: 0 },
  { name: 'Silver Can',  max: 10, cost: 60 },
  { name: 'Golden Can',  max: 16, cost: 120 },
];
const SPRINKLER_COST = 150;
const HIVE_COST = 45;
const LADYBUG_COST = 25;
const COMPOST_CROPS = 2; // 2 basket crops -> 1 fertilizer

function buyCanUpgrade(state) {
  const next = state.canLevel + 1;
  if (next >= CAN_LEVELS.length) return false;
  if (state.coins < CAN_LEVELS[next].cost) return false;
  state.coins -= CAN_LEVELS[next].cost;
  state.canLevel = next;
  state.canWater = CAN_LEVELS[next].max;
  return true;
}

function buySprinkler(state) {
  if (state.sprinkler || state.coins < SPRINKLER_COST) return false;
  state.coins -= SPRINKLER_COST;
  state.sprinkler = true;
  return true;
}

function buyHive(state) {
  if (state.bees >= MAX_BEES || state.coins < HIVE_COST) return false;
  state.coins -= HIVE_COST;
  state.bees += 1;
  return true;
}

function buyLadybug(state) {
  if (state.ladybugs >= MAX_LADYBUGS || state.coins < LADYBUG_COST) return false;
  state.coins -= LADYBUG_COST;
  state.ladybugs += 1;
  return true;
}

/* Compost the two most plentiful basket crops into 1 fertilizer.
   Returns the crop used, or null when the basket is too empty. */
function makeCompost(state) {
  let best = null;
  let bestQty = 0;
  for (const id in state.basket) {
    if (state.basket[id] > bestQty) { best = id; bestQty = state.basket[id]; }
  }
  if (!best || bestQty < COMPOST_CROPS) return null;
  state.basket[best] -= COMPOST_CROPS;
  state.fertilizer += 1;
  return best;
}
