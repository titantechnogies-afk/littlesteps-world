# Educational Curriculum Framework

> All current content is **original demonstration material** written by the development team. It is **not yet reviewed** by special-needs educators, speech-language therapists, occupational therapists, Makaton specialists, families or self-advocates with Down syndrome. No developmental outcomes are claimed.

## Activity schema (governance)
Every activity in `src/core/content.ts` records: unique id · learning objective · category · world · engine · difficulty levels · required resources · instructions · accessibility alternatives · languages · content version · asset licence ids · review status (`draft → internal-review → specialist-review → approved`) · specialist approval · implementation status.

## Design approach
- **Visual first, errorless-leaning.** Level 1 has two large choices. Help is offered automatically after two tries, so a child always reaches success.
- **Practice, not testing.** Unlimited attempts, no countdowns in games, nothing lost for a wrong tap.
- **Small steps.** Levels change one at a time, based on the last six rounds at that level (≥80% first-try with ≤1 hint → up; ≤34% → down). Caregivers can fix any level.
- **Ability, not age.** Nothing in the app uses age.
- **Multimodal.** Every prompt is spoken, written and shown as a picture.

## Strands and current activities
| Strand | World | Playable now | Level 1 → 3 |
|---|---|---|---|
| Vocabulary & early reading | Forest | Picture & Word | simple CVC words with speech → longer words read without speech |
| Listening | Animals | Animal Sound Match | 2 animals → 4 |
| Number | Numbers | Find the Number; Count Animals/Fruit; Adding Up | 1–3/1–5 → 1–10/1–20 |
| Shape & colour | Numbers | Shape Finder; Colour Finder | 4 basic → 8 shapes; 4 → 10 colours (names shown on hint) |
| Logic | Galaxy | What Comes Next?; Picture Memory | AB pattern → ABC; 2 → 5 pairs |
| Literacy | Stories | Letter Finder; Story: Pip Finds a Friend | A–J capitals → lower-case matching |
| Emotions | Feelings | How Do They Feel? | happy/sad/angry → 6 feelings |
| Life skills | Village | Wash Your Hands; My Morning | 3 steps → 6 steps |
| Creativity | Creative | Drawing Studio | — |

## Review process (to set up in the pilot)
1. A reviewer gets a printable activity sheet (objective, script, screenshots).
2. Feedback goes into the catalogue. The status moves to `specialist-review`, then `approved` with the reviewer's name.
3. The app's Content & licensing screen and `GAME_CATALOGUE.md` show approval status publicly.
4. People with Down syndrome, autistic people and families are paid co-reviewers, not only test subjects.

## Safety & social content
Feelings Garden and Safety cards include "Stop", "No, I don't want that", "That is private" and "I want a grown-up I trust". Consent, boundaries and recognising uncomfortable situations need careful specialist co-design before more activities are added in this area.
