# PC-1: The card's words and markup

| | |
|---|---|
| Kind | build |
| Worth | 40,500 UBAI |
| Time limit | 3 hours |
| Depends on | none |
| Allowed paths | `site/passport/words.js`, `tests/unit/words.test.mjs` |
| Packages | none |
| Tests to pass | `tests/public/words.test.mjs` |

Build `passportWords` and `passportMarkup` in `site/passport/words.js`, as sections 1 to 3 of `SPEC.md` describe. Add
your own tests in `tests/unit/words.test.mjs`.

The markup is compared as one whole string, so write W6 exactly: every element, class and attribute in its order, and
nothing between tags. `site/passport/sample.html` holds HANS's hand-written cards for five members, and your markup
must match them (W10). Check the rules in the order section 2 lists them: types first, every entry of the badges before
the next rule, then values (B7a). Nothing a member typed reaches the markup without passing those rules (W9).
