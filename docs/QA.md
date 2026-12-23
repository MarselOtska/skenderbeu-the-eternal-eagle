# QA report

Run on 23 December 2026 against the production build, served locally. Browser: headless Google Chrome 159.0.8154.113 on an Apple M4, no network or CPU throttling. Raw results: [`qa/checks.json`](../qa/checks.json), [`qa/matrix.json`](../qa/matrix.json), [`qa/validation.json`](../qa/validation.json).

## Results

- **Interactions:** 25 of 25 checks passed, no unexpected browser errors. They cover opt-in audio, mute and volume, both languages, keyboard focus, selecting and dragging on exhibits, Escape, returning to the previous position, archive search and timeline, the map, touch, still views, reduced motion, missing WebGL, failed assets and cinema mode.
- **Layout:** six chapters at start, middle and end, at 1920, 1440, 1024, 768 and 390 px. Each capture checked the chapter, horizontal overflow and label visibility.
- **Models:** five files, no validation errors, 83,352 triangles in total.
- **Build:** type check and build pass. Vite warns that the 3D chunk is large: 707 kB, 189 kB compressed.

## Performance

| Measure | Target | Desktop, 1440 px | Phone emulation, 390 px |
| --- | --- | --- | --- |
| LCP | 2.5 s or less | 56 ms | 48 ms |
| CLS | 0.1 or less | 0.022 | 0.033 |
| Longest interaction | INP 200 ms or less | 136 ms | 40 ms |
| Frame rate | 60 desktop, 30 mobile | 60.1 fps | 60.2 fps |
| 95th percentile frame | | 16.8 ms | 16.7 ms |
| Transfer | | 10.97 MB | 1.99 MB |

These are best-case laboratory figures. LCP comes from localhost and says nothing about a real network. The phone column is an emulated screen on a desktop chip, showing still views. The longest interaction is one observed event, not field INP. In a separate trace, turning on sound took 160 ms.

## Defects found and fixed

- Muting closed the audio panel and lost the control.
- The title overlapped "The land remembers".
- Entering the gate stalled for about 336 ms.
- Arch walls showed false vertical grooves.

## Browser and Blender compared

Geometry, framing and exhibit placement line up.

| View | Three largest differences in the browser |
| --- | --- |
| Portrait | Darker and cooler overall. Block joints soften into mottled stone. The bronze frame loses its warm reflection |
| Helmet | Left wall falls close to black under the label shadow. The shelf looks flat and matte. Brick arches lose their red variation |

Causes: ACES instead of AgX, low-sample lightmaps, no real-time specular light, and the deliberate shadow behind the text.

## Internal review

A self-assessment by the builder, not a jury result or prediction.

| Category | Score | Reason |
| --- | --- | --- |
| Visual | 34 / 40 | Strong opening and ending. The middle rooms look alike and the baked stone is mottled up close |
| Usability | 27 / 30 | Clear, reversible and accessible by keyboard. Not tried by real visitors |
| Creativity | 17 / 20 | One idea carried from landscape to landscape. Exhibits are flat panels |
| Content | 9 / 10 | Sourced, bilingual and open about doubt. No specialist review |
| **Total** | **87 / 100** | Below the project's own goal of 90 |

## Not tested

Physical phones and tablets, slow networks, Safari, Firefox, screen readers, older graphics hardware, and long sessions.

`npm audit` reports four moderate advisories, all through the development-only glTF Transform command line tool. The suggested fix is a major downgrade, so it was not applied.
