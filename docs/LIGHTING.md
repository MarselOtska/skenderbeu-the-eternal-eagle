# Lighting

## Plan

Daylight enters from the left and the visitor looks to the right, so light always leads toward the evidence.

| Source, per room | Nominal power | Purpose |
| --- | --- | --- |
| Slit window, left wall, warm area light | 1150 W | Key. Rakes across the stone |
| Picture light, warm area light | 540 W (350 W in the Treasury) | Holds the exhibit wall |
| Far doorway, cool area light | 180 W | Separates the next arch from the vault |

Positions and values are in [`architecture.json`](../architecture.json). `production/museum.py` multiplies them by 0.46.

## Baking

- Cycles bakes direct and indirect diffuse light, without base colour, onto a second UV set: one 1024 px map per room at 6 samples.
- Irradiance is divided by 3 to fit the image range. The browser restores it with a `lightMapIntensity` of 8.6, matched by eye.
- The stone colour is applied once, in the browser, so it is not darkened twice.

There are no real-time lights in the scene. A faint environment map (0.085) gives metal something to reflect.

## Exhibits

Artworks use an unlit material that skips tone mapping. Their colours come from the source files, not from the room.

## Grading

ACES filmic tone mapping at an exposure of 1.05. The page adds a shadow on the left so labels stay readable. The optional cinema mode adds ambient occlusion (0.31 m radius, half resolution), slight peripheral softness and faint grain.

Blender reference renders use AgX, which is one reason they look brighter and warmer. See the comparison in [QA](QA.md).
