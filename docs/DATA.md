# Using the exercise data

`npm run build` writes UTF-8 JSON to `dist/rep-library.json`. The file works independently of the 3D app. It has no executable code. The original text and selection are provided under the MIT license included in the file. Keep the separate anatomy credit if you use the rig or images.

## Example

Run the following from the project root after building.

```sh
node --input-type=module <<'JS'
import db from './dist/rep-library.json' with { type: 'json' }

const main = db.exercises.filter(m => m.roles.main.includes('triceps'))
console.log(main.map(m => m.name))

const pair = db.contrasts.find(c => c.a === 'bench-30' && c.b === 'bench-flat')
const studies = db.papers.filter(p => [pair.a, pair.b].every(id => p.motions.includes(id)))
console.log(pair.summary, studies.map(p => p.url))
JS
```

## Fields

| Field | Meaning |
| --- | --- |
| `version` | Release version. Join on stable string IDs, since display names and ordering may change. |
| `muscles` | Groups keyed by ID. Each value gives the display name, anatomical term, region, rig base IDs, general action and aliases. |
| `roleName` and `roleDefinition` | Labels and explanations for `main`, `assist` and `brace`. Their order is categorical. |
| `exercises` | One entry per playable variation. `id` is unique. `family` joins related movements. `pair` is a suggested comparison. |
| `exercises[].roles` | Three arrays of muscle keys. A key appears at most once within a movement. An absent key is unassigned. |
| `exercises[].jobs` | Short movement-specific explanations keyed by muscle ID. |
| `exercises[].phases` | Display labels and descriptions in playback order. Holds have a single phase. Some movements include an additional `extra` phase. |
| `exercises[].angle`, `seconds` and pose parameters | Animation settings. The time is illustrative. `side`, if present, identifies the emphasized side. |
| `papers` | Keyed by `key`. Each record contains a short editorial title, author label, publication year, PubMed URL, DOI when available, outcome `kind`, protocol, finding, caveat, movement IDs and relevant groups. The methods paper has no movements. |
| `findings` | Highlights keyed by movement ID. `source` joins to a paper. Missing entries have anatomy explanations only. |
| `contrasts` | Named pairs with `a` and `b` exercise IDs, study key, summary and `signals`. Some also have `phaseFindings` aligned to the exercise phases. |
| `contrasts[].signals` | Display strings grouped by muscle key. Index 0 belongs to A and index 1 to B. Reverse the columns if you reverse the pair. Empty strings carry no claim. Read the paper kind to distinguish growth, signal and mechanics. |
| `evidenceTypes` and `references` | Outcome labels, definitions and links to general anatomy references. |
| `licenseText`, `credit` and `attribution` | Reuse information and the original model credit. |

Use `papers[].motions` to collect **all** shared papers. A pair may have supporting context in a second study, even when a single paper is the source of the table labels. Do not derive numeric activation scores or order exercises by the presence or number of roles.

## Saved views

An example fragment is `#a=bench-30&b=bench-60&muscle=upperChest&t=325`. Append it to a built copy of the app. `a` and `b` use exercise IDs. `muscle` takes a group ID or an individual rig base prefixed by `@`. `tab` can be `muscles`, `motion` or `research`. The optional integer `t` runs from 0 to 1000 and pauses playback at that fraction of the repetition. The example stops 32.5% through the rep. This is a position on the timeline.

For the visual model you also need the [rig and its original notice](../assets/rig/human-muscle-rig.NOTICE.md). The JSON export contains references to the model, without the geometry or pose generators.
