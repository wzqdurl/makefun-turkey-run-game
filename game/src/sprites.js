// Gobble & Go — every character and prop is drawn in code, no image files.
// One file, one job: the look of the turkey, the farmer, the fox and the farm.

export function drawTurkey(ctx, x, y, opts = {}) {
  const {
    scale = 1,
    runPhase = 0,
    sliding = false,
    dashing = false,
    hidden = false,
    blink = false,
    tilt = 0,
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(tilt);
  if (hidden) ctx.globalAlpha = 0.55;

  const legSwing = Math.sin(runPhase) * (sliding ? 2 : 10);
  const bodyBob = Math.abs(Math.sin(runPhase)) * (sliding ? 0 : 3);

  // Fanned tail — the turkey's pride, five feathers.
  ctx.save();
  ctx.translate(-26, -14 - bodyBob);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.34);
    ctx.fillStyle = i % 2 === 0 ? '#8b5e3c' : '#6f4423';
    ctx.beginPath();
    ctx.ellipse(-6, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.ellipse(-6, -40, 4.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Legs — orange, mid-stride.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  ctx.lineTo(-6 + legSwing, 34);
  ctx.moveTo(6, 22);
  ctx.lineTo(6 - legSwing, 34);
  ctx.stroke();

  // Body — a plump brown oval, squashed when sliding.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 2 - bodyBob, 30, sliding ? 17 : 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a4713b';
  ctx.beginPath();
  ctx.ellipse(4, 6 - bodyBob, 22, sliding ? 12 : 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, tucked and flapping a little when dashing.
  ctx.fillStyle = '#5d3617';
  ctx.save();
  ctx.translate(-4, -2 - bodyBob);
  ctx.rotate(dashing ? -0.9 : -0.25 + Math.sin(runPhase * 2) * 0.08);
  ctx.beginPath();
  ctx.ellipse(-8, 0, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head and neck, up front, always looking where it runs.
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(20, -30 - bodyBob, 9, 26);
  ctx.fillStyle = '#d9a066';
  ctx.beginPath();
  ctx.arc(26, -34 - bodyBob, 13, 0, Math.PI * 2);
  ctx.fill();
  // Snood + wattle — the red bits that make it a turkey, not a chicken.
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.ellipse(36, -30 - bodyBob, 3.5, 7, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(30, -22 - bodyBob, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.moveTo(37, -36 - bodyBob);
  ctx.lineTo(48, -32 - bodyBob);
  ctx.lineTo(37, -29 - bodyBob);
  ctx.closePath();
  ctx.fill();
  // Eye — wide with panic, unless blinking.
  if (!blink) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(29, -38 - bodyBob, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d130b';
    ctx.beginPath();
    ctx.arc(30.5, -38 - bodyBob, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#1d130b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(25, -38 - bodyBob);
    ctx.lineTo(33, -38 - bodyBob);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmer(ctx, x, y, opts = {}) {
  const { scale = 1, runPhase = 0, angry = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const swing = Math.sin(runPhase) * 12;
  const bob = Math.abs(Math.sin(runPhase)) * 3;

  // Legs — denim, pumping.
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 26);
  ctx.lineTo(-8 + swing, 44);
  ctx.moveTo(8, 26);
  ctx.lineTo(8 - swing, 44);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(-14 + swing, 40, 14, 8);
  ctx.fillRect(2 - swing, 40, 14, 8);

  // Body — red plaid shirt, belly first.
  ctx.fillStyle = '#b23a2e';
  ctx.beginPath();
  ctx.ellipse(0, 2 - bob, 26, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7d2a20';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -8 - bob);
  ctx.lineTo(22, -8 - bob);
  ctx.moveTo(-24, 6 - bob);
  ctx.lineTo(24, 6 - bob);
  ctx.stroke();
  // Apron straps.
  ctx.strokeStyle = '#f1e6c8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, -22 - bob);
  ctx.lineTo(-8, 6 - bob);
  ctx.moveTo(12, -22 - bob);
  ctx.lineTo(8, 6 - bob);
  ctx.stroke();

  // Arm reaching forward, grabbing at the turkey.
  ctx.strokeStyle = '#b23a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -6 - bob);
  ctx.lineTo(38 + Math.sin(runPhase * 2) * 4, -14 - bob + Math.sin(runPhase) * 3);
  ctx.stroke();
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(40 + Math.sin(runPhase * 2) * 4, -14 - bob + Math.sin(runPhase) * 3, 6, 0, Math.PI * 2);
  ctx.fill();

  // Head with straw hat and an angry moustache.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(4, -38 - bob, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath();
  ctx.ellipse(4, -48 - bob, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -52 - bob, 14, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(-10, -52 - bob, 28, 4);
  // Moustache and eyebrows — angrier the closer he gets.
  ctx.fillStyle = '#3d2314';
  ctx.beginPath();
  ctx.ellipse(4, -30 - bob, 10 + angry * 3, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(4, -38 - bob);
  ctx.rotate(-0.25 - angry * 0.2);
  ctx.fillRect(-8, -9, 8, 2.5);
  ctx.rotate(0.5 + angry * 0.4);
  ctx.fillRect(0, -9, 8, 2.5);
  ctx.restore();
  // Eyes.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, -40 - bob, 3.4, 0, Math.PI * 2);
  ctx.arc(10, -40 - bob, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d130b';
  ctx.beginPath();
  ctx.arc(1.5, -40 - bob, 1.7, 0, Math.PI * 2);
  ctx.arc(11.5, -40 - bob, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFox(ctx, x, y, opts = {}) {
  const { scale = 1, runPhase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = Math.abs(Math.sin(runPhase)) * 2;
  // Tail — big, white-tipped, streaming behind.
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.ellipse(-38, -6 - bob, 26, 10, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-58, -2 - bob, 10, 8, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.ellipse(0, -4 - bob, 34, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ede2';
  ctx.beginPath();
  ctx.ellipse(6, 4 - bob, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head with pointy ears.
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.moveTo(24, -22 - bob);
  ctx.lineTo(28, -36 - bob);
  ctx.lineTo(36, -24 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(36, -22 - bob);
  ctx.lineTo(42, -36 - bob);
  ctx.lineTo(46, -22 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(36, -14 - bob, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ede2';
  ctx.beginPath();
  ctx.ellipse(42, -8 - bob, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d130b';
  ctx.beginPath();
  ctx.arc(46, -10 - bob, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d130b';
  ctx.beginPath();
  ctx.arc(38, -17 - bob, 2, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-scamper.
  ctx.strokeStyle = '#7a3b12';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const s = Math.sin(runPhase) * 8;
  ctx.beginPath();
  ctx.moveTo(-18, 6 - bob);
  ctx.lineTo(-18 + s, 20);
  ctx.moveTo(18, 6 - bob);
  ctx.lineTo(18 - s, 20);
  ctx.stroke();
  ctx.restore();
}

export function drawObstacle(ctx, kind, x, y, w, h, t) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'fence') {
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(0, -h, 8, h);
    ctx.fillRect(w - 8, -h, 8, h);
    ctx.fillStyle = '#a4713b';
    ctx.fillRect(-6, -h + 8, w + 12, 10);
    ctx.fillRect(-6, -h + 34, w + 12, 10);
    ctx.fillStyle = '#6f4423';
    ctx.beginPath();
    ctx.moveTo(4, -h);
    ctx.lineTo(4, -h - 10);
    ctx.lineTo(12, -h - 4);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'bale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(w / 2, -h / 2, h / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b07f2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, -h / 2, h / 2 - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, -h / 2, h / 2 - 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#8a6d2f';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(a) * (h / 2 - 4), -h / 2 + Math.sin(a) * (h / 2 - 4));
      ctx.lineTo(w / 2 + Math.cos(a) * (h / 2 - 18), -h / 2 + Math.sin(a) * (h / 2 - 18));
      ctx.stroke();
    }
  } else if (kind === 'puddle') {
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.ellipse(w / 2, -6, w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6d4a';
    ctx.beginPath();
    ctx.ellipse(w / 2 - 20, -7, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.ellipse(w / 2, -h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85c1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w / 2, -h / 2, w / 4, h / 2 - 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#588157';
    ctx.fillRect(w / 2 - 3, -h - 6, 6, 10);
    // A grinning face, rolling at you.
    ctx.fillStyle = '#3d2314';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 14, -h / 2 - 8);
    ctx.lineTo(w / 2 - 6, -h / 2 - 14);
    ctx.lineTo(w / 2 - 2, -h / 2 - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w / 2 + 4, -h / 2 - 8);
    ctx.lineTo(w / 2 + 12, -h / 2 - 14);
    ctx.lineTo(w / 2 + 16, -h / 2 - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w / 2 - 14, -h / 2 + 8);
    ctx.quadraticCurveTo(w / 2, -h / 2 + 18, w / 2 + 14, -h / 2 + 8);
    ctx.quadraticCurveTo(w / 2, -h / 2 + 12, w / 2 - 14, -h / 2 + 8);
    ctx.fill();
  } else if (kind === 'scarecrow') {
    ctx.strokeStyle = '#6b4226';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w / 2, -h + 14);
    ctx.lineTo(w / 2, 0);
    ctx.moveTo(4, -h + 40);
    ctx.lineTo(w - 4, -h + 40);
    ctx.stroke();
    ctx.fillStyle = '#b23a2e';
    ctx.fillRect(6, -h + 34, w - 12, 34);
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.arc(w / 2, -h + 14, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath();
    ctx.ellipse(w / 2, -h + 2, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d130b';
    ctx.beginPath();
    ctx.arc(w / 2 - 5, -h + 12, 2, 0, Math.PI * 2);
    ctx.arc(w / 2 + 5, -h + 12, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'oven') {
    // A cast-iron oven, door glowing, dragged out to the yard.
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(0, -h, w, h);
    ctx.fillStyle = '#3d3d3d';
    ctx.fillRect(4, -h + 4, w - 8, 16);
    const glow = 0.6 + Math.sin(t * 6) * 0.3;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 80)}, 40, ${0.75 + glow * 0.2})`;
    ctx.fillRect(14, -h + 30, w - 28, h - 48);
    ctx.strokeStyle = '#ff9e3d';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, -h + 30, w - 28, h - 48);
    ctx.fillStyle = '#1d1d1d';
    ctx.fillRect(w / 2 - 20, -h + 52, 40, 6);
    ctx.fillStyle = '#555';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(24 + i * 30, -h + 12, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'knife') {
    // A carving knife swinging from a branch — time the jump.
    const swing = Math.sin(t * 2.4) * 0.5;
    ctx.save();
    ctx.translate(w / 2, -h);
    ctx.rotate(swing);
    ctx.strokeStyle = '#6b4226';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 34);
    ctx.stroke();
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(-6, 30, 12, 26);
    ctx.fillStyle = '#dfe3e6';
    ctx.beginPath();
    ctx.moveTo(-10, 56);
    ctx.lineTo(10, 56);
    ctx.lineTo(0, 56 + h - 60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b9c1c7';
    ctx.beginPath();
    ctx.moveTo(-10, 56);
    ctx.lineTo(0, 56 + h - 60);
    ctx.lineTo(-3, 56);
    ctx.closePath();
    ctx.fill();
    // A glint on the blade so it reads as steel, not a needle.
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 62);
    ctx.lineTo(-1, 56 + h - 66);
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'gravy') {
    ctx.fillStyle = '#b07f2a';
    ctx.beginPath();
    ctx.ellipse(w / 2, -5, w / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(w / 2 - 24, -6, 26, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPickup(ctx, kind, x, y, t) {
  const bob = Math.sin(t * 4 + x * 0.01) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  if (kind === 'corn') {
    ctx.rotate(Math.sin(t * 2) * 0.15);
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9b949';
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 6, r * 9, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#588157';
    ctx.beginPath();
    ctx.ellipse(-8, 6, 5, 12, 0.5, 0, Math.PI * 2);
    ctx.ellipse(8, 6, 5, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'feather') {
    ctx.rotate(-0.5 + Math.sin(t * 3) * 0.2);
    const grad = ctx.createLinearGradient(0, -18, 0, 18);
    grad.addColorStop(0, '#ffe66d');
    grad.addColorStop(1, '#f4845f');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 18);
    ctx.stroke();
  } else if (kind === 'pie') {
    ctx.fillStyle = '#b5651d';
    ctx.beginPath();
    ctx.moveTo(-20, 8);
    ctx.lineTo(20, 8);
    ctx.lineTo(12, -12);
    ctx.lineTo(-12, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.ellipse(0, -12, 12, 6, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, -8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHaystack(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-46, -72, 0, -78);
  ctx.quadraticCurveTo(46, -72, 52, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b07f2a';
  ctx.lineWidth = 2.5;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 12, -66 + Math.abs(i) * 6);
    ctx.quadraticCurveTo(i * 14, -34, i * 16, -2);
    ctx.stroke();
  }
  ctx.restore();
}
