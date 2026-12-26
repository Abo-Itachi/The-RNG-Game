// DOM work: the case strip, labels, the inventory modal and HUD.
import { RARITIES, AURAS } from './auras.js';
import { BAG_ROWS, BAG_PAL, LOCK_ROWS, LOCK_PAL, rowsToCanvas } from './pixel.js';

const $ = (sel) => document.querySelector(sel);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CARD_W = 128;
const CARD_GAP = 8;
const PITCH = CARD_W + CARD_GAP;
const PAD = 12;
export const STRIP_LENGTH = 60;

export function setupIcons() {
  $('#bag-icon').src = rowsToCanvas(BAG_ROWS, BAG_PAL).toDataURL();
  return rowsToCanvas(LOCK_ROWS, LOCK_PAL).toDataURL();
}

// Every card reads ??? and shows only its rarity colour, like a case-opening strip.
export function buildStrip(winner, filler, winIndex) {
  const strip = $('#strip');
  strip.innerHTML = '';
  for (let i = 0; i < STRIP_LENGTH; i++) {
    const aura = i === winIndex ? winner : filler();
    const el = document.createElement('div');
    el.className = 'card';
    el.style.setProperty('--rc', RARITIES[aura.rarity].color);
    // Only the winning card hides its name. Every other card shows its real aura name.
    const label = i === winIndex ? '???' : aura.name.toUpperCase();
    el.innerHTML = `<div class="rar"></div><div class="txt${i === winIndex ? '' : ' small'}">${label}</div>`;
    strip.appendChild(el);
  }
  strip.style.transform = 'translate3d(0,0,0)';
  return strip.children[winIndex];
}

export function showCase() {
  $('#case').classList.remove('hidden');
}

export function hideCase() {
  $('#case').classList.add('hidden');
}

// Slide the strip so the winning card lands under the marker, with a small random offset.
// The marker ticks each time a card passes under it, and the strip eases out slowly.
export function spin(winIndex, duration) {
  const strip = $('#strip');
  const marker = document.querySelector('.marker');
  const center = $('#case-window').clientWidth / 2;
  const jitter = (Math.random() * 2 - 1) * (CARD_W / 2 - 14);
  const end = center - (PAD + winIndex * PITCH + CARD_W / 2) + jitter;
  return new Promise((resolve) => {
    const t0 = performance.now();
    let lastIdx = -1;
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - t, 5);
      const x = end * e;
      strip.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      const idx = Math.round((center - x - PAD - CARD_W / 2) / PITCH);
      if (idx !== lastIdx) {
        lastIdx = idx;
        marker.classList.remove('tick');
        void marker.offsetWidth;
        marker.classList.add('tick');
      }
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}

// The ??? card flips, and its text becomes the aura name in place. No popup.
export async function reveal(card, aura) {
  card.classList.add('flip');
  await sleep(200);
  const txt = card.querySelector('.txt');
  txt.textContent = aura.name.toUpperCase();
  txt.classList.add('small');
  card.style.setProperty('--aura', aura.color);
  card.style.setProperty('--aura-text', aura.labelColor || aura.color);
  card.classList.add('revealed');
  await sleep(220);
}

export function setRollingUI(rolling) {
  $('#roll-btn').disabled = rolling;
}

export function setAutoUI(on) {
  const b = $('#auto-btn');
  b.textContent = on ? 'AUTO: ON' : 'AUTO: OFF';
  b.classList.toggle('on', on);
}

export function setHud(rolls, equipped) {
  $('#hud-rolls').textContent = rolls;
  $('#hud-aura').textContent = equipped ? equipped.name.toUpperCase() : 'NONE';
}

export function setLabel(aura) {
  const el = $('#aura-label');
  if (!aura) {
    el.hidden = true;
    return;
  }
  const rar = RARITIES[aura.rarity];
  el.hidden = false;
  el.style.setProperty('--rc', rar.color);
  el.style.setProperty('--ac', aura.labelColor || aura.color);
  el.querySelector('.odds').textContent = rar.label;
  el.querySelector('.name').textContent = aura.name;
}

// Keep the label above the character's head.
export function placeLabel(anchor, scale) {
  const el = $('#aura-label');
  if (el.hidden) return;
  el.style.left = `${Math.round(anchor.x * scale)}px`;
  el.style.top = `${Math.round(anchor.y * scale - 10)}px`;
}

export function renderInventory({ owned, equipped, lockURL, selectedId, filter }) {
  const grid = $('#grid');
  grid.innerHTML = '';
  const q = (filter || '').trim().toLowerCase();
  const list = AURAS
    .slice()
    .sort((a, b) => RARITIES[b.rarity].rank - RARITIES[a.rarity].rank || a.name.localeCompare(b.name))
    .filter((a) => !q || a.name.toLowerCase().includes(q) || RARITIES[a.rarity].name.toLowerCase().includes(q));

  for (const aura of list) {
    const count = owned[aura.id] || 0;
    const rar = RARITIES[aura.rarity];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.id = aura.id;
    btn.className = 'slot' + (count ? '' : ' locked');
    if (aura.id === equipped) btn.classList.add('equipped');
    if (aura.id === selectedId) btn.classList.add('selected');
    btn.style.setProperty('--c', count ? (aura.labelColor || aura.color) : rar.color);
    if (count) {
      btn.innerHTML = `<span class="sname">${aura.name.toUpperCase()}</span>` +
        `<span class="smeta">x${count}${aura.id === equipped ? ' E' : ''}</span>`;
    } else {
      btn.innerHTML = `<img src="${lockURL}" alt="">`;
    }
    grid.appendChild(btn);
  }
  if (!list.length) {
    grid.innerHTML = '<div class="empty-note">NO MATCHES</div>';
  }
}

export function renderInfo({ aura, owned, equipped }) {
  const el = $('#info');
  if (!aura) {
    el.innerHTML = '<div class="row">SELECT AN AURA</div>';
    el.style.removeProperty('--ac');
    return;
  }
  const rar = RARITIES[aura.rarity];
  const count = owned[aura.id] || 0;
  const isEq = equipped === aura.id;
  const color = aura.labelColor || aura.color;
  el.style.setProperty('--ac', count ? color : '#6b6490');
  el.innerHTML = `
    <div class="swatch"></div>
    <div class="big">${count ? aura.name.toUpperCase() : 'LOCKED'}</div>
    <div class="row">RARITY <b>${rar.name.toUpperCase()}</b></div>
    <div class="row">ODDS <b>${rar.label}</b></div>
    <div class="row">OWNED <b>${count}</b></div>
    <div class="row">${aura.special === 'dead' ? 'EFFECT <b>GRAVE HAND</b>' : 'EFFECT <b>GLOW</b>'}</div>
    <button id="equip-btn" class="pxbtn alt" type="button" ${count ? '' : 'disabled'}>
      ${isEq ? 'UNEQUIP' : count ? 'EQUIP' : 'NOT OWNED'}
    </button>`;
}

export function openInventory() {
  $('#inv').classList.remove('hidden');
}

export function closeInventory() {
  $('#inv').classList.add('hidden');
}

export function isInventoryOpen() {
  return !$('#inv').classList.contains('hidden');
}
