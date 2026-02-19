import { CFG, WORLD_W, WORLD_H } from './Config.js';

const TX = CFG.WORLD_TILES_X;
const TY = CFG.WORLD_TILES_Y;
const TS = CFG.TILE_SIZE;

// LCG pseudo-random (deterministic)
function mkRng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 0xFFFFFFFF; };
}

export class Arena {
  constructor(assets) {
    this.assets = assets;
    this._buildMap();
    this._buildObjects();
  }

  _buildMap() {
    const rng = mkRng(12345);
    this.map = new Uint8Array(TX * TY);
    for (let i = 0; i < this.map.length; i++) {
      const r = rng();
      if (r < 0.55)       this.map[i] = 1;
      else if (r < 0.75)  this.map[i] = 2;
      else if (r < 0.85)  this.map[i] = 3;
      else if (r < 0.92)  this.map[i] = 4;
      else                this.map[i] = 5;
    }
  }

  _buildObjects() {
    const rng = mkRng(99999);
    this.objects = [];
    for (let i = 0; i < 120; i++) {
      this.objects.push({
        x: rng() * WORLD_W,
        y: rng() * WORLD_H,
        variant: Math.floor(rng() * 16) + 1,
      });
    }
  }

  draw(ctx, camera) {
    const sx = Math.max(0, Math.floor(camera.x / TS));
    const sy = Math.max(0, Math.floor(camera.y / TS));
    const ex = Math.min(TX, Math.ceil((camera.x + camera.viewW) / TS) + 1);
    const ey = Math.min(TY, Math.ceil((camera.y + camera.viewH) / TS) + 1);

    for (let ty = sy; ty < ey; ty++) {
      for (let tx = sx; tx < ex; tx++) {
        const id = this.map[ty * TX + tx];
        const img = this.assets.img(`tile${id}`);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, tx * TS, ty * TS, TS, TS);
        } else {
          // Fallback solid color
          ctx.fillStyle = id === 1 ? '#1a2a1a' : id === 2 ? '#1a2218' : '#162018';
          ctx.fillRect(tx * TS, ty * TS, TS, TS);
        }
      }
    }

    // Draw grass decorations
    for (const obj of this.objects) {
      if (!camera.isVisible(obj.x - 8, obj.y - 8, 16, 16)) continue;
      const img = this.assets.img(`grass${obj.variant}`);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, obj.x - 8, obj.y - 8, 16, 16);
      }
    }

    // World border
    ctx.strokeStyle = '#00ffcc44';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, WORLD_W - 4, WORLD_H - 4);
  }
}
