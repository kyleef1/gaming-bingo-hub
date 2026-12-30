# Difficulty benchmark

Each row covers 1,000 generated boards. Run `node generator-benchmark.js` for a fresh simulation or append `--json` for machine-readable output. For an exact Medium comparison, append `--compare path/to/previous-generator.cjs` using a copy of the stage two file. Each group uses seed 12345 plus its board width.

All 48,000 boards passed across four games. There were zero generation failures, wrong lengths, duplicate names, unknown objectives, out-of-range tiers or tier substitutions. Every group yielded 1,000 distinct objective sets even when ignoring position.

All diagonals met their targets. Only 4×4 Medium had row or column deviations, at most one tier point. The highest mean synergy penalty was 13.678 (maximum 25) for A Link Between Worlds 6×6 Hard. For OoT N64 the highest mean was 0.241 (maximum 4) on 6×6 Medium. All 359 N64 objectives appeared in each of the 5×5 and 6×6 Medium groups.

## Pool capacity

Counts are unique names. The last column lists availability in tier order from 1 through 25.

| Game | Easy | Medium | Hard | Objectives by tier |
|---|---:|---:|---:|---|
| A Link Between Worlds | 240 | 308 | 147 | 7 15 16 14 19 22 14 16 17 21 15 21 19 11 13 6 9 7 6 6 7 5 3 9 10 |
| Majora's Mask | 225 | 317 | 161 | 19 25 17 14 12 12 16 18 8 15 10 16 14 15 14 7 14 12 7 7 7 6 13 6 13 |
| Ocarina of Time HD | 217 | 341 | 221 | 5 7 13 18 17 18 15 7 7 13 12 14 20 24 27 18 13 12 15 13 10 12 15 9 7 |
| Ocarina of Time (Nintendo 64) | 197 | 359 | 259 | 5 10 10 12 12 9 12 7 12 11 13 13 19 29 23 14 21 19 12 10 12 15 20 16 23 |

Hard 6×6 in A Link Between Worlds uses four of five tier-22 names and two of three tier-23 names. This leaves few alternatives for avoiding shared types. Across the supplied pools the measured board means were exactly 8, 13 and 18, separated by five tiers. Individual objectives overlap between profiles. These tiers do not measure elapsed play time.

## Measurements

Line columns show mean absolute error / maximum absolute error in tier sums relative to width times target. Synergy shows mean / maximum penalty per board. Per pair divides the mean by the number of unordered pairs sharing a row, column or main diagonal, (2n + 2) × n(n − 1)/2. Coverage counts distinct objectives seen / names in the profile tier range. Smaller boards sample fewer tiers. Layouts count distinct ordered tier sequences. Time covers generation only, in milliseconds per 1,000 boards, and varies by machine.

| Game | Width | Profile | Min / mean / max | Rows | Columns | Diagonals | Synergy | Per pair | Layouts | Coverage | ms |
|---|---:|---|---|---|---|---|---|---:|---:|---:|---:|
| a-link-between-worlds | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 148/240 | 40.63 |
| a-link-between-worlds | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.053/2 | 0.0022083 | 8 | 102/308 | 32.19 |
| a-link-between-worlds | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 86/147 | 27.13 |
| a-link-between-worlds | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 209/240 | 37.67 |
| a-link-between-worlds | 4 | medium | 1 / 13 / 25 | 0.239/1 | 0.261/1 | 0/0 | 0.217/4 | 0.0036167 | 32 | 189/308 | 46.13 |
| a-link-between-worlds | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.009/2 | 0.00015 | 32 | 132/147 | 40.13 |
| a-link-between-worlds | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 829 | 240/240 | 45.18 |
| a-link-between-worlds | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.701/6 | 0.0058417 | 966 | 308/308 | 34.02 |
| a-link-between-worlds | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.145/3 | 0.0012083 | 821 | 147/147 | 82.00 |
| a-link-between-worlds | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 355 | 240/240 | 47.28 |
| a-link-between-worlds | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 2.41/12 | 0.0114762 | 353 | 308/308 | 53.55 |
| a-link-between-worlds | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 13.678/25 | 0.0651333 | 351 | 147/147 | 320.08 |
| majoras-mask | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 131/225 | 25.37 |
| majoras-mask | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.014/2 | 0.0005833 | 8 | 111/317 | 17.86 |
| majoras-mask | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 97/161 | 12.94 |
| majoras-mask | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 201/225 | 21.65 |
| majoras-mask | 4 | medium | 1 / 13 / 25 | 0.261/1 | 0.239/1 | 0/0 | 0.028/2 | 0.0004667 | 32 | 201/317 | 24.30 |
| majoras-mask | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 140/161 | 20.79 |
| majoras-mask | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 810 | 225/225 | 36.56 |
| majoras-mask | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.155/3 | 0.0012917 | 966 | 317/317 | 37.52 |
| majoras-mask | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.01/2 | 0.0000833 | 806 | 161/161 | 48.64 |
| majoras-mask | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.014/2 | 0.0000667 | 362 | 225/225 | 93.88 |
| majoras-mask | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.92/7 | 0.004381 | 362 | 317/317 | 63.23 |
| majoras-mask | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.854/6 | 0.0040667 | 359 | 161/161 | 247.15 |
| oot-hd | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 132/217 | 13.92 |
| oot-hd | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 123/341 | 18.20 |
| oot-hd | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 134/221 | 14.65 |
| oot-hd | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 195/217 | 20.39 |
| oot-hd | 4 | medium | 1 / 13 / 25 | 0.249/1 | 0.251/1 | 0/0 | 0/0 | 0 | 32 | 228/341 | 26.53 |
| oot-hd | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 193/221 | 21.07 |
| oot-hd | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 801 | 217/217 | 29.28 |
| oot-hd | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.003/2 | 0.000025 | 965 | 341/341 | 33.41 |
| oot-hd | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 806 | 221/221 | 34.19 |
| oot-hd | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.001/1 | 0.0000048 | 351 | 217/217 | 55.05 |
| oot-hd | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.098/4 | 0.0004667 | 353 | 341/341 | 54.84 |
| oot-hd | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.001/1 | 0.0000048 | 366 | 221/221 | 71.94 |
| oot-n64 | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 109/197 | 13.83 |
| oot-n64 | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 123/359 | 19.76 |
| oot-n64 | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 153/259 | 18.42 |
| oot-n64 | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 173/197 | 21.02 |
| oot-n64 | 4 | medium | 1 / 13 / 25 | 0.2525/1 | 0.2475/1 | 0/0 | 0.004/1 | 0.0000667 | 32 | 239/359 | 28.04 |
| oot-n64 | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 226/259 | 29.76 |
| oot-n64 | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 825 | 197/197 | 38.04 |
| oot-n64 | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.026/2 | 0.0002167 | 965 | 359/359 | 40.46 |
| oot-n64 | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 816 | 259/259 | 51.74 |
| oot-n64 | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.033/2 | 0.0001571 | 357 | 197/197 | 120.48 |
| oot-n64 | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.241/4 | 0.0011476 | 352 | 359/359 | 69.53 |
| oot-n64 | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.005/1 | 0.0000238 | 357 | 259/259 | 112.73 |
