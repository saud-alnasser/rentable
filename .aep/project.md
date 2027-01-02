# This project

- format: 1
- stage: production since 2027-01-02
- users: yes since 2026-10-05
- auto-merge: low since 2027-01-02
- what: A desktop application for people who rent out property and have to know who has paid, who has not, and which contracts are ending. It works with no network, in Arabic and in English, and the records sit on a Turso account the owner holds. [README.md](../README.md) describes it as shipped.
- base: work starts from `main` and goes into it
- setup: `pnpm install --frozen-lockfile`, in each new work folder
- quick check: `node --import tsx --test <file>.test.ts`, from the package's own folder, such as `apps/desktop`; for a component test see `notes/vitest.md`, for a Rust test `notes/cargo.md`
- check: `pnpm check && pnpm exec eslint . --concurrency 4 && pnpm test && cargo fmt --check --manifest-path apps/desktop/tauri/Cargo.toml`
- long check: `cargo test --manifest-path apps/desktop/tauri/Cargo.toml --target-dir ../_long -- --test-threads=1`
