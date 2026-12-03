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

Image paths inside an included file are resolved relative to that file; if no
file exists there, the path relative to the opened file is used. A missing image
is left as is and does not stop the render. Each `<style>` block is applied as a
separate stylesheet, so an error in one does not disable the others.

Select a rendered row to edit it; a conditional or loop opens as a complete
source block, including inactive branches. Press Escape or leave the editor to
recalculate. Other rows retain their previous output while editing and update
after recalculation. Check **Show code everywhere** to edit the full source.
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
External images and worksheet scripts are blocked, and local images are limited
to 10 MB per render. Script-driven interactive macros are therefore unavailable.
Complex layouts may not match the standard editor exactly, and the focused and
full-source textareas do not share an undo history. Unsaved changes are lost on
reload unless downloaded. Because the browser cannot confirm that a download
was saved, the editor may still warn about unsaved changes after a download.

To run the browser integration test while the launcher is running, use another
PowerShell window:

```powershell
cd C:\temp\Calcpad_WYSIWYG\CalcpadCE\Calcpad.Web\frontend\calcpad-web
$env:WYSIWYG_BASE_URL = 'http://127.0.0.1:5174'
npm run test:wysiwyg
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

Lines that produce no output (#hide regions, #def, includes of definitions) are grouped into short collapsed sections, up to six lines each, headed "Hidden: not printed in the final output". Expand a section to read its code and select a line to edit it. Only empty source lines appear as blank lines.

**Table cells.** Click a rendered table cell to edit that cell's source (Enter saves, Esc cancels). Cells are editable only when each `<td>`/`<th>` opens and closes on the same source line; otherwise use the "Edit table code" link above the table to edit the whole block.

**Shortcuts and side panes.** Ctrl+1 to Ctrl+6 (or the H1-H5 toolbar buttons) insert or re-level a heading on the current line (`'<h1>...</h1>`). A blank line becomes the heading, a plain `'text` line is wrapped, an existing heading changes level, and any other line gets a new heading line below it. The left pane shows an outline of headings 1-5, including those from included files; clicking one scrolls to it. The Variables list comes from the server's definitions endpoint; clicking a variable defined in this file jumps to its line. Variables are sorted alphabetically, one per line.

**Editing keys.** Ctrl+G toggles the letter before the caret (or the selection) between Latin and Greek; Ctrl+B and Ctrl+I wrap or unwrap the selection in `<strong>` / `<em>`. Enter finishes the line and moves to the next (adding a line at the end); Shift+Enter inserts a newline within the same line. Autocomplete suggestions appear while typing: Up/Down navigate, Tab accepts, Enter accepts only after arrow navigation, Esc closes the list (a further Esc finishes editing). Suggestions cover functions, `$Plot`/`$Root`-style methods (type `root` to find `$Root`), defined macros, variables and `#def/#if/#for` templates; Tab jumps between the template's fill-in points. Pressing Enter at the end of a `#if`, `#for`, `#while`, `#repeat` or `#def` line inserts the matching `#end if`/`#loop`/`#end def`.

**Toolbar, panes and files.** The top bar has icon buttons for New, Open, Save (Ctrl+S), Save As (Ctrl+Shift+S), Download, Insert image, Insert table and Headings, plus a shortcuts list and a Help link that opens the online documentation (https://imartincei.github.io/CalcpadCE/). The left (outline/variables) and right (file browser) panes collapse and expand; the choice is remembered. In the file browser, click folders to expand, double-click a `.cpd` to open it, and right-click for Copy absolute/relative path. Save, Save As, Insert image and the file browser use native dialogs and folder access, so they work only in the Windows launcher build (`CALCPAD_WYSIWYG_PICKER=1`); elsewhere Save As falls back to a download.
