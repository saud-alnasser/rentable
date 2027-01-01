---
iteration: v0.21.1
proof: `packages/design/src/lib/tests/tokens.test.ts` "${appearance}: ${text} reads at 4.5:1 on every surface", `packages/design/src/lib/tests/tokens.test.ts` "${appearance}: --${label} reads at 4.5:1 on --${fill}, solid and hovered", `packages/design/src/lib/tests/reduced-motion.svelte.test.ts` "with reduced motion on, %s neither moves nor fades"
---
# Easy to read in light and dark, and still for who wants it still

Text has a contrast of at least 4.5 to 1 against what is behind it, in light and in dark, on coloured buttons and
messages too. With reduced motion set on the computer, sheets, dialogs and cards don't slide or fade.
