export class Camera {
  constructor(worldW, worldH, viewW, viewH) {
    this.x = 0; this.y = 0;
    this.worldW = worldW; this.worldH = worldH;
    this.viewW = viewW;   this.viewH = viewH;
    this._shakeX = 0; this._shakeY = 0;
    this._shakeTime = 0; this._shakeAmp = 0;
  }

  follow(tx, ty, dt) {
    const lerp = 1 - Math.pow(0.001, dt);
    const cx = Math.max(0, Math.min(this.worldW - this.viewW, tx - this.viewW / 2));
    const cy = Math.max(0, Math.min(this.worldH - this.viewH, ty - this.viewH / 2));
    this.x += (cx - this.x) * lerp;
    this.y += (cy - this.y) * lerp;
  }

  shake(dur, amp) {
    this._shakeTime = dur;
    this._shakeAmp  = amp;
  }

  update(dt) {
    if (this._shakeTime > 0) {
      this._shakeTime -= dt;
      const a = this._shakeAmp * (this._shakeTime / (this._shakeTime + 0.05));
      this._shakeX = (Math.random() - 0.5) * a * 2;
      this._shakeY = (Math.random() - 0.5) * a * 2;
    } else {
      this._shakeX = this._shakeY = 0;
    }
  }

  apply(ctx) {
    ctx.translate(
      -Math.round(this.x) + this._shakeX,
      -Math.round(this.y) + this._shakeY
    );
  }

  toWorld(sx, sy) {
    return { x: sx + this.x - this._shakeX, y: sy + this.y - this._shakeY };
  }

  isVisible(wx, wy, w, h) {
    return wx + w > this.x - 16 && wx < this.x + this.viewW + 16 &&
           wy + h > this.y - 16 && wy < this.y + this.viewH + 16;
  }
}
