# PC-2: Where it sits and when it shows

| | |
|---|---|
| Kind | build |
| Worth | 40,500 UBAI |
| Time limit | 3 hours |
| Depends on | none |
| Allowed paths | `site/passport/place.js`, `site/passport/intent.js`, `tests/unit/place.test.mjs`, `tests/unit/intent.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/place.test.mjs`, `tests/public/intent.test.mjs` |

Build `placeCard` in `site/passport/place.js` (section 4 of `SPEC.md`), and `startIntent` and `nextIntent` in
`site/passport/intent.js` (section 5). Keep the three exported numbers. Add your own tests in
`tests/unit/place.test.mjs` and `tests/unit/intent.test.mjs`.

The table in I6 is the whole machine: every cell counts, the edges too (`t` exactly at `at + OPEN_AFTER`, at
`at + LEAVE_GRACE`, and at `warmUntil`), and so does an event from the past (I5). For `placeCard`, try each side at the
exact point where it stops fitting, each hold with an empty range, and rounding at .5 and at -0.
