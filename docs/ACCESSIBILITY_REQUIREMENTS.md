# Accessibility Requirements

Target: design towards **WCAG 2.2 AA** plus native mobile best practice. No assumption that children who share a diagnosis have the same needs: the app is set up by what helps each child.

## Implemented
| Need | How |
|---|---|
| Large touch targets | Minimum 72px buttons; answer cards ≥110px; talk button 88px (WCAG 2.5.8 exceeded) |
| Text size | Normal / Large (default) / Extra large |
| High contrast | Black-on-white theme with 4px borders |
| Colour palettes | Bright, Calm (muted, for older learners), High contrast |
| Colour independence | Colour game shows colour names on hint; all other information also has shape, text or speech |
| Reduced motion | Setting + respects OS `prefers-reduced-motion`; simple mode also removes animation |
| No flashing | No flashing or strobing; animations are slow and gentle |
| Voice + visual + text | Every prompt is spoken, displayed and repeatable ("Hear again") |
| Audio control | Voice on/off, sound effects on/off, speech rate 0.5–1.3 |
| Simplified mode | List navigation instead of map, max 2 choices, no animation |
| Adjustable complexity | Max answer choices 2/3/4; companion on/off; caregiver level locks |
| No drag-and-drop | Every activity is tap/click/keyboard only |
| Keyboard & switch | Native buttons in logical order; visible 4px focus ring; Esc closes dialogs; heading focused on each screen |
| Screen readers | Semantic buttons with labels, `aria-live` announcements, dialog roles, decorative art hidden |
| Adequate time | No time limits anywhere |
| Orientation | Responsive in portrait and landscape; tested at 390×844 and 1024×768 |
| Switch access | Built-in automatic scanning (1–5 s per item). Focus moves through every control and Space/Enter or a switch mapped to them selects it. It works in games, dialogs and the talk board |
| Tracing alternative | Tracing accepts finger sliding or tapping each dot in order. Dots can also be chosen with the keyboard |
| Movement | Every wiggle-break move can be done sitting. Skipping is allowed |
| Always-available communication | Talk button on every child screen, including mid-game |

## Not yet verified (must do before release)
- Manual audits with VoiceOver (iOS), TalkBack (Android), NVDA (Windows).
- Switch Access / iOS Switch Control walkthroughs.
- Automated axe-core scan (not installed in the build environment).
- Contrast measurement of every token pair in every theme.
- Usability with children who have low vision, hearing loss or motor differences, done with consent and specialist support.
