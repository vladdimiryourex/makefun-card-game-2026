# Emberfall Duels v5 — Diagnosis & Visual Overhaul

## Live evidence
- v1 (64 cards): round 1 rank 9898/9960 (ratio 0.9938)
- v3 (96+ cards): round 2 rank 10859/10894 (ratio 0.9968) — proportionally WORSE.
  More content did not move the jury. Judging is pairwise on screenshots/gameplay.
- Conclusion: the screenshot's visual impact decides. v5 rebuilds presentation only;
  v4 census (320 cards, 40 rivals, 36 combos, 16 arenas) is preserved, not inflated.

## What is wrong with the v4 cover (honest diagnosis)
1. **No game title anywhere.** The cover is a mid-duel frame; "EMBERFALL DUELS" never
   appears. Pairwise, a judge sees a generic card table, not a named game.
2. **The centre of the frame is empty.** ~40% of the cover is blank green felt. The
   largest visual area carries zero information or drama.
3. **No characters.** The rival is a tiny smiley medallion; the player does not exist
   visually. No face-off, no rivalry, no stakes.
4. **No action moment.** Static "YOUR TURN" state: no impact, no damage number, no
   motion. Nothing for the eye to land on first.
5. **Played cards are unreadable.** Centre mini-cards truncate names ("art of Tho…")
   and their values are a few pixels tall.
6. **Census strip is whisper-quiet.** Thin small-caps on a thin bar; the numbers that
   prove depth (320/40/36/16) vanish at thumbnail size.
7. **Ladder minimap wastes its panel.** 40 near-invisible dots in a mostly empty box.
8. **Flat, muddy lighting.** Uniform dark green, faint perspective lines, no spotlight,
   no shadow, no rim light — the table reads as a flat vector shape.
9. **Noise competes with signal.** Many tiny status pills (WARD 1, THORNS 5, POISON 2…)
   are illegible at thumbnail size yet steal attention from HP, hand and intent.
10. **Cover ≈ duel screenshot.** Two of four screenshots show the same composition,
    wasting a quarter of the judged surface.

## v5 presentation plan (same game, new stage)
- Cover = one dramatic face-off scene: huge title, two large rival/player busts
  facing off across a spotlighted perspective arena, one giant strike card mid-impact
  with a huge damage numeral and CHAIN x4 banner, 3 large readable hand cards, bold
  census strip, big HP scorebug, glowing ladder path, commentary ticker.
- Duel = action frame: card in flight with trail, impact burst, combo banner,
  oversized intent bubble, 5 large hand cards.
- Ladder = full-screen serpentine map: 40 chunky nodes, lit path, next rival marked
  with a big portrait panel.
- Win = celebration: giant trophy, VICTORY headline, 3 large reward cards, big stats.
- Thumbnail rule: every key text (title, census numbers, HP, damage, card values)
  must survive a 320px-wide downscale.

## Head-to-head (v5 cover vs v4 cover)
Verdict: **v5 wins clearly.** Side-by-side at 640px and at 320px thumbnail:

- v4 cover: no title, ~40% empty green felt, tiny smiley rival, no player
  character, no action moment, census strip illegible at thumbnail size.
  At 320px only the five hand values and END TURN survive.
- v5 cover: EMBERFALL DUELS title and the 320/40/36/16 census strip are
  legible at 320px; two large busts face off; a giant CHAIN x4 strike card
  lands with a 96px "14!" damage numeral; HP 22 vs 18, INTENT: THORNS 7 and
  the ladder position all read at thumbnail size. The frame has one focal
  action instead of an empty table.

Duel, ladder and win screenshots were rebuilt to the same standard (action
frame with card in flight and combo banner; full serpentine 40-node map
with next-rival panel; trophy celebration with three large reward cards).
All four pass the 320px thumbnail test. Census is unchanged from v4
(320 cards, 40 rivals, 36 combos, 16 arenas) and is counted from the game
data at runtime, so the strip cannot drift from reality.
