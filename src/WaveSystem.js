import { CFG, WORLD_W, WORLD_H } from './Config.js';
import { Enemy } from './Enemy.js';

export class WaveSystem {
  constructor(assets) {
    this.assets   = assets;
    this.timer    = CFG.WAVE_INTERVAL * 0.4; // first wave comes quickly
    this.waveNum  = 0;
    this.elapsed  = 0;
  }

  update(dt, enemies, player) {
    this.elapsed += dt;
    this.timer   -= dt;

    if (this.timer <= 0) {
      this._spawnWave(enemies, player);
      this.waveNum++;
      // Wave interval decreases slightly over time (min 8s)
      this.timer = Math.max(8, CFG.WAVE_INTERVAL - this.waveNum * 0.4);
    }
  }

  _spawnWave(enemies, player) {
    // How many enemies this wave
    const count = 4 + Math.floor(this.waveNum * 1.6);

    // Which types are available (unlock by elapsed time)
    const available = [];
    for (let t = 1; t <= 6; t++) {
      if (this.elapsed >= CFG.ENEMY_UNLOCK_TIMES[t]) available.push(t);
    }

    for (let i = 0; i < count; i++) {
      const type = available[Math.floor(Math.random() * available.length)];
      const { x, y } = this._edgePos(player);
      enemies.push(new Enemy(x, y, type, this.assets));
    }
  }

  /** Random position on the off-screen edge around the player */
  _edgePos(player) {
    const margin = 80;
    const viewR  = 320; // approx half-screen diagonal + buffer
    const angle  = Math.random() * Math.PI * 2;
    const dist   = viewR + margin + Math.random() * 100;
    const x = Math.max(10, Math.min(WORLD_W - 10, player.x + Math.cos(angle) * dist));
    const y = Math.max(10, Math.min(WORLD_H - 10, player.y + Math.sin(angle) * dist));
    return { x, y };
  }
}
