---
iteration: v0.5.0
proof: `apps/desktop/src/lib/settings/tests/locale.svelte.test.ts` "pressing another language writes it, and pressing the current one writes nothing", `apps/desktop/src/lib/settings/tests/way-in-preferences.svelte.test.ts` "choosing another language redraws the step in it, and turns the reading direction"
---
# Choose Arabic or English

Switch the language in settings, or at the foot of the sign-in steps before you are in. The whole app changes at once,
its reading direction with it, and the choice stays on this machine.
