// Starfall Salvage — the wave director: what falls, how fast, how often.
// Difficulty climbs with the wave; the director only decides spawns.

import { WORLD, FALLING, WAVES } from './config.js';

export function makeDirector(rng) {
  return {
    rng,
    wave: 1,
    spawnTimer: 0.6,
    coresCaughtThisWave: 0,
    coresToClear: WAVES.coresToClear(1),
    bannerUntil: 0,
    bannerText: '',
  };
}

export function waveFallSpeed(wave, rng) {
  const base = Math.min(
    FALLING.maxFallSpeed,
    FALLING.baseFallSpeed + (wave - 1) * FALLING.fallSpeedPerWave,
  );
  return base * rng.range(0.85, 1.25);
}

export function spawnOne(director) {
  const { rng, wave } = director;
  const x = rng.range(30, WORLD.width - 30);
  const y = -24;
  const vy = waveFallSpeed(wave, rng);
  const vx = rng.range(-FALLING.driftMax, FALLING.driftMax);
  const roll = rng.next();
  if (roll < WAVES.powerChance) {
    return { kind: rng.chance(0.5) ? 'shield' : 'magnet', x, y, vy, vx };
  }
  if (roll < WAVES.powerChance + WAVES.goldChance) {
    return { kind: 'gold', x, y, vy, vx };
  }
  if (rng.chance(WAVES.meteorChance(wave))) {
    return {
      kind: 'meteor',
      x, y, vy, vx,
      radius: rng.range(FALLING.meteorMinRadius, FALLING.meteorMaxRadius),
    };
  }
  return { kind: 'core', x, y, vy, vx };
}

export function directorTick(director, dt, spawn) {
  director.spawnTimer -= dt;
  if (director.spawnTimer <= 0) {
    director.spawnTimer = WAVES.spawnInterval(director.wave) * director.rng.range(0.8, 1.2);
    spawn(spawnOne(director));
  }
}

export function noteCoreCaught(director) {
  director.coresCaughtThisWave += 1;
  if (director.coresCaughtThisWave >= director.coresToClear) {
    director.wave += 1;
    director.coresCaughtThisWave = 0;
    director.coresToClear = WAVES.coresToClear(director.wave);
    director.bannerText = `WAVE ${director.wave}`;
    return true; // wave cleared
  }
  return false;
}

export function waveProgress(director) {
  return director.coresCaughtThisWave / director.coresToClear;
}
