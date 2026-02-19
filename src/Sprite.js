/** Simple horizontal sprite sheet animator */
export class Sprite {
  constructor(img, frameW, frameH, fps, loop = true) {
    this.img    = img;
    this.frameW = frameW;
    this.frameH = frameH;
    this.fps    = fps;
    this.loop   = loop;
    this.frame  = 0;
    this.timer  = 0;
    this.done   = false;
    this.count  = img && img.naturalWidth > 0 ? Math.max(1, Math.floor(img.naturalWidth / frameW)) : 1;
  }

  update(dt) {
    if (this.done) return;
    this.timer += dt;
    const dur = 1 / this.fps;
    while (this.timer >= dur) {
      this.timer -= dur;
      this.frame++;
      if (this.frame >= this.count) {
        if (this.loop) {
          this.frame = 0;
        } else {
          this.frame = this.count - 1;
          this.done = true;
        }
      }
    }
  }

  reset() {
    this.frame = 0;
    this.timer = 0;
    this.done  = false;
  }

  /** Draw centered at (cx, cy) with size (w, h), optional flipX */
  draw(ctx, cx, cy, w, h, flipX = false, alpha = 1) {
    const img = this.img;
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const sx = this.frame * this.frameW;
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha;
    if (flipX) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx, 0, this.frameW, this.frameH, -w / 2, -h / 2, w, h);
      ctx.restore();
    } else {
      ctx.drawImage(img, sx, 0, this.frameW, this.frameH, cx - w / 2, cy - h / 2, w, h);
    }
    ctx.globalAlpha = prevAlpha;
    return true;
  }
}
