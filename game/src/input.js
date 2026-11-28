// Gobble & Go — keyboard, mouse and touch controls, one place.
// Jump: Space / ArrowUp / W / tap right half. Slide: ArrowDown / S / swipe down.
// Dash: Shift / X / tap left half. Start / restart: Enter or click/tap.
// P pauses, M mutes. Buttons on menus are real DOM buttons for a11y.

export class Input {
  constructor(canvas, callbacks) {
    this.cb = callbacks;
    this.touchStart = null;
    this.touchStartTime = 0;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    window.addEventListener('keydown', this.onKeyDown);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  onKeyDown(e) {
    if (e.repeat) return;
    const k = e.code;
    if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') {
      e.preventDefault();
      this.cb.jump();
    } else if (k === 'ArrowDown' || k === 'KeyS') {
      e.preventDefault();
      this.cb.slide();
    } else if (k === 'ShiftLeft' || k === 'ShiftRight' || k === 'KeyX') {
      this.cb.dash();
    } else if (k === 'Enter') {
      this.cb.confirm();
    } else if (k === 'KeyP' || k === 'Escape') {
      this.cb.pause();
    } else if (k === 'KeyM') {
      this.cb.mute();
    } else if (k === 'KeyH') {
      this.cb.hide();
    }
  }

  onPointerDown(e) {
    this.touchStart = { x: e.clientX, y: e.clientY };
    this.touchStartTime = performance.now();
  }

  onPointerUp(e) {
    if (!this.touchStart) return;
    const dx = e.clientX - this.touchStart.x;
    const dy = e.clientY - this.touchStart.y;
    const dt = performance.now() - this.touchStartTime;
    this.touchStart = null;
    // A quick downward flick slides; a tap jumps on the right, dashes on the left.
    if (dy > 48 && Math.abs(dy) > Math.abs(dx) && dt < 400) {
      this.cb.slide();
      return;
    }
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24 && dt < 400) {
      const rect = e.target.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (this.cb.isMenuOpen()) {
        this.cb.confirm();
      } else if (relX < 0.32) {
        this.cb.dash();
      } else {
        this.cb.jump();
      }
    }
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('pointerup', this.onPointerUp);
  }
}
