// Gobble & Go — the parallax farm: sky, sun, hills, barn, fences and dirt.
// Three acts, three palettes; the background cross-fades as the run goes on.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';
import { drawHaystack, drawObstacle, drawPickup, drawTurkey, drawFarmer, drawFox } from './sprites.js';

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

export class Renderer {
  constructor() {
    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({ x: Math.random() * VIEW_W, y: 36 + Math.random() * 88, s: 0.6 + Math.random() * 0.9, v: 8 + Math.random() * 14 });
    }
    this.trees = [];
    for (let i = 0; i < 12; i++) {
      this.trees.push({ x: i * 130 + Math.random() * 60, h: 70 + Math.random() * 60 });
    }
  }

  drawSky(ctx, stage, nextStage, blend, t) {
    const top = lerpColor(stage.skyTop, nextStage ? nextStage.skyTop : stage.skyTop, blend);
    const mid = lerpColor(stage.skyMid, nextStage ? nextStage.skyMid : stage.skyMid, blend);
    const bot = lerpColor(stage.skyBot, nextStage ? nextStage.skyBot : stage.skyBot, blend);
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, top);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 4);

    // Low autumn sun (or dusk moon in the kitchen act).
    ctx.fillStyle = stage.sun;
    ctx.beginPath();
    ctx.arc(1060, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1060, 110, 62, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,250,240,0.85)';
    for (const c of this.clouds) {
      const cx = ((c.x + t * c.v) % (VIEW_W + 200)) - 100;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, 52 * c.s, 18 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34 * c.s, c.y + 6, 36 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 36 * c.s, c.y + 7, 32 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawHills(ctx, stage, nextStage, blend, scroll) {
    const far = lerpColor(stage.hillFar, nextStage ? nextStage.hillFar : stage.hillFar, blend);
    const near = lerpColor(stage.hillNear, nextStage ? nextStage.hillNear : stage.hillNear, blend);
    ctx.fillStyle = far;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + scroll * 0.12) * 0.004) * 46);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // The barn on the far hill, and a silo beside it.
    const barnX = VIEW_W - 260 - ((scroll * 0.12) % 1600);
    ctx.fillStyle = '#7d2a20';
    ctx.fillRect(barnX, GROUND_Y - 168, 150, 92);
    ctx.fillStyle = '#5d1f16';
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 168);
    ctx.lineTo(barnX + 75, GROUND_Y - 214);
    ctx.lineTo(barnX + 162, GROUND_Y - 168);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4d35e';
    ctx.fillRect(barnX + 60, GROUND_Y - 118, 30, 42);
    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(barnX + 170, GROUND_Y - 190, 44, 114);
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.ellipse(barnX + 192, GROUND_Y - 190, 22, 12, 0, Math.PI, 0);
    ctx.fill();

    // Near hill with trees.
    ctx.fillStyle = near;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 40) {
      ctx.lineTo(x, GROUND_Y - 34 - Math.sin((x + scroll * 0.3) * 0.006 + 2) * 22);
    }
    ctx.lineTo(VIEW_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    for (const tree of this.trees) {
      const tx = ((tree.x - scroll * 0.3) % (VIEW_W + 260) + VIEW_W + 260) % (VIEW_W + 260) - 130;
      const ty = GROUND_Y - 30 - Math.sin((tx + scroll * 0.3) * 0.006 + 2) * 22;
      ctx.fillStyle = '#4a2c14';
      ctx.fillRect(tx - 4, ty - tree.h * 0.5, 8, tree.h * 0.5);
      ctx.fillStyle = stage.id === 'kitchen' ? '#5a3a5e' : '#588157';
      ctx.beginPath();
      ctx.arc(tx, ty - tree.h * 0.62, tree.h * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = stage.id === 'cornfield' ? '#e9c46a' : '#a7c957';
      ctx.beginPath();
      ctx.arc(tx - 14, ty - tree.h * 0.5, tree.h * 0.22, 0, Math.PI * 2);
      ctx.arc(tx + 14, ty - tree.h * 0.5, tree.h * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGround(ctx, stage, nextStage, blend, scroll, t) {
    const ground = lerpColor(stage.ground, nextStage ? nextStage.ground : stage.ground, blend);
    const grass = lerpColor(stage.grass, nextStage ? nextStage.grass : stage.grass, blend);
    ctx.fillStyle = ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = grass;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 16);
    // Fence posts whipping past on the grass strip.
    ctx.fillStyle = '#6b4226';
    const spacing = 190;
    const off = scroll % spacing;
    for (let x = -off; x < VIEW_W; x += spacing) {
      ctx.fillRect(x, GROUND_Y - 26, 7, 26);
      ctx.fillRect(x + 60, GROUND_Y - 26, 7, 26);
    }
    ctx.fillStyle = '#8b5e3c';
    for (let x = -off; x < VIEW_W; x += spacing) {
      ctx.fillRect(x - 8, GROUND_Y - 22, 84, 5);
    }
    // Dirt texture: pebbles and tufts scrolling by.
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let i = 0; i < 26; i++) {
      const px = ((i * 173 + 40 - scroll * 1.0) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
      const py = GROUND_Y + 30 + ((i * 67) % 70);
      ctx.beginPath();
      ctx.ellipse(px, py, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Speed lines when dashing.
    if (t.dashing) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const ly = 120 + ((i * 83 + Math.floor(t.time * 900)) % 480);
        const lx = VIEW_W - ((i * 211 + Math.floor(t.time * 1400)) % 500);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 90, ly);
        ctx.stroke();
      }
    }
  }

  drawItems(ctx, items, t) {
    for (const it of items) {
      if (it.kind === 'haystack') {
        drawHaystack(ctx, it.x + it.w / 2, it.y);
      } else if (it.kind === 'pickup' && !it.taken) {
        drawPickup(ctx, it.type, it.x + it.w / 2, it.y + it.h / 2, t.time + it.x * 0.001);
      } else if (it.kind === 'obstacle') {
        if (it.type === 'fox') {
          drawFox(ctx, it.x + it.w / 2, it.y - 4, { runPhase: t.time * 14 + it.seed });
        } else {
          drawObstacle(ctx, it.type, it.x, it.y, it.w, it.h, t.time + it.seed);
        }
      }
    }
  }

  drawActors(ctx, game, t) {
    const turkey = game.turkey;
    // Farmer, trailing behind by the gap meter, drawn smaller the further back.
    const farmerX = turkey.x - game.farmerGap;
    if (farmerX > -140) {
      const angry = Math.max(0, 1 - game.farmerGap / 340);
      drawFarmer(ctx, farmerX, GROUND_Y - 8, { runPhase: t.time * 13, angry });
    }
    // The turkey, with squash, stretch and a dash streak.
    if (turkey.dashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      drawTurkey(ctx, turkey.x - 46, turkey.y, { scale: 0.96, runPhase: t.time * 22, dashing: true });
      ctx.restore();
    }
    const blink = Math.floor(t.time * 2.4) % 5 === 0;
    drawTurkey(ctx, turkey.x, turkey.y, {
      runPhase: t.time * (game.speed / 34),
      sliding: turkey.sliding,
      dashing: turkey.dashTimer > 0,
      hidden: turkey.hidden,
      blink,
      tilt: turkey.vy > 300 ? 0.14 : turkey.vy < -300 ? -0.1 : 0,
    });
  }
}
