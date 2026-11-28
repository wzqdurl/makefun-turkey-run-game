// Gobble & Go — deterministic screenshot states for ?shot=.
// start: the title screen. play: mid-run in the cornfield, HUD up.
// chase: the farmer right behind the turkey. end: the caught screen.
// The playtest and the screenshot runner use these; the game never reads
// them during normal play.

import { GROUND_Y, TURKEY_X } from './config.js';

export function applyShot(game, shot) {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 7);
  if (shot === 'start') {
    game.state = 'title';
    game.time = 1.2;
  } else if (shot === 'play') {
    game.start(seed);
    game.distance = 950;
    game.score = 1240;
    game.corn = 14;
    game.speed = 520;
    game.scroll = 950 * 34;
    game.time = 6;
    // A busy, readable mid-run frame: corn arc, fence, fox, farmer mid-chase.
    game.world.items = [
      { kind: 'pickup', type: 'corn', x: 560, y: GROUND_Y - 120, w: 34, h: 44, taken: false },
      { kind: 'pickup', type: 'corn', x: 606, y: GROUND_Y - 170, w: 34, h: 44, taken: false },
      { kind: 'pickup', type: 'corn', x: 652, y: GROUND_Y - 120, w: 34, h: 44, taken: false },
      { kind: 'obstacle', type: 'fence', x: 820, y: GROUND_Y, w: 46, h: 78, passed: false, hit: false, seed: 1 },
      { kind: 'obstacle', type: 'fox', x: 1020, y: GROUND_Y, w: 96, h: 58, passed: false, hit: false, seed: 2 },
      { kind: 'haystack', type: 'haystack', x: 1160, y: GROUND_Y, w: 104, h: 78 },
    ];
    game.world.spawnCursor = 1400;
    game.turkey.y = GROUND_Y - 64 - 130;
    game.turkey.vy = -200;
    game.turkey.onGround = false;
    game.turkey.jumps = 1;
    game.farmerGap = 210;
    game.update(0.016);
    game.bannerTimer = 0;
    game.hud.popups = game.hud.popups.filter((p) => !p.text.includes('NEW STAGE'));
    game.score = 1240;
    game.corn = 14;
    game.state = 'running';
    window.__shotReady = true;
  } else if (shot === 'chase') {
    game.start(seed);
    game.distance = 1950;
    game.score = 2680;
    game.corn = 27;
    game.hearts = 1;
    game.speed = 640;
    game.scroll = 1950 * 34;
    game.time = 9;
    game.world.items = [
      { kind: 'obstacle', type: 'oven', x: 780, y: GROUND_Y, w: 110, h: 96, passed: false, hit: false, seed: 3 },
      { kind: 'obstacle', type: 'knife', x: 1000, y: GROUND_Y, w: 34, h: 130, passed: false, hit: false, seed: 4 },
      { kind: 'pickup', type: 'feather', x: 620, y: GROUND_Y - 170, w: 40, h: 40, taken: false },
    ];
    game.world.spawnCursor = 1400;
    game.farmerGap = 58;
    game.update(0.016);
    game.bannerTimer = 0;
    game.hud.popups = game.hud.popups.filter((p) => !p.text.includes('NEW STAGE'));
    game.score = 2680;
    game.corn = 27;
    game.state = 'running';
    window.__shotReady = true;
  } else if (shot === 'end') {
    game.start(seed);
    game.distance = 1420;
    game.score = 1875;
    game.corn = 19;
    game.hearts = 0;
    game.endRun('caught');
    game.time = 3;
    window.__shotReady = true;
  }
  if (shot === 'start') window.__shotReady = true;
}

export function shotFromUrl() {
  return new URLSearchParams(location.search).get('shot');
}

export { TURKEY_X };
