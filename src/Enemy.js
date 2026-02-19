import { CFG } from './Config.js';
import { Sprite } from './Sprite.js';

const FRAME_W = 48, FRAME_H = 48;

let _nextId = 0;

export class Enemy {
  constructor(x, y, type, assets) {
    this.id    = _nextId++;
    this.x     = x;
    this.y     = y;
    this.type  = type;

    const cfg   = CFG.ENEMY_TYPES[type];
    this.maxHP  = cfg.hp;
    this.hp     = cfg.hp;
    this.speed  = cfg.speed;
    this.damage = cfg.dmg;
    this.size   = cfg.size;
    this.xpVal  = cfg.xp;
    this.tint   = cfg.tint;
    this.radius = this.size * 0.38;

    this.alive       = true;
    this.dying       = false;
    this.hitFlash    = 0;
    this.facing      = 1;
    this.vx = 0; this.vy = 0;

    this.anims = {
      run:   new Sprite(assets.img(`enemy${type}_run`),   FRAME_W, FRAME_H, 8,  true),
      death: new Sprite(assets.img(`enemy${type}_death`), FRAME_W, FRAME_H, 6, false),
    };
    this.anim = this.anims.run;
  }

  get dead() { return this.dying && this.anim.done; }

  update(dt, player, enemies) {
    if (this.dying) { this.anim.update(dt); return; }

    // Move toward player
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    let vx = (dx / len) * this.speed;
    let vy = (dy / len) * this.speed;

    // Separation from other enemies (soft)
    for (const e of enemies) {
      if (e === this || e.dying) continue;
      const ex = this.x - e.x, ey = this.y - e.y;
      const d2 = ex * ex + ey * ey;
      const minD = (this.radius + e.radius) * 1.5;
      if (d2 < minD * minD && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const f = (minD - d) / d * 50;
        vx += (ex / d) * f;
        vy += (ey / d) * f;
      }
    }

    this.x += vx * dt;
    this.y += vy * dt;
    if (dx < 0) this.facing = -1; else this.facing = 1;

    this.anim.update(dt);
    if (this.hitFlash > 0) this.hitFlash -= dt;
  }

  takeDamage(amount) {
    if (!this.alive) return;
    this.hp -= amount;
    this.hitFlash = 0.08;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      this.dying = true;
      this.anim  = this.anims.death;
      this.anim.reset();
    }
  }

  draw(ctx) {
    const flipped = (this.facing === -1);

    // HP bar (only if alive and damaged)
    if (!this.dying && this.hp < this.maxHP) {
      const bw = this.size * 0.8, bh = 3;
      const bx = this.x - bw / 2, by = this.y - this.size * 0.6;
      ctx.fillStyle = '#300';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#f44';
      ctx.fillRect(bx, by, bw * (this.hp / this.maxHP), bh);
    }

    const alpha = this.dying ? Math.max(0, 1 - (this.anim.frame / this.anim.count)) : 1;
    const drawn = this.anim.draw(ctx, this.x, this.y, this.size, this.size, flipped, alpha);

    if (!drawn) {
      // Fallback circle
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.tint;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Hit flash
    if (this.hitFlash > 0) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}
