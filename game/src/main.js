// Starfall Salvage — boot, the frame loop, screen wiring and event sounds.
// The only file that touches the DOM; the rules live in game.js.

import { WORLD } from './config.js';
import { makeRandom } from './random.js';
import { createGame, startGame, updateGame } from './game.js';
import { render } from './render.js';
import { makeInput, attachInput } from './input.js';
import { makeAudio } from './audio.js';
import { sceneFor } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = WORLD.width;
canvas.height = WORLD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7') || 7;
const rng = makeRandom(seed);
const audio = makeAudio();
const input = makeInput();
let game = createGame(rng);
let shotMode = params.has('shot');

if (shotMode) {
  const scene = sceneFor(params, rng);
  game = scene.game;
  render(ctx, game, scene.now);
  status.textContent = `Starfall Salvage screenshot scene ${params.get('shot')}: score ${game.score}, wave ${game.director.wave}.`;
} else {
  attachInput(input, canvas, onKey);
  let last = performance.now();
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    const now = game.time;
    if (game.state === 'playing') {
      updateGame(game, input, dt, now);
      drainEvents();
    }
    render(ctx, game, now);
    updateStatus();
    requestAnimationFrame(loop);
  };
  render(ctx, game, 0);
  requestAnimationFrame(loop);
}

function onKey(code) {
  audio.ensure();
  if (code === 'KeyM') {
    audio.muted = !audio.muted;
    return;
  }
  if (game.state === 'title' && (code === 'Enter' || code === 'Space' || code === 'MouseClick')) {
    audio.click();
    startGame(game, game.time);
    return;
  }
  if (game.state === 'gameover' && (code === 'KeyR' || code === 'Enter' || code === 'Space' || code === 'MouseClick')) {
    audio.click();
    startGame(game, game.time);
    return;
  }
  if (game.state === 'playing' && code === 'KeyP') {
    game.state = 'paused';
    return;
  }
  if (game.state === 'paused' && (code === 'KeyP' || code === 'Enter' || code === 'MouseClick')) {
    game.state = 'playing';
    return;
  }
}

function drainEvents() {
  for (const event of game.events) {
    if (event.type === 'catch') audio.catch(event.combo);
    else if (event.type === 'gold') audio.gold();
    else if (event.type === 'hit') audio.hit();
    else if (event.type === 'shieldBreak') audio.shieldBreak();
    else if (event.type === 'power') audio.power();
    else if (event.type === 'waveClear') audio.waveClear();
    else if (event.type === 'gameOver') audio.gameOver();
  }
  game.events.length = 0;
}

function updateStatus() {
  const g = game;
  let text = `Starfall Salvage. Score ${g.score}, wave ${g.director.wave}, hull ${g.drone.hull} of 3.`;
  if (g.state === 'title') text = 'Starfall Salvage. Press Enter to launch.';
  if (g.state === 'gameover') text = `Game over. Final score ${g.score}, wave ${g.director.wave}. Press R to fly again.`;
  if (g.state === 'paused') text = 'Paused. Press P to keep flying.';
  if (status.textContent !== text) status.textContent = text;
}
