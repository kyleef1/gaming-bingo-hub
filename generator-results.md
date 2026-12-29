# Difficulty benchmark

Each row covers 1,000 generated boards. Run `node generator-benchmark.js` for a fresh simulation or append `--json` for machine-readable output. For an exact Medium comparison, append `--compare path/to/previous-generator.cjs` using a copy of the stage two file. Each group uses seed 12345 plus its board width.

All 36,000 boards passed. There were zero failures, wrong lengths, duplicate names, invalid objectives, out-of-range tiers or nearby-tier substitutions. Every group contained 1,000 unique objective sets even after discarding position. All 12,000 Medium boards matched the previous generator in objective names and order.

## Pool capacity

Counts are unique names. The last column lists availability in tier order from 1 through 25.

| Game | Easy | Medium | Hard | Objectives by tier |
|---|---:|---:|---:|---|
| A Link Between Worlds | 240 | 308 | 147 | 7 15 16 14 19 22 14 16 17 21 15 21 19 11 13 6 9 7 6 6 7 5 3 9 10 |
| Majora's Mask | 225 | 317 | 161 | 19 25 17 14 12 12 16 18 8 15 10 16 14 15 14 7 14 12 7 7 7 6 13 6 13 |
| Ocarina of Time HD | 217 | 341 | 221 | 5 7 13 18 17 18 15 7 7 13 12 14 20 24 27 18 13 12 15 13 10 12 15 9 7 |

Hard 6×6 in A Link Between Worlds uses four of five tier-22 names and two of three tier-23 names. This leaves few alternatives for avoiding shared types. Across the supplied pools the measured board means were exactly 8, 13 and 18, separated by five tiers. Individual objectives overlap between profiles. These tiers do not measure elapsed play time.

## Measurements

Line columns show mean absolute error / maximum absolute error in tier sums relative to width times target. Synergy shows mean / maximum penalty per board. Per pair divides the mean by the number of unordered pairs sharing a row, column or main diagonal, (2n + 2) × n(n − 1)/2. Layouts count distinct ordered tier sequences. Time covers generation only, in milliseconds per 1,000 boards, and varies by machine.

| Game | Width | Profile | Min / mean / max | Rows | Columns | Diagonals | Synergy | Per pair | Layouts | ms |
|---|---:|---|---|---|---|---|---|---:|---:|---:|
| a-link-between-worlds | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 27.25 |
| a-link-between-worlds | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.053/2 | 0.0022083 | 8 | 24.48 |
| a-link-between-worlds | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 21.94 |
| a-link-between-worlds | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 27.02 |
| a-link-between-worlds | 4 | medium | 1 / 13 / 25 | 0.239/1 | 0.261/1 | 0/0 | 0.217/4 | 0.0036167 | 32 | 28.84 |
| a-link-between-worlds | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.009/2 | 0.00015 | 32 | 27.50 |
| a-link-between-worlds | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 829 | 34.34 |
| a-link-between-worlds | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.701/6 | 0.0058417 | 966 | 33.39 |
| a-link-between-worlds | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.145/3 | 0.0012083 | 821 | 70.01 |
| a-link-between-worlds | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 355 | 45.96 |
| a-link-between-worlds | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 2.41/12 | 0.0114762 | 353 | 51.31 |
| a-link-between-worlds | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 13.678/25 | 0.0651333 | 351 | 297.67 |
| majoras-mask | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 19.59 |
| majoras-mask | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.014/2 | 0.0005833 | 8 | 17.75 |
| majoras-mask | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 12.46 |
| majoras-mask | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 20.97 |
| majoras-mask | 4 | medium | 1 / 13 / 25 | 0.261/1 | 0.239/1 | 0/0 | 0.028/2 | 0.0004667 | 32 | 26.70 |
| majoras-mask | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 19.97 |
| majoras-mask | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 810 | 36.00 |
| majoras-mask | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.155/3 | 0.0012917 | 966 | 39.01 |
| majoras-mask | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.01/2 | 0.0000833 | 806 | 49.17 |
| majoras-mask | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.014/2 | 0.0000667 | 362 | 86.79 |
| majoras-mask | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.92/7 | 0.004381 | 362 | 58.74 |
| majoras-mask | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.854/6 | 0.0040667 | 359 | 237.06 |
| oot-hd | 3 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 13.74 |
| oot-hd | 3 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 17.28 |
| oot-hd | 3 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 8 | 13.60 |
| oot-hd | 4 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 19.02 |
| oot-hd | 4 | medium | 1 / 13 / 25 | 0.249/1 | 0.251/1 | 0/0 | 0/0 | 0 | 32 | 22.70 |
| oot-hd | 4 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 32 | 20.30 |
| oot-hd | 5 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 801 | 28.17 |
| oot-hd | 5 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.003/2 | 0.000025 | 965 | 32.10 |
| oot-hd | 5 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 806 | 34.75 |
| oot-hd | 6 | easy | 1 / 8 / 15 | 0/0 | 0/0 | 0/0 | 0.001/1 | 0.0000048 | 351 | 57.25 |
| oot-hd | 6 | medium | 1 / 13 / 25 | 0/0 | 0/0 | 0/0 | 0.098/4 | 0.0004667 | 353 | 52.53 |
| oot-hd | 6 | hard | 11 / 18 / 25 | 0/0 | 0/0 | 0/0 | 0.001/1 | 0.0000048 | 366 | 68.83 |
