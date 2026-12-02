// Starfall Salvage — tuning numbers and tiny math helpers.
// Every value here was chosen for this game in this session.

export const WORLD = {
  width: 960,
  height: 640,
  groundY: 596, // the ridge line the drone may not cross
  topHud: 64, // falling objects spawn above the playfield, HUD lives here
};

export const DRONE = {
  width: 52,
  height: 30,
  speed: 430, // px per second
  accel: 2600,
  friction: 2200,
  minY: 120,
  maxY: WORLD.groundY - 26,
  hull: 3, // hull credits (lives)
  invulnerableSeconds: 1.6,
  magnetSeconds: 8,
  shieldSeconds: 12,
};

export const FALLING = {
  coreRadius: 13,
  goldRadius: 15,
  meteorMinRadius: 13,
  meteorMaxRadius: 24,
  powerRadius: 14,
  baseFallSpeed: 120,
  fallSpeedPerWave: 16,
  maxFallSpeed: 420,
  driftMax: 46,
};

export const SCORING = {
  core: 10,
  goldCore: 50,
  waveClearBonus: 100,
  comboStep: 8, // every 8 catches in a row raises the multiplier
  maxMultiplier: 5,
};

export const WAVES = {
  coresToClear: (wave) => 10 + wave * 2, // cores caught before the wave clears
  spawnInterval: (wave) => Math.max(0.42, 1.05 - wave * 0.07), // seconds
  meteorChance: (wave) => Math.min(0.46, 0.16 + wave * 0.035),
  goldChance: 0.09,
  powerChance: 0.05,
};

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function distanceSquared(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}
