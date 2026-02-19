export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  spawn(x, y, count, color, options = {}) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (options.minSpd || 30) + Math.random() * (options.maxSpd || 80);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life:     options.life    || (0.3 + Math.random() * 0.4),
        maxLife:  options.life    || (0.3 + Math.random() * 0.4),
        size:     options.size    || (2 + Math.random() * 3),
        color:    typeof color === 'function' ? color() : color,
        gravity:  options.gravity ?? 60,
        fade:     options.fade    ?? true,
        shrink:   options.shrink  ?? true,
      });
    }
  }

  spawnHit(x, y, color) {
    this.spawn(x, y, 6, color, { minSpd: 40, maxSpd: 120, life: 0.25, size: 3 });
  }

  spawnDeath(x, y, color) {
    this.spawn(x, y, 14, color, { minSpd: 30, maxSpd: 180, life: 0.5, size: 4 });
    // Bigger burst
    this.spawn(x, y, 5, '#ffffff', { minSpd: 20, maxSpd: 80, life: 0.2, size: 2 });
  }

  spawnLevelUp(x, y) {
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const speed = 80 + Math.random() * 60;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 50,
        life: 0.8 + Math.random() * 0.4,
        maxLife: 1.2,
        size: 3 + Math.random() * 3,
        color: `hsl(${120 + i * 6}, 100%, 70%)`,
        gravity: 30,
        fade: true, shrink: true,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x  += p.vx * dt;
      p.y  += p.vy * dt;
      p.vy += p.gravity * dt;
      p.vx *= 0.97;
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); }
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha  = p.fade   ? t : 1;
      const radius = p.shrink ? p.size * t : p.size;
      if (radius <= 0 || alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      ctx.fillStyle   = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
