# This project

- format: 1
- what: A desktop application for people who rent out property and have to know who has paid, who has not, and which contracts are ending. It works with no network, in Arabic and in English, and the records sit on a Turso account the owner holds. [README.md](../README.md) describes it as shipped.
- more: `.aep/product.md`
- base: work starts from `main` and goes into it
- setup: `pnpm install --frozen-lockfile`, in each new work folder
- quick check: `node --import tsx --test <file>.test.ts`
- check: `pnpm check && pnpm exec eslint . --concurrency 4 && pnpm test && cargo fmt --check --manifest-path apps/desktop/tauri/Cargo.toml`
- long check: `cargo test --manifest-path apps/desktop/tauri/Cargo.toml --target-dir ../_long -- --test-threads=1`
