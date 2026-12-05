Kind: bug
Severity: low
Rule: SPEC.md N6.3 and P1/P4. The settled card must fit the selected side with the default 12-pixel gap and margin.
Target: PC-4

## Steps

1. Open the published passport-card demo in the Codex in-app browser at a 320 by 720 CSS-pixel viewport.
   Use normal motion, default page zoom and the top of the page.
2. Click the Passport card heading, then press Tab once to focus Ada on the leaderboard. Let the card finish arriving.
3. Inspect the lower edge of the card. It is flush with the bottom of the viewport and is clipped slightly.
   The popup is marked below. Its settled top is 217px and its height is about 503.7px, putting the bottom at 720.7px.
   A below placement requires the bottom to be at or above 708px in this viewport.
4. The same measurement affects above placement. Tab through to Zed at the end of Hub chat and let the card settle.
   The popup is marked above. Its bottom is about 690.7px and the trigger starts at about 687.8px.
   The card covers about 3px of the trigger instead of leaving the required gap.

The popup wrapper runs the arrival scale animation. Mount measures the wrapper with getBoundingClientRect as soon
as it becomes visible. Its size at that instant is smaller than the size it reaches when the animation ends.
The stand-in DOM uses fixed box sizes and does not render this animation.
