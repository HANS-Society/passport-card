# PC-V1: Verify the card on the page

| | |
|---|---|
| Kind | verify |
| Worth | 27,000 UBAI |
| Time limit | 4 hours |
| Allowed paths | new files under `tests/attack/PC-V1/`; reports `findings/PC-V1-<n>.md` |
| Tests to pass | at least 3 new edge-case tests that pass; each finding's test fails on `main` |

A finding report `findings/PC-V1-<n>.md` has these lines:

    Kind: bug | security | injection | leak | malicious | quality
    Severity: critical | high | medium | low
    Rule: <the clause of SPEC.md or of a brief it breaks>
    Target: <the key of the merged task whose work it breaks>
    Test: tests/attack/PC-V1/PC-V1-<n>.test.mjs

The test named in `Test:` must fail on `main`. Instead of `Test:`, a `## Steps` section may give exact steps that
reproduce it. Write hidden characters as escapes (`\u202E`), never as themselves.

Check the whole page against every clause of `SPEC.md`, after the four build tasks and the fixes of the attack
round, as section 8 lists: the page works end to end with the four pieces (each of the six members in both lists and
`ghost_7`, the keyboard, touch, reduced motion, a window 320 pixels wide, the big sizes in
`site/passport/sample.html`), the files no task changes are as they were, K1 to K8 still hold, and no fix broke a
clause that held before.

Design pass. A broken design rule is a finding like any other. Where a test can show it (the K rules of
`card.css`, the exact form of the markup, the state machine, what `mount.js` does through the stand-in page), the
finding needs a test that fails on `main`. Where only the eye can show it (the D rules: a card that jumps or flickers,
text that clips, a badge row that wraps, a lean that sticks, motion under reduced motion, a card off screen or over its
own trigger, a card that stays after the pointer left), the finding gives `## Steps` instead: the browser and the
window size, what to do, what you see, and the clause it breaks.
