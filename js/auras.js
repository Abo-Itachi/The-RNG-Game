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

// Names and tier grouping from the Sol's RNG wiki Auras page.
// Common (1/2) and Uncommon (1/4) match the wiki's own rarities exactly.
export const AURAS = [
  { id: 'common', name: 'Common', rarity: 'common', color: '#e8e8e8', edge: '#9a9a9a' },
  { id: 'natural', name: 'Natural', rarity: 'common', color: '#8be07a', edge: '#3f9a3a' },
  { id: 'uncommon', name: 'Uncommon', rarity: 'uncommon', color: '#7dd3fc', edge: '#2a7fb0' },
  { id: 'good', name: 'Good', rarity: 'uncommon', color: '#ffe27a', edge: '#c99a1a' },
  { id: 'rare', name: 'Rare', rarity: 'rare', color: '#60a5fa', edge: '#1e50a0' },
  { id: 'divinus', name: 'Divinus', rarity: 'rare', color: '#fde68a', edge: '#b8860b' },
  { id: 'crystallized', name: 'Crystallized', rarity: 'rare', color: '#c4b5fd', edge: '#6d4fc9' },
  { id: 'dizzy', name: 'Dizzy', rarity: 'rare', color: '#f9a8d4', edge: '#b03a7a' },
  { id: 'glacier', name: 'Glacier', rarity: 'epic', color: '#9ff0ff', edge: '#4fd3f0' },
  { id: 'magnetic', name: 'Magnetic', rarity: 'epic', color: '#7aa7ff', edge: '#2d56b8' },
  { id: 'ash', name: 'Ash', rarity: 'epic', color: '#9ca3af', edge: '#4b5563' },
  { id: 'precious', name: 'Precious', rarity: 'epic', color: '#ff8fd1', edge: '#b0307a' },
  { id: 'undead', name: 'Undead', rarity: 'epic', color: '#0f5a24', edge: '#2fbf55',
    glow: '#06330f', labelColor: '#6dff8e', special: 'dead' },
  { id: 'lunar', name: 'Lunar', rarity: 'legendary', color: '#e8ecff', edge: '#9aa6d8' },
  { id: 'solar', name: 'Solar', rarity: 'legendary', color: '#ffb347', edge: '#c26a10' },
  { id: 'starlight', name: 'Starlight', rarity: 'legendary', color: '#fff3b0', edge: '#d4a017' },
  { id: 'starrider', name: 'StarRider', rarity: 'legendary', color: '#ff7a59', edge: '#b8381a' },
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
