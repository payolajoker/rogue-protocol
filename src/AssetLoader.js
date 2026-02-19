export class AssetLoader {
  constructor() {
    this.images = {};
    this.audio  = {};
    this._total  = 0;
    this._loaded = 0;
  }

  img(key) { return this.images[key]; }
  sfx(key) { return this.audio[key]; }

  get progress() { return this._total === 0 ? 1 : this._loaded / this._total; }
  get done()     { return this._loaded >= this._total; }

  loadImage(key, src) {
    this._total++;
    const img = new Image();
    img.onload  = () => this._loaded++;
    img.onerror = () => { console.warn('IMG fail:', src); this._loaded++; };
    img.src = src;
    this.images[key] = img;
  }

  loadAudio(key, src, loop = false) {
    this._total++;
    const a = new Audio();
    a.loop = loop;
    a.preload = 'auto';
    let fired = false;
    const done = () => { if (!fired) { fired = true; this._loaded++; } };
    a.addEventListener('canplaythrough', done, { once: true });
    a.addEventListener('error', () => { console.warn('AUD fail:', src); done(); }, { once: true });
    // Timeout fallback – some browsers never fire canplaythrough
    setTimeout(done, 3000);
    a.src = src;
    this.audio[key] = a;
  }

  loadAll() {
    // Player
    this.loadImage('player_walk', 'assets/sprites/player/walk1.png');
    this.loadImage('player_death', 'assets/sprites/player/death1.png');

    // Enemies
    for (let i = 1; i <= 6; i++) {
      this.loadImage(`enemy${i}_run`,   `assets/sprites/enemies/e${i}/run.png`);
      this.loadImage(`enemy${i}_death`, `assets/sprites/enemies/e${i}/death.png`);
    }

    // Projectiles (6 variants)
    for (let i = 1; i <= 6; i++) {
      this.loadImage(`proj${i}`, `assets/sprites/projectiles/p${i}.png`);
    }

    // Effects (4 types)
    for (let i = 1; i <= 4; i++) {
      this.loadImage(`fx${i}`, `assets/sprites/effects/fx${i}.png`);
    }

    // XP gems
    for (let i = 1; i <= 5; i++) {
      this.loadImage(`xp${i}`, `assets/sprites/xp/xp${i}.png`);
    }

    // GUI
    this.loadImage('hp_back',   'assets/sprites/gui/bars/hp_back.png');
    this.loadImage('hp_green',  'assets/sprites/gui/bars/hp_green.png');
    this.loadImage('hp_red',    'assets/sprites/gui/bars/hp_red.png');
    this.loadImage('hp_yellow', 'assets/sprites/gui/bars/hp_yellow.png');
    this.loadImage('cursor',    'assets/sprites/gui/cursor/cursor.png');
    this.loadImage('logo',      'assets/sprites/gui/logo.png');

    // Tiles (all 40)
    for (let i = 1; i <= 40; i++) {
      const pad = String(i).padStart(2, '0');
      this.loadImage(`tile${i}`, `assets/tiles/tile${pad}.png`);
    }

    // Grass objects
    for (let i = 1; i <= 16; i++) {
      this.loadImage(`grass${i}`, `assets/sprites/gui/objects/grass${i}.png`);
    }

    // Background layers
    for (let i = 1; i <= 11; i++) {
      this.loadImage(`bg${i}`, `assets/backgrounds/city1/layer${i}.png`);
    }

    // Audio
    this.loadAudio('bgm_menu',   'assets/audio/bgm_menu.mp3',   true);
    this.loadAudio('bgm_battle', 'assets/audio/bgm_battle.mp3', true);
    this.loadAudio('sfx_shoot',  'assets/audio/sfx_shoot.wav');
    this.loadAudio('sfx_hit',    'assets/audio/sfx_hit.wav');
    this.loadAudio('sfx_levelup','assets/audio/sfx_levelup.wav');
    this.loadAudio('sfx_die',    'assets/audio/sfx_enemy_die.wav');
    this.loadAudio('sfx_pdeath', 'assets/audio/sfx_player_die.wav');
  }
}
