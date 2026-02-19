import { CFG }         from './Config.js';
import { AssetLoader } from './AssetLoader.js';
import { Game }        from './Game.js';

const canvas = document.getElementById('canvas');
const SCALE  = CFG.SCALE;

canvas.width  = CFG.BASE_W * SCALE;
canvas.height = CFG.BASE_H * SCALE;

// Fit to window while keeping pixel-perfect scaling
function resize() {
  const sx = window.innerWidth  / canvas.width;
  const sy = window.innerHeight / canvas.height;
  const s  = Math.min(sx, sy);
  canvas.style.width  = `${canvas.width  * s}px`;
  canvas.style.height = `${canvas.height * s}px`;
}
window.addEventListener('resize', resize);
resize();

const assets = new AssetLoader();
assets.loadAll();

const game = new Game(canvas, assets, SCALE);
game.start();
