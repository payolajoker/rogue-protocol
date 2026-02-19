export const CFG = {
  // Canvas
  BASE_W: 480,
  BASE_H: 270,
  SCALE: 3,

  // World
  TILE_SIZE: 32,
  WORLD_TILES_X: 64,
  WORLD_TILES_Y: 64,

  // Player
  PLAYER_SPEED: 160,
  PLAYER_HP: 100,
  PLAYER_FIRE_RATE: 0.85,       // seconds between shots
  PLAYER_BULLET_SPEED: 380,
  PLAYER_BULLET_DMG: 25,
  PLAYER_SIZE: 48,
  PLAYER_RADIUS: 11,
  PLAYER_PICKUP_RADIUS: 55,

  // Enemies config [speed, hp, damage, size, xpValue, color]
  ENEMY_TYPES: [
    null, // index 0 unused
    { speed: 75,  hp: 30,  dmg: 8,  size: 40, xp: 3,  tint: '#ff6666', frames: 6, deathFrames: 4 },
    { speed: 55,  hp: 70,  dmg: 12, size: 48, xp: 6,  tint: '#ff9966', frames: 6, deathFrames: 4 },
    { speed: 40,  hp: 140, dmg: 18, size: 56, xp: 12, tint: '#cc44ff', frames: 6, deathFrames: 4 },
    { speed: 85,  hp: 45,  dmg: 10, size: 44, xp: 8,  tint: '#44ccff', frames: 6, deathFrames: 4 },
    { speed: 60,  hp: 200, dmg: 22, size: 60, xp: 20, tint: '#ff4444', frames: 6, deathFrames: 4 },
    { speed: 35,  hp: 400, dmg: 30, size: 72, xp: 40, tint: '#ff0066', frames: 6, deathFrames: 4 },
  ],

  // XP
  XP_PER_LEVEL_BASE: 30,
  XP_LEVEL_SCALE: 1.4,

  // Waves (unlock at time in seconds)
  WAVE_INTERVAL: 14,
  ENEMY_UNLOCK_TIMES: [0, 0, 30, 60, 90, 120, 180],

  // Particles
  PARTICLE_GRAVITY: 120,
};

export const WORLD_W = CFG.TILE_SIZE * CFG.WORLD_TILES_X;
export const WORLD_H = CFG.TILE_SIZE * CFG.WORLD_TILES_Y;
