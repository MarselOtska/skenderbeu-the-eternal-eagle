# Assets

[`ASSET_MANIFEST.json`](../ASSET_MANIFEST.json) lists dimensions, file sizes and estimated GPU memory. Commons and Poly Haven records were checked on 23 December 2026.

## Portraits and artefacts

| File in `public/art` | Work | Licence |
| --- | --- | --- |
| `portrait.webp` | Cristofano dell'Altissimo, Uffizi | Public domain |
| `crespi.webp` | Antonio Maria Crespi Castoldi | Public domain |
| `siege.webp` | Woodcut, Frankfurt 1578, Polona | Public domain |
| `chart.webp` | Bartolomeo Pareto, 1455 | Public domain |
| `helmet.webp` | Photograph by Jebulon, 2012, KHM Vienna A 127 | CC0 |
| `study.webp` | Modern relighting of the Uffizi portrait | CC0 |
| `eagle.svg` | Taken from [Flag of Albania](https://commons.wikimedia.org/wiki/File:Flag_of_Albania.svg), recoloured | Public domain. National symbols can carry separate usage rules |

Source links are in [Historical sources](HISTORICAL_SOURCES.md).

## Environments and landscape

| File | Origin |
| --- | --- |
| `fortress.webp`, `horizon.webp`, `gate.webp` | AI-generated locally with MFLUX and Z-Image Turbo. Prompts and seeds are in `production/concepts.py` |
| `room-0` to `room-5.webp` | Blender Cycles renders of the project's own model |
| `plans/` | Floor plan, section, cutaway, route, light and material plans, and AI-generated concept frames |

These are artistic reconstructions and must stay labelled as such.

## Materials

| Name | [Poly Haven](https://polyhaven.com) texture, CC0 |
| --- | --- |
| `ashlar` | [medieval_blocks_03](https://polyhaven.com/a/medieval_blocks_03) |
| `floor` | [monastery_stone_floor](https://polyhaven.com/a/monastery_stone_floor) |
| `rib` | [castle_brick_01](https://polyhaven.com/a/castle_brick_01) |

Each has colour, normal and roughness maps at 1024 px. Normal maps also exist as KTX2 for cinema mode. Bronze and iron are plain material values.

## Models and lighting

`bay-0` to `bay-4.glb` are original geometry, 15,924 to 17,712 triangles each, compressed with Meshopt. `gi-0` to `gi-4.webp` are their baked lightmaps. The editable scene is `production/Fortress.blend`.

## Audio

The ambience is synthesised in `src/Sound.ts` and `src/Era.ts`. The Archive also plays five historical recordings from `public/songs`, converted to mono with light noise reduction:

| File | Recording | Source |
| --- | --- | --- |
| `himni.mp3` | Himni i Flamurit, Giuseppe Mauro, 1918 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Himni_i_Flamurit_(1918).ogg) |
| `betimi.mp3` | Betimi mi flamur, Asdreni, Victor, 1918 | [Library of Congress](https://www.loc.gov/item/jukebox-28612/) |
| `flamuri.mp3` | Flamuri, Antoniou Brothers, Victor, 1919 | [Library of Congress](https://www.loc.gov/item/jukebox-34143/) |
| `djema.mp3` | Të gjithë ne, o djema, Giuseppe Mauro, Victor, 1917 | [Library of Congress](https://www.loc.gov/item/jukebox-26997/) |
| `mall.mp3` | Dëshirim i mëmëdheut, Giuseppe Mauro, Victor, 1918 | [Library of Congress](https://www.loc.gov/item/jukebox-27607/) |

The four Victor recordings are listed as public domain in the United States, where recordings published before 1926 are free. Commons lists the fifth as public domain. Rights elsewhere, and in the underlying songs, were not separately cleared. None is known to be about Skënderbeu himself, and the lyrics have not been transcribed.

## Fonts and libraries

| Name | Licence |
| --- | --- |
| Cormorant Garamond, Manrope | SIL Open Font License 1.1 |
| Three.js | MIT |
| GSAP | [Standard "no charge" licence](https://gsap.com/standard-license). Check its terms before redistribution |
| n8ao | CC0 1.0 |
| postprocessing (peer dependency of n8ao) | Zlib |
| Basis Universal transcoder | Upstream licence, see `public/basis/README.md` |

## Production briefs for missing assets

1. **Krujë photography.** Licensed dawn views of the castle hill and the plain from about eye level, long lens, with location and photographer recorded. Would let the prologue show the real place.
2. **Helmet scan.** Photogrammetry or a museum scan of KHM A 127, with written permission and a scale reference. Would replace the flat photograph.
3. **Higher resolution chart and Crespi portrait.** At least 3000 px on the long side with a neutral colour target. The current files are 1364 and 800 px wide.
4. **Recorded sound.** Wind on stone, and a lahuta player with written consent and performance rights. Optional.
5. **Albanian edit.** A native historian or editor to review every Albanian text, including the README poem.
