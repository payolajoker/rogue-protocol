import { CFG, WORLD_W, WORLD_H } from './Config.js';
import { Sprite } from './Sprite.js';

const FRAME_W = 48, FRAME_H = 48;

export class Player {
  constructor(x, y, assets) {
    this.x = x; this.y = y;
    this.assets = assets;

    // Stats (modified by upgrades)
    this.maxHP      = CFG.PLAYER_HP;
    this.hp         = CFG.PLAYER_HP;
    this.speed      = CFG.PLAYER_SPEED;
    this.damage     = CFG.PLAYER_BULLET_DMG;
    this.fireRate   = CFG.PLAYER_FIRE_RATE;
    this.bulletSpd  = CFG.PLAYER_BULLET_SPEED;
    this.multiShot  = 1;
    this.piercing   = false;
    this.pickupR    = CFG.PLAYER_PICKUP_RADIUS;
    this.regenRate  = 0;
    this.projIdx    = 1;  // which projectile sprite (1-6)

    // State
    this.alive      = true;
    this.invTimer   = 0;
    this.fireCd     = 0;
    this.facing     = 1;
    this.moving     = false;
    this.radius     = CFG.PLAYER_RADIUS;
    this.size       = CFG.PLAYER_SIZE;

    // Animations
    this._buildAnims(assets);
    this.anim = this.anims.walk;
  }

  _buildAnims(a) {
    this.anims = {
      walk:  new Sprite(a.img('player_walk'),  FRAME_W, FRAME_H, 8, true),
      death: new Sprite(a.img('player_death'), FRAME_W, FRAME_H, 6, false),
    };
  }

  get dead()  { return !this.alive && this.anim.done; }

  /** Returns shoot direction {dx,dy} if ready to fire, else null */
  update(dt, keys, enemies) {
    if (!this.alive) {
      this.anim.update(dt);
      return null;
    }

    // Regen
    if (this.regenRate > 0) this.hp = Math.min(this.maxHP, this.hp + this.regenRate * dt);

    // Movement
    let dx = 0, dy = 0;
    if (keys.has('ArrowLeft')  || keys.has('a') || keys.has('A')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) dx += 1;
    if (keys.has('ArrowUp')    || keys.has('w') || keys.has('W')) dy -= 1;
    if (keys.has('ArrowDown')  || keys.has('s') || keys.has('S')) dy += 1;
    if (dx !== 0 && dy !== 0) { dx *= 0.7071; dy *= 0.7071; }

    this.moving = dx !== 0 || dy !== 0;
    if (dx > 0) this.facing = 1;
    if (dx < 0) this.facing = -1;

    this.x = Math.max(this.radius, Math.min(WORLD_W - this.radius, this.x + dx * this.speed * dt));
    this.y = Math.max(this.radius, Math.min(WORLD_H - this.radius, this.y + dy * this.speed * dt));

    // Invincibility
    if (this.invTimer > 0) this.invTimer -= dt;

    // Animation
    this.anim = this.anims.walk;
    if (this.moving) this.anim.update(dt);
    else { this.anim.frame = 0; this.anim.timer = 0; }

    // Fire
    if (this.fireCd > 0) this.fireCd -= dt;
    if (this.fireCd <= 0 && enemies.length > 0) {
      return this._autoAim(enemies);
    }
    return null;
  }

  _autoAim(enemies) {
    let nearest = null, minD = Infinity;
    for (const e of enemies) {
      if (!e.alive) continue;
      const dx = e.x - this.x, dy = e.y - this.y;
      const d = dx * dx + dy * dy;
      if (d < minD) { minD = d; nearest = e; }
    }
    if (!nearest) return null;
    this.fireCd = this.fireRate;
    const dx = nearest.x - this.x, dy = nearest.y - this.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    return { dx: dx / len, dy: dy / len };
  }

  takeDamage(amount) {
    if (this.invTimer > 0 || !this.alive) return false;
    this.hp -= amount;
    this.invTimer = 0.7;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      this.anim = this.anims.death;
      this.anim.reset();
    }
    return true;
  }

  draw(ctx) {
    const flash = this.invTimer > 0 && Math.floor(this.invTimer * 10) % 2 === 0;
    const alpha = flash ? 0.3 : 1;
    const flipped = this.facing < 0;

    const drawn = this.anim.draw(ctx, this.x, this.y, this.size, this.size, flipped, alpha);
    if (!drawn) {
      // Fallback
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#4af';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Shadow / glow ring (shows player position clearly)
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#00ffcc';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + this.size * 0.35, this.radius * 0.8, this.radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
