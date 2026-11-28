// Gobble & Go — the game itself: state machine, physics, the chase, scoring.
// States: title → running ⇄ paused → caught | escaped. One update, one draw.

import {
  GRAVITY,
  GROUND_Y,
  RUN,
  SCORE,
  TURKEY,
  TURKEY_X,
  stageFor,
  STAGES,
} from './config.js';
import { World } from './world.js';
import { Renderer } from './render.js';
import { Hud } from './hud.js';
import { SoundBank } from './audio.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.renderer = new Renderer();
    this.hud = new Hud();
    this.sounds = new SoundBank();
    this.world = new World(20261127);
    this.state = 'title'; // title | running | paused | caught | escaped
    this.ending = null;
    this.time = 0;
    this.scroll = 0;
    this.speed = 0;
    this.score = 0;
    this.distance = 0;
    this.corn = 0;
    this.hearts = TURKEY.maxHearts;
    this.farmerGap = RUN.farmerStartGap;
    this.bannerTimer = 0;
    this.stage = STAGES[0];
    this.best = Number(localStorage.getItem('gobble-go-best') || 0);
    this.shake = 0;
    this.particles = [];
    this.turkey = this.freshTurkey();
    this.nearHaystack = false;
    this.dashCharges = 2;
    this.invincibleTimer = 0;
    this.stageAnnounced = new Set(['farmyard']);
    this.seed = 20261127;
    window.__game = this; // play-test hook: state, score, turkey, farmerGap
  }

  freshTurkey() {
    return {
      x: TURKEY_X,
      y: GROUND_Y - TURKEY.h,
      vy: 0,
      w: TURKEY.w,
      h: TURKEY.h,
      jumps: 0,
      sliding: false,
      slideTimer: 0,
      dashTimer: 0,
      hidden: false,
      hideTimer: 0,
      onGround: true,
    };
  }

  start(seed = null) {
    this.seed = seed ?? Math.floor(Math.random() * 1e9);
    this.world.reset(this.seed);
    this.turkey = this.freshTurkey();
    this.state = 'running';
    this.ending = null;
    this.score = 0;
    this.distance = 0;
    this.corn = 0;
    this.hearts = TURKEY.maxHearts;
    this.farmerGap = RUN.farmerStartGap;
    this.speed = RUN.startSpeed;
    this.bannerTimer = 2.2;
    this.stage = STAGES[0];
    this.stageAnnounced = new Set(['farmyard']);
    this.particles = [];
    this.dashCharges = 2;
    this.invincibleTimer = 0;
    this.shake = 0;
    this.sounds.ensure();
    this.sounds.startMusic();
    this.sounds.gobble();
    this.syncButtons();
  }

  restart() {
    this.start();
  }

  togglePause() {
    if (this.state === 'running') {
      this.state = 'paused';
      this.sounds.stopMusic();
    } else if (this.state === 'paused') {
      this.state = 'running';
      this.sounds.startMusic();
    }
    this.syncButtons();
  }

  toggleMute() {
    this.sounds.ensure();
    this.sounds.setMuted(!this.sounds.muted);
  }

  jump() {
    if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') {
      this.start();
      return;
    }
    if (this.state !== 'running') return;
    const tk = this.turkey;
    if (tk.hidden) {
      tk.hidden = false;
      tk.hideTimer = 0;
    }
    if (tk.onGround) {
      tk.vy = -TURKEY.jumpVelocity;
      tk.onGround = false;
      tk.jumps = 1;
      tk.sliding = false;
      this.sounds.jump();
      this.featherPuff(tk.x, tk.y + tk.h, 6);
    } else if (tk.jumps < 2) {
      tk.vy = -TURKEY.doubleJumpVelocity;
      tk.jumps = 2;
      this.sounds.doubleJump();
      this.featherPuff(tk.x, tk.y + tk.h, 8);
    }
  }

  slide() {
    if (this.state !== 'running') {
      if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') this.start();
      return;
    }
    const tk = this.turkey;
    if (tk.onGround && !tk.sliding) {
      tk.sliding = true;
      tk.slideTimer = TURKEY.slideTime;
      this.sounds.slide();
    }
  }

  hide() {
    if (this.state !== 'running') return;
    const tk = this.turkey;
    if (this.nearHaystack && tk.onGround && !tk.hidden) {
      tk.hidden = true;
      tk.hideTimer = 2.2;
      this.farmerGap = Math.min(340, this.farmerGap + RUN.hideBonus);
      this.sounds.hide();
      this.hud.popup(tk.x, tk.y - 90, 'HIDDEN! +farmer lost you', '#ffe66d');
    }
  }

  dash() {
    if (this.state !== 'running') return;
    const tk = this.turkey;
    if (this.dashCharges > 0 && tk.dashTimer <= 0 && !tk.hidden) {
      this.dashCharges--;
      tk.dashTimer = TURKEY.dashTime;
      this.invincibleTimer = Math.max(this.invincibleTimer, TURKEY.dashTime + 0.15);
      this.sounds.dash();
    }
  }

  featherPuff(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 30,
        y,
        vx: -60 - Math.random() * 120,
        vy: -40 - Math.random() * 90,
        life: 0.6 + Math.random() * 0.4,
        size: 3 + Math.random() * 4,
        color: i % 2 ? '#e9c46a' : '#fff',
      });
    }
  }

  burst(x, y, color, n = 16) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 80 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 60,
        life: 0.5 + Math.random() * 0.5,
        size: 3 + Math.random() * 5,
        color,
      });
    }
  }

  hitObstacle(item) {
    if (this.invincibleTimer > 0 || item.hit) return;
    item.hit = true;
    this.hearts--;
    this.farmerGap = Math.max(40, this.farmerGap - RUN.farmerCatchUpPerHit);
    this.invincibleTimer = 1.4;
    this.shake = 14;
    this.sounds.hit();
    this.burst(this.turkey.x, this.turkey.y + 20, '#e63946', 18);
    this.featherPuff(this.turkey.x, this.turkey.y, 10);
    this.hud.popup(this.turkey.x, this.turkey.y - 80, 'OUCH!', '#ff6b6b');
    if (this.turkey.hidden) {
      this.turkey.hidden = false;
      this.turkey.hideTimer = 0;
    }
    if (this.hearts <= 0) this.endRun('caught');
  }

  endRun(ending) {
    this.ending = ending;
    this.state = ending;
    this.sounds.stopMusic();
    if (ending === 'escaped') {
      this.sounds.escape();
      this.score += SCORE.stageClear;
    } else {
      this.sounds.caught();
      this.sounds.farmerYell();
    }
    if (this.score > this.best) {
      this.best = Math.floor(this.score);
      localStorage.setItem('gobble-go-best', String(this.best));
    }
    this.syncButtons();
  }

  update(dt) {
    this.time += dt;
    this.hud.update(dt);
    // Particles always animate, even on menus.
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 40);
    if (this.state !== 'running') return;

    const tk = this.turkey;
    // Speed grows with distance; the dash adds a burst on top.
    this.speed = Math.min(
      RUN.maxSpeed,
      RUN.startSpeed + this.distance * RUN.speedRampPerMetre,
    );
    const speed = this.speed + (tk.dashTimer > 0 ? TURKEY.dashSpeed - this.speed : 0);
    this.distance += (speed * dt) / 22; // ~22 px per metre: a full escape is ~3 minutes
    this.score += speed * dt * 0.045;
    this.scroll += speed * dt;

    // Stage changes.
    const stage = stageFor(this.distance);
    if (stage.id !== this.stage.id) {
      this.stage = stage;
      this.bannerTimer = 2.4;
      if (!this.stageAnnounced.has(stage.id)) {
        this.stageAnnounced.add(stage.id);
        this.score += SCORE.stageClear;
        this.sounds.stageClear();
        this.hud.popup(tk.x + 60, tk.y - 100, `+${SCORE.stageClear} NEW STAGE`, '#ffe66d');
      }
    }
    if (this.bannerTimer > 0) this.bannerTimer -= dt;

    // Turkey physics.
    tk.vy += GRAVITY * dt;
    tk.y += tk.vy * dt;
    if (tk.y >= GROUND_Y - tk.h) {
      tk.y = GROUND_Y - tk.h;
      tk.vy = 0;
      tk.onGround = true;
      tk.jumps = 0;
    } else {
      tk.onGround = false;
    }
    if (tk.sliding) {
      tk.slideTimer -= dt;
      if (tk.slideTimer <= 0) tk.sliding = false;
    }
    if (tk.dashTimer > 0) tk.dashTimer -= dt;
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    if (tk.hidden) {
      tk.hideTimer -= dt;
      if (tk.hideTimer <= 0) tk.hidden = false;
    }

    // The farmer: clean running pushes him back; stumbles pull him in.
    this.farmerGap = Math.min(340, this.farmerGap + RUN.farmerDriftBackPerSecond * dt);
    if (tk.hidden) this.farmerGap = Math.min(340, this.farmerGap + 60 * dt);
    if (this.farmerGap <= 42) {
      this.endRun('caught');
      return;
    }

    // World scroll + collisions.
    this.world.update(dt, speed, this.distance);
    const box = World.turkeyBox(tk);
    this.nearHaystack = false;
    for (const it of this.world.items) {
      if (it.kind === 'haystack') {
        if (Math.abs(it.x + it.w / 2 - tk.x) < 70 && tk.onGround) this.nearHaystack = true;
        continue;
      }
      if (it.kind === 'pickup' && !it.taken) {
        const pb = { x: it.x, y: it.y, w: it.w, h: it.h };
        if (World.overlaps(box, pb)) {
          it.taken = true;
          if (it.type === 'corn') {
            this.corn++;
            this.score += SCORE.corn;
            this.sounds.corn();
            this.hud.popup(it.x + 17, it.y, '+10', '#ffe66d');
          } else if (it.type === 'feather') {
            this.dashCharges = Math.min(2, this.dashCharges + 1);
            this.score += SCORE.feather;
            this.sounds.feather();
            this.hud.popup(it.x + 20, it.y, 'FEATHER DASH +1', '#ffe66d');
          } else {
            this.score += SCORE.pie;
            this.sounds.pie();
            this.hud.popup(it.x + 23, it.y, '+50 PIE!', '#ff9e6d');
          }
          this.burst(it.x + it.w / 2, it.y + it.h / 2, '#ffe66d', 8);
        }
        continue;
      }
      if (it.kind === 'obstacle') {
        const ob = World.obstacleBox(it);
        // Dashing smashes through foxes and pumpkins.
        if (tk.dashTimer > 0 && (it.type === 'fox' || it.type === 'pumpkin') && World.overlaps(box, ob)) {
          it.hit = true;
          it.passed = true;
          this.score += SCORE.nearMiss;
          this.sounds.dash();
          this.burst(it.x + it.w / 2, it.y - it.h / 2, '#e07b39', 14);
          this.hud.popup(it.x + it.w / 2, it.y - it.h - 10, 'SMASH! +25', '#ff9e6d');
          continue;
        }
        if (!it.hit && World.overlaps(box, ob)) {
          this.hitObstacle(it);
          if (this.state !== 'running') return;
        } else if (!it.passed && it.x + it.w < tk.x - tk.w / 2) {
          it.passed = true;
          // A clean jump over an obstacle at close range is a near miss.
          const clearance = Math.abs(box.y + box.h - ob.y);
          if (clearance < 46 && tk.vy < 0) {
            this.score += SCORE.nearMiss;
            this.hud.popup(tk.x + 50, tk.y - 70, 'CLOSE! +25', '#fff');
          }
        }
      }
    }
    // Remove smashed obstacles from the track.
    this.world.items = this.world.items.filter((it) => !(it.kind === 'obstacle' && it.hit && it.passed));

    if (this.distance >= RUN.metresToEscape) this.endRun('escaped');
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    const stage = this.stage;
    const idx = STAGES.findIndex((s) => s.id === stage.id);
    const next = STAGES[idx + 1] || null;
    const blend = next ? Math.min(1, Math.max(0, (this.distance - next.from + 160) / 160)) : 0;
    const t = { time: this.time, dashing: this.turkey.dashTimer > 0 };
    this.renderer.drawSky(ctx, stage, next, blend, this.time);
    this.renderer.drawHills(ctx, stage, next, blend, this.scroll);
    this.renderer.drawGround(ctx, stage, next, blend, this.scroll, t);
    this.renderer.drawItems(ctx, this.world.items, t);
    this.renderer.drawActors(ctx, this, t);
    // Particles.
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Invincibility blink.
    if (this.invincibleTimer > 0 && Math.floor(this.time * 12) % 2 === 0 && this.state === 'running') {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.turkey.x, this.turkey.y - 20, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    if (this.state === 'running' || this.state === 'paused') this.hud.drawHud(ctx, this);
    if (this.state === 'title') this.hud.drawTitle(ctx, this, this.time);
    if (this.state === 'paused') this.hud.drawPaused(ctx);
    if (this.state === 'caught' || this.state === 'escaped') this.hud.drawEnd(ctx, this, this.time);
  }

  syncButtons() {
    const startBtn = document.getElementById('btn-start');
    const restartBtn = document.getElementById('btn-restart');
    if (!startBtn || !restartBtn) return;
    const menu = this.state === 'title' || this.state === 'caught' || this.state === 'escaped';
    startBtn.style.display = this.state === 'title' ? 'inline-block' : 'none';
    restartBtn.style.display =
      this.state === 'caught' || this.state === 'escaped' ? 'inline-block' : 'none';
    void menu;
  }

  loop = (now) => {
    const dt = Math.min(0.05, (now - (this.lastNow || now)) / 1000 || 0.016);
    this.lastNow = now;
    this.update(dt);
    this.draw();
    requestAnimationFrame(this.loop);
  };

  run() {
    requestAnimationFrame(this.loop);
  }
}
