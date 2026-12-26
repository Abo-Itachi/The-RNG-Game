// Aura data and the roll itself.
//
// `label` is the odds the player sees. `chance` is the real probability used
// by the roll. Legendary and Epic are rolled a bit more often than their label
// says. Common has no fixed chance: it takes whatever the other tiers leave.

export const RARITIES = {
  legendary: { name: 'Legendary', label: '1 in 100', color: '#ffc53d', rank: 5, chance: 1 / 85 },
  epic:      { name: 'Epic',      label: '1 in 50',  color: '#b86bff', rank: 4, chance: 1 / 42 },
  rare:      { name: 'Rare',      label: '1 in 10',  color: '#3ea8ff', rank: 3, chance: 1 / 10 },
  uncommon:  { name: 'Uncommon',  label: '1 in 4',   color: '#5fd16b', rank: 2, chance: 1 / 4 },
  common:    { name: 'Common',    label: '1 in 2',   color: '#b8c0c8', rank: 1, chance: null },
};

export const AURAS = [
  { id: 'sunfall',  name: 'Sunfall',  rarity: 'legendary', color: '#ffd34d', edge: '#ffb400' },
  { id: 'crimson',  name: 'Crimson',  rarity: 'legendary', color: '#e8283c', edge: '#a80d1f' },
  { id: 'void',     name: 'Void',     rarity: 'epic',      color: '#8f3dff', edge: '#5a1fb0' },
  { id: 'dead',     name: 'Dead',     rarity: 'epic',      color: '#0f5a24', edge: '#2fbf55',
    glow: '#06330f', labelColor: '#6dff8e', special: 'dead' },
  { id: 'tide',     name: 'Tide',     rarity: 'rare',      color: '#3d7bff', edge: '#1f4fd0' },
  { id: 'glacier',  name: 'Glacier',  rarity: 'rare',      color: '#9ff0ff', edge: '#4fd3f0' },
  { id: 'ember',    name: 'Ember',    rarity: 'uncommon',  color: '#ff8a3d', edge: '#e0581a' },
  { id: 'sprout',   name: 'Sprout',   rarity: 'uncommon',  color: '#9cf07a', edge: '#4fbf3a' },
  { id: 'dust',     name: 'Dust',     rarity: 'common',    color: '#efe4c8', edge: '#b9a878' },
  { id: 'mist',     name: 'Mist',     rarity: 'common',    color: '#d6e2ee', edge: '#8fa6bd' },
];

export function findAura(id) {
  return AURAS.find((a) => a.id === id) || null;
}

// Cryptographically random float in [0, 1).
export function randomFloat() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
}

export function rollRarity(r = randomFloat()) {
  let acc = 0;
  for (const key of ['legendary', 'epic', 'rare', 'uncommon']) {
    acc += RARITIES[key].chance;
    if (r < acc) return key;
  }
  return 'common';
}

export function rollAura() {
  const rarity = rollRarity();
  const pool = AURAS.filter((a) => a.rarity === rarity);
  return pool[Math.floor(randomFloat() * pool.length)];
}
