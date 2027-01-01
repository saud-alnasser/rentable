---
iteration: i17
proof: `apps/desktop/src/lib/transfer/tests/transfer.test.ts` "the file each directory exports imports back into it, changing nothing", `apps/desktop/src/lib/transfer/tests/import.test.ts` "a row missing a value is rejected and named, and the rest still go in", `apps/desktop/tauri/src/transfer/import.rs` "arabic_text_survives_the_read"
---
# Move a list to a spreadsheet and back

Export a list of tenants, complexes, units, contracts or payments to Excel or CSV, as searched, narrowed and sorted on
screen. Read such a file back in: you see first what will be added and which rows are skipped and why, and what is
already there is never added twice. A contracts list leaves out the interval and the rent, so contracts come back only
through the workspace file.
