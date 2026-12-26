# The-RNG-Game

https://rng-game.pages.dev/

Top-down pixel grass field with an aura roll.

## Run

No build step. Serve the folder and open it in a browser:

    python3 -m http.server 8080

Then open http://localhost:8080/

## Controls

- WASD / arrow keys: move
- Space or ROLL AURA button: roll (CS2-style case strip, `???` reveals the aura)
- AUTO button: keeps rolling after each roll finishes
- Inventory icon (or I): open the aura storage. Click an owned aura, then EQUIP.
- Esc: close inventory

Progress is saved in localStorage. Add `?reset` to the URL to clear it.

## Odds

Labels show: Common 1 in 2, Uncommon 1 in 4, Rare 1 in 10, Epic 1 in 50, Legendary 1 in 100.
Epic and Legendary are rolled a little more often than their labels (1 in 42 and 1 in 85).
The labelled odds add up to 88%, so Common takes the rest (about 61%).

## Art

All sprites, icons and effects are hand-written pixel grids in `js/pixel.js`. No AI-generated art.
Font: Press Start 2P (SIL OFL), in `assets/fonts/`.
