# Difficulty benchmark

Each row covers 1,000 generated boards. Run `node generator-benchmark.js` for a fresh simulation or append `--json` for machine-readable output. For an exact Medium comparison, append `--compare path/to/previous-generator.cjs` using a copy of the stage two file. Each group uses seed 12345 plus its board width.

All 48,000 boards passed across four games. There were zero generation failures, wrong lengths, duplicate names, unknown objectives, out-of-range tiers or tier substitutions. Every group yielded 1,000 distinct objective sets even when ignoring position.

All diagonals met their targets. Only 4×4 Medium had row or column deviations, at most one tier point. Generation alone took 2,654.37 ms across all 48 groups. The table reports mean and maximum synergy per configuration.

## A Link Between Worlds Hard 6×6

The final pool reduced the mean penalty by 76.0% from the original 308-goal baseline. Across all 48,000 boards the mean was 0.1394 and the maximum was 9.

| Metric | Original | Expanded | Final |
|---|---:|---:|---:|
| Pool size | 308 | 378 | 376 |
| Hard objectives observed / eligible | 147/147 | 217/217 | 215/215 |
| Tier 22 required / available | 4/5 | 4/17 | 4/17 |
| Tier 23 required / available | 2/3 | 2/16 | 2/16 |
| Mean synergy | 13.678 | 3.545 | 3.281 |
| Maximum synergy | 25 | 10 | 9 |
| Generation time per 1,000 boards (ms) | 320.08 | 626.73 | 521.80 |

The final Hard 6×6 run averaged 0.522 ms per board. Every line summed to 108. All 1,000 objective sets were distinct, with 355 tier layouts. Timings come from separate runs and vary with machine load.

## ALBW objective cleanup

The [Advanced Tower reward order](https://zeldawiki.wiki/wiki/Treacherous_Tower) gives the Super Lamp on the first clear and the Super Net on the second with the Net. Removed the double-clear goal and the redundant Super Lamp, Super Net and 5 Bottles combination. Kept Super Net and 5 Bottles. Both removed goals were above tier 15.

Stamina Scroll and All Weather Vanes moved from tier 19 to 22, one tier above activating all 22 vanes. The lake goal now names Lake Hylia and Lorule Lake. The [objective rules](README.md#a-link-between-worlds-objective-rules) define the same five minigame rewards for all three full-set goals, the checklist for all 13 dungeon completion goals and the ban on automatic fairy revival.

Existing tags were retained on all surviving goals. The five rewards use cucco, octoball, hotfoot and rush, with rush covering both worlds. The Super Lamp combination also uses tower. Fixed dungeon goals requiring Master Ore already include ore. Any three sage dungeons can be chosen without collecting ore, so that goal keeps its general dungeon tags. Prohibiting Bottle use does not require obtaining a Bottle.

## Pool capacity

Counts are unique names. The last column lists availability in tier order from 1 through 25.

| Game | Easy | Medium | Hard | Objectives by tier |
|---|---:|---:|---:|---|
| A Link Between Worlds | 248 | 376 | 215 | 7 15 16 14 19 22 14 16 17 21 16 22 21 12 16 9 13 11 14 11 11 17 16 14 12 |
| Majora's Mask | 225 | 317 | 161 | 19 25 17 14 12 12 16 18 8 15 10 16 14 15 14 7 14 12 7 7 7 6 13 6 13 |
| Ocarina of Time HD | 217 | 341 | 221 | 5 7 13 18 17 18 15 7 7 13 12 14 20 24 27 18 13 12 15 13 10 12 15 9 7 |
| Ocarina of Time (Nintendo 64) | 197 | 359 | 259 | 5 10 10 12 12 9 12 7 12 11 13 13 19 29 23 14 21 19 12 10 12 15 20 16 23 |

Each ALBW tier has at least seven names. The layouts require at most four of any tier per board. Across the supplied pools the measured board means were exactly 8, 13 and 18, separated by five tiers. Individual objectives overlap between profiles. These tiers do not measure elapsed play time.

## Measurements

Line columns show mean absolute error / maximum absolute error in tier sums relative to width times target. Synergy shows mean / maximum penalty per board. Per pair divides the mean by the number of unordered pairs sharing a row, column or main diagonal, (2n + 2) × n(n − 1)/2. Coverage counts distinct objectives seen / names in the profile tier range. Smaller boards sample fewer tiers. Layouts count distinct ordered tier sequences. Time covers generation only, in milliseconds per 1,000 boards, and varies by machine.

| Game | Width | Profile | Min / mean / max | Rows | Columns | Diagonals | Synergy | Per pair | Layouts | Coverage | ms |
|---|---:|---|---|---|---|---|---|---:|---:|---:|---:|
| a-link-between-worlds | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 154/248 | 54.52 |
| a-link-between-worlds | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.012/2 | 0.0005 | 8 | 129/376 | 42.64 |
| a-link-between-worlds | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 123/215 | 35.16 |
| a-link-between-worlds | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 217/248 | 39.48 |
| a-link-between-worlds | 4 | medium | 1 / 13 / 25 | 0.2525/1 | 0.2475/1 | 0/0 | 0.043/2 | 0.0007167 | 32 | 239/376 | 47.62 |
| a-link-between-worlds | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.003/1 | 0.00005 | 32 | 188/215 | 42.40 |
| a-link-between-worlds | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 800 | 248/248 | 47.83 |
| a-link-between-worlds | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.216/4 | 0.0018 | 967 | 376/376 | 41.50 |
| a-link-between-worlds | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.037/2 | 0.0003083 | 814 | 215/215 | 88.03 |
| a-link-between-worlds | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 358 | 248/248 | 48.80 |
| a-link-between-worlds | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.691/9 | 0.0032905 | 349 | 376/376 | 67.96 |
| a-link-between-worlds | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 3.281/9 | 0.0156238 | 355 | 215/215 | 521.80 |
| majoras-mask | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 131/225 | 25.75 |
| majoras-mask | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.014/2 | 0.0005833 | 8 | 111/317 | 17.59 |
| majoras-mask | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 97/161 | 12.76 |
| majoras-mask | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 201/225 | 21.96 |
| majoras-mask | 4 | medium | 1 / 13 / 25 | 0.261/1 | 0.239/1 | 0/0 | 0.028/2 | 0.0004667 | 32 | 201/317 | 26.91 |
| majoras-mask | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 140/161 | 21.64 |
| majoras-mask | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 810 | 225/225 | 35.87 |
| majoras-mask | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.155/3 | 0.0012917 | 966 | 317/317 | 35.86 |
| majoras-mask | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.01/2 | 0.0000833 | 806 | 161/161 | 46.89 |
| majoras-mask | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.014/2 | 0.0000667 | 362 | 225/225 | 87.41 |
| majoras-mask | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.92/7 | 0.004381 | 362 | 317/317 | 59.56 |
| majoras-mask | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.854/6 | 0.0040667 | 359 | 161/161 | 237.04 |
| oot-hd | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 132/217 | 21.46 |
| oot-hd | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 123/341 | 22.30 |
| oot-hd | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 134/221 | 14.45 |
| oot-hd | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 195/217 | 19.63 |
| oot-hd | 4 | medium | 1 / 13 / 25 | 0.249/1 | 0.251/1 | 0/0 | 0/0 | 0 | 32 | 228/341 | 23.41 |
| oot-hd | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 193/221 | 20.53 |
| oot-hd | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 801 | 217/217 | 29.46 |
| oot-hd | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.003/2 | 0.000025 | 965 | 341/341 | 32.22 |
| oot-hd | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 806 | 221/221 | 33.47 |
| oot-hd | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.001/1 | 0.0000048 | 351 | 217/217 | 52.54 |
| oot-hd | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.098/4 | 0.0004667 | 353 | 341/341 | 51.64 |
| oot-hd | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.001/1 | 0.0000048 | 366 | 221/221 | 74.77 |
| oot-n64 | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 109/197 | 15.70 |
| oot-n64 | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 123/359 | 18.94 |
| oot-n64 | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 153/259 | 18.02 |
| oot-n64 | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 173/197 | 20.59 |
| oot-n64 | 4 | medium | 1 / 13 / 25 | 0.2525/1 | 0.2475/1 | 0/0 | 0.004/1 | 0.0000667 | 32 | 239/359 | 26.47 |
| oot-n64 | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 226/259 | 27.17 |
| oot-n64 | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 825 | 197/197 | 36.24 |
| oot-n64 | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.026/2 | 0.0002167 | 965 | 359/359 | 38.98 |
| oot-n64 | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 816 | 259/259 | 47.95 |
| oot-n64 | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.033/2 | 0.0001571 | 357 | 197/197 | 123.40 |
| oot-n64 | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.241/4 | 0.0011476 | 352 | 359/359 | 66.57 |
| oot-n64 | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.005/1 | 0.0000238 | 357 | 259/259 | 111.48 |
