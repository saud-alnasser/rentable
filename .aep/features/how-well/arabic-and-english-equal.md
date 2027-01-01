---
iteration: i5
proof: `apps/desktop/src/lib/i18n/tests/script.test.ts` "every arabic string is written in arabic", `apps/desktop/src/lib/error/tests/refusal.test.ts` "every failure a router raises reads in Arabic, with none of its message visible", `apps/desktop/src/lib/design/tests/icons.test.ts` "every glyph on the mirror list is turned round in Arabic wherever it is drawn", `apps/desktop/src/lib/contract/selection/tests/router.test.ts` "a refusal naming a value keeps the value whole inside the Arabic sentence"
---
# Arabic is as complete as English

No Arabic text in the app is left in English, product names and the like aside, errors included. In Arabic, arrows that
mean back and next point the other way, and a Latin value named in an Arabic error keeps its own order.
