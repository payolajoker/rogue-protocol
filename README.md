# Rogue Protocol

A pixel-art top-down survival roguelike, playable directly in your browser.

**[▶ Play Now](https://payolajoker.github.io/rogue-protocol/)**

---

## How to Play

| Control | Action |
|---|---|
| `WASD` / Arrow Keys | Move |
| — | Auto-aim & auto-shoot |
| Mouse | Navigate menus |

**Objective:** Survive as long as possible. Kill enemies → collect XP gems → level up → choose upgrades.

## Features

- 🔫 **Auto-shoot** targeting the nearest enemy
- 👾 **6 enemy types** that unlock progressively over time
- ⬆️ **10 upgrades** — Rapid Fire, Multi-Shot, Piercing, Regeneration, and more
- 💎 **XP gem magnet** effect on level-up
- 🎵 **Cyberpunk BGM + SFX**
- 💾 **Local highscore** saved in browser

## Assets

All game art and audio from [Craftpix.net](https://craftpix.net) free asset packs.

## Local Development

Since this project uses ES6 modules, a local HTTP server is required:

```bash
# Option A – Node
npx serve .

# Option B – Python
python -m http.server 8080
```

Then open `http://localhost:8080`.
