/* Skyhold — the garden's little helpers: bees and ladybugs.
   Bees pollinate blooming beds each morning (+25% growth that night);
   ladybugs eat aphids each night (see beds.js). Both can be bought
   more of in the Upgrades panel. */
const MAX_BEES = 5;
const MAX_LADYBUGS = 5;

/* Each bee picks one blooming bed (progress 0.45–0.99) and pollinates
   it. Returns the beds that got a visit, for the morning log. */
function morningBees(state) {
  const blooming = [];
  state.beds.forEach((bed, i) => {
    if (bed.crop && bed.progress >= 0.45 && bed.progress < 1) blooming.push(i);
  });
  if (blooming.length === 0) return [];
  const visited = [];
  for (let b = 0; b < state.bees && blooming.length > 0; b++) {
    const pick = blooming.splice(Math.floor(Math.random() * blooming.length), 1)[0];
    state.beds[pick].pollinated = true;
    visited.push(pick);
  }
  return visited;
}

function beeStrip(state) {
  return '🐝'.repeat(state.bees) + ' ' + '🐞'.repeat(state.ladybugs);
}
