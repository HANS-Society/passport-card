# PC-A3: Attack the look and the motion

| | |
|---|---|
| Kind | attack |
| Target | PC-3 |
| Worth | 12,462 UBAI |
| Time limit | 3 hours |
| Allowed paths | new files under `tests/attack/PC-3/`; reports `findings/PC-A3-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PC-A3-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PC-3
    Test: tests/attack/PC-3/PC-A3-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break PC-3's `card.css` against section 6 of `SPEC.md`. A K rule the public test does not catch: a selector that
reaches the page, a colour by another way, a length in another unit, a transition that moves the layout, an animation
that lasts too long or never stops, a selector missing from the reduced motion block. And the D rules by eye, in
`site/passport/sample.html` and on the page: the 20 character name, the member with twelve badges, the big sizes
from 14 to 32 pixels, each side of the wrapper, reduced motion, the lean.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`card.css`, the exact form of the markup, the state machine, what `mount.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D rules: a card that jumps or flickers,
text that clips, a badge row that wraps, a lean that sticks, motion under reduced motion, a card off screen or over its
own trigger, a card that stays after the pointer left), the finding gives `## Steps` instead: the browser and the
window size, what to do, what you see, and the clause it breaks.
