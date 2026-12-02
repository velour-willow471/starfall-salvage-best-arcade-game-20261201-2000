// Starfall Salvage — the things in the sky: the salvage drone, falling
// star-cores, meteors, power-ups, particles and the background starfield.
// Pure state and movement; drawing lives in render.js, rules in game.js.

import { WORLD, DRONE, FALLING, clamp } from './config.js';

export function makeDrone() {
  return {
    x: WORLD.width / 2,
    y: WORLD.height - 110,
    vx: 0,
    vy: 0,
    tilt: 0, // banking angle, -1..1
    hull: DRONE.hull,
    invulnerableUntil: 0,
    shieldUntil: 0,
    magnetUntil: 0,
    magnetRadius: 190,
    alive: true,
    thrust: 0, // 0..1 engine glow, for the renderer
  };
}

export function moveDrone(drone, input, dt, now) {
  const target = { x: drone.x, y: drone.y };
  if (input.mouseActive) {
    target.x = input.mouseX;
    target.y = input.mouseY;
  }
  if (input.left) drone.vx -= DRONE.accel * dt;
  if (input.right) drone.vx += DRONE.accel * dt;
  if (input.up) drone.vy -= DRONE.accel * dt;
  if (input.down) drone.vy += DRONE.accel * dt;
  if (!input.left && !input.right) {
    drone.vx -= Math.sign(drone.vx) * Math.min(Math.abs(drone.vx), DRONE.friction * dt);
  }
  if (!input.up && !input.down) {
    drone.vy -= Math.sign(drone.vy) * Math.min(Math.abs(drone.vy), DRONE.friction * dt);
  }
  if (input.mouseActive && !input.left && !input.right && !input.up && !input.down) {
    const dx = target.x - drone.x;
    const dy = target.y - drone.y;
    drone.vx = clamp(dx * 10, -DRONE.speed, DRONE.speed);
    drone.vy = clamp(dy * 10, -DRONE.speed, DRONE.speed);
  }
  const speed = Math.hypot(drone.vx, drone.vy);
  if (speed > DRONE.speed) {
    drone.vx = (drone.vx / speed) * DRONE.speed;
    drone.vy = (drone.vy / speed) * DRONE.speed;
  }
  drone.x = clamp(drone.x + drone.vx * dt, DRONE.width / 2 + 8, WORLD.width - DRONE.width / 2 - 8);
  drone.y = clamp(drone.y + drone.vy * dt, DRONE.minY, DRONE.maxY);
  drone.tilt = clamp(drone.vx / DRONE.speed, -1, 1);
  drone.thrust = clamp(Math.abs(drone.vx) / DRONE.speed + Math.abs(drone.vy) / DRONE.speed, 0.15, 1);
  return drone;
}

let nextFallingId = 1;

export function makeFalling(kind, x, y, vy, vx, radius) {
  return {
    id: nextFallingId++,
    kind, // 'core' | 'gold' | 'meteor' | 'shield' | 'magnet'
    x,
    y,
    vy,
    vx,
    radius,
    spin: 0,
    spinSpeed: 0,
    wobble: 0,
    wobbleSpeed: 0,
    bornAt: 0,
    dead: false,
  };
}

export function makeCore(x, y, vy, vx, gold) {
  const core = makeFalling(gold ? 'gold' : 'core', x, y, vy, vx, gold ? FALLING.goldRadius : FALLING.coreRadius);
  core.spinSpeed = 1.6;
  core.wobbleSpeed = 2.2;
  return core;
}

export function makeMeteor(x, y, vy, vx, radius, rng) {
  const meteor = makeFalling('meteor', x, y, vy, vx, radius);
  meteor.spinSpeed = rng.range(-2.4, 2.4);
  meteor.craters = [];
  const craters = rng.int(2, 4);
  for (let i = 0; i < craters; i++) {
    meteor.craters.push({ a: rng.range(0, Math.PI * 2), d: rng.range(0.1, 0.55), r: rng.range(0.14, 0.3) });
  }
  return meteor;
}

export function makePowerUp(kind, x, y, vy, vx) {
  const power = makeFalling(kind, x, y, vy, vx, FALLING.powerRadius);
  power.spinSpeed = 2.0;
  power.wobbleSpeed = 3.0;
  return power;
}

export function updateFalling(item, dt, magnet, drone) {
  item.spin += item.spinSpeed * dt;
  item.wobble += item.wobbleSpeed * dt;
  if (magnet && (item.kind === 'core' || item.kind === 'gold')) {
    const dx = drone.x - item.x;
    const dy = drone.y - item.y;
    const dist = Math.hypot(dx, dy);
    if (dist < drone.magnetRadius && dist > 1) {
      const pull = 560 * (1 - dist / drone.magnetRadius);
      item.vx += (dx / dist) * pull * dt;
      item.vy += (dy / dist) * pull * dt;
    }
  }
  item.x += item.vx * dt + Math.sin(item.wobble) * 12 * dt;
  item.y += item.vy * dt;
  return item;
}

// A burst of sparks when something is caught, smashed or lost.
export function makeBurst(x, y, color, count, speed) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const v = speed * (0.4 + Math.random() * 0.8);
    parts.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 40,
      life: 0.55 + Math.random() * 0.4,
      age: 0,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
  return parts;
}

export function updateParticles(parts, dt) {
  for (const p of parts) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.vx *= 1 - 1.4 * dt;
  }
  return parts.filter((p) => p.age < p.life);
}

export function makePopup(x, y, text, color) {
  return { x, y, text, color, age: 0, life: 0.9 };
}

export function updatePopups(popups, dt) {
  for (const p of popups) {
    p.age += dt;
    p.y -= 44 * dt;
  }
  return popups.filter((p) => p.age < p.life);
}

export function makeStarfield(rng, count) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rng.range(0, WORLD.width),
      y: rng.range(0, WORLD.height),
      size: rng.range(0.6, 2.2),
      twinkle: rng.range(0.4, 2.4),
      phase: rng.range(0, Math.PI * 2),
      warm: rng.chance(0.22),
    });
  }
  return stars;
}
