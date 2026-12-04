# Passport card

Today a small passport appears when a member points at someone in the Hub's chat. HANS is making it better and
putting it everywhere a member's name or picture shows: the Hub, the club chats, the Earn leaderboard, the Factory and
its leaderboard. Pointing at a member shows their passport. Moving away hides it. Pressing the member, or the card's
Full profile button, opens their full profile: another competition builds that page, so here the press is handed to
the page. The card must feel alive: it arrives with a spring, the picture breathes, badges lift under the pointer, and
the card leans a little towards the pointer.

Four pieces, one task each:

- PC-1, `site/passport/words.js`: the card's words and its markup, from a member (sections 2 and 3);
- PC-2, `site/passport/place.js` and `site/passport/intent.js`: where the card sits, and when it shows (sections 4
  and 5);
- PC-3, `site/passport/card.css`: the look and the motion (section 6);
- PC-4, `site/passport/mount.js`: the card on a page, from the three others (section 7).

PC-1, PC-2 and PC-3 are built at the same time. PC-4 opens when all three are merged.

You work in `site/`, a small page with two lists a member would see. To see it, serve the folder with any static file
server, for example `python3 -m http.server 8000 --directory site`, and open http://localhost:8000/ (a page opened as
a file cannot load its modules). Until `mount.js` is built the page says so; `passport/sample.html` shows the card's
markup written out by hand, so the look can be built first. After each merge, a live copy of `main` is at
https://hans-society.github.io/passport-card/site/

## 1. The page and the common rules

B1. The files, and who changes them:

| File | What it is | Changed by |
|---|---|---|
| `site/index.html`, `site/demo.js`, `site/kit/page.css` | the page (B4) | nobody |
| `site/kit/tokens.css` | the kit's tokens (K3) | nobody |
| `site/data/members.js` | six invented members and two lists (B3) | nobody |
| `site/passport/sample.html` | the card written out by hand (W10) | nobody |
| `site/art/` | the HANS mark, the silhouette, stand-in stills (B2) | nobody |
| `reference/passport-card.svg` | HANS's picture of the card, with its measures | nobody |
| `tests/public/` | the public tests and the stand-in page `fake-dom.mjs` (N2) | nobody |
| `site/passport/words.js` | the words and the markup | PC-1 |
| `site/passport/place.js`, `site/passport/intent.js` | the place and the timing | PC-2 |
| `site/passport/card.css` | the look and the motion | PC-3 |
| `site/passport/mount.js` | the card on a page | PC-4 |

Each build task also adds its own tests in `tests/unit/` (its brief names the file). The files in `site/passport/`
start as stubs: keep their exports as they are.

B2. The art. `art/levels/level-0.svg` to `level-3.svg`, the five `art/residency/<icon>.svg` (`visitor`, `temp`,
`permanent`, `citizen`, `founder`) and the twelve `art/badges/<id>.svg` are stand-ins: dashed rings that say what they
are. Another competition draws the real ones, with the same names and the same 48 by 48 box, so the card must not
depend on what they show. `art/silhouette.svg` is the picture of a member with no Hansian picture, and
`art/hans-mark.svg` is the HANS mark.

B3. `site/data/members.js` exports `members` (six invented members, one for each state the card must show), `board`
(a leaderboard) and `chat` (a short chat). The chat also names `ghost_7`, a name the page holds no member for: it gets
no card (N9).

B4. `site/demo.js` builds the two lists. Every picture and every name carries `data-passport="<name>"`, and a name is
a `<button>`. When `mount.js` is built, `demo.js` calls `mountPassports` with `root` the page's `<main>`, `member` from
`members`, `base` `https://app.joinhans.io`, an `open` that writes `Full profile of @name opens here` in the status
line, and an `ask` that gives a plain button labelled `Introduce us` that does nothing. That button is the
page's own (`.demo-ask`, styled by `kit/page.css` in `em`, so it grows with the card); the card only leaves it a place.
Until `mount.js` is built, the status line says so and links to `passport/sample.html`.

B5. Pictures and fonts. Hansian pictures load from https://app.joinhans.io (`base` followed by `image`). The page
loads the kit's two fonts from there too, Unbounded for display and Space Grotesk for text: `kit/page.css` holds their
`@font-face` rules, so `index.html` and `passport/sample.html` both have them. Offline, the page falls back to the
computer's own fonts. D1 and D7 are judged with the real fonts. `card.css` itself still loads nothing (K2).

B6. A line of code is at most 120 characters long (the gate checks every line of every file a task changes).

B7. The common rules of `words.js`, `place.js` and `intent.js`:

- a. Each function checks its rules in the order this spec lists them, and when more than one is broken, the first
  decides what is thrown. A rule about the entries of a list is checked for every entry before the next rule is
  checked for any.
- b. A wrong type throws a `TypeError`; a refused value throws a `RangeError`. The message is not part of this spec.
- c. Pure: the same arguments give the same answer, the arguments are left as they were, and the answer is new (it
  shares no object with the arguments).
- d. A record is an object that is not `null` and not an array. A number is a `number` that is finite: `NaN` and the
  infinities are a wrong type. An integer is a number with no fraction.
- e. The data is what `JSON.parse` gives. Other kinds of values (a function, a class instance, a getter, a `Map`) are
  not specified, and what happens with them is not a finding.
- f. Keys the spec does not name are ignored. A named key that is missing is a wrong type, unless the spec says it is
  optional.

## 2. The member

The record every HANS page hands the card: `{ name, hansian, image, level, residency, status, badges, testNetwork }`.

R1. `member` is a record, or `TypeError`.

R2. Types, in this order, each a `TypeError`:

1. `name` is a string;
2. `hansian` is `null` or a string;
3. `image` is `null` or a string;
4. `level` is a number;
5. `residency` is a string;
6. `status` is a string;
7. `badges` is an array; every entry is a record; every entry's `id` is a string; every entry's `tier` is a number;
8. `testNetwork` is a boolean.

R3. Values, in this order, each a `RangeError`:

1. `name` matches `/^[a-z0-9_]{3,20}$/`;
2. `hansian` is `null` or four digits (`/^[0-9]{4}$/`);
3. `image` is `null` or matches `/^\/hansians\/previews\/[0-9]{4}-[a-f0-9]{12}\.webp$/`;
4. an `image` that is not `null` carries the `hansian`'s four digits (`/hansians/previews/0003-…` with `'0003'`), so
   without a `hansian` there is no `image` (a `hansian` without an `image` is fine);
5. `level` is an integer from 0 to 3;
6. `residency` is `visitor`, `temp` or `permanent`;
7. `status` is `visitor`, `resident`, `citizen` or `founder`;
8. `badges` has at most 12 entries; every `id` is one of R4's; every `tier` is 0 for a badge without tiers and 1, 2
   or 3 for one with tiers; no `id` comes twice.

The badges are already in the order to show.

R4. The twelve badges:

| `id` | name | tiers |
|---|---|---|
| `first-task` | First task | no |
| `first-bug` | First bug | no |
| `top-marks` | Top marks | yes |
| `builder` | Builder | yes |
| `bug-hunter` | Bug hunter | yes |
| `all-rounder` | All-rounder | no |
| `guardian` | Guardian | yes |
| `on-a-roll` | On a roll | yes |
| `pioneer` | Pioneer | no |
| `factory-top-3` | Factory top 3 | yes |
| `society-top-3` | Society top 3 | yes |
| `hub-voice` | Hub voice | yes |

## 3. The words and the markup: `site/passport/words.js` (PC-1)

W1. `passportWords(member)` checks the member (section 2), then returns a new record with exactly these ten keys:

| key | value |
|---|---|
| `handle` | `@` followed by the name: `@ada` |
| `hansian` | `Hansian #` followed by the four digits (`Hansian #0003`); `Your story starts here` without a Hansian |
| `portraitAlt` | `Hansian #0003`, as `hansian`; `Anonymous Hansian` without a Hansian |
| `level` | `Level ` followed by the level: `Level 3` |
| `residency` | W2 |
| `residencyIcon` | W2 |
| `badges` | W3 |
| `more` | W3 |
| `full` | `Full profile of @` followed by the name: `Full profile of @ada` |
| `testNetwork` | `Test network` when `testNetwork` is true, else `null` |

W2. Status decides first, then residency:

| `status` | `residency` | `residency` words | `residencyIcon` |
|---|---|---|---|
| `founder` | any | `Founder` | `founder` |
| `citizen` | any | `Citizen` | `citizen` |
| `resident` or `visitor` | `visitor` | `Visitor` | `visitor` |
| `resident` or `visitor` | `temp` | `Temp Resident` | `temp` |
| `resident` or `visitor` | `permanent` | `Permanent Resident` | `permanent` |

W3. `badges` is the member's first two badges, in their order, each a new record `{ id, tier, label }`. `label` is the
badge's name (R4), followed by ` I`, ` II` or ` III` for tiers 1, 2 and 3, and by nothing for tier 0: `Top marks III`,
`First task`. `more` is how many badges come after the first two (0 when there are two or fewer).

W4. For `ada` in `site/data/members.js`:

```js
{
  handle: '@ada', hansian: 'Hansian #0003', portraitAlt: 'Hansian #0003', level: 'Level 3',
  residency: 'Founder', residencyIcon: 'founder',
  badges: [
    { id: 'factory-top-3', tier: 1, label: 'Factory top 3 I' },
    { id: 'top-marks', tier: 3, label: 'Top marks III' },
  ],
  more: 1, full: 'Full profile of @ada', testNetwork: null,
}
```

W5. `passportMarkup(member, options)` checks the member first (section 2), then `options`, in this order: `options` is
a record, `base` is a string, `ask` is a boolean (each a `TypeError`); `base` is `''` or exactly
`https://app.joinhans.io`, the place pictures of Hansians load from (`RangeError`). `ask` says whether the card leaves
a place for the page's own button. It returns the card as one string.

W6. The form, exactly: every element, class and attribute in this order, each attribute written `name="value"` with
one space before it, and nothing between tags, not even a space or a line break. It is shown here on several lines to
be read. `{…}` stands for a value: the words of W1 to W3, `{n}` the level as a number, and the parts of W7.

```html
<article class="ppc" data-name="{name}" data-level="{n}" data-residency="{residencyIcon}">
  <div class="ppc-head">
    <img class="ppc-mark" src="art/hans-mark.svg" alt="">
    <span class="ppc-society">HANS SOCIETY</span>
    <button class="ppc-full" type="button" tabindex="-1" aria-label="{full}">{ICON}</button>
  </div>
  <div class="ppc-portrait"><img src="{src}" alt="{portraitAlt}"></div>
  <strong class="ppc-name">{handle}</strong>
  <span class="ppc-hansian">{hansian}</span>
  <ul class="ppc-facts">
    <li class="ppc-level"><img src="art/levels/level-{n}.svg" alt=""><span>{level}</span></li>
    <li class="ppc-residency"><img src="art/residency/{residencyIcon}.svg" alt=""><span>{residency}</span></li>
    {TEST}
  </ul>
  {BADGES}
  {ASK}
</article>
```

W7. The parts:

- `{src}`: `base` followed by `image`; `art/silhouette.svg` when `image` is `null` (`base` is then not used).
- `{TEST}`: `<li class="ppc-test">Test network</li>` when `testNetwork` is true; nothing otherwise.
- `{BADGES}`: nothing when the member has no badge. Otherwise `<ul class="ppc-badges">`, then for each badge of W3
  `<li class="ppc-badge" data-tier="{tier}"><img src="art/badges/{id}.svg" alt="{label}" title="{label}"></li>`, then
  `<li class="ppc-more">+{more}</li>` when `more` is above 0, then `</ul>`.
- `{ASK}`: `<div class="ppc-ask" data-slot="ask"></div>` when `ask` is true; nothing otherwise. The page puts its own
  button there (N3).
- `{ICON}`: the Full profile icon, two arrows pointing apart, a line drawing in the manner of the island orbs (one
  `<svg>`, lines in `currentColor`, no colour of its own), exactly:

```html
<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-6 6"/><path d="M10 20H4v-6M4 20l6-6"/></svg>
```

W8. For `ada` with `base` `https://app.joinhans.io` and `ask` true, the answer is these lines joined with nothing
between them:

```html
<article class="ppc" data-name="ada" data-level="3" data-residency="founder">
<div class="ppc-head"><img class="ppc-mark" src="art/hans-mark.svg" alt=""><span class="ppc-society">HANS SOCIETY</span>
<button class="ppc-full" type="button" tabindex="-1" aria-label="Full profile of @ada">{ICON}</button></div>
<div class="ppc-portrait"><img src="https://app.joinhans.io/hansians/previews/0003-50bc662af2b3.webp" alt="Hansian #0003"></div>
<strong class="ppc-name">@ada</strong><span class="ppc-hansian">Hansian #0003</span>
<ul class="ppc-facts"><li class="ppc-level"><img src="art/levels/level-3.svg" alt=""><span>Level 3</span></li>
<li class="ppc-residency"><img src="art/residency/founder.svg" alt=""><span>Founder</span></li></ul>
<ul class="ppc-badges"><li class="ppc-badge" data-tier="1"><img src="art/badges/factory-top-3.svg" alt="Factory top 3 I" title="Factory top 3 I"></li>
<li class="ppc-badge" data-tier="3"><img src="art/badges/top-marks.svg" alt="Top marks III" title="Top marks III"></li>
<li class="ppc-more">+1</li></ul>
<div class="ppc-ask" data-slot="ask"></div></article>
```

W9. No escaping. Every value that reaches the markup has passed section 2's rules (a name is lower-case letters,
digits and `_`; a Hansian is four digits; an image path has one fixed form) or is this spec's own words, so the markup
needs no escaping and `passportMarkup` adds none. A member who fails a rule gets no card: `passportMarkup` throws, as
`passportWords` does.

W10. `site/passport/sample.html` holds the cards of the first five members, written out by HANS: each card is exactly
`passportMarkup(member, { base: 'https://app.joinhans.io', ask })`, with `ask` true for `ada` only, three times: the
card alone; inside `<div class="ppc-pop" data-side="…">` (one side each, as mount.js wraps it); and inside
`<div class="ppc-big">` at a font size of 14, 20, 24, 28 or 32 pixels. The place in `ada`'s cards holds the demo's
button. The page uses `<base href="../">`, so the card's `art/` paths work from `passport/`.

## 4. Where the card sits: `site/passport/place.js` (PC-2)

`placeCard(input)`. All numbers are pixels of the window, from its top left corner. `input` is
`{ trigger: { left, top, width, height }, card: { width, height }, view: { width, height }, gap, margin }`: the
trigger's box, the card's size, the window's size, the space between trigger and card, and the space kept free at the
window's edges. Below, `tl`, `tt`, `tw` and `th` are the trigger's left, top, width and height; `cw` and `ch` the
card's width and height; `vw` and `vh` the window's; `g` the gap and `m` the margin.

P1. Types, in this order, each a `TypeError`: `input` is a record; `trigger` is a record and its `left`, `top`,
`width` and `height` are numbers; `card` is a record and its `width` and `height` are numbers; `view` is a record and
its `width` and `height` are numbers; `gap` is a number; `margin` is a number. `gap` and `margin` are optional: missing
or `undefined` means 12 (`null` is a wrong type).

P2. Values, in this order, each a `RangeError`: `tw` and `th` are 0 or more; `cw` and `ch` are above 0; `vw` and `vh`
are above 0; `g` and `m` are 0 or more.

P3. "x held between lo and hi" is lo when x is below lo, hi when x is above hi, and x otherwise. When hi is below lo
(the range is empty), it is lo.

P4. The sides are tried in this order, and the first that fits is the answer:

| side | one coordinate | it fits when | the other coordinate |
|---|---|---|---|
| `right` | `left = tl + tw + g` | `left + cw <= vw - m` | `top = tt + th / 2 - ch / 2`, held between `m` and `vh - m - ch` |
| `left` | `left = tl - g - cw` | `left >= m` | `top` as for `right` |
| `below` | `top = tt + th + g` | `top + ch <= vh - m` | `left = tl + tw / 2 - cw / 2`, held between `m` and `vw - m - cw` |
| `above` | `top = tt - g - ch` | `top >= m` | `left` as for `below` |

P5. When no side fits, the side is `over`: `left = (vw - cw) / 2`, held between `m` and `vw - m - cw`, and
`top = (vh - ch) / 2`, held between `m` and `vh - m - ch`.

P6. It returns a new record `{ left, top, side }`. `left` and `top` are rounded with `Math.round`, and a `-0` becomes
`0`. Whether a side fits is decided on the numbers before rounding.

For a card of 264 by 400, with `gap` and `margin` left out:

| window | trigger (`tl`, `tt`, `tw`, `th`) | answer |
|---|---|---|
| 1280 by 800 | 100, 200, 40, 40 | `{ left: 152, top: 20, side: 'right' }` |
| 1280 by 800 | 1200, 300, 40, 40 | `{ left: 924, top: 120, side: 'left' }` |
| 320 by 640 | 20, 100, 200, 20 | `{ left: 12, top: 132, side: 'below' }` |
| 320 by 640 | 20, 560, 200, 20 | `{ left: 12, top: 148, side: 'above' }` |
| 320 by 480 | 20, 200, 200, 20 | `{ left: 28, top: 40, side: 'over' }` |

## 5. When the card shows: `site/passport/intent.js` (PC-2)

`startIntent()` and `nextIntent(state, event)`: a pure state machine the page drives. Times are milliseconds on the
page's clock (`performance.now()`).

I1. The module exports `OPEN_AFTER = 150`, `LEAVE_GRACE = 250` and `WARM_FOR = 300`.

I2. A state is a record `{ phase, id, at, warmUntil, now }`:

- `phase`: `idle` (no card); `waiting` (the pointer rests on a member, and the card shows at `at + OPEN_AFTER`);
  `shown`; or `leaving` (the pointer left, and the card hides at `at + LEAVE_GRACE` unless it comes back);
- `id`: the member whose card it is (the page uses the name), `null` when `idle`;
- `at`: when the current phase began for the current `id`;
- `warmUntil`: until when a card shows at once, without the wait (the pointer is moving along a list);
- `now`: the time of the last event.

`startIntent()` returns a new `{ phase: 'idle', id: null, at: 0, warmUntil: 0, now: 0 }` each time.

I3. `nextIntent` checks the state first, in this order:

1. `state` is a record; `phase` is a string; `id` is `null` or a string; `at`, `warmUntil` and `now` are numbers
   (each a `TypeError`);
2. `phase` is one of the four; `id` is `null` when `phase` is `idle`, and a string of 1 to 64 characters otherwise;
   `at`, `warmUntil` and `now` are 0 or more, and `at` is not after `now` (each a `RangeError`).

I4. Then the event, a record `{ type, at }`, with `id` for `enter`, `focus` and `press`:

1. `event` is a record; `type` is a string; `at` is a number; for `enter`, `focus` and `press`, `id` is a string (each
   a `TypeError`);
2. `type` is one of `enter`, `leave`, `card`, `focus`, `blur`, `escape`, `scroll`, `press` and `tick`; `at` is 0 or
   more; for `enter`, `focus` and `press`, `id` has 1 to 64 characters (each a `RangeError`).

For the six other types, `id` is not read.

I5. Time. Let `t` be the larger of the event's `at` and the state's `now`: an event from the past counts as now. The
new state's `now` is `t`. Its `at` is `t` when its `phase` or its `id` differs from the given state's, and the given
`at` otherwise.

I6. The machine. Each cell gives the new `phase` and `id`. "Same" means the given phase and id; `x` is the event's
`id`; `warmUntil` is kept unless the cell sets it; `W` is `WARM_FOR`.

| event | from `idle` | from `waiting` | from `shown` | from `leaving` |
|---|---|---|---|---|
| `enter` | `shown`, `x` when `t < warmUntil`; else `waiting`, `x` | `waiting`, `x` (for the same `x`: same, so the wait goes on) | `shown`, `x` | `shown`, `x` |
| `leave` | same | `idle`, `null` | `leaving`, same id | same (the grace does not start again) |
| `card` | same | same | same | `shown`, same id |
| `focus` | `shown`, `x` | `shown`, `x` | `shown`, `x` | `shown`, `x` |
| `blur` | `idle`, `null` | `idle`, `null` | `idle`, `null`; `warmUntil = t + W` | `idle`, `null`; `warmUntil = t + W` |
| `escape`, `scroll` | `idle`, `null`; `warmUntil = 0` | the same | the same | the same |
| `press` | `idle`, `null`; `warmUntil = 0` | the same | the same | the same |
| `tick` | same | `shown`, same id when `t >= at + OPEN_AFTER`; else same | same | `idle`, `null`, `warmUntil = t + W` when `t >= at + LEAVE_GRACE`; else same |

So a keyboard user does not wait (`focus`), a leave carries no id (the page sends it for the trigger or the card the
pointer left), and `escape`, `scroll` and `press` clear the warmth so the card does not pop back.

I7. It returns a new record `{ state, show, open, wake }`:

- `state`: the new state (I5, I6);
- `show`: the new `id` when the new phase is `shown` or `leaving`, else `null`;
- `open`: `x` for `press`, else `null`;
- `wake`: when the page must send the next `tick`: the new `at` plus `OPEN_AFTER` when the new phase is `waiting`,
  plus `LEAVE_GRACE` when it is `leaving`, else `null`.

I8. The given state and event are never changed (B7c).

## 6. The look and the motion: `site/passport/card.css` (PC-3)

The file styles the markup of W6, the wrapper `.ppc-pop` that mount.js puts it in (N3), and the big size `.ppc-big`.
`passport/sample.html` shows all three (W10). The K rules are read from the file as text; the D rules are judged by
eye. The tests take out every comment and empty every string first: what a comment or a string says counts for
nothing. A rule is a list of selectors and a block of declarations; a declaration is a name, a colon and a value.

K1. Scope. HANS's pages already use `pp` for another passport, so every name of this card starts with `ppc`. Every
selector, inside `@media` and `@supports` too, starts with a class that is `ppc` or begins with `ppc-`: `.ppc`,
`.ppc-pop`, `.ppc-big .ppc`, `.ppc-badge:hover img`. After a sibling combinator (`+` or `~`, outside brackets) the next
part starts with such a class too: `.ppc-badge + .ppc-badge`, never `.ppc-pop ~ main`. So the file cannot touch the page
it is added to: no `:root`, `html`, `body`, `*` or element at the start of a selector.

K2. At-rules: only `@keyframes`, `@media` and `@supports`, and a `@keyframes` name starts with `ppc-`. The card loads
nothing of its own: no `url(`, `src(`, `image(`, `image-set(`, `cross-fade(`, `element(` or `paint(`. No
`!important`, no `\` outside a string, no rule inside a rule, and nothing that is neither a rule nor an at-rule.

K3. Colours.

- a. A `var()` names a token defined in `site/kit/tokens.css` (`--hv-…`) or a custom property of the file's own. The
  file's own custom properties have names that start with `--ppc-`.
- b. No `#` in a value: no hex colour.
- c. No colour function but `rgb()` and `rgba()`: no `hsl()`, `hsla()`, `hwb()`, `lab()`, `lch()`, `oklab()`,
  `oklch()`, `color()`, `color-mix()`, `light-dark()`, `device-cmyk()` or `contrast-color()`.
- d. An `rgb()` or `rgba()` is written with commas, red, green and blue as whole numbers, and an optional alpha (a
  number or a percentage): `rgba(98, 160, 255, .5)`. Its red, green and blue are one of the listed triples below.
- e. No colour name in a value, as a word on its own: no `white`, `navy`, `red`, no system colour such as `Canvas`,
  and no prefixed colour word such as `-webkit-link`. `transparent`, `currentColor` and `inherit` are fine. Custom
  property names and `ppc-` names are not read as words, so `var(--hv-blue)` is fine.
- f. No `hue-rotate(` and no `invert(` in a value: a filter that changes the colours. The card stays blue. Other
  filters, such as `drop-shadow()`, `saturate()` and `brightness()`, are fine.

The listed triples: the kit's colours, and the few that today's cards and the design reference add.

| red, green, blue | where it comes from |
|---|---|
| 2, 5, 13 | `--hv-bg` |
| 7, 16, 39 | `--hv-navy` |
| 12, 26, 61 | `--hv-navy2` |
| 31, 79, 184 | `--hv-royal` |
| 61, 123, 255 | `--hv-azure` |
| 98, 160, 255 | `--hv-blue` |
| 148, 195, 255 | `--hv-sky` |
| 207, 227, 255 | `--hv-ice` |
| 234, 243, 255 | `--hv-ice2` |
| 238, 244, 255 | `--hv-paper` |
| 179, 196, 226 | `--hv-muted` |
| 125, 144, 182 | `--hv-dim` |
| 90, 108, 146 | `--hv-faint` |
| 220, 235, 255 | `--hv-amount` |
| 143, 192, 255 | `--hv-live` |
| 160, 200, 255 | `--hv-line`, `--hv-line-2` |
| 10, 22, 52 | `--hv-glass` |
| 255, 255, 255 | `--hv-glass-hi`, light |
| 0, 0, 0 | shadows |
| 235, 244, 255 | today's cards: the hairline of light |
| 10, 24, 58 | today's cards: the glass |
| 120, 170, 255 | the kit's glass: the inner glow |
| 170, 210, 255 | the island cards: glow |
| 140, 190, 255 | the island cards: the live dot's glow |

K4. Lengths. Every number with a unit in a value is in `em`, `%`, `deg`, `turn`, `s`, `ms` or `fr`, or is `1px` or
`-1px` (a hairline) standing on its own, never inside `calc()`, `min()`, `max()` or `clamp()`. No other `px`, no
`rem`, `vw`, `vh`, `pt` or any other unit. A zero length is written `0`, never `0em` (a zero time, angle or
percentage keeps its unit: `0s`, `0deg`, `0%`). The one other `px` is `font-size: 16px` in the rule whose only
selector is `.ppc`, outside any at-rule, written once. A rule whose selector is `.ppc-big .ppc` sets `font-size` to
`1em`, `100%` or `inherit`: the big size is the same card at the wrapper's font size. K4 reads declarations; the query
of an `@media` is not a declaration.

K5. Motion.

- a. A keyframe sets only `opacity`, `transform`, `filter` and `animation-timing-function`.
- b. A transition is written with the `transition` shorthand (not with `transition-property` or
  `transition-duration`). Each of its items names exactly one property, written out: `opacity`, `transform` or
  `filter`. `transition: none` is fine. So there is no `transition: all`, and no item without a property.
- c. An animation is written with the `animation` shorthand: `animation-name`, `animation-duration`,
  `animation-iteration-count`, `animation-timeline`, `animation-range` and `animation-composition` are not written on
  their own (the other longhands, such as `animation-delay`, may be). Each item names one `@keyframes` of the file and
  has a duration. One that does not repeat (no count, or `1`) lasts from 120 to 600 milliseconds; one that repeats
  forever (`infinite`) lasts from 3 to 8 seconds; there is no other count. `animation: none` is fine.

K6. Reduced motion. The file has a block `@media (prefers-reduced-motion: reduce)`. In it, `.ppc` and `.ppc *` each get
`animation: none` and `transition: none`. Every selector that has an `animation` or a `transition` other than `none`
outside the block is also in the block, written the same, with that property `none`, in a rule that comes after it in
the file. Written the same, the two weigh the same, so the later one wins. The block itself sets no `animation` or
`transition` other than `none`.

K7. The Full profile button and the wrapper.

- a. A rule `.ppc-full`, outside any at-rule, makes it at least `2.75em` wide and high: `width` or `min-width`, and
  `height` or `min-height`, in `em`.
- b. A rule `.ppc-full:focus-visible`, outside any at-rule, sets an `outline` that can be seen: none of its words is
  `0`, `none` or `hidden`.
- c. A `position` value is a plain word, and `position: fixed` appears only in rules whose every selector is
  `.ppc-pop`.
- d. When a rule sets `display` for a selector that starts with `.ppc-pop` (other than one with `[hidden]`), a rule
  `.ppc-pop[hidden]`, outside any at-rule, sets `display: none`, so the card still hides.

K8. A rule `.ppc`, outside any at-rule, sets `width: 16.5em` (264 pixels at 16 pixels to the em). The file is at most
14,000 bytes.

The look, by eye. `reference/passport-card.svg` is HANS's picture of the target, with its measures in `em`.

D1. Dark glass in the manner of today's cards and the design reference, https://docs.joinhans.io/brandkit/components:
the kit's glass, a hairline of light, a soft shadow, corners of 1.375em. The head small and letter spaced. The
portrait square with rounded corners. `@name` in the display font, on one line and never cut: the 20 character name
fits (it may be set smaller). The facts as two glass chips side by side, each an icon and its words. The badges in a
row at 1.75em, the tier shown by `data-tier` as one, two or three small pips under the badge, drawn in CSS (none for
tier 0); `+N` as a small chip.

D2. It arrives with a spring: it rises about 0.4em and grows from 0.97 to 1 while it fades in, within 350
milliseconds, with the kit's `--hv-spring` or `--hv-ease`, growing out of the side it sits on (`data-side` on
`.ppc-pop`).

D3. The picture breathes: a slow scale between 1 and 1.03, on a loop of 3 to 8 seconds.

D4. A badge lifts under the pointer (about 0.125em up and 1.08 times larger) and settles back. The level and residency
chips brighten under the pointer.

D5. The Full profile button's two arrows move apart a little under the pointer and on focus.

D6. The lean: mount.js sets `--ppc-tx` and `--ppc-ty` (each from -1 to 1) on `.ppc` while the pointer is over the card
(N8). The card turns at most 4 degrees on each axis towards the pointer, and a soft glare follows it. It settles flat
when they are 0 or not set.

D7. The big size: under `.ppc-big` the same card looks right at any font size from 14 to 32 pixels. Nothing overlaps,
clips or wraps badly, the 20 character name included.

D8. With reduced motion: no motion at all and no lean; the card simply appears.

D9. How close it comes to the house look is graded by HANS at the end, by eye.

A hint, not a rule: put the arrival on `.ppc-pop` and the lean on `.ppc`, so the two transforms do not fight. An arrival
whose fill mode is `both` or `forwards` keeps its last frame's `transform`, which would hold a lean on the same element
still.

## 7. The card on a page: `site/passport/mount.js` (PC-4)

N1. `mountPassports(options, env)`. `env` is optional: `{ document, window }`, the page's own when missing (so tests
can drive it). `options` is checked in this order, before anything is added to the page:

1. `options` is a record; `root` is an object (the element); `member` is a function; `ask` is missing, `null` or a
   function; `open` is a function; `base` is missing or a string (each a `TypeError`);
2. `base` is `''` or exactly `https://app.joinhans.io` (`RangeError`). Missing means `''`.

It returns `{ destroy() }`. It may be called more than once on a page, for two roots: each call has its own card
element and its own listeners. The options:

- `root`: the element whose members get a card;
- `member(name)`: the member record for a name, or `null` (the page already holds its members);
- `ask(member)`: an element to put in the card's place for the page's button, or `null` for no place;
- `open({ name, card })`: called when a member or the Full profile button is pressed; `card` is the visible card's
  `.ppc` element, or `null`.

N2. The DOM. mount.js uses only what this list names. The stand-in page `tests/public/fake-dom.mjs` has exactly this:
writing anything else there throws a `TypeError`, and reading anything else gives `undefined`.

- `document`: `createElement(name)`, `body`, `addEventListener`, `removeEventListener`;
- `window`: `innerWidth`, `innerHeight`, `performance.now()`, `matchMedia(query).matches`,
  `setTimeout(callback, ms)`, `clearTimeout(id)`, `addEventListener`, `removeEventListener`;
- an element: `getAttribute`, `setAttribute`, `removeAttribute`, `hasAttribute`, `hidden`, `dataset`, `classList`
  (`add`, `remove`, `contains`), `style` (`setProperty`, `getPropertyValue`, `removeProperty`), `innerHTML`,
  `children`, `parentElement`, `appendChild`, `remove()`, `contains(node)`, `closest(selector)`,
  `querySelector(selector)`, `getBoundingClientRect()` (`left`, `top`, `width`, `height`), `addEventListener`,
  `removeEventListener`;
- a selector: one compound of a tag name, `.class`, `[name]` and `[name="value"]` parts, such as `[data-passport]`,
  `.ppc-full` or `[data-slot="ask"]`;
- an event: `type`, `target`, `relatedTarget`, `pointerType`, `clientX`, `clientY`, `key`, `defaultPrevented`,
  `preventDefault()`, `stopPropagation()`;
- listener options: `true`, or `{ capture, passive }`;
- the events it listens for: `pointerover`, `pointerout`, `pointermove`, `pointerdown`, `focusin`, `focusout`,
  `click`, `keydown` and `scroll`.

N3. The card element: one `<div class="ppc-pop" hidden>` per call, made when the first card shows and appended to
`document.body`, with an `id` that starts with `ppc-pop` and that no other element on the page has. Its content is
only ever written as `innerHTML = passportMarkup(member, { base, ask })`, with `ask` true when `ask(member)` gave an
element. Nothing else is ever written as markup (the stand-in records every write). That element is then put in the
card's `[data-slot="ask"]` with `appendChild`, and given `tabindex="-1"`.

N4. A trigger is an element inside `root` with `data-passport`, whose value is the name of a member: `member(name)`
gives a record that passes section 2's rules. The trigger of an event is the closest element to its target, the
target included, that has `data-passport`, when that element is inside `root` and is a trigger. mount.js listens on
`root`, on its card element, on `document` and on `window`, and nowhere else: never one listener per trigger.

N5. What mount.js feeds `nextIntent`. Every event is fed with `at` from `window.performance.now()`.

- a. `pointerover` on a trigger, not of type `touch`: `enter`, with the trigger's name as `id`.
- b. `pointerout` of a trigger to an element outside it (`relatedTarget`), not of type `touch`: `leave`.
- c. `pointerover` in the card from outside it, not of type `touch`: `card`. `pointerout` of the card to outside it,
  not of type `touch`: `leave`, and the lean settles (N8).
- d. `focusin` on a trigger: `focus`, with its name. `focusout` of a trigger, when the `relatedTarget` is outside the
  trigger and outside the card: `blur`. So focus that moves into the card, as a click on Full profile may move it,
  keeps the card.
- e. Touch. After a `pointerdown` of type `touch` in `root`, a `focusin` is not a `focus`, until the next `keydown` or
  the next `pointerdown` of another type: a tapped button takes the focus, and the card must not flash.
- f. Presses, each with `preventDefault()`: a `click` on a trigger, of any pointer type (so a tap is a press), and a
  `keydown` of `Enter` or `' '` (Space) on a trigger: `press`, with its name. A `click` on the card's `.ppc-full`
  while the card shows a member: `press`, with that member's name.
- g. A `keydown` of `Escape` that reaches `document`: `escape`.
- h. A `scroll` on `window`, heard in the capture phase, so a scroll anywhere on the page counts: `scroll`.

N6. What mount.js does with the answer, in this order:

1. `open` is not `null`: it calls `open({ name, card })`, `card` being the `.ppc` element when the card shows that
   member, else `null`. So the page can open the full profile from the card before the card goes.
2. `show` is `null`: the card element gets `hidden`, and its trigger loses `aria-describedby`.
3. `show` names a member the card does not show yet: it writes the card (N3) and shows it, then places it with
   `placeCard`: `trigger` is the box of the trigger that sent the last `enter`, `focus` or `press`; `card` is the card
   element's box once shown; `view` is `innerWidth` and `innerHeight`; `gap` and `margin` are left out. It sets `left`
   and `top` with `style.setProperty`, in px (`152px`), and `data-side` to the side. The trigger gets
   `aria-describedby` with the card's `id`, and the trigger before it loses it.
4. `show` names the member the card already shows, from another trigger (that member's picture, then their name): no
   new markup, the card stays where it is, and `aria-describedby` moves to the new trigger.

N7. One timer at most. After each answer, the timer is cleared; when `wake` is not `null`, a new one is set with
`window.setTimeout` for `wake` minus now (at least 0), and when it runs it feeds a `tick`.

N8. The lean. On `pointermove` in the card, not of type `touch`, and only when
`window.matchMedia('(prefers-reduced-motion: reduce)').matches` is false (asked each time): from the card element's
box, `tx` is 2 × (`clientX` minus the box's left) / its width − 1, and `ty` is 2 × (`clientY` minus the box's top) /
its height − 1, each held between -1 and 1 and rounded to two decimal places. They are set on the `.ppc` element with
`style.setProperty('--ppc-tx', …)` and `style.setProperty('--ppc-ty', …)`, written as plain numbers (`0.5`, `-1`). When
the pointer leaves the card, both are set to `0`. With reduced motion, neither is set.

N9. A name that is not a member's (`member` gives `null`, or a record that fails section 2's rules) makes no trigger:
pointing at it, focusing it or pressing it does nothing, its click is not prevented, and nothing throws.

N10. The card's buttons are never in the tab order: `.ppc-full` has `tabindex="-1"` (W6), and so does the page's
element in the card's place (N3). The full profile holds every action, for keyboard and touch alike. While the card
shows for a trigger, that trigger has `aria-describedby` with the card's `id`.

N11. `destroy()` takes away every listener the call added, its timer, its card element and any `aria-describedby` it
set. After it nothing reacts, and a second `destroy()` does nothing.

## 8. Together (PC-V1)

T1. The page works end to end with the four merged pieces: pointing at each of the six members in both lists, and at
`ghost_7`; the keyboard (Tab to a name, Enter, Escape); touch (a tap opens the profile and shows no card); reduced
motion; a window 320 pixels wide; and the big sizes in `passport/sample.html`.

T2. The files B1 marks "nobody" are as they were.

T3. K1 to K8 still hold after every fix, and every public test passes.
