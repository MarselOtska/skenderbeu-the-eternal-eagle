# Skënderbeu: The Eternal Eagle

*Shqiponja e Përjetshme*

**[Enter the exhibition](https://marselotska.github.io/skenderbeu-the-eternal-eagle/)**

Designed and developed by **[Marsel Otska](https://github.com/MarselOtska)**, with love for Skënderbeu.

![A crimson standard over a stone fortress at dawn, with the title Skënderbeu, The Eternal Eagle, 1405 to 1468](docs/screenshots/prologue.jpg)

> They gave you a new name, Gjergj,<br>
> and thought the mountain would not know you.<br>
> But stone is slow to forget a footstep.
>
> You came home to Krujë the way an eagle comes home,<br>
> without asking the wind.<br>
> You found lords, each with his own valley,<br>
> and at Lezhë you gave them one horizon.
>
> For twenty-five years an empire knocked.<br>
> For twenty-five years the mountain answered.
>
> You died in January, by the sea.<br>
> Krujë stood ten winters more,<br>
> as if no one had dared to tell the walls.
>
> Whoever says that you are gone,<br>
> let them climb to Krujë<br>
> and ask the mountain.

<details>
<summary><strong>Lexoje shqip</strong></summary>

> Të dhanë një emër tjetër, Gjergj,<br>
> dhe kujtuan se mali s'do të të njihte.<br>
> Por guri nuk e harron lehtë një hap.
>
> U ktheve në Krujë siç kthehet shqiponja,<br>
> pa e pyetur erën.<br>
> Gjete princa, secilin me luginën e vet,<br>
> dhe në Lezhë u dhe një horizont të vetëm.
>
> Njëzet e pesë vjet trokiti një perandori.<br>
> Njëzet e pesë vjet u përgjigj mali.
>
> Vdiqe në janar, pranë detit.<br>
> Kruja qëndroi edhe dhjetë dimra,<br>
> sikur askush s'kishte guxuar t'ua thoshte mureve.
>
> Kush thotë se ti nuk je më,<br>
> le të ngjitet në Krujë<br>
> e të pyesë malin.

</details>

The poems were written for this project. The history beneath them is real.

## With love, for Skënderbeu

Some heroes are learned from books. This one is learned at home, in the voices of parents and the red of a flag, long before a child can read a date.

I built this for him: for the boy taken far from his mountains who never forgot the road back, and for a people who still say his name as if he might answer. Every stone and every shadow here is a small way of saying thank you.

*Me dashuri për Skënderbeun. Faleminderit që na mësove si qëndrohet.*

## The man beneath the legend

He was a child of the mountains who was handed to a sultan. Gjergj Kastrioti, son of Gjon, was born in northern Albania around 1405 and sent to the Ottoman court as a hostage. There he was schooled, converted, and named Iskander, after Alexander the Great. With the rank of *bey* the name became Skënderbeu. It was meant to mark him as the sultan's man. His people have carried it ever since as their own.

In **1443**, when the Ottoman army was beaten near Niš, he left it and took back his family's lands. In **1444** he gathered the Albanian princes into a league, and they made him their commander. In **1450** Sultan Murad II came to Krujë with his army, and Krujë held. Britannica counts thirteen invasions repelled between 1444 and 1466. Naples, Venice and the papacy sent some support, and Pope Calixtus III named him captain general of the Holy See.

He died at Lezhë on **17 January 1468**. The fortress outlived him by ten years. The memory has outlived the empire.

*Source: [Encyclopaedia Britannica](https://www.britannica.com/biography/Skanderbeg). Dates, uncertainties and contested claims are set out in [Historical sources](docs/HISTORICAL_SOURCES.md).*

## Walk through it

This is one unbroken walk: out of the mist, under the gate, through five vaulted stone rooms, and back into the open air. You scroll, and the mountains let you in.

| | |
| --- | --- |
| ![A dense 1578 woodcut of the siege of Krujë on a stone wall](docs/screenshots/origins.jpg) | **Origins**, c. 1405<br>A boy between two worlds. On the wall, the siege of Krujë as a woodcut artist imagined it in 1578. |
| ![The Uffizi portrait of Skënderbeu in profile, with white beard and red cap](docs/screenshots/return.jpg) | **The Return**, 1443<br>The profile everyone knows, painted for the Giovio series generations after his death. |
| ![A 1455 nautical chart of the Adriatic with red place names](docs/screenshots/unification.jpg) | **The Unification**, 1444<br>Bartolomeo Pareto's chart of 1455 traces the coast in the years of the resistance. |
| ![The goat-crested helmet attributed to Skënderbeu](docs/screenshots/legacy.jpg) | **The Legacy**, 1450 to 1468<br>The goat-crested helmet in Vienna. Tradition gives it to him. The evidence cannot prove he wore it, and the exhibition says so. |
| ![A dark arch opening onto blue mountains and mist](docs/screenshots/immortality.jpg) | **Immortality**, 17 January 1468<br>The last arch opens and there is no tomb. Only the mountains. |

Every work can be studied up close, in English and Albanian.

![The helmet study view with its text in Albanian](docs/screenshots/study-sq.jpg)

On a phone, the walk becomes a sequence of still views with the same collection.

![Four phone screens: the title, the portrait, the helmet and the mountains](docs/screenshots/mobile.jpg)

All eighteen states: [desktop](docs/screenshots/desktop-sheet.jpg), [mobile](docs/screenshots/mobile-sheet.jpg).

## What is real, and what is imagined

Love for a hero is no excuse for inventing him.

- **Historical works:** the woodcut, both portraits, the chart and the helmet photograph. Each links to its source.
- **Artistic reconstruction:** the fortress and the mountains are AI-generated images. The rooms are an original 3D design, not a survey of Krujë. The red standard is an interpretation.
- **Modern study:** one image in the archive is a 2026 relighting of the Uffizi portrait. It is labelled as such and says nothing new about his face.
- **Unknown:** no portrait shown here was made in his lifetime.

## Run it

Requires a current Node.js LTS release.

```sh
npm install
npm run dev
```

For the production build:

```sh
npm run build
npm run preview -- --port 5187
```

Scroll or use the arrow keys. Click a work to study it, press Escape to return. Sound is off until you ask for it. The Archive also holds five Albanian recordings from 1917 to 1919. `?quality=cinema` adds ambient occlusion, film finishing and KTX2 normal maps.

To run the browser checks, install Google Chrome, leave the preview on port 5187 and run:

```sh
npm test
```

`npm test -- --checks` runs only the interactions, `npm test -- --captures` only the screenshots at five widths.

## How it is made

| Technology | Use |
| --- | --- |
| TypeScript | The application, with no UI framework |
| Three.js (WebGL) and GLSL | The 3D walk, mist and film finish |
| GSAP ScrollTrigger | Scroll drives the camera |
| Vite | Build and development server |
| Blender and Cycles (Python) | Rooms, stone and baked light |
| glTF, Meshopt, KTX2, WebP | Compressed models and textures |
| Web Audio | Synthesised wind, lahuta-like strings, drums and chant |
| MFLUX with Z-Image Turbo | AI-generated landscapes |
| Playwright | Browser checks and screenshots |

Vanilla TypeScript, Three.js, GSAP ScrollTrigger and Vite in the browser. Blender and Cycles for the stone and its baked light. A single file, [`architecture.json`](architecture.json), defines the rooms, exhibits and camera route for both.

| Document | Contents |
| --- | --- |
| [Creative direction](docs/CREATIVE_DIRECTION.md) | The idea and its limits |
| [Storyboard](docs/STORYBOARD.md) | Six chapters, shot by shot |
| [Design](DESIGN.md) | Type, colour, grid and tokens |
| [Lighting](docs/LIGHTING.md) | Light sources, baking, grading |
| [Motion](docs/MOTION.md) | Camera, transitions, reduced motion |
| [Architecture](docs/ARCHITECTURE.md) | Code structure and rebuilding the 3D world |
| [Assets](docs/ASSETS.md) | Every asset, its origin and licence |
| [Historical sources](docs/HISTORICAL_SOURCES.md) | Claims, sources, uncertainty |
| [QA](docs/QA.md) | What was tested, and what was not |
| [Research](docs/RESEARCH.md) | References and technical reading |

## Rights

No licence has been granted for the original code, writing and 3D work. The historical images are public domain or CC0, the stone textures are CC0 from Poly Haven, and the fonts use the SIL Open Font License. GSAP has its own standard licence. Details are in [Assets](docs/ASSETS.md).

---

*Malet kujtojnë.* The mountains remember.

#Skenderbeu #Skanderbeg #GjergjKastrioti #Albania #Shqiperia #Kruja #ThreeJS #WebGL #Blender #CreativeCoding #DigitalMuseum
