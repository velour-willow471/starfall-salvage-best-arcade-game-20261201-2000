// Starfall Salvage — everything the eye sees: the night sky, the ridge,
// the drone, the falling things, the HUD and the screens. Canvas 2D only.

import { WORLD, DRONE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, game, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#070b24');
  grad.addColorStop(0.55, '#0e1a3d');
  grad.addColorStop(0.85, '#173a4d');
  grad.addColorStop(1, '#0a1420');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Stars, twinkling.
  for (const star of game.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(star.phase));
    ctx.globalAlpha = a;
    ctx.fillStyle = star.warm ? '#ffe9b8' : '#cfe6ff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  // A big ringed planet hanging low on the left.
  const px = 130;
  const py = 132;
  const planet = ctx.createRadialGradient(px - 18, py - 18, 8, px, py, 66);
  planet.addColorStop(0, '#ffb37a');
  planet.addColorStop(0.6, '#c96b4a');
  planet.addColorStop(1, '#7a3a52');
  ctx.fillStyle = planet;
  ctx.beginPath();
  ctx.arc(px, py, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(px, py + 6, 92, 16, -0.28, 0, Math.PI * 2);
  ctx.stroke();

  // Distant ridge silhouettes.
  ctx.fillStyle = '#0d1f33';
  ctx.beginPath();
  ctx.moveTo(0, WORLD.groundY - 64);
  for (let x = 0; x <= WORLD.width; x += 80) {
    ctx.lineTo(x, WORLD.groundY - 64 - 26 * Math.sin(x * 0.011 + 1.3) - 14 * Math.sin(x * 0.027));
  }
  ctx.lineTo(WORLD.width, WORLD.groundY);
  ctx.lineTo(0, WORLD.groundY);
  ctx.closePath();
  ctx.fill();

  // The salvage yard floor.
  const floor = ctx.createLinearGradient(0, WORLD.groundY, 0, WORLD.height);
  floor.addColorStop(0, '#12283a');
  floor.addColorStop(1, '#060a14');
  ctx.fillStyle = floor;
  ctx.fillRect(0, WORLD.groundY, WORLD.width, WORLD.height - WORLD.groundY);
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, WORLD.groundY);
  ctx.lineTo(WORLD.width, WORLD.groundY);
  ctx.stroke();
  // Landing lights on the floor.
  ctx.fillStyle = 'rgba(127, 231, 255, 0.5)';
  for (let x = 40; x < WORLD.width; x += 120) {
    ctx.fillRect(x, WORLD.groundY + 14, 26, 3);
  }
}

export function drawDrone(ctx, drone, now) {
  ctx.save();
  ctx.translate(drone.x, drone.y);
  if (now < drone.invulnerableUntil && Math.floor(now * 12) % 2 === 0) {
    ctx.globalAlpha = 0.35; // blinking while invulnerable
  }
  ctx.rotate(drone.tilt * 0.22);

  // Engine flame.
  const flame = 10 + drone.thrust * 16 + Math.sin(now * 40) * 3;
  const fg = ctx.createLinearGradient(0, 12, 0, 12 + flame);
  fg.addColorStop(0, '#ffe9a8');
  fg.addColorStop(0.5, '#ff9a3d');
  fg.addColorStop(1, 'rgba(255, 80, 40, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-9, 12);
  ctx.lineTo(0, 12 + flame);
  ctx.lineTo(9, 12);
  ctx.closePath();
  ctx.fill();

  // Cargo claw arms.
  ctx.strokeStyle = '#9fb4d8';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.lineTo(-26, 16);
  ctx.moveTo(16, 4);
  ctx.lineTo(26, 16);
  ctx.stroke();

  // Hull.
  const hg = ctx.createLinearGradient(0, -16, 0, 14);
  hg.addColorStop(0, '#dfe9ff');
  hg.addColorStop(0.5, '#7fa8d8');
  hg.addColorStop(1, '#3a5a8a');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(22, -2);
  ctx.lineTo(26, 8);
  ctx.lineTo(12, 14);
  ctx.lineTo(-12, 14);
  ctx.lineTo(-26, 8);
  ctx.lineTo(-22, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#233a5e';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Cockpit glass.
  ctx.fillStyle = '#8ef2ff';
  ctx.beginPath();
  ctx.ellipse(0, -4, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(-2.5, -6, 2.5, 1.8, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Shield ring.
  if (now < drone.shieldUntil) {
    ctx.strokeStyle = 'rgba(138, 216, 255, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 38 + Math.sin(now * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCore(ctx, item) {
  const gold = item.kind === 'gold';
  const r = item.radius;
  const glow = ctx.createRadialGradient(item.x, item.y, 1, item.x, item.y, r * 2.4);
  glow.addColorStop(0, gold ? 'rgba(255, 217, 74, 0.85)' : 'rgba(127, 231, 255, 0.85)');
  glow.addColorStop(1, 'rgba(127, 231, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(item.x, item.y, r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createRadialGradient(item.x - r * 0.3, item.y - r * 0.3, 1, item.x, item.y, r);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.45, gold ? '#ffd94a' : '#7fe7ff');
  body.addColorStop(1, gold ? '#b8860b' : '#1d7fa8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(item.x, item.y, r, 0, Math.PI * 2);
  ctx.fill();
  // Four-point star glint, spinning.
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, 0);
  ctx.lineTo(r * 0.55, 0);
  ctx.moveTo(0, -r * 0.55);
  ctx.lineTo(0, r * 0.55);
  ctx.stroke();
  ctx.restore();
}

function drawMeteor(ctx, item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin);
  const r = item.radius;
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.15);
  g.addColorStop(0, '#8a6a52');
  g.addColorStop(0.6, '#5d4030');
  g.addColorStop(1, '#2e1c14');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.86 + 0.14 * Math.sin(i * 2.7 + 1));
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  // Hot rim on the leading edge.
  ctx.strokeStyle = 'rgba(255, 140, 60, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.95, 0.3, Math.PI - 0.3);
  ctx.stroke();
  // Craters.
  ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
  for (const c of item.craters || []) {
    ctx.beginPath();
    ctx.arc(Math.cos(c.a) * c.d * r, Math.sin(c.a) * c.d * r, c.r * r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPowerUp(ctx, item, now) {
  const shield = item.kind === 'shield';
  const color = shield ? '#8ad8ff' : '#ff9df5';
  ctx.save();
  ctx.translate(item.x, item.y);
  const pulse = 1 + Math.sin(now * 6) * 0.08;
  ctx.scale(pulse, pulse);
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 34);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0b1020';
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(shield ? 'S' : 'M', 0, 1);
  ctx.restore();
}

export function drawFalling(ctx, game, now) {
  for (const item of game.falling) {
    if (item.kind === 'core' || item.kind === 'gold') drawCore(ctx, item);
    else if (item.kind === 'meteor') drawMeteor(ctx, item);
    else drawPowerUp(ctx, item, now);
  }
}

export function drawParticles(ctx, game) {
  for (const p of game.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 - p.age / p.life * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawPopups(ctx, game) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of game.popups) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}

function drawHullIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#ff8a7a' : 'rgba(255,255,255,0.18)';
  ctx.strokeStyle = filled ? '#ffd0c8' : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(7, 2);
  ctx.lineTo(4, 6);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-7, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, game) {
  // Top bar.
  ctx.fillStyle = 'rgba(5, 10, 26, 0.55)';
  ctx.fillRect(0, 0, WORLD.width, 56);
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(WORLD.width, 56);
  ctx.stroke();

  // Hull credits, top-left corner.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('HULL', 18, 16);
  for (let i = 0; i < DRONE.hull; i++) {
    drawHullIcon(ctx, 28 + i * 24, 38, i < game.drone.hull);
  }

  // Score, top centre.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('SCORE', WORLD.width / 2, 14);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(String(game.score), WORLD.width / 2, 38);
  if (game.multiplier > 1) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`COMBO x${game.multiplier}`, WORLD.width / 2 + 118, 38);
  }

  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('WAVE', WORLD.width - 18, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(String(game.director.wave), WORLD.width - 18, 38);
  // Wave progress: cores caught toward the clear.
  const prog = game.director.coresCaughtThisWave / game.director.coresToClear;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(WORLD.width - 118, 50, 100, 4);
  ctx.fillStyle = '#9dff8a';
  ctx.fillRect(WORLD.width - 118, 50, 100 * prog, 4);

  // Active power-up badges, under the hull.
  let badgeY = 68;
  const now = game.time;
  ctx.textAlign = 'left';
  if (now < game.drone.shieldUntil) {
    ctx.fillStyle = 'rgba(138, 216, 255, 0.9)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`SHIELD ${Math.ceil(game.drone.shieldUntil - now)}s`, 18, badgeY);
    badgeY += 18;
  }
  if (now < game.drone.magnetUntil) {
    ctx.fillStyle = 'rgba(255, 157, 245, 0.9)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(`MAGNET ${Math.ceil(game.drone.magnetUntil - now)}s`, 18, badgeY);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6, 12, 30, 0.82)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(4, 8, 22, 0.45)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  panel(ctx, WORLD.width / 2 - 330, 118, 660, 400);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('A  N E O N  A R C A D E  G A M E', WORLD.width / 2, 158);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.fillText('STARFALL SALVAGE', WORLD.width / 2, 214);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Catch the falling star-cores. Dodge the meteors.', WORLD.width / 2, 252);
  ctx.fillStyle = '#cfe0f5';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Move:  ← → ↑ ↓  or  WASD  —  or steer with the mouse', WORLD.width / 2, 300);
  ctx.fillText('Gold cores are worth 50 · S shields you · M pulls cores in', WORLD.width / 2, 326);
  ctx.fillText('Chain catches to raise your combo multiplier · P pauses · M mutes', WORLD.width / 2, 352);
  ctx.fillStyle = '#9dff8a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Press ENTER or CLICK to launch', WORLD.width / 2, 408);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('3 hull credits · clear each wave by catching its cores', WORLD.width / 2, 448);
  if (game.best > 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`BEST SCORE ${game.best}`, WORLD.width / 2, 484);
  }
}

export function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(4, 8, 22, 0.55)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  panel(ctx, WORLD.width / 2 - 200, 240, 400, 130);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('PAUSED', WORLD.width / 2, 286);
  ctx.fillStyle = '#cfe0f5';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Press P or click to keep flying', WORLD.width / 2, 326);
}

export function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(10, 4, 8, 0.55)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  panel(ctx, WORLD.width / 2 - 300, 130, 600, 380);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff8a7a';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText('GAME OVER', WORLD.width / 2, 188);
  ctx.fillStyle = '#9fb4d8';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', WORLD.width / 2, 232);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(String(game.score), WORLD.width / 2, 288);
  ctx.fillStyle = '#cfe0f5';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText(
    `Wave ${game.director.wave}  ·  ${game.coresCaught} cores caught  ·  best combo x${Math.max(1, game.bestCombo)}`,
    WORLD.width / 2,
    340,
  );
  ctx.fillText(`${game.meteorsDodged} meteors dodged`, WORLD.width / 2, 368);
  if (game.score >= game.best && game.score > 0) {
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('★ NEW BEST SCORE ★', WORLD.width / 2, 404);
  }
  ctx.fillStyle = '#9dff8a';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Press R or CLICK to fly again', WORLD.width / 2, 452);
}

export function drawBanner(ctx, game, now) {
  if (now >= game.bannerUntil) return;
  const alpha = Math.min(1, (game.bannerUntil - now) / 0.5);
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.fillText(game.bannerText, WORLD.width / 2, 200);
  ctx.globalAlpha = 1;
}

export function render(ctx, game, now) {
  ctx.save();
  if (game.shake > 0) {
    const mag = game.shake * 14;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawSky(ctx, game, now);
  drawFalling(ctx, game, now);
  if (game.state !== 'gameover') drawDrone(ctx, game.drone, now);
  drawParticles(ctx, game);
  drawPopups(ctx, game);
  drawHud(ctx, game);
  if (game.state === 'playing' || game.state === 'paused') drawBanner(ctx, game, now);
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'paused') drawPaused(ctx, game);
  if (game.state === 'gameover') drawGameOver(ctx, game);
  ctx.restore();
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255, 60, 40, ${game.flash * 0.55})`;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }
}
