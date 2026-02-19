export class UI {
  constructor(assets, W, H) {
    this.assets   = assets;
    this.W        = W;   // base (un-scaled) width
    this.H        = H;
    this._bgScroll = 0;

    // Upgrade card state
    this.cards       = [];
    this.hoveredCard = -1;
    this.mouseX      = 0;
    this.mouseY      = 0;
  }

  setMouse(x, y) {
    this.mouseX = x;
    this.mouseY = y;
  }

  // ─────────────────────────────────────────
  // LOADING SCREEN (in DOM, not canvas)
  // ─────────────────────────────────────────
  updateLoadingDOM(progress) {
    const bar  = document.getElementById('loading-bar');
    const text = document.getElementById('loading-text');
    if (bar)  bar.style.width = `${(progress * 100).toFixed(0)}%`;
    if (text) text.textContent = progress >= 1 ? 'READY' : `LOADING... ${(progress * 100).toFixed(0)}%`;
  }

  hideLoading() {
    const el = document.getElementById('loading');
    if (el) el.style.display = 'none';
  }

  // ─────────────────────────────────────────
  // TITLE SCREEN
  // ─────────────────────────────────────────
  drawTitle(ctx, dt) {
    this._bgScroll += dt * 18;

    // Dark background
    ctx.fillStyle = '#06060f';
    ctx.fillRect(0, 0, this.W, this.H);

    // Parallax city background
    for (let i = 11; i >= 1; i--) {
      const img = this.assets.img(`bg${i}`);
      if (!img || !img.complete || img.naturalWidth === 0) continue;
      const spd   = (12 - i) * 0.25;
      const offX  = (-this._bgScroll * spd) % this.W;
      const scale = this.H / img.naturalHeight;
      const w     = img.naturalWidth * scale;
      for (let x = offX; x < this.W + w; x += w) {
        ctx.drawImage(img, x, 0, w, this.H);
      }
    }

    // Dark overlay
    ctx.fillStyle = 'rgba(6,6,15,0.55)';
    ctx.fillRect(0, 0, this.W, this.H);

    // Logo
    const logo = this.assets.img('logo');
    if (logo && logo.complete && logo.naturalWidth > 0) {
      const lw = Math.min(320, this.W * 0.66);
      const lh = lw * (logo.naturalHeight / logo.naturalWidth);
      ctx.drawImage(logo, (this.W - lw) / 2, this.H * 0.12, lw, lh);
    } else {
      this._drawText(ctx, 'ROGUE PROTOCOL', this.W / 2, this.H * 0.22,
        { size: 22, color: '#00ffcc', shadow: '#00ffcc', glow: true, align: 'center' });
    }

    // Sub-text
    this._drawText(ctx, 'SURVIVE THE ENDLESS SWARM', this.W / 2, this.H * 0.46,
      { size: 7, color: '#aaffee88', align: 'center', letterSpacing: 2 });

    // Blinking start button
    const blink = Math.sin(Date.now() / 400) > 0;
    if (blink) {
      this._drawText(ctx, '[ CLICK  OR  PRESS  ANY  KEY ]', this.W / 2, this.H * 0.62,
        { size: 8, color: '#00ffcc', shadow: '#00ffcc', glow: true, align: 'center' });
    }

    // Controls hint
    this._drawText(ctx, 'WASD / ARROWS  ·  AUTO-SHOOT  ·  COLLECT XP  ·  LEVEL UP', this.W / 2, this.H * 0.74,
      { size: 5, color: '#ffffff44', align: 'center' });

    // Version
    this._drawText(ctx, 'v1.0', this.W - 8, this.H - 8,
      { size: 5, color: '#ffffff22', align: 'right' });
  }

  // ─────────────────────────────────────────
  // LEVEL-UP UPGRADE CARDS
  // ─────────────────────────────────────────
  setUpgradeCards(cards) {
    this.cards = cards;
  }

  drawUpgradePanel(ctx) {
    // Dim overlay
    ctx.fillStyle = 'rgba(6,6,15,0.75)';
    ctx.fillRect(0, 0, this.W, this.H);

    // Title
    this._drawText(ctx, '— LEVEL UP —', this.W / 2, this.H * 0.14,
      { size: 12, color: '#ffdd44', shadow: '#ffaa00', glow: true, align: 'center' });
    this._drawText(ctx, 'Choose an upgrade', this.W / 2, this.H * 0.26,
      { size: 6, color: '#aaaaaa', align: 'center' });

    const n      = this.cards.length;
    const cardW  = 120;
    const cardH  = 90;
    const gap    = 14;
    const totalW = n * cardW + (n - 1) * gap;
    const startX = (this.W - totalW) / 2;
    const cardY  = this.H / 2 - cardH / 2 + 10;

    this.hoveredCard = -1;

    for (let i = 0; i < n; i++) {
      const card = this.cards[i];
      const cx   = startX + i * (cardW + gap);
      const mx   = this.mouseX, my = this.mouseY;
      const hover= mx >= cx && mx <= cx + cardW && my >= cardY && my <= cardY + cardH;
      if (hover) this.hoveredCard = i;

      this._drawCard(ctx, card, cx, cardY, cardW, cardH, hover);
    }
  }

  _drawCard(ctx, card, x, y, w, h, hover) {
    // Background
    ctx.save();
    if (hover) {
      ctx.shadowBlur  = 18;
      ctx.shadowColor = card.color;
    }
    ctx.fillStyle = hover ? '#1a1a2e' : '#0e0e1f';
    this._roundRect(ctx, x, y, w, h, 6);
    ctx.fill();

    // Border
    ctx.strokeStyle = hover ? card.color : card.color + '66';
    ctx.lineWidth   = hover ? 2 : 1;
    this._roundRect(ctx, x, y, w, h, 6);
    ctx.stroke();
    ctx.restore();

    // Color bar top
    ctx.fillStyle = card.color + 'aa';
    this._roundRect(ctx, x, y, w, 4, 3);
    ctx.fill();

    // Icon
    ctx.font      = '22px serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.icon, x + w / 2, y + 30);

    // Name
    this._drawText(ctx, card.name, x + w / 2, y + 50,
      { size: 7, color: '#ffffff', align: 'center', bold: true });

    // Description
    this._drawText(ctx, card.desc, x + w / 2, y + 65,
      { size: 5, color: '#aaaaaa', align: 'center' });
  }

  /** Returns index of clicked card, or -1 */
  checkCardClick(mx, my) {
    const n      = this.cards.length;
    const cardW  = 120;
    const cardH  = 90;
    const gap    = 14;
    const totalW = n * cardW + (n - 1) * gap;
    const startX = (this.W - totalW) / 2;
    const cardY  = this.H / 2 - cardH / 2 + 10;

    for (let i = 0; i < n; i++) {
      const cx = startX + i * (cardW + gap);
      if (mx >= cx && mx <= cx + cardW && my >= cardY && my <= cardY + cardH) return i;
    }
    return -1;
  }

  // ─────────────────────────────────────────
  // HUD
  // ─────────────────────────────────────────
  drawHUD(ctx, player, score, level, xp, xpNext, elapsed) {
    const pad = 8;

    // HP bar
    this._drawBar(ctx, pad, pad, 120, 10, player.hp / player.maxHP,
      '#ff3333', '#660000', 'HP', `${Math.ceil(player.hp)}/${player.maxHP}`);

    // XP bar
    this._drawBar(ctx, pad, pad + 16, 120, 8, xp / xpNext,
      '#44ff88', '#004422', 'XP', '');

    // Level badge
    this._drawText(ctx, `LV.${level}`, 136, pad + 6,
      { size: 7, color: '#ffdd44', shadow: '#aa8800', bold: true });

    // Score + time (top right)
    const timeStr = this._formatTime(elapsed);
    this._drawText(ctx, `SCORE: ${score}`, this.W - pad, pad + 8,
      { size: 7, color: '#ffffff', align: 'right' });
    this._drawText(ctx, timeStr, this.W - pad, pad + 20,
      { size: 6, color: '#aaaaaa', align: 'right' });

    // Custom cursor
    const cur = this.assets.img('cursor');
    if (cur && cur.complete && cur.naturalWidth > 0) {
      ctx.drawImage(cur, this.mouseX - 2, this.mouseY - 2, 17, 20);
    } else {
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(this.mouseX, this.mouseY - 5);
      ctx.lineTo(this.mouseX, this.mouseY + 5);
      ctx.moveTo(this.mouseX - 5, this.mouseY);
      ctx.lineTo(this.mouseX + 5, this.mouseY);
      ctx.stroke();
    }
  }

  _drawBar(ctx, x, y, w, h, pct, fillColor, bgColor, label, valueText) {
    // Background
    ctx.fillStyle = '#00000066';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);

    ctx.fillStyle = bgColor;
    ctx.fillRect(x, y, w, h);

    // Fill
    ctx.fillStyle = fillColor;
    const fw = Math.max(0, Math.min(w, w * pct));
    ctx.fillRect(x, y, fw, h);

    // Border
    ctx.strokeStyle = '#ffffff33';
    ctx.lineWidth   = 1;
    ctx.strokeRect(x, y, w, h);
  }

  // ─────────────────────────────────────────
  // GAME OVER SCREEN
  // ─────────────────────────────────────────
  drawGameOver(ctx, score, level, elapsed, hiScore, dt) {
    this._bgScroll += dt * 8;

    ctx.fillStyle = 'rgba(6,6,15,0.9)';
    ctx.fillRect(0, 0, this.W, this.H);

    this._drawText(ctx, 'GAME  OVER', this.W / 2, this.H * 0.2,
      { size: 18, color: '#ff3333', shadow: '#880000', glow: true, align: 'center' });

    const lines = [
      { t: 'SCORE',    v: String(score) },
      { t: 'LEVEL',    v: String(level) },
      { t: 'SURVIVED', v: this._formatTime(elapsed) },
      { t: 'BEST',     v: String(hiScore) },
    ];
    lines.forEach((l, i) => {
      const y = this.H * 0.38 + i * 24;
      this._drawText(ctx, l.t, this.W / 2 - 40, y,
        { size: 7, color: '#888888', align: 'right' });
      this._drawText(ctx, l.v, this.W / 2 + 44, y,
        { size: 8, color: '#ffffff', align: 'right', bold: true });
    });

    // Blink restart hint
    if (Math.sin(Date.now() / 400) > 0) {
      this._drawText(ctx, '[ CLICK  OR  PRESS  ANY  KEY  TO  RETRY ]', this.W / 2, this.H * 0.8,
        { size: 7, color: '#00ffcc', shadow: '#00ffcc', glow: true, align: 'center' });
    }
  }

  // ─────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────
  _drawText(ctx, text, x, y, opts = {}) {
    const size    = opts.size    || 8;
    const color   = opts.color   || '#ffffff';
    const shadow  = opts.shadow;
    const align   = opts.align   || 'left';
    const bold    = opts.bold    ? 'bold ' : '';
    ctx.font      = `${bold}${size}px 'Courier New', monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'top';

    if (shadow) {
      ctx.fillStyle = shadow;
      ctx.fillText(text, x + 1, y + 1);
    }
    if (opts.glow) {
      ctx.save();
      ctx.shadowBlur  = 10;
      ctx.shadowColor = shadow || color;
      ctx.fillStyle   = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    } else {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  _formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
}
