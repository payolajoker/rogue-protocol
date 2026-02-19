import { CFG } from './Config.js';

export class Bullet {
  constructor(x, y, dx, dy, speed, damage, piercing, projIdx) {
    this.x       = x;
    this.y       = y;
    this.dx      = dx;
    this.dy      = dy;
    this.speed   = speed;
    this.damage  = damage;
    this.piercing= piercing;
    this.projIdx = projIdx;
    this.alive   = true;
    this.hitIds  = new Set(); // for piercing
    this.life    = 2.5; // seconds before despawn
  }

  update(dt) {
    this.x    += this.dx * this.speed * dt;
    this.y    += this.dy * this.speed * dt;
    this.life -= dt;
    if (this.life <= 0) this.alive = false;
  }

  draw(ctx, assets) {
    const img = assets.img(`proj${this.projIdx}`);
    if (img && img.complete && img.naturalWidth > 0) {
      // Rotate to face direction
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.atan2(this.dy, this.dx));
      ctx.drawImage(img, -8, -8, 16, 16);
      ctx.restore();
    } else {
      // Fallback glowing dot
      ctx.save();
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ffff44';
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }
}
