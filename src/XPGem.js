export class XPGem {
  constructor(x, y, value) {
    this.x     = x;
    this.y     = y;
    this.value = value;
    this.alive = true;
    this.vx    = (Math.random() - 0.5) * 60;
    this.vy    = -40 - Math.random() * 40;
    this.age   = 0;
    this.variant = Math.min(5, Math.max(1, Math.ceil(value / 8)));
    this.magnetizing = false;
    this.radius = 5;
  }

  update(dt, player) {
    this.age += dt;

    if (this.magnetizing) {
      // Fly toward player
      const dx = player.x - this.x, dy = player.y - this.y;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const spd = 300 + this.age * 200;
      this.x += (dx / len) * spd * dt;
      this.y += (dy / len) * spd * dt;

      // Check collect
      const d2 = (player.x - this.x) ** 2 + (player.y - this.y) ** 2;
      if (d2 < 12 * 12) this.alive = false;
      return;
    }

    // Physics settle
    if (this.age < 0.4) {
      this.vy += 200 * dt;
      this.x  += this.vx * dt;
      this.y  += this.vy * dt;
      this.vx *= 0.92;
    }

    // Check if in pickup range
    const dx = player.x - this.x, dy = player.y - this.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < player.pickupR * player.pickupR) {
      this.magnetizing = true;
    }
  }

  draw(ctx, assets) {
    const img = assets.img(`xp${this.variant}`);
    const pulse = 1 + Math.sin(this.age * 6) * 0.15;
    const s = 10 * pulse;

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, this.x - s / 2, this.y - s / 2, s, s);
    } else {
      // Fallback glowing gem
      const colors = ['#44ff44', '#44ffaa', '#44aaff', '#ff44ff', '#ffaa44'];
      ctx.save();
      ctx.shadowBlur = 6;
      ctx.shadowColor = colors[(this.variant - 1) % colors.length];
      ctx.fillStyle   = colors[(this.variant - 1) % colors.length];
      ctx.beginPath();
      ctx.arc(this.x, this.y, s / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.restore();
    }
  }
}
