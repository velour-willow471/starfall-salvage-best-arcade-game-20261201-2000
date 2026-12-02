// Starfall Salvage — the rules: scoring, combos, hull, waves, game over.
// Pure logic (no DOM, no audio): main.js drains game.events to play sounds.

import { WORLD, DRONE, SCORING } from './config.js';
import {
  makeDrone, moveDrone, makeCore, makeMeteor, makePowerUp,
  updateFalling, makeBurst, makePopup, updateParticles, updatePopups,
  makeStarfield,
} from './entities.js';
import { makeDirector, directorTick, spawnOne, noteCoreCaught, waveProgress } from './waves.js';

export function createGame(rng) {
  const director = makeDirector(rng);
  return {
    rng,
    state: 'title', // 'title' | 'playing' | 'paused' | 'gameover'
    time: 0,
    score: 0,
    bestCombo: 0,
    combo: 0,
    multiplier: 1,
    coresCaught: 0,
    meteorsDodged: 0,
    drone: makeDrone(),
    falling: [],
    particles: [],
    popups: [],
    stars: makeStarfield(rng, 130),
    director,
    events: [],
    shake: 0,
    flash: 0,
    bannerUntil: 0,
    bannerText: 'WAVE 1',
    best: 0,
  };
}

export function startGame(game, now) {
  game.state = 'playing';
  game.time = 0;
  game.score = 0;
  game.combo = 0;
  game.multiplier = 1;
  game.bestCombo = 0;
  game.coresCaught = 0;
  game.meteorsDodged = 0;
  game.drone = makeDrone();
  game.falling = [];
  game.particles = [];
  game.popups = [];
  game.director = makeDirector(game.rng);
  game.events = [];
  game.shake = 0;
  game.flash = 0;
  game.bannerUntil = now + 2;
  game.bannerText = 'WAVE 1 — CATCH THE FALLING STAR-CORES';
  game.events.push({ type: 'start' });
}

export function multiplierFor(combo) {
  return Math.min(SCORING.maxMultiplier, 1 + Math.floor(combo / SCORING.comboStep));
}

function catchCore(game, item, now) {
  const gold = item.kind === 'gold';
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.multiplier = multiplierFor(game.combo);
  const points = (gold ? SCORING.goldCore : SCORING.core) * game.multiplier;
  game.score += points;
  game.coresCaught += 1;
  game.popups.push(makePopup(item.x, item.y - 10, `+${points}`, gold ? '#ffd94a' : '#7fe7ff'));
  game.particles.push(...makeBurst(item.x, item.y, gold ? '#ffd94a' : '#7fe7ff', gold ? 22 : 12, 190));
  game.events.push({ type: gold ? 'gold' : 'catch', combo: game.combo });
  const cleared = noteCoreCaught(game.director);
  if (cleared) {
    const bonus = SCORING.waveClearBonus * game.multiplier;
    game.score += bonus;
    game.popups.push(makePopup(game.drone.x, game.drone.y - 60, `WAVE CLEAR +${bonus}`, '#9dff8a'));
    game.bannerUntil = now + 2;
    game.bannerText = `WAVE ${game.director.wave}`;
    game.events.push({ type: 'waveClear', wave: game.director.wave });
  }
}

function hitMeteor(game, item, now) {
  const drone = game.drone;
  if (drone.shieldUntil > now) {
    drone.shieldUntil = 0;
    game.particles.push(...makeBurst(item.x, item.y, '#8ad8ff', 26, 260));
    game.popups.push(makePopup(item.x, item.y - 10, 'SHIELD DOWN', '#8ad8ff'));
    game.events.push({ type: 'shieldBreak' });
    return;
  }
  drone.hull -= 1;
  drone.invulnerableUntil = now + DRONE.invulnerableSeconds;
  game.combo = 0;
  game.multiplier = 1;
  game.shake = 0.45;
  game.flash = 0.35;
  game.particles.push(...makeBurst(drone.x, drone.y, '#ff6b5e', 30, 300));
  game.events.push({ type: 'hit', hull: drone.hull });
  if (drone.hull <= 0) {
    drone.alive = false;
    game.state = 'gameover';
    game.best = Math.max(game.best, game.score);
    game.particles.push(...makeBurst(drone.x, drone.y, '#ffb14a', 60, 380));
    game.events.push({ type: 'gameOver', score: game.score, wave: game.director.wave });
  }
}

function grabPowerUp(game, item, now) {
  if (item.kind === 'shield') {
    game.drone.shieldUntil = now + DRONE.shieldSeconds;
    game.popups.push(makePopup(item.x, item.y - 10, 'SHIELD!', '#8ad8ff'));
  } else {
    game.drone.magnetUntil = now + DRONE.magnetSeconds;
    game.popups.push(makePopup(item.x, item.y - 10, 'MAGNET!', '#ff9df5'));
  }
  game.particles.push(...makeBurst(item.x, item.y, '#c9a7ff', 16, 200));
  game.events.push({ type: 'power' });
}

export function spawnFromPlan(game, plan) {
  const rng = game.rng;
  if (plan.kind === 'core' || plan.kind === 'gold') {
    const core = makeCore(plan.x, plan.y, plan.vy, plan.vx, plan.kind === 'gold');
    core.bornAt = game.time;
    game.falling.push(core);
  } else if (plan.kind === 'meteor') {
    const meteor = makeMeteor(plan.x, plan.y, plan.vy, plan.vx, plan.radius, rng);
    meteor.bornAt = game.time;
    game.falling.push(meteor);
  } else {
    const power = makePowerUp(plan.kind, plan.x, plan.y, plan.vy, plan.vx);
    power.bornAt = game.time;
    game.falling.push(power);
  }
}

export function updateGame(game, input, dt, now) {
  if (game.state !== 'playing') return;
  game.time += dt;
  game.shake = Math.max(0, game.shake - dt);
  game.flash = Math.max(0, game.flash - dt);

  directorTick(game.director, dt, (plan) => spawnFromPlan(game, plan));
  moveDrone(game.drone, input, dt, now);

  const drone = game.drone;
  const magnet = drone.magnetUntil > now;
  const catchR = 30;
  for (const item of game.falling) {
    updateFalling(item, dt, magnet, drone);
    const dx = item.x - drone.x;
    const dy = item.y - drone.y;
    const hitR = catchR + item.radius;
    if (!item.dead && dx * dx + dy * dy < hitR * hitR) {
      item.dead = true;
      if (item.kind === 'meteor') {
        if (now >= drone.invulnerableUntil) hitMeteor(game, item, now);
      } else if (item.kind === 'core' || item.kind === 'gold') {
        catchCore(game, item, now);
      } else {
        grabPowerUp(game, item, now);
      }
    } else if (!item.dead && item.y > WORLD.groundY + 30) {
      item.dead = true;
      if (item.kind === 'core' || item.kind === 'gold') {
        if (game.combo > 0) {
          game.popups.push(makePopup(item.x, WORLD.groundY - 20, 'DROPPED', '#9aa7c7'));
        }
        game.combo = 0;
        game.multiplier = 1;
      } else if (item.kind === 'meteor') {
        game.meteorsDodged += 1;
      }
    }
  }
  game.falling = game.falling.filter((f) => !f.dead);
  game.particles = updateParticles(game.particles, dt);
  game.popups = updatePopups(game.popups, dt);
  for (const star of game.stars) {
    star.phase += dt * star.twinkle;
  }
}

export function gameOverStats(game) {
  return {
    score: game.score,
    wave: game.director.wave,
    coresCaught: game.coresCaught,
    bestCombo: game.bestCombo,
    meteorsDodged: game.meteorsDodged,
  };
}

export { waveProgress };
