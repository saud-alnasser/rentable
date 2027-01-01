---
iteration: v0.19.0
proof: `packages/design/src/lib/block/tests/form-surface.svelte.test.ts` "keep editing keeps the form open, with focus inside it", `apps/desktop/src/lib/complex/tests/form-discard.svelte.test.ts` "a new complex nobody has touched closes without asking", `apps/desktop/src/lib/design/tests/delete-hosts.svelte.test.ts` "a tenant with no contracts asks first from its card, and is deleted once answered"
---
# Be asked before something is lost

Whatever deletes, ends, removes or hands something over asks first and says what it does. A form you have typed in asks
before it closes, however you close it; one you haven't touched closes at once.
