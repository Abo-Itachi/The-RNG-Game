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
  { id: 'starscourge', name: 'Starscourge', rarity: 'legendary', color: '#ff5a3d', edge: '#b02a10' },
  { id: 'nihility', name: 'Nihility', rarity: 'legendary', color: '#d8d8ff', edge: '#7f7fb8' },
  { id: 'celestial-divine', name: 'Celestial: Divine', rarity: 'legendary', color: '#ffe9a0', edge: '#c9a53a' },
  { id: 'solar-solstice', name: 'Solar: Solstice', rarity: 'epic', color: '#ffb347', edge: '#c26a10' },
  { id: 'bounded-unbound', name: 'Bounded Unbound', rarity: 'epic', color: '#ff4fd8', edge: '#a31b8a' },
  { id: 'magnetic-reverse-polarity', name: 'Magnetic: Reverse Polarity', rarity: 'epic', color: '#7aa7ff', edge: '#2d56b8' },
  { id: 'dead', name: 'Dead', rarity: 'epic', color: '#0f5a24', edge: '#2fbf55',
    glow: '#06330f', labelColor: '#6dff8e', special: 'dead' },
  { id: 'glacier', name: 'Glacier', rarity: 'rare', color: '#9ff0ff', edge: '#4fd3f0' },
  { id: 'twilight', name: 'Twilight', rarity: 'rare', color: '#8f7bff', edge: '#5a46c9' },
  { id: 'lunar-full-moon', name: 'Lunar: Full Moon', rarity: 'rare', color: '#e8ecff', edge: '#9aa6d8' },
  { id: 'arcane', name: 'Arcane', rarity: 'rare', color: '#5ad0ff', edge: '#1f7fb0' },
  { id: 'aquatic-flame', name: 'Aquatic: Flame', rarity: 'uncommon', color: '#3ee0d0', edge: '#1a9c90' },
  { id: 'virtual', name: 'Virtual', rarity: 'uncommon', color: '#c0ff7a', edge: '#78b83a' },
  { id: 'starrider', name: 'StarRider', rarity: 'common', color: '#ffd0f0', edge: '#b080a8' },
  { id: 'celestial', name: 'Celestial', rarity: 'common', color: '#a8e0ff', edge: '#5a9ec8' },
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
