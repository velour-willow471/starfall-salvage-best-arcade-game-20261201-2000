// Starfall Salvage — deterministic screenshot scenes behind `?shot=`.
// Each scene builds a fixed game state from a seed so the screenshots are
// real renders of the game's own code, repeatable shot after shot.

import { WORLD } from './config.js';
import { createGame, startGame, updateGame } from './game.js';
import { makeCore, makeMeteor } from './entities.js';
import { spawnOne } from './waves.js';

export function sceneFor(query, rng) {
  const shot = query.get('shot') || 'play';
  const game = createGame(rng);
  game.state = 'playing';
  const now = 12.0;

  if (shot === 'title') {
    game.state = 'title';
    game.best = 1240;
    return { game, now };
  }

  startGame(game, now);
  // Drive the game a little so the sky is alive and things are falling.
  const input = { left: false, right: false, up: false, down: false, mouseActive: false, mouseX: 0, mouseY: 0 };
  for (let i = 0; i < 90; i++) updateGame(game, input, 1 / 60, now + i / 60);

  if (shot === 'wave') {
    game.director.wave = 3;
    game.score = 860;
    game.combo = 9;
    game.director.coresCaughtThisWave = 4;
    game.bannerUntil = now + 99;
    game.bannerText = 'WAVE 3';
    game.drone.x = WORLD.width * 0.62;
    game.drone.y = WORLD.height - 150;
    game.drone.shieldUntil = now + 6;
    seedSky(game, rng, 8, 3);
    game.time = now;
    return { game, now };
  }

  if (shot === 'end') {
    game.score = 1470;
    game.director.wave = 4;
    game.coresCaught = 41;
    game.bestCombo = 12;
    game.meteorsDodged = 17;
    game.drone.hull = 0;
    game.drone.alive = false;
    game.state = 'gameover';
    game.best = 1470;
    seedSky(game, rng, 5, 2);
    game.time = now;
    return { game, now };
  }

  // Default 'play': mid-wave action, combo running, magnet on.
  game.score = 430;
  game.combo = 8;
  game.director.coresCaughtThisWave = 6;
  game.drone.x = WORLD.width * 0.42;
  game.drone.y = WORLD.height - 130;
  game.drone.magnetUntil = now + 5;
  seedSky(game, rng, 7, 2);
  game.time = now;
  return { game, now };
}

function seedSky(game, rng, cores, meteors) {
  game.falling = [];
  for (let i = 0; i < cores; i++) {
    const plan = spawnOne(game.director);
    const core = makeCore(
      rng.range(60, WORLD.width - 60),
      rng.range(90, 420),
      plan.vy, plan.vx, i === 0,
    );
    core.bornAt = 0;
    game.falling.push(core);
  }
  for (let i = 0; i < meteors; i++) {
    const meteor = makeMeteor(
      rng.range(80, WORLD.width - 80),
      rng.range(80, 320),
      150, rng.range(-30, 30),
      rng.range(14, 22), rng,
    );
    meteor.bornAt = 0;
    game.falling.push(meteor);
  }
}
