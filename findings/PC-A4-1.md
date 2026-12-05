Kind: bug
Severity: medium
Rule: SPEC.md N5d and N5e. The next keydown ends touch suppression, and focus on a trigger shows its member.
Target: PC-4
Test: tests/attack/PC-4/PC-A4-1.test.mjs

Tap Ada, then use ArrowDown in a list whose key handler moves focus to Mira. Mira receives focus during the keydown,
but her card stays hidden and her trigger lacks its description. The controller clears touch suppression when the
keydown bubbles to document, after the list has already moved focus. The event reaches document normally.
