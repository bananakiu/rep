# How Rep interprets evidence

When you select a lift, Rep answers two questions separately. What jobs do the muscles have in the modeled movement? Which differences have researchers actually observed?

## The anatomy layer

The role map is an editorial estimate based on the joint actions, direction of resistance, body position and points of support. A muscle can help move one joint while steadying another. Rep assigns one readable role per group over a complete movement, including the lowering phase. The map does not switch individual muscles on and off at arbitrary times.

Select a group for its motion and its role in this exercise. A muscle group can contain several anatomical structures, some of them deep. Individual structures can be inspected, but a group role cannot determine the contribution of each muscle, head or fiber. Unassigned and far-side structures may also contribute.

The anatomy references include Oregon State University's *Anatomy & Physiology* chapters on the [upper limbs](https://open.oregonstate.education/anatomy/chapter/11-6-muscles-of-the-pectoral-girdle-and-upper-limbs/), [lower limbs](https://open.oregonstate.education/anatomy/chapter/11-7-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs/) and [trunk](https://open.oregonstate.education/anatomy/chapter/11-5-axial-muscles-of-the-abdominal-wall-and-thorax/). The [model notice](../assets/rig/human-muscle-rig.NOTICE.md) documents geometry and provenance.

## The research layer

Rep uses a curated selection of studies. The summaries use published abstracts and, where available, full-text findings. Open the linked paper to check participants, exercise setup and study limits. The model uses illustrative equipment, loads and timing and does not reproduce an experimental protocol.

| Outcome | What it can describe | Limit |
| --- | --- | --- |
| Muscle signal | An EMG recording at a specified site and phase during a task | Electrode location, load, normalization, anatomy and technique affect the reading |
| Training study | Changes measured after a training intervention | Results depend on the population, training plan, time frame and measurement site |
| Mechanics | Measured force, movement or estimated joint demand | Multiple muscles can share a joint action |
| Review | Patterns or methods across studies | The underlying protocols may differ |

An EMG result alone cannot tell you how much a muscle will grow. Compare the **same muscle** across conditions within a paper. See [Vigotsky et al.](https://pubmed.ncbi.nlm.nih.gov/29354060/) for an explanation of the limits.

- A study record links to conditions and the muscle groups relevant to its summary. Being in the same paper does not establish that the authors reported every possible comparison.
- The Compare directory includes only written comparisons linked to a shared paper. A highlighted result must match that paper's outcome and a mapped muscle. A blank cell means there is no labeled finding on that side.
- “Similar” means that the study did not show a clear difference, or reported similar averages as described in the text. It cannot prove equivalence.
- You can put any two exercises side by side. If a study covers both but the pair lacks a specific annotation, the app labels its general finding **Study context**. If there is no shared paper, Rep shows the two movement descriptions.
- Pike push-ups, handstand push-ups, side bends and jumping jacks currently have anatomy explanations only. More evidence may exist outside this collection.

### Three examples of interpretation

**Bench angle.** The largest upper chest signal in a [five-angle comparison](https://pubmed.ncbi.nlm.nih.gov/33049982/) occurred at 30°. [Another protocol](https://pubmed.ncbi.nlm.nih.gov/25799093/) found a difference during part of the ascent but no detectable difference averaged across the entire ascent. The first observation is specific to that study.

**Dumbbell press.** The [abstract](https://pubmed.ncbi.nlm.nih.gov/26464884/) and [Table 3, section 3.4 and the discussion](https://onlinelibrary.wiley.com/doi/full/10.1155/2013/612650) disagree about which bench angle had the higher clavicular pec signal during lifting. The comparison reports the consistent finding during lowering. It explicitly withholds the lifting ranking.

**Partial rows.** In a [prone barbell row study](https://pubmed.ncbi.nlm.nih.gov/40513198/), the finding for the lats describes the mean, while the finding for the middle trapezius describes a peak. Rep keeps those measures separate.

## Limits

Rep is an educational model. It cannot assess an individual, prescribe loads or determine injury risk. One rig and simplified paths cannot represent every body, adaptation or technique. No clinical validation or independent expert review is claimed. To flag a problem, follow [the correction guide](../CONTRIBUTING.md).
