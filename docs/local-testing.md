# Local Calcpad testing

The upstream CalcpadCE checkout is in `CalcpadCE`, and the required .NET SDK
10.0.115 is installed in `.dotnet` in this workspace. The upstream project and
its dependencies were built locally. The checkout is pinned by its Git commit;
use `git -C CalcpadCE rev-parse HEAD` to identify it.

Double-click `Launch-WYSIWYG.bat` in the workspace folder to start the
WYSIWYG editor and open it in your default browser. Keep its command window
open while using the app; close the window or press Ctrl+C to stop it. The
launcher normally uses port 5174 and chooses another available local port if
that port is occupied. The browser's display-mode preference is stored per
port.

Alternatively, run the local editors from Command Prompt:

```cmd
cd C:\temp\Calcpad_WYSIWYG
Start-Calcpad.cmd
```

Alternatively, in PowerShell, run `.\Start-Calcpad.ps1`.
In the WYSIWYG editor, choose **Open .cpd**, then select
`Examples\Sample file.cpd` in the Windows file picker. The local server uses
the selected file's path to resolve relative `#include` and `#read` references,
including nested includes. The native picker requires the Windows launcher.
Choose **New .cpd** to start a blank worksheet.

Values in an include such as `#include module.cpd #{3; 4}` replace the
included file's `?{...}` input values in order, after local sections are
excluded. Nested includes use their own value lists; remaining input fields
retain their defaults.

Image paths inside an included file are resolved relative to that file; if no
file exists there, the path relative to the opened file is used. A missing image
is left as is and does not stop the render. Each `<style>` block is applied as a
separate stylesheet, so an error in one does not disable the others.

Select a source-linked rendered row to edit it; a conditional or loop opens as a complete
source block, including inactive branches. Press Escape or leave the editor to
recalculate. Other rows retain their previous output while editing and update
after recalculation. Use **Display mode** to choose **Default** (the initial
default, with adjacent hidden lines in expandable groups), **Working** (hidden lines in gray),
**Full code** (expanded code on the left and a read-only rendered preview on the right), or **Report** (print output
without hidden lines). Hidden lines, blank lines, and table-code controls appear
in worksheet order. Edit raw HTML text without a source anchor in the worksheet
or in Full code. Rendered views and Full code show
line numbers. Expanded code and original-source tabs use Calcpad syntax colors;
if highlighting fails, an error is displayed. The cursor's current line is highlighted
in expanded code and editable original-source tabs. Uncheck **Unwrapped code** to wrap long expanded
lines. Control-flow and table blocks are edited together, and
their Working-view number identifies the start of the block.
The editor always opens in **Default** mode. Explicit worksheet page breaks
are marked in the editable rendered views. In Report, enable **Page view** to
see the actual PDF pagination; this requires a local Chromium-family browser.
Report and PDF output use the same base equation formatting as the rendered
editor, while retaining worksheet-specific styles and print visibility rules.
**Equation style** defaults to **Worksheet**, preserving custom worksheet
styles. Choose **Classic Calcpad** to use the classic variable, unit and math
formatting in rendered views, Report, Page view and exported PDFs. This
preference is saved locally and does not change worksheet source.

Use **Standard editor** and **WYSIWYG** to switch editors in the same browser
tab. The active worksheet, its file path and unsaved changes are transferred;
save your work before closing or reloading the tab. When the Standard editor
has other tabs open, switching warns that those tabs will be closed.
**Export to PDF** downloads a PDF of the current source, including unsaved
edits; it requires a local Chromium-family browser.
**Download .cpd** saves a copy; it does not
overwrite the opened file. Keep the command window open; Ctrl+C stops
the launcher. If port 5174 is occupied, the launcher fails rather than using
another application. Use `Start-Calcpad.cmd -WebPort 5175` to choose another.

For an automated engine smoke test, open a second PowerShell window and use
the server URL printed by the launcher:

```powershell
cd C:\temp\Calcpad_WYSIWYG
.\Test-Sample.ps1 -ServerUrl http://127.0.0.1:<server-port>
```

The test checks the actual engine output and an in-memory edit. It does not
modify the sample file.

The WYSIWYG view is experimental. It uses the real Calcpad engine and displays
local images, plots, macro output and worksheet CSS in an isolated frame.
External images and worksheet scripts are blocked. Local images are embedded in
the preview; large images can increase memory use and slow down rendering.
Script-driven interactive macros are therefore unavailable. The supported
`toc.js` / `makeList` table-of-contents pattern is generated safely from
worksheet headings without executing worksheet scripts. HTML dropdowns, radio
buttons and checkboxes show their calculated target values as read-only controls;
edit the worksheet source to change those values. **Auto contents**
adds a titled contents page with estimated page numbers for headings up to
level 3 when no worksheet TOC is present; estimates may differ slightly from
the final PDF pagination.
Complex layouts may not match the standard editor exactly, and the focused and
full-source textareas do not share an undo history. Unsaved changes are lost on
reload unless downloaded. Because the browser cannot confirm that a download
was saved, the editor may still warn about unsaved changes after a download.
Editable previews preserve shared HTML containers and engine output order.
The source editor temporarily replaces the output being edited; use Report to
inspect the complete print layout.

To run the browser integration test while the launcher is running, use another
PowerShell window:

```powershell
cd C:\temp\Calcpad_WYSIWYG\CalcpadCE\Calcpad.Web\frontend\calcpad-web
$env:WYSIWYG_BASE_URL = 'http://127.0.0.1:5174'
npm run test:wysiwyg
node --test .\tests\source-mapping.test.mjs
```

The test uses Chrome at its default Windows installation path. Set `BROWSER_PATH`
to another Chromium-family browser executable if necessary.

To rebuild after changing upstream source:

```powershell
cd C:\temp\Calcpad_WYSIWYG\CalcpadCE\Calcpad.Web\backend
C:\temp\Calcpad_WYSIWYG\.dotnet\dotnet.exe build Calcpad.Server.csproj -o bin\Wysiwyg-rich
cd ..\frontend\calcpad-frontend
npm ci
npm run build
cd ..\calcpad-web
npm ci
npm run build
```

Lines that produce no output (#hide regions, #def, includes of definitions) appear in gray in their worksheet positions in Working mode; select a line to edit it. Default mode groups consecutive hidden lines into collapsed sections in the same positions; select a section to expand or collapse it and edit its lines. Empty source lines remain visible as blank lines.

**Expanded source mapping.** Full code shows the read-only, macro-expanded parser input with 1-based expanded line numbers. The rendered view uses the same numbers; loops can repeat a number and non-rendering lines can be skipped. Select an expanded gutter number or a rendered block mapped to an included file to open it in a separate worksheet view, at the mapped line and in the current display mode. Root-source mappings continue to navigate within the current worksheet. Each worksheet view keeps its display mode independently. Use **Expanded code** to return to the expanded numbering.

Macro output opens the definition where it is identifiable, with a **Macro call** action to return to the call site. For mixed origins, select a candidate; synthetic, incomplete or stale mappings are not guessed. Source files are opened only when their mapping and file revision are current. If an include changes after calculation, use **Recalculate** before navigating to it.

Included files use version-aware Save. If an external writer has changed the file, the editor reports a conflict and offers reload or explicit overwrite rather than silently replacing on-disk content. Saving a changed include reevaluates the open root worksheet. Save is conditional for known revisions; missing revisions are re-read before an overwrite is attempted. Cooperative Windows writer races are serialized by the server, but unrelated processes may still race an OS file operation, so the application does not promise cross-process atomic compare-and-swap.

**Table cells.** Click a rendered table cell to edit that cell's source (Enter saves, Esc cancels). Cells are editable only when each `<td>`/`<th>` opens and closes on the same source line; otherwise use the "Edit table code" link above the table to edit the whole block.

**Shortcuts and side panes.** Ctrl+1 to Ctrl+6 (or the H1-H5 toolbar buttons) insert or re-level a heading on the current line (`'<h1>...</h1>`). A blank line becomes the heading, a plain `'text` line is wrapped, an existing heading changes level, and any other line gets a new heading line below it. The left pane shows an outline of headings 1-5, including those from included files; clicking one scrolls to it. The Variables list comes from the server's definitions endpoint; clicking a variable defined in this file jumps to its line. Variables are sorted alphabetically, one per line.

**Editing keys.** Ctrl+G toggles the letter before the caret (or the selection) between Latin and Greek; Ctrl+B and Ctrl+I wrap or unwrap the selection in `<strong>` / `<em>`. Enter finishes the line and moves to the next (adding a line at the end); Shift+Enter inserts a newline within the same line. Autocomplete suggestions appear while typing: Up/Down navigate, Tab accepts, Enter accepts only after arrow navigation, Esc closes the list (a further Esc finishes editing). Suggestions cover functions, `$Plot`/`$Root`-style methods (type `root` to find `$Root`), defined macros, variables and `#def/#if/#for` templates; Tab jumps between the template's fill-in points. Pressing Enter at the end of a `#if`, `#for`, `#while`, `#repeat` or `#def` line inserts the matching `#end if`/`#loop`/`#end def`.

**Toolbar, panes and files.** The top bar has icon buttons for New, Open, Save (Ctrl+S), Save As (Ctrl+Shift+S), Download, Export to PDF, Insert image, Insert table and Headings, plus a shortcuts list and a Help link that opens the online documentation (https://imartincei.github.io/CalcpadCE/). The left (outline/variables) and right (file browser) panes collapse and expand; the choice is remembered. In the file browser, click folders to expand, double-click a `.cpd` to open it, and right-click for Copy absolute/relative path. Save, Save As, Insert image and the file browser use native dialogs and folder access, so they work only in the Windows launcher build (`CALCPAD_WYSIWYG_PICKER=1`); elsewhere Save As falls back to a download.
