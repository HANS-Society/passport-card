# PC-A2: Attack the place and the timing

| | |
|---|---|
| Kind | attack |
| Target | PC-2 |
| Worth | 9,346 UBAI |
| Time limit | 2 hours |
| Allowed paths | new files under `tests/attack/PC-2/`; reports `findings/PC-A2-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PC-A2-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: PC-2
    Test: tests/attack/PC-2/PC-A2-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Break PC-2's work against sections 4 and 5 of `SPEC.md`. For `placeCard`: each side at the exact point where it
stops fitting, each hold and an empty range, rounding at .5 and -0, the order of the type and value rules. For the
state machine: every cell of I6, the edges (`t` exactly at `at + OPEN_AFTER`, at `at + LEAVE_GRACE` and at
`warmUntil`), an event from the past, the state rules of I3 (an idle state with an id, `at` after `now`), and a
given state or event that is changed.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`card.css`, the exact form of the markup, the state machine, what `mount.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D rules: a card that jumps or flickers,
text that clips, a badge row that wraps, a lean that sticks, motion under reduced motion, a card off screen or over its
own trigger, a card that stays after the pointer left), the finding gives `## Steps` instead: the browser and the
window size, what to do, what you see, and the clause it breaks.
