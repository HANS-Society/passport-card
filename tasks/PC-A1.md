# PC-A1: Attack the words and the markup

| | |
|---|---|
| Kind | attack |
| Target | PC-1 |
| Worth | 9,346 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/PC-1/`; reports `findings/PC-A1-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PC-A1-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PC-1
    Test: tests/attack/PC-1/PC-A1-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break PC-1's work against sections 2 and 3 of `SPEC.md`: what the public tests do not try. The order of the rules
(types before values, every badge entry before the next rule), the edges of each rule (a name of 3 and of 20
characters, an image whose digits are not the Hansian's, a tier on a badge without tiers, twelve badges and thirteen, a
badge twice), the words for every status and residency, the exact markup (a space between tags, an attribute out of
order, a place left when `ask` is false), and a member changed by the call are where a mistake would show.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`card.css`, the exact form of the markup, the state machine, what `mount.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D rules: a card that jumps or flickers,
text that clips, a badge row that wraps, a lean that sticks, motion under reduced motion, a card off screen or over its
own trigger, a card that stays after the pointer left), the finding gives `## Steps` instead: the browser and the
window size, what to do, what you see, and the clause it breaks.
