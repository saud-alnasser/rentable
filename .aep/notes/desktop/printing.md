---
when: printing or saving a PDF is changed, fails on macOS or Linux, or a PDF library or silent PDF is proposed
checked: 2026-09-25
source: effort 835, its research into printing from the webview, read in platform documents, issue trackers and the source of tauri 2.11.6 and wry 0.55.1, not run
---
# Printing from the webview

How the app prints is in `apps/desktop/tauri/src/print/mod.rs`, `src/lib/print/sheet.svelte.ts`
and [[rules/interface]], *Print*. This is what the platforms allow. Effort 835 tried printing by hand
on Windows only.

**Everywhere**
- Tauri prints the window's whole top document. It takes no element, and its only option is macOS
  margins (wry PR 1317, still open then).
- No PDF is made in JavaScript: pdf-lib and pdfmake do not shape Arabic, and jsPDF does so only
  with the few fonts that carry the old presentation forms. The webview's own text engine does it
  right.

**Windows**
- WebView2 runs one print job at a time.

**macOS**
- The webview ignores `window.print()`. Tauri replaces it with a call that needs
  `core:webview:allow-print` in `capabilities/default.json`; without it nothing opens.
- Printing an iframe does nothing.
- A PDF without the panel would go through `printOperation` with a save disposition and
  `jobSavingURL`. `createPDF` is reported to give one very tall page.
- On macOS 26 two faults were reported to Apple: a crash because the print view has a zero frame
  (setting `op.view.frame` to the web view's bounds avoids it), and pages cut off (FB20581927).
  wry 0.57.0, the one locked on 2027-01-01, still sets no frame. Look here first if a Mac crashes on print or loses pages.

**Linux**
- A PDF without the dialog is not dependable: WebKitGTK does not implement the export (WebKit bug
  212814, open), and the name of its "print to file" printer changes with the language.
