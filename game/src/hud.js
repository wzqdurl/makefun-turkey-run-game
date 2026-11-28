// Gobble & Go — the HUD and the screens: title, pause, caught, escaped.
// Canvas-drawn so the screenshots show the real game; DOM buttons mirror the
// same actions for keyboard-free players and screen readers.

import { VIEW_W, VIEW_H, GROUND_Y, TURKEY } from './config.js';

export class Hud {
  constructor() {
    this.popups = []; // floating "+10" score popups: {x, y, text, life, color}
  }

  popup(x, y, text, color = '#fff') {
    this.popups.push({ x, y, text, life: 1, color });
  }

  update(dt) {
    for (const p of this.popups) {
      p.y -= 46 * dt;
      p.life -= dt * 0.9;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
  }

  drawBar(ctx, x, y, w, h, frac, fill, label) {
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.beginPath();
    ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 8);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(0, w * frac), h, 6);
    ctx.fill();
    if (label) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + 8, y + h / 2 + 0.5);
    }
  }

  drawHud(ctx, game) {
    const pad = 18;
    // Top-left: score panel.
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.beginPath();
    ctx.roundRect(pad, pad, 320, 104, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(String(Math.floor(game.score)).padStart(6, '0'), pad + 16, pad + 38);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`DIST ${Math.floor(game.distance)} m  ·  CORN ${game.corn}`, pad + 16, pad + 66);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(game.stage.name, pad + 16, pad + 90);

    // Top-right: hearts (drawn, not emoji) and dash charges.
    let hx = VIEW_W - pad - 34;
    for (let i = 0; i < TURKEY.maxHearts; i++) {
      ctx.save();
      ctx.translate(hx, pad + 18);
      ctx.scale(1.15, 1.15);
      ctx.fillStyle = i < game.hearts ? '#e63946' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-12, -4, -7, -14, 0, -7);
      ctx.bezierCurveTo(7, -14, 12, -4, 0, 8);
      ctx.fill();
      ctx.restore();
      hx -= 40;
    }
    ctx.textAlign = 'right';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#ffe66d';
    ctx.fillText('DASH', VIEW_W - pad - 52, pad + 62);
    // Dash charges as drawn diamonds — two slots, filled or empty.
    for (let i = 0; i < 2; i++) {
      const dx = VIEW_W - pad - 38 + i * 22;
      const dy = pad + 57;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = i < game.dashCharges ? '#ffe66d' : 'rgba(255,255,255,0.25)';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
    }

    // Farmer proximity meter — the chase, always visible.
    const my = 140;
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.beginPath();
    ctx.roundRect(pad, my, 300, 30, 10);
    ctx.fill();
    const danger = 1 - game.farmerGap / 340;
    this.drawBar(ctx, pad + 6, my + 6, 288, 18, danger, danger > 0.66 ? '#e63946' : danger > 0.33 ? '#f4845f' : '#7fb069', 'FARMER');
    if (danger > 0.66) {
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('HE IS RIGHT BEHIND YOU!', pad + 6, my + 52);
    }

    // Stage banner, fading in when the act changes.
    if (game.bannerTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, game.bannerTimer);
      ctx.fillStyle = 'rgba(20,12,6,0.6)';
      ctx.fillRect(0, 250, VIEW_W, 96);
      ctx.fillStyle = '#ffe66d';
      ctx.font = 'bold 44px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(game.stage.name, VIEW_W / 2, 296);
      ctx.fillStyle = '#fff';
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(game.stage.sub, VIEW_W / 2, 330);
      ctx.restore();
    }

    // Hiding hint.
    if (game.nearHaystack && !game.turkey.hidden) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Press H or ↓ to HIDE in the haystack!', VIEW_W / 2, GROUND_Y - 190);
    }
    if (game.turkey.hidden) {
      ctx.fillStyle = '#ffe66d';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN! The farmer runs straight past…', VIEW_W / 2, GROUND_Y - 190);
    }

    // Floating score popups.
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  drawTitle(ctx, game, t) {
    ctx.fillStyle = 'rgba(30,14,4,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Big title with a bobbing turkey silhouette.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText('GOBBLE & GO', VIEW_W / 2, 150);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('THE GREAT TURKEY ESCAPE', VIEW_W / 2, 196);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('Thanksgiving is coming. The farmer is sharpening the knife.', VIEW_W / 2, 232);
    ctx.fillText('Run 3,000 metres from the farmyard to freedom — and don’t get caught.', VIEW_W / 2, 260);

    // Controls card.
    ctx.fillStyle = 'rgba(20,12,6,0.6)';
    ctx.beginPath();
    ctx.roundRect(VIEW_W / 2 - 330, 300, 660, 150, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const lines = [
      ['SPACE / ↑ / TAP', 'Jump (twice in the air)'],
      ['↓ / SWIPE DOWN', 'Slide under — or hide in a haystack (H)'],
      ['SHIFT / X / TAP LEFT', 'Feather dash — smash through foxes'],
      ['P pause · M mute', 'Corn +10 · Pie +50 · Golden feather = dash'],
    ];
    lines.forEach(([k, v], i) => {
      ctx.fillStyle = '#ffe66d';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.fillText(k, VIEW_W / 2 - 310, 332 + i * 32);
      ctx.fillStyle = '#fff';
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(v, VIEW_W / 2 - 30, 332 + i * 32);
    });

    // Pulsing start prompt.
    const pulse = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS ENTER OR TAP TO RUN', VIEW_W / 2, 510);
    ctx.restore();

    if (game.best > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText(`Best escape so far: ${Math.floor(game.best)} points`, VIEW_W / 2, 550);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('An original game — drawn and sounded in code, no photos, no borrowed art.', VIEW_W / 2, 690);
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(20,12,6,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 56px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, 330);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('The turkey catches its breath. Press P or tap to keep running.', VIEW_W / 2, 372);
  }

  drawEnd(ctx, game, t) {
    ctx.fillStyle = 'rgba(20,12,6,0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    if (game.ending === 'escaped') {
      ctx.fillStyle = '#7fb069';
      ctx.font = 'bold 76px system-ui, sans-serif';
      ctx.fillText('ESCAPED!', VIEW_W / 2, 220);
      ctx.fillStyle = '#fff';
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('Gobbles made it 3,000 metres — past the fence, the foxes,', VIEW_W / 2, 276);
      ctx.fillText('the oven and the carving knife. Thanksgiving is cancelled.', VIEW_W / 2, 308);
    } else {
      ctx.fillStyle = '#e63946';
      ctx.font = 'bold 76px system-ui, sans-serif';
      ctx.fillText('CAUGHT!', VIEW_W / 2, 220);
      ctx.fillStyle = '#fff';
      ctx.font = '24px system-ui, sans-serif';
      ctx.fillText('The farmer got his turkey after all. The oven was already hot.', VIEW_W / 2, 276);
      ctx.fillText('But every great escape deserves a second try.', VIEW_W / 2, 308);
    }
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`SCORE ${Math.floor(game.score)}`, VIEW_W / 2, 384);
    ctx.fillStyle = '#fff';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      `Distance ${Math.floor(game.distance)} m · Corn ${game.corn} · Best ${Math.floor(game.best)}`,
      VIEW_W / 2,
      420,
    );
    const pulse = 0.65 + Math.sin(t * 4) * 0.35;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER OR TAP TO RUN AGAIN', VIEW_W / 2, 486);
    ctx.restore();
  }
}
