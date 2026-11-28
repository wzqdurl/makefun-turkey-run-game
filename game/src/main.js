// Gobble & Go — bootstrap: canvas scaling, input wiring, the loop.
// The canvas is fixed at 1280x720 internally and letterboxed to the window,
// so the game looks the same on a phone and on a desktop.

import { Game } from './game.js';
import { Input } from './input.js';
import { VIEW_H, VIEW_W } from './config.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const input = new Input(canvas, {
  jump: () => game.jump(),
  slide: () => game.slide(),
  dash: () => game.dash(),
  hide: () => game.hide(),
  confirm: () => {
    if (game.state === 'title' || game.state === 'caught' || game.state === 'escaped') game.start();
    else if (game.state === 'paused') game.togglePause();
  },
  pause: () => game.togglePause(),
  mute: () => {
    game.toggleMute();
    document.getElementById('btn-mute').textContent = game.sounds.muted ? 'Sound: Off' : 'Sound: On';
  },
  isMenuOpen: () => game.state === 'title' || game.state === 'caught' || game.state === 'escaped',
});

document.getElementById('btn-start').addEventListener('click', () => game.start());
document.getElementById('btn-restart').addEventListener('click', () => game.start());
document.getElementById('btn-pause').addEventListener('click', () => game.togglePause());
document.getElementById('btn-mute').addEventListener('click', () => {
  game.toggleMute();
  document.getElementById('btn-mute').textContent = game.sounds.muted ? 'Sound: Off' : 'Sound: On';
});

const shot = shotFromUrl();
if (shot) {
  // Screenshot states are frozen frames: apply the state and draw it once,
  // without starting the loop, so nothing moves between setup and capture.
  applyShot(game, shot);
  game.draw();
} else {
  game.run();
}

export { game, input };
