// Game loop, roll flow, auto roll, inventory wiring, and persistence.
import { AURAS, findAura, rollAura } from './auras.js';
import { createScene, setAura, step, render } from './render.js';
import * as ui from './ui.js';

const SAVE_KEY = 'aura-roll-save-v1';
const ROLL_MS = 5200;
const HOLD_MS = 1500;

if (new URLSearchParams(location.search).has('reset')) localStorage.removeItem(SAVE_KEY);

function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return { owned: s.owned || {}, equipped: s.equipped || null, rolls: s.rolls || 0 };
  } catch {
    return { owned: {}, equipped: null, rolls: 0 };
  }
}

const state = { ...loadSave(), rolling: false, auto: false, selectedId: null, filter: '' };
const persist = () => localStorage.setItem(SAVE_KEY, JSON.stringify({
  owned: state.owned, equipped: state.equipped, rolls: state.rolls,
}));

const canvas = document.getElementById('world');
const ctx = canvas.getContext('2d');
const scene = createScene();
let S = 4;
let W = 320;
let H = 180;

function resize() {
  // Integer pixel scale so the pixel art stays sharp. Fills the window.
  S = Math.max(2, Math.min(6, Math.round(innerHeight / 180)));
  W = Math.ceil(innerWidth / S);
  H = Math.ceil(innerHeight / S);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = `${W * S}px`;
  canvas.style.height = `${H * S}px`;
}
resize();
addEventListener('resize', resize);

const lockURL = ui.setupIcons();

// Keyboard
const keys = new Set();
const typing = () => document.activeElement && document.activeElement.id === 'search';
addEventListener('keydown', (e) => {
  if (typing() && e.key !== 'Escape') return;
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  keys.add(k);
  if (k === ' ' && !e.repeat) roll();
  if (k === 'i' && !e.repeat) toggleInventory();
  if (k === 'escape') closeInventory();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

const axis = (neg, pos) =>
  (keys.has(neg) ? -1 : 0) + (keys.has(pos) ? 1 : 0);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const dx = axis('a', 'd') || axis('arrowleft', 'arrowright');
  const dy = axis('w', 's') || axis('arrowup', 'arrowdown');
  step(scene, dt, dx, dy);
  const anchor = render(ctx, W, H, scene);
  ui.placeLabel(anchor, S);
  requestAnimationFrame(frame);
}

function applyEquipped(animate) {
  const aura = state.equipped ? findAura(state.equipped) : null;
  setAura(scene, aura, animate);
  ui.setLabel(aura);
  ui.setHud(state.rolls, aura);
}

// Forced outcome for automated screenshot checks. Only with ?debug in the URL.
const DEBUG = new URLSearchParams(location.search).has('debug');

async function roll(forced) {
  if (state.rolling) return;
  state.rolling = true;
  ui.setRollingUI(true);

  const winner = (DEBUG && forced) ? forced : rollAura();
  const winIndex = 42;
  const card = ui.buildStrip(winner, rollAura, winIndex);
  ui.showCase();
  await ui.spin(winIndex, ROLL_MS);
  await ui.reveal(card, winner);

  state.owned[winner.id] = (state.owned[winner.id] || 0) + 1;
  state.equipped = winner.id;
  state.rolls += 1;
  persist();
  applyEquipped(true);

  await new Promise((r) => setTimeout(r, HOLD_MS));
  ui.hideCase();
  await new Promise((r) => setTimeout(r, 400));
  state.rolling = false;
  ui.setRollingUI(false);

  if (state.auto) setTimeout(() => roll(), 600);
}

function toggleAuto() {
  state.auto = !state.auto;
  ui.setAutoUI(state.auto);
  if (state.auto && !state.rolling) roll();
}

function toggleInventory() {
  if (ui.isInventoryOpen()) closeInventory();
  else openInventory();
}

function openInventory() {
  ui.openInventory();
  refreshInventory();
  setTimeout(() => document.getElementById('search').blur(), 0);
}

function closeInventory() {
  ui.closeInventory();
}

function refreshInventory() {
  ui.renderInventory({
    owned: state.owned,
    equipped: state.equipped,
    lockURL,
    selectedId: state.selectedId,
    filter: state.filter,
  });
  const aura = state.selectedId ? findAura(state.selectedId) : null;
  ui.renderInfo({ aura, owned: state.owned, equipped: state.equipped });
}

function equip(id) {
  // Re-equipping the current aura unequips it.
  state.equipped = state.equipped === id ? null : id;
  persist();
  applyEquipped(true);
  refreshInventory();
}

// Wiring
document.getElementById('roll-btn').addEventListener('click', () => roll());
document.getElementById('auto-btn').addEventListener('click', toggleAuto);
document.getElementById('inv-btn').addEventListener('click', openInventory);
document.getElementById('inv-close').addEventListener('click', closeInventory);
document.getElementById('inv').addEventListener('click', (e) => {
  if (e.target.id === 'inv') closeInventory();
});
document.getElementById('search').addEventListener('input', (e) => {
  state.filter = e.target.value;
  refreshInventory();
});
document.getElementById('grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.slot');
  if (!btn) return;
  state.selectedId = btn.dataset.id;
  refreshInventory();
});
document.getElementById('info').addEventListener('click', (e) => {
  if (e.target.id !== 'equip-btn' || !state.selectedId) return;
  if (!state.owned[state.selectedId]) return;
  equip(state.selectedId);
});

// Start
ui.setAutoUI(false);
ui.setHud(state.rolls, state.equipped ? findAura(state.equipped) : null);
applyEquipped(false);
requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });

// Small hook for debugging and screenshot checks.
window.__game = {
  roll, equip, toggleAuto, openInventory, closeInventory, state, scene, auras: AURAS,
  select: (id) => { state.selectedId = id; refreshInventory(); },
};
