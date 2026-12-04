# PC-A4: Attack the card on the page

| | |
|---|---|
| Kind | attack |
| Target | PC-4 |
| Worth | 9,346 UBAI |
| Time limit | 3 hours |
| Allowed paths | new files under `tests/attack/PC-4/`; reports `findings/PC-A4-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PC-A4-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PC-4
    Test: tests/attack/PC-4/PC-A4-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break PC-4's `mount.js` against section 7 of `SPEC.md`. An order of events the public tests do not try (fast moves
from member to member, leaving through the card's edge, pointer and keyboard at once, a tap after a focus), a listener
or timer left behind, a card that stays or flashes, a press that is lost or sent twice, `aria-describedby` left on
the wrong trigger, markup written another way than N3, a DOM call outside N2. And on the page, `site/index.html`:
every member in both lists, the keyboard, touch, reduced motion, a window 320 pixels wide.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`card.css`, the exact form of the markup, the state machine, what `mount.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D rules: a card that jumps or flickers,
text that clips, a badge row that wraps, a lean that sticks, motion under reduced motion, a card off screen or over its
own trigger, a card that stays after the pointer left), the finding gives `## Steps` instead: the browser and the
window size, what to do, what you see, and the clause it breaks.
