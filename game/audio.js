/* Skyhold — tiny synthesized sounds (WebAudio, no files).
   Every sound is a short oscillator blip, made only after the player
   has interacted with the page. */
let audioCtx = null;

function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { audioCtx = null; }
  return audioCtx;
}

function playTone(freq, dur, type, vol) {
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) { /* sound is decoration; never break the game */ }
}

function soundPlant()   { playTone(520, 0.12, 'triangle', 0.08); }
function soundWater()   { playTone(300, 0.25, 'sine', 0.07); setTimeout(() => playTone(240, 0.2, 'sine', 0.05), 90); }
function soundHarvest() { playTone(660, 0.1, 'triangle', 0.08); setTimeout(() => playTone(880, 0.15, 'triangle', 0.08), 90); }
function soundCoins()   { playTone(990, 0.1, 'square', 0.05); setTimeout(() => playTone(1320, 0.18, 'square', 0.05), 100); }
function soundDawn()    { playTone(392, 0.2, 'sine', 0.06); setTimeout(() => playTone(523, 0.25, 'sine', 0.06), 160); }
function soundBee()     { playTone(220, 0.18, 'sawtooth', 0.03); setTimeout(() => playTone(262, 0.18, 'sawtooth', 0.03), 120); }
function soundFestival(){ [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.22, 'triangle', 0.07), i * 130)); }
function soundError()   { playTone(160, 0.15, 'sawtooth', 0.04); }
