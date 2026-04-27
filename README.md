<h1 align="center">Rhythm Grid</h1>

<p align="center">
  <img src="public/Rhythm_Grid.png" alt="Rhythm Grid cover preview" width="900" />
</p>

## ✨ What It Is

**Rhythm Grid** is a single-player web rhythm game inspired by the minimalist black-and-white tap survival games that defined mobile nostalgia in the 2010s. It keeps that sharp arcade tension alive: endless downward pressure, binary right-or-wrong feedback, and a pace that feels more dangerous the longer you survive.

What changes is the music layer. Where older classics usually leaned on pre-existing songs, **Rhythm Grid** turns every successful push into a chance to unlock a brand-new AI-composed track. Nostalgia shapes the shell, while generated music gives the experience a future-facing core.

The gameplay loop stays compact but satisfying:

1. Pick a difficulty and clear the current stage.
2. Earn a high enough grade to qualify for the next stage.
3. Generate a fresh AI song for the next level.
4. Keep climbing and grow your local song vault.

The current build focuses on one core mode, `KeyBlock`, and goes deep on progression, feedback, and replay value instead of spreading thin across multiple game types.

## 🎮 Gameplay

### `KeyBlock`

`KeyBlock` adapts that classic falling-tile pressure into a keyboard rhythm mode. Notes descend through multiple lanes, and the player must hit the mapped key exactly as the note reaches the judgment line.

- 🟢 `Easy`: slower tempo, fewer lanes, friendlier onboarding
- 🟠 `Hard`: denser patterns and more consistent lane pressure
- 🔴 `Expert`: faster pacing, more lanes, higher execution demand

The current stage ramp grows both **lane count** and **chart density**, so progression feels more like mastering a nostalgic arcade campaign with an expanding soundtrack, not just selecting a song from a static playlist.

## 🔁 Core Loop

```mermaid
flowchart LR
  A["🏠 Main Menu"] --> B["🎚 Select difficulty"]
  B --> C["🎮 Play current stage"]
  C --> D["🏆 Get graded"]
  D --> E{"Grade S or above?"}
  E -- Yes --> F["✨ Generate next AI song"]
  E -- No --> B
  F --> C
```

## 🌟 Highlights

- 🕹 **2010s arcade tension, remixed**
  The game keeps the minimalist pressure of a black-and-white score chaser, then extends it with modern progression and collection hooks.

- 🎼 **AI-generated stage rewards**
  New songs are part of progression, not a separate tool screen, and newly unlocked tracks are generated instead of pulled from a fixed catalog.

- 🎯 **Precision-first scoring**
  The current implementation rewards consistency heavily, with only `Perfect` hits extending combo.

- 📚 **Local song vault**
  Generated songs are automatically saved into a local library where they can be replayed, previewed, renamed, downloaded, or deleted.

- 🚀 **Playable without API setup**
  The project includes 3 built-in starter songs, so you can try the full rhythm loop before connecting ElevenLabs.

- 🌐 **Bilingual UI**
  The app supports both Chinese and English.

- 🎨 **Theme switching**
  Includes dark/light presentation styles for a more polished demo experience.

## 🖥 Interface Preview

| Screen | What You See |
| --- | --- |
| 🏠 Main Menu | Campaign progress, unlocked stages, song count, record overview |
| 🎚 Level Select | Difficulty tabs, 10 stage slots, key-count ramp, next-stage generation |
| ✨ Generate Modal | Style and duration selection for the next AI-generated track |
| 🎮 Gameplay | Falling notes, lane feedback, countdown, score, combo, accuracy |
| 🏆 Result | Grade badge, judgement breakdown, new record state, unlock confirmation |
| 📚 Song Library | Replay, audio preview, rename, download, delete, search |
| ⚙️ Settings | API key validation, volume sliders, custom key bindings, reset |
| ❓ Help | Rules, unlock conditions, and API guidance |

## 🧠 Current Feature Set

- 30 campaign stage slots across 3 difficulties
- 3 built-in starter songs so the game is playable without API setup
- Original AI music generation via ElevenLabs `music_v1`
- Auto-generated beatmaps based on difficulty, BPM, and level
- Local persistence with `localStorage` and `IndexedDB`
- Song library management tools
- Custom key binding groups by difficulty and lane count

## 🔮 Future Iteration Plans

- `Endless Mode`: unlocks after clearing `Lv10`, then continues with uncapped randomly generated stages

## 🔐 ElevenLabs Integration

If you add a valid ElevenLabs API key in **Settings**, the game can generate original stage music on demand through ElevenLabs `music_v1`.

Without an API key:

- you can still play the built-in starter songs
- you can still explore the UI and core rhythm gameplay
- next-stage generation stays disabled until validation succeeds

## 🚀 Run Locally

### With `npm`

```bash
npm install
npm run dev
```

### Build Preview

```bash
npm run build
npm run preview
```

### With `bun` (optional)

```bash
bun install
bun run dev
```

Open the local URL printed by Vite in your browser.

## 🛠 Tech Stack

- `React`
- `TypeScript`
- `Vite`
- `Zustand`
- `IndexedDB`
- `i18next`

## 📌 Project Focus

This project is currently strongest as:

- a playable nostalgia-to-AI rhythm game demo
- a local-first prototype where stage clears expand a personal music vault
- a showcase of how a classic arcade formula can gain new musical possibilities through generation

## 📄 Chinese README

Prefer Chinese? See [README.zh-CN.md](README.zh-CN.md).
