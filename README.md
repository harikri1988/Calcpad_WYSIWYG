# Calcpad WYSIWYG

**A "what you see is what you get" worksheet editor for Calcpad, built on the open-source CalcpadCE engine.**
Edit engineering calculations directly in their rendered form. Click a line, change it, and the whole worksheet recalculates.

> 📄 An HTML version of this page is available at [`README.html`](README.html) (open it locally in a browser).

[![Download](https://img.shields.io/badge/Download-Windows%20x64-blue)](https://github.com/harikri1988/Calcpad_WYSIWYG/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

![Rendered worksheet](docs/images/02-rendered.png)

## Credits and acknowledgements

This project stands on the work of others. Please visit and support them:

| Project | Link | Role |
|---|---|---|
| **Calcpad** | **<https://calcpad.eu/>** | The original Calcpad: the calculation language, engine and worksheet concept that everything here is based on. |
| **CalcpadCE** (Community Edition) | **<https://calcpad-ce.org/>** | The open-source (MIT) fork of Calcpad that this project builds on, including its calculation engine, server and web editor. Source: [imartincei/CalcpadCE](https://github.com/imartincei/CalcpadCE). |

This repository is an independent, unofficial add-on. It is not affiliated with or endorsed by either project. All calculation results come from the real CalcpadCE engine. The `CalcpadCE` folder contains a copy of that source under its original MIT licence ([CalcpadCE/LICENSE](CalcpadCE/LICENSE)).

## Quick start (no install)

1. Download **`Calcpad-WYSIWYG-win-x64.zip`** from the [latest release](https://github.com/harikri1988/Calcpad_WYSIWYG/releases/latest).
2. Unzip it anywhere. You need no .NET, Node or admin rights.
3. Double-click **`Calcpad.cmd`**. Your browser opens the editor.
4. Click **Open…** and choose `Examples\Sample file.cpd`, or **New** for a blank worksheet.
5. Close the black console window to stop the app.

The server listens on `127.0.0.1` only. Windows SmartScreen may warn about the unsigned launcher on first run: choose **More info → Run anyway**.

## What's new: the WYSIWYG editor

### Edit the rendered worksheet directly
Worksheets show as typeset output, with units, fractions, plots and styling. Select a source-linked row to edit its source; unanchored text is editable in the worksheet or Full code.

![Editing a single row](docs/images/03-edit-row.png)

### Instant recalculation
Press **Esc** or click away and the worksheet recalculates with the real engine. Below, `L_box` changed from 3 m to 5 m, and the floor area, wall area, roof area and unit conversion all updated.

![Recalculated worksheet](docs/images/04-recalculated.png)

### Smart autocomplete
Suggestions cover functions, `$Plot`/`$Root` style methods, macros, variables and `#def` / `#if` / `#for` templates. Use **↑/↓** to move, **Tab** to accept, and **Esc** to close.

![Autocomplete](docs/images/05-autocomplete.png)

### Real-world, multi-file worksheets
Nested `#include` / `#read` files, local images, tables and custom CSS render together. Lines that print nothing (`#hide`, `#def`, includes) are shown in their worksheet positions. The left pane shows a heading **outline** and a **variables** list (click to jump). The right pane is a **file browser**.

![Nested worksheet](docs/images/07-nested.png)

### More features
- **Display mode**: Default groups adjacent hidden lines into expandable sections; Working shows them in gray, in their worksheet positions. Blank lines remain visible. Full code shows numbered source alongside rendered output, with optional line wrapping; and Report shows print output without hidden lines. Rendered rows also show source line numbers. Explicit page breaks are marked in editable views; enable **Page view** in Report for actual PDF pagination.
- **Auto contents**: add a contents page with estimated page numbers for headings up to level 3. Estimates may differ slightly from the final PDF pagination.
- **Equation style**: Choose Worksheet to retain worksheet-specific formatting, or Classic Calcpad for the original-style variables, units and math fonts. The choice also applies to PDF export.
- **Export to PDF**: download a printable PDF of the current worksheet. A local Chromium-family browser is required.
- **Table cell editing**: click a table cell to edit it (Enter saves, Esc cancels).
- **Headings**: Ctrl+1 … Ctrl+6, or the H1–H5 buttons.
- **Editing keys**: Ctrl+G toggles Latin/Greek, and Ctrl+B / Ctrl+I give bold and italic. Enter moves to the next line, and Shift+Enter inserts a newline. Block openers such as `#if` and `#for` auto-insert their `#end`.
- **Native file handling** (Windows): Open, Save (Ctrl+S), Save As and Insert image use real file dialogs. Relative includes and images resolve against the opened file.
- **Download a copy** of the `.cpd` at any time.
- **Standard editor**: switch to the classic Monaco-based editor and back with the current worksheet and unsaved edits intact.

> The WYSIWYG view is **experimental**. Remote images and worksheet scripts are blocked, and script-driven interactive macros are unavailable. Unsaved changes are lost on reload, so save or download first. See [docs/local-testing.md](docs/local-testing.md).

## Repository layout

| Path | Contents |
|---|---|
| `CalcpadCE/` | CalcpadCE source (engine, server, web editor) with the WYSIWYG integration |
| `Calcpad.Web/frontend/calcpad-frontend/src/wysiwyg/` | WYSIWYG editor modules |
| `Calcpad.Tests/` | WYSIWYG fixtures and tests |
| `Examples/` | Sample worksheets |
| `docs/` | Testing guide, rollout playbook, architecture decisions |
| `Launch-WYSIWYG.bat`, `Start-Calcpad.ps1` | Developer launcher (needs the local `.dotnet` SDK and `npm` dependencies) |

## Building the standalone package

```powershell
# Server (self-contained)
dotnet publish CalcpadCE\Calcpad.Web\backend\Calcpad.Server.csproj -c Release -r win-x64 --self-contained true -o pkg\server
# Web editor
cd CalcpadCE\Calcpad.Web\frontend\calcpad-web; npm ci; npm run build
```

Copy `dist\` to `web\` next to `server\` and add a launcher that sets `CALCPAD_WEB_ROOT` to that `web` folder. The server then serves the editor itself. The WYSIWYG tab and Windows server executable use the supplied application icon. See [docs/local-testing.md](docs/local-testing.md) for developer workflows.

## Licence

MIT, the same as CalcpadCE. See [CalcpadCE/LICENSE](CalcpadCE/LICENSE). "Calcpad" is the work of its original authors at <https://calcpad.eu/>; please respect their terms.
