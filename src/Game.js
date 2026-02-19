import { CFG, WORLD_W, WORLD_H } from './Config.js';
import { Camera }         from './Camera.js';
import { Arena }          from './Arena.js';
import { Player }         from './Player.js';
import { WaveSystem }     from './WaveSystem.js';
import { Bullet }         from './Bullet.js';
import { XPGem }          from './XPGem.js';
import { ParticleSystem } from './ParticleSystem.js';
import { UI }             from './UI.js';
import { AudioManager }   from './AudioManager.js';
import { pickThree }      from './Upgrades.js';

const STATE = { LOADING: 0, TITLE: 1, PLAYING: 2, LEVELUP: 3, GAMEOVER: 4 };

export class Game {
  constructor(canvas, assets, scale) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.assets  = assets;
    this.scale   = scale;
    this.W       = CFG.BASE_W;
    this.H       = CFG.BASE_H;

    this.state   = STATE.LOADING;
    this._last   = 0;

    this.keys    = new Set();
    this.mouseX  = 0;
    this.mouseY  = 0;

    this.ui      = new UI(assets, this.W, this.H);
    this.audio   = new AudioManager(assets);
    this.hiScore = parseInt(localStorage.getItem('rogue_hi') || '0');

    this._bindInput();
  }

  _bindInput() {
    window.addEventListener('keydown', e => {
      this.keys.add(e.key);
      this._onAnyInput();
    });
    window.addEventListener('keyup',   e => this.keys.delete(e.key));

    this.canvas.addEventListener('mousemove', e => {
      const r = this.canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) / this.scale;
      this.mouseY = (e.clientY - r.top)  / this.scale;
      this.ui.setMouse(this.mouseX, this.mouseY);
    });

    this.canvas.addEventListener('click', e => {
      const r = this.canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) / this.scale;
      const my = (e.clientY - r.top)  / this.scale;
      this._onClick(mx, my);
    });
  }

  _onAnyInput() {
    this.audio.unlock();
    if (this.state === STATE.TITLE) {
      this._startGame();
    } else if (this.state === STATE.GAMEOVER) {
      this._backToTitle();
    }
  }

  _onClick(mx, my) {
    this.audio.unlock();
    if (this.state === STATE.TITLE)    { this._startGame(); return; }
    if (this.state === STATE.GAMEOVER) { this._backToTitle(); return; }
    if (this.state === STATE.LEVELUP) {
      const idx = this.ui.checkCardClick(mx, my);
      if (idx >= 0) this._applyUpgrade(idx);
    }
  }

  // ─────────────────────────────────────────
  _startGame() {
    this.state   = STATE.PLAYING;
    this.camera  = new Camera(WORLD_W, WORLD_H, this.W, this.H);
    this.arena   = new Arena(this.assets);
    this.player  = new Player(WORLD_W / 2, WORLD_H / 2, this.assets);
    this.camera.follow(this.player.x, this.player.y, 1);

    this.enemies   = [];
    this.bullets   = [];
    this.gems      = [];
    this.particles = new ParticleSystem();
    this.waves     = new WaveSystem(this.assets);

    this.score     = 0;
    this.level     = 1;
    this.xp        = 0;
    this.xpNext    = CFG.XP_PER_LEVEL_BASE;
    this.elapsed   = 0;
    this._usedUpgrades = [];

    this.audio.playBGM('bgm_battle');
  }

  _backToTitle() {
    this.state = STATE.TITLE;
    this.audio.playBGM('bgm_menu');
    this.enemies = [];
    this.bullets = [];
    this.gems    = [];
  }

  // ─────────────────────────────────────────
  // UPGRADE SYSTEM
  // ─────────────────────────────────────────
  _triggerLevelUp() {
    this.state = STATE.LEVELUP;
    this.level++;
    const cards = pickThree(this._usedUpgrades);
    this.ui.setUpgradeCards(cards);
    this.particles.spawnLevelUp(this.player.x, this.player.y);
    this.audio.playSFX('sfx_levelup');
  }

  _applyUpgrade(idx) {
    const card = this.ui.cards[idx];
    if (!card) return;
    card.apply(this.player);
    if (!['extra_hp', 'regen'].includes(card.id)) {
      this._usedUpgrades.push(card.id);
    }
    this.state = STATE.PLAYING;
    this.xpNext = Math.round(this.xpNext * CFG.XP_LEVEL_SCALE);
    this.xp     = 0;
  }

  // ─────────────────────────────────────────
  // MAIN LOOP
  // ─────────────────────────────────────────
  start() {
    this.audio.playBGM('bgm_menu');
    requestAnimationFrame(t => this._loop(t));
  }

  _loop(ts) {
    const dt = Math.min((ts - this._last) / 1000, 0.05); // cap at 50ms
    this._last = ts;

    this.ctx.save();
    this.ctx.scale(this.scale, this.scale);

    switch (this.state) {
      case STATE.LOADING:  this._updateLoading(dt); break;
      case STATE.TITLE:    this._updateTitle(dt);   break;
      case STATE.PLAYING:  this._updatePlaying(dt); break;
      case STATE.LEVELUP:  this._updateLevelUp(dt); break;
      case STATE.GAMEOVER: this._updateGameOver(dt);break;
    }

    this.ctx.restore();
    requestAnimationFrame(t => this._loop(t));
  }

  // ─────────────────────────────────────────
  // STATE UPDATES
  // ─────────────────────────────────────────
  _updateLoading(dt) {
    this.ui.updateLoadingDOM(this.assets.progress);
    if (this.assets.done) {
      this.ui.hideLoading();
      this.state = STATE.TITLE;
    }
  }

  _updateTitle(dt) {
    this.ui.drawTitle(this.ctx, dt);
  }

  _updateGameOver(dt) {
    this.ui.drawGameOver(this.ctx, this.score, this.level - 1, this.elapsed, this.hiScore, dt);
  }

  _updateLevelUp(dt) {
    // Draw game world frozen
    this._drawWorld();
    // Overlay
    this.ui.drawUpgradePanel(this.ctx);
  }

  _updatePlaying(dt) {
    this.elapsed += dt;

    // ─── UPDATE ───
    this.camera.update(dt);
    this.waves.update(dt, this.enemies, this.player);

    // Player
    const shootDir = this.player.update(dt, this.keys, this.enemies);
    if (shootDir) {
      this._spawnBullets(shootDir);
    }

    // Camera follow
    this.camera.follow(this.player.x, this.player.y, dt);

    // Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.update(dt, this.player, this.enemies);

      // Enemy touches player
      if (!e.dying && this.player.alive) {
        const dx = e.x - this.player.x, dy = e.y - this.player.y;
        if (dx * dx + dy * dy < (e.radius + this.player.radius) ** 2) {
          const hit = this.player.takeDamage(e.damage);
          if (hit) {
            this.camera.shake(0.25, 4);
            this.audio.playSFX('sfx_hit');
            this.particles.spawnHit(this.player.x, this.player.y, '#ff4444');
          }
        }
      }

      if (e.dead) this.enemies.splice(i, 1);
    }

    // Bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.update(dt);
      if (!b.alive) { this.bullets.splice(i, 1); continue; }

      // Bullet vs enemies
      for (const e of this.enemies) {
        if (e.dying) continue;
        if (b.hitIds.has(e.id)) continue;
        const dx = b.x - e.x, dy = b.y - e.y;
        if (dx * dx + dy * dy < (e.radius + 6) ** 2) {
          e.takeDamage(b.damage);
          b.hitIds.add(e.id);
          this.audio.playSFX('sfx_hit');
          this.particles.spawnHit(e.x, e.y, e.tint);

          if (!e.alive) {
            this.score += e.xpVal * 10;
            this._spawnGems(e);
            this.particles.spawnDeath(e.x, e.y, e.tint);
            this.audio.playSFX('sfx_die');
          }

          if (!b.piercing) { b.alive = false; break; }
        }
      }
      if (!b.alive) { this.bullets.splice(i, 1); }
    }

    // XP Gems
    for (let i = this.gems.length - 1; i >= 0; i--) {
      const g = this.gems[i];
      g.update(dt, this.player);
      if (!g.alive) {
        this.xp += g.value;
        this.gems.splice(i, 1);
        if (this.xp >= this.xpNext) {
          this.xp = 0;
          this._triggerLevelUp();
        }
      }
    }

    // Player death
    if (!this.player.alive && this.player.dead) {
      this._onPlayerDead();
    }

    // Particles
    this.particles.update(dt);

    // ─── DRAW ───
    this._drawWorld();

    // HUD
    this.ui.drawHUD(this.ctx, this.player, this.score, this.level,
      this.xp, this.xpNext, this.elapsed);
  }

  _drawWorld() {
    const ctx = this.ctx;
    ctx.fillStyle = '#111820';
    ctx.fillRect(0, 0, this.W, this.H);

    ctx.save();
    this.camera.apply(ctx);

    // Arena
    this.arena.draw(ctx, this.camera);

    // Gems
    for (const g of this.gems) g.draw(ctx, this.assets);

    // Sort entities by Y for pseudo-depth
    const drawables = [...this.enemies];
    drawables.sort((a, b) => a.y - b.y);
    for (const e of drawables) e.draw(ctx);

    // Player
    if (this.player) this.player.draw(ctx);

    // Bullets
    for (const b of this.bullets) b.draw(ctx, this.assets);

    // Particles (world-space)
    // (drawn in screen-space below)

    ctx.restore();

    // Particles in screen space (already offset)
    this._drawParticlesScreen(ctx);
  }

  _drawParticlesScreen(ctx) {
    // Convert particle world coords to screen coords for drawing
    ctx.save();
    this.camera.apply(ctx);
    this.particles.draw(ctx);
    ctx.restore();
  }

  // ─────────────────────────────────────────
  _spawnBullets(dir) {
    const p = this.player;
    const shots = p.multiShot;
    const spread = shots > 1 ? 0.2 : 0; // radians spread per extra bullet

    for (let i = 0; i < shots; i++) {
      const angle = Math.atan2(dir.dy, dir.dx) + (i - (shots - 1) / 2) * spread;
      this.bullets.push(new Bullet(
        p.x, p.y,
        Math.cos(angle), Math.sin(angle),
        p.bulletSpd, p.damage, p.piercing,
        p.projIdx
      ));
    }
    this.audio.playSFX('sfx_shoot');
  }

  _spawnGems(enemy) {
    const count = Math.ceil(enemy.xpVal / 4);
    for (let i = 0; i < count; i++) {
      const val = Math.max(1, Math.round(enemy.xpVal / count));
      this.gems.push(new XPGem(
        enemy.x + (Math.random() - 0.5) * 20,
        enemy.y + (Math.random() - 0.5) * 20,
        val
      ));
    }
  }

  _onPlayerDead() {
    this.audio.playSFX('sfx_pdeath');
    this.audio.stopBGM();

    if (this.score > this.hiScore) {
      this.hiScore = this.score;
      localStorage.setItem('rogue_hi', String(this.hiScore));
    }
    this.state = STATE.GAMEOVER;
  }
}
