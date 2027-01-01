---
iteration: v0.20.0
proof: `apps/desktop/tauri/src/persisted.rs` "a_damaged_record_comes_back_from_its_last_good_copy", `apps/desktop/tauri/src/settings/mod.rs` "an_empty_settings_file_opens_with_the_defaults_and_is_kept_aside"
---
# A damaged settings file doesn’t stop the app

If the file with the settings or the sync record is damaged or missing, the app still starts, from its last good copy. The
damaged file is kept aside, and only where there is no good copy does it start from the defaults.
