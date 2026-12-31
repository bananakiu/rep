# Contributing to Rep

Start with a small, checkable change. The viewer, written material, geometry, fonts and references have distinct licenses. Keep the credits in the app, exports and documentation.

## Suggest a correction

Include the exercise and variation, selected muscle, current behavior, proposed correction and why it matters. A saved view or a URL fragment such as `#a=bench-30&b=bench-flat&t=300` helps reproduce the state. For a visual bug, include the browser, approximate screen size and camera angle. Avoid sharing private file paths or personal training records.

For a research correction, include the DOI or PubMed link, relevant table, figure or section, population, load and outcome. Describe whether the result is specific to a phase, muscle head or measurement site. If sources conflict, explain that conflict. Use your own words.

## Make a change

1. Install dependencies with `npm ci`. See [the README](README.md) for the browser setup.
2. Follow [the variation guide](docs/ADDING-AN-EXERCISE.md) to change an exercise, and [the evidence guide](docs/EVIDENCE.md) for study notes.
3. Add a focused regression test. Run `npm run check`. Check a phone-sized layout and wide layout after UI changes.
4. Include a summary of how you verified the result and anything still uncertain. For motion changes, include the starting pose, turnaround and one intermediate pose.

The build is static. Keep it usable offline, with no secrets, account, tracking or remote runtime assets. Include only material you can redistribute and state its license. The lockfile pins build dependencies. Keep generated `dist/` and `node_modules/` outside source changes.

## Repository map

- `src/data/` contains the movements, muscle dictionary, search, study records and comparisons.
- `src/motion/` poses the skeleton and equipment. It is independent of the browser.
- `src/scene/` renders and picks anatomy with Three.js.
- `src/ui/` handles the directory, playback, notes, links, exports and styling. `src/main.js` owns shared state.
- `assets/` includes checked-in thumbnails, fonts and the rig release with its checksums.
- `scripts/` builds the app and renders thumbnails. `tests/` checks relationships, motion and browser behavior.

Run `node tests/browser.js .test-output` after a build to save local screenshots, an exported PNG and a portable HTML example. Set `REP_BROWSER=chrome` to choose Chrome explicitly. The test creates a fresh headless browser context and opens only the built file and its saved copy.
