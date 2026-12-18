# Emberfall Duels

A duelling card game of chains and combos, staged like a televised arena
final: spotlighted perspective table, rival face-offs, a TV scorebug and a
live commentary ticker.

**320 cards · 40 rivals · 36 combos · 16 arenas · 24 achievements**

## How to play

Reduce the rival to 0 life before they do the same to you, then climb the
40-rival ladder through 5 courts.

- **Energy** — cards cost energy; you gain 3, +1 every 3 rounds (max 6).
- **Chains** — play same-suit cards in one turn and strikes grow: CHAIN x2,
  x3, up to x4.
- **Counter** — the element wheel runs Ember > Thorn > Gale > Tide > Ember.
  Beat the rival's last suit for +1.
- **Combos** — 36 named combos trigger when the right kinds follow each
  other (Guard then Strike = Riposte; Cleanse then Mend = Purifying Bloom).
- **Intent** — the bubble telegraphs the rival's best play, so every turn
  is a decision: strike, guard, or cleanse before it lands.
- **Statuses** — Burn ticks each turn, Thorns punish strikes, Hex weakens,
  Ward blocks debuffs, Pierce ignores Block, Echo repeats your last card.

## Modes

- **Campaign** — the 40-rival ladder; win reward cards and grow your deck.
- **Quick Duel** — a single bout against a rival near your level.
- **Draft** — pick 1 of 3 cards, ten times, then climb with the deck you built.
- **Daily Challenge** — a date-seeded rival, arena and handicap.

## Controls

Mouse click, or keys **1–5** to play a card, **Space** to end turn,
**M** to mute, **Esc** for the title screen.

## Tech

Canvas 2D at 1280×720, WebAudio synth sound (no audio files), seeded
deterministic duels. The card catalogue is generated programmatically
(4 suits × 16 kinds × 5 tiers = 320 cards), so every census number on
screen is a real count of the data. `main.ts` copies the game and
screenshots to the output directory, counts the census from the game
data itself, and writes the dossier.
