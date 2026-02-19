export const ALL_UPGRADES = [
  {
    id: 'rapid_fire',
    name: 'Rapid Fire',
    desc: 'Fire rate +25%',
    icon: '🔫',
    color: '#ff9944',
    apply(p) { p.fireRate = Math.max(0.2, p.fireRate * 0.75); }
  },
  {
    id: 'power_shot',
    name: 'Power Shot',
    desc: 'Damage +50%',
    icon: '💥',
    color: '#ff4444',
    apply(p) { p.damage = Math.round(p.damage * 1.5); }
  },
  {
    id: 'swift_boots',
    name: 'Swift Boots',
    desc: 'Move speed +20%',
    icon: '👟',
    color: '#44aaff',
    apply(p) { p.speed *= 1.2; }
  },
  {
    id: 'extra_hp',
    name: 'Recovery',
    desc: 'Restore 40 HP',
    icon: '❤️',
    color: '#ff6688',
    apply(p) { p.hp = Math.min(p.maxHP, p.hp + 40); }
  },
  {
    id: 'multishot',
    name: 'Multi-Shot',
    desc: 'Fire one extra bullet',
    icon: '🎯',
    color: '#ffcc00',
    apply(p) { p.multiShot = Math.min(5, p.multiShot + 1); }
  },
  {
    id: 'piercing',
    name: 'Piercing',
    desc: 'Bullets pierce enemies',
    icon: '⚡',
    color: '#cc44ff',
    apply(p) { p.piercing = true; }
  },
  {
    id: 'magnet',
    name: 'Magnet',
    desc: 'XP pickup range ×1.5',
    icon: '🧲',
    color: '#44ffcc',
    apply(p) { p.pickupR *= 1.5; }
  },
  {
    id: 'regen',
    name: 'Regeneration',
    desc: 'Slowly regenerate HP',
    icon: '💚',
    color: '#44ff88',
    apply(p) { p.regenRate += 3; }
  },
  {
    id: 'max_hp',
    name: 'Iron Body',
    desc: 'Max HP +50',
    icon: '🛡️',
    color: '#aaaaff',
    apply(p) { p.maxHP += 50; p.hp = Math.min(p.hp + 25, p.maxHP); }
  },
  {
    id: 'bullet_speed',
    name: 'Velocity',
    desc: 'Bullet speed +30%',
    icon: '🌀',
    color: '#ffffff',
    apply(p) { p.bulletSpd *= 1.3; }
  },
];

export function pickThree(exclude = []) {
  const pool = ALL_UPGRADES.filter(u => !exclude.includes(u.id) || u.id === 'extra_hp');
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}
