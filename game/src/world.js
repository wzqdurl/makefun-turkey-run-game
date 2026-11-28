// Gobble & Go — the track ahead: what spawns, where, and what hits what.
// Screen-space scrolling: pieces sit at a screen x and slide left at the run
// speed. The spawner keeps laying pieces just past the right edge.

import { GROUND_Y, OBSTACLES, PICKUPS, VIEW_W, stageFor } from './config.js';
import { makeRng, pick, range } from './random.js';

export class World {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.items = []; // {kind:'obstacle'|'pickup'|'haystack', type, x, y, w, h, ...}
    this.spawnCursor = 950;
  }

  reset(seed) {
    this.rng = makeRng(seed);
    this.items = [];
    this.spawnCursor = 950;
  }

  update(dt, speed, distance) {
    const stage = stageFor(distance);
    for (const it of this.items) it.x -= speed * dt;
    // The spawn cursor lives in screen space too: it scrolls with the world.
    this.spawnCursor -= speed * dt;
    this.items = this.items.filter((it) => it.x + it.w > -260);
    while (this.spawnCursor < VIEW_W + 240) this.spawnPiece(stage);
  }

  spawnPiece(stage) {
    const rng = this.rng;
    const roll = rng();
    const gap = range(rng, stage.gapMin, stage.gapMax);
    const x = this.spawnCursor;
    if (roll < 0.12) {
      // A haystack to hide in — the farmer loses ground while you crouch.
      this.items.push({ kind: 'haystack', type: 'haystack', x, y: GROUND_Y, w: 104, h: 78 });
      this.spawnCursor = x + 260;
      return;
    }
    if (roll < 0.26) {
      // A corn trail arcing over the next gap — jump to collect it.
      const n = 3 + Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) {
        const px = x + i * 46;
        const arc = Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 110;
        this.items.push({
          kind: 'pickup',
          type: 'corn',
          x: px,
          y: GROUND_Y - 60 - arc,
          w: PICKUPS.corn.w,
          h: PICKUPS.corn.h,
          taken: false,
        });
      }
      this.spawnCursor = x + n * 46 + gap * 0.5;
      return;
    }
    if (roll < 0.32) {
      const type = rng() < 0.6 ? 'feather' : 'pie';
      this.items.push({
        kind: 'pickup',
        type,
        x,
        y: GROUND_Y - 150 - rng() * 80,
        w: PICKUPS[type].w,
        h: PICKUPS[type].h,
        taken: false,
      });
      this.spawnCursor = x + gap;
      return;
    }
    // An obstacle. Sometimes two close together so the player must choose.
    const type = pick(rng, stage.obstacles);
    const def = OBSTACLES[type];
    this.items.push({
      kind: 'obstacle',
      type,
      x,
      y: GROUND_Y,
      w: def.w,
      h: def.h,
      passed: false,
      hit: false,
      seed: rng() * 10,
    });
    this.spawnCursor = x + def.w + gap;
    if (rng() < 0.28 && type !== 'knife' && type !== 'oven') {
      const type2 = pick(rng, stage.obstacles);
      const def2 = OBSTACLES[type2];
      const x2 = this.spawnCursor + range(rng, 60, 140);
      this.items.push({
        kind: 'obstacle',
        type: type2,
        x: x2,
        y: GROUND_Y,
        w: def2.w,
        h: def2.h,
        passed: false,
        hit: false,
        seed: rng() * 10,
      });
      this.spawnCursor = x2 + def2.w + gap;
    }
  }

  // The turkey's hitbox, shrunk a little so near misses feel fair.
  static turkeyBox(turkey) {
    const w = turkey.sliding ? turkey.w + 6 : turkey.w - 22;
    const h = turkey.sliding ? 34 : turkey.h - 12;
    return { x: turkey.x - w / 2, y: turkey.y - h + 6, w, h };
  }

  static overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  static obstacleBox(item) {
    // Slide-under hazards only catch a standing turkey; the knife's blade
    // is the lower half of its swing.
    if (item.type === 'puddle' || item.type === 'gravy') {
      return { x: item.x + 8, y: item.y - 14, w: item.w - 16, h: 14 };
    }
    if (item.type === 'knife') {
      return { x: item.x + 6, y: item.y - item.h * 0.62, w: item.w - 12, h: item.h * 0.62 };
    }
    if (item.type === 'fox') {
      return { x: item.x + 10, y: item.y - item.h + 8, w: item.w - 20, h: item.h - 8 };
    }
    return { x: item.x + 6, y: item.y - item.h + 6, w: item.w - 12, h: item.h - 6 };
  }
}
