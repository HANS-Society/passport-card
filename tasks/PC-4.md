# PC-4: Put it on a page

| | |
|---|---|
| Kind | build |
| Worth | 40,500 UBAI |
| Time limit | 4 hours |
| Depends on | PC-1, PC-2, PC-3 |
| Allowed paths | `site/passport/mount.js`, `tests/unit/mount.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/mount.test.mjs` |

Build `mountPassports` in `site/passport/mount.js`, as section 7 of `SPEC.md` describes, from the three merged pieces:
`passportMarkup` (PC-1), `placeCard` and `nextIntent` (PC-2), and the look of `card.css` (PC-3). Add your own tests in
`tests/unit/mount.test.mjs`, driven through the stand-in page `tests/public/fake-dom.mjs` (`makeStage`), which has
exactly the DOM of N2 and a clock you move.

Then see it on the page, `site/index.html`: every picture and every name in both lists, `ghost_7`, the keyboard,
touch (a phone, or the browser's device mode), reduced motion, and a narrow window.
