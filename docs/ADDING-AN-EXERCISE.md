# Add a variation

Start from a neighboring movement. The three supported rows illustrate how one renderer can serve multiple ranges of motion. The two dumbbell presses illustrate how a bench angle changes the setup and evidence.

## 1. Define what changes

In [exercises.js](../src/data/exercises.js) or [additional.js](../src/data/additional.js), add a `v(id, label, setup, options)` entry to the appropriate family.

- Choose a stable lowercase hyphenated ID. IDs are used in saved views, bookmarks, studies and the JSON export.
- Supply a distinct label and state the physical change in the setup. Use `full` to override the default name. A shorter `short` label can fit a compact variation control.
- Set `pair` to a useful comparison. Populate `tags` with gym terms and equipment synonyms. Check how the search behaves with plural forms and abbreviations.
- Verify inherited equipment, input parameters, phases, angle, camera and role map. `hold: true` creates a single hold phase. For a one-sided action, `side: 'right'` marks the side emphasized by the model.

Reuse keys from [muscles.js](../src/data/muscles.js). The `map(main, assist, brace)` helper accepts three space-separated lists of keys. Each key has one role per movement. Describe its job in [roles.js](../src/data/roles.js). A specific variation can override a family description in [variation-jobs.js](../src/data/variation-jobs.js). For a labeled study comparison, explain how each setup changes the job of the muscle being compared. Use the actual joint action, support or resistance direction to explain a change.

To introduce a muscle group, use a unique key and valid anatomical base IDs from the release metadata. A base may belong to only one group. Add a general action, region, search terms, exercise-specific jobs and a muscle thumbnail.

## 2. Animate the variation

Movement dispatch lives in [motion/index.js](../src/motion/index.js). Use an existing parameterized generator when it expresses the motion. Add an exception for a substantially different setup. Imported motion clips use the `clip` property and clip timing rules.

The procedural generator receives `(rig, move, t, u)`. The value `u` covers the full repetition from 0 to 1. Most movements use `t` to travel from start to turnaround and back. The helpers express distances in meters, angles in degrees, +Y up, +Z forward and +X toward the model's left.

Pose the trunk before computing limb targets. Use `rig.leg` for ankle placement and `rig.grab` for a fixed grip. Keep hands and equipment on one path. Set the elbow or knee pole so the joint bends in a consistent direction. Test a front, side and oblique view at both endpoints. Check contact under load as well as during transitions.

## 3. Add only supported observations

If no suitable study is available, the anatomy alone is useful. Otherwise add original citation metadata in [papers.json](../src/data/papers.json), a study in [evidence.js](../src/data/evidence.js) and a matching short note in [findings.js](../src/data/findings.js). Include a protocol, outcome, relevant muscle keys and caveat. The `motions` field identifies conditions covered in that paper. A direct, supported comparison belongs in [contrast.js](../src/data/contrast.js) in A/B order. The Compare directory is generated from those comparisons.

Check [the evidence policy](EVIDENCE.md) and [data fields](DATA.md). Do not turn a difference in the role map into a reported EMG result. For a paper covering multiple conditions, make sure the authors support the specific comparison.

## 4. Render and verify

The checked-in WebP images let the app run without WebGL. Use an anchored ID pattern to refresh only the files you changed. Substitute the new IDs in these examples.

```sh
node scripts/stills.js assets/stills '^row-seal$' 660 500 preview auto roles --transparent
node scripts/stills.js assets/muscles '^lats$' 260 260 preview auto muscles --transparent
npm run check
```

The renderer accepts a folder, a regular expression, width, height, sample times, camera angles and a mode. For example, `node scripts/stills.js .test-output '^row-seal$' 480 360 '0,.22,.44' 'auto,90:3' roles` produces six inspection views.

The motion tests sample 101 positions per exercise. They catch unreachable targets, discontinuities and selected contact errors. Add a test for what should change. For example, the full row and two partial rows share the same bar path and meet at its midpoint. The browser suite opens each movement and annotated pair offline. Inspect the rendered output as well, since the tests cannot establish biomechanical validity.
