# Motion

## Camera

- One normalised scroll value drives everything. ScrollTrigger supplies it. Native scrolling is never captured.
- Position follows a centripetal Catmull-Rom curve through 26 keys. An arc-length table evens the speed between keys.
- Exponential damping with a time constant of about 110 ms smooths wheel steps.
- Field of view stays between 49 and 52 degrees and widens on narrower screens.

## Transitions

| Event | Behaviour |
| --- | --- |
| Title to prologue line | The title fades out before the line fades in |
| Chapter change | Label fades and rises 12 px over 550 ms |
| Jump to a distant chapter | Dark veil clears over 940 ms, so the camera never rushes through walls |
| Studying a work | The camera approaches the exhibit, then returns to the previous scroll position |
| Mist | Slow noise fixed to world coordinates, thickest just before the gate |

## Reduced motion and still views

Rendered stills replace the moving camera when the visitor:

- has asked the system for reduced motion,
- has chosen "Still views" in the menu,
- is on a screen up to 900 px wide, or taller than it is wide,
- has no WebGL, or a 3D file fails to load.

The chapters, study views, archive and languages remain available in every case. The short "The land remembers" interlude is not shown with stills.

## Sound

Off until requested. Wind is synthesised noise placed in space and moved with the camera. Four quiet oscillators give the rooms a low tone. Inside the gate, `src/Era.ts` adds a lahuta-like bowed string, a drum that grows through the war years, a distant bell, torch fire and a wordless men's chant over a held drone; the bell and chant remain at the end. These are synthesised impressions, not recordings or period music. Five historical songs in the Archive play on request and silence the ambience while they do.
