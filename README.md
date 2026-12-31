# Rep

**Which muscles work when you change a lift?** Explore the movement in 3D, select a muscle and compare two variations at the same point in a repetition.

[**Open Rep**](https://bananakiu.github.io/rep/) · [Download the offline app](https://github.com/bananakiu/rep/releases/latest/download/Rep.html) · [Download the exercise data](https://github.com/bananakiu/rep/releases/latest/download/Rep-Library.json) · [All releases](https://github.com/bananakiu/rep/releases)

Rep is a free, offline web app. A single HTML file contains the model, motion code, illustrations, fonts, study summaries and licenses. It has no account, telemetry, backend or API key.

![Rep showing the muscle map and study summary for a 30-degree bench press](docs/rep.png)

## Try it

Jump into a comparison and drag the playhead to move both models together.

- [How does the bench angle change the press? Compare 30° and 60° inclines.](https://bananakiu.github.io/rep/#a=bench-30&b=bench-60&t=260)
- [Follow the biceps through a chin-up and a pull-up.](https://bananakiu.github.io/rep/#a=chin-up&b=pull-up&muscle=biceps&t=310)
- [Find the soleus in standing and seated calf raises.](https://bananakiu.github.io/rep/#a=calf-stand&b=calf-seat&muscle=soleus&t=280)

For offline use, download **Rep.html** and open it in a browser. WebGL 2 enables the interactive model. If it is unavailable, illustrated views, muscle descriptions, the exercise library and research still work. JavaScript is required.

- **Start with a lift.** Select the exercise name. Search for a name, an abbreviation like RDL, or an equipment and muscle combination such as “cable lats.”
- **Start with a muscle.** Open **Muscle finder** and choose a group like soleus. Filter exercises by its role or the equipment you have. Select a structure to focus on it or see through the surrounding tissue. The muscle panel links to other variations with a recorded finding for that group.
- **See what changes.** Use **Compare** next to the exercise name. Pick either side to replace it. **Differences only** filters the role table. The **Compare** tab inside **Exercises** lists pairs with a study and a written comparison. Try “flat vs incline” or filter by training studies.
- **Understand the motion.** Drag to orbit, scroll or pinch to zoom and scrub to inspect a pose. Under **Motion**, pin a pose, then move the playhead to see how the modeled joint angle changes. Compare mode synchronizes progress within a rep. Each movement keeps its own joint path.
- **Take a copy.** **Share** can save a credited PNG or copy text notes. On a local file, **Save this view** creates a fresh offline copy with the selected exercises, muscle, tab and playback position. When hosted, **Copy link** puts those parameters in the URL fragment.

Bookmarks, labels, equipment visibility and color preferences use browser storage when available. Storage on a local file can depend on the file path and browser. Rep does not synchronize data or include bookmarks in exported HTML. Following a research or license link opens an external site.

## Build from source

Use Node.js 22.12 or later with npm.

```sh
npm ci
npm run build
```

Open **dist/index.html** directly in a browser. You can move or rename that one file.

## Reading the map

The library includes **98 movements across 28 families**, **38 muscle groups**, **69 annotated pairs** and **50 papers**, including a methods review. Four movements have anatomy explanations only. The paper count describes the library as a whole.

| Default color | Role | Meaning |
| --- | --- | --- |
| Red-orange | Main mover | Produces a key action or resists the main load in a hold |
| Gold | Assisting | Helps with that action or controls another part of the movement |
| Teal | Stabilizing | Helps keep the grip, trunk or a joint steady |
| Gray | Unassigned | No specific role is assigned in this map. Activity is still possible |

Rep estimates typical roles for the whole exercise. **Colors carry no activation percentages.** The model illustrates one technique and body. The angle traces come from the rig. They cannot measure a person's form, electrical activity, force or muscle growth.

Open **Research** to see what was measured and in whom. Electrical signals during one set, change in muscle size over weeks, and external forces are different outcomes. Where a pair lacks direct evidence, Rep shows the anatomy and leaves rankings blank. Read [How Rep interprets evidence](docs/EVIDENCE.md) for the limits, including a paper with conflicting statements.

## Controls

| Action | Shortcut |
| --- | --- |
| Find | `/` or `Ctrl K` / `⌘ K` |
| Play or pause | Space |
| Step 2% or 10% through a rep | Left / Right, with Shift for larger steps |
| Orbit while the model has keyboard focus | Arrow keys |
| Toggle comparison | `C` |
| Expand the stage | `F` |
| Close a panel or back out of a selection | Escape |

The **Muscle map** menu also offers a skeleton, anatomical coloring, equipment visibility and an alternate palette. Reduced-motion preferences start the model paused.

## Build, test and reuse

```sh
npm test
npx playwright install chromium
npm run test:browser
```

The browser test opens the built file offline. If Chrome is already installed, you can use `REP_BROWSER=chrome npm run test:browser` and skip the Chromium download. `npm run check` combines build, data and motion tests, and browser checks. Run `npm run dev` to rebuild when source files change, then reload the local file.

The build also writes **dist/rep-library.json**. It contains the exercises, muscle roles, short explanations, study records, sources and comparisons. See [Data format and examples](docs/DATA.md) to use it independently of the viewer. For a first contribution, follow [the contribution guide](CONTRIBUTING.md) and [add a variation](docs/ADDING-AN-EXERCISE.md).

## Credits and licenses

Rep's original code and text use the [MIT license](LICENSE). Retain the separate credits and licenses for material you reuse.

| Material | Terms |
| --- | --- |
| [Human muscle rig v1.2.0](https://github.com/robin38n/human-muscle-rig/releases/tag/v1.2.0), source metadata, clips and their visual adaptations | [CC BY 4.0](licenses/CC-BY-4.0.txt) · [Original notice](assets/rig/human-muscle-rig.NOTICE.md) |
| Three.js | [MIT](licenses/three-LICENSE.txt) |
| Figtree and DM Mono | [Figtree OFL](licenses/Figtree-OFL.txt) · [DM Mono OFL](licenses/DMMono-OFL.txt) |

human-muscle-rig © 2026 Robin Neubauer, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Adapted from BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/).

Rep adapts timing, pose, materials and colors, adds procedural motion and equipment, and renders new illustrations. The anatomy shown in screenshots, stills and exported images carries the same credit. The bundled research text consists of original summaries and links. The papers remain with their respective authors and publishers.
