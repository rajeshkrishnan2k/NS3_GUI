# ns3-gui

A desktop GUI for authoring [ns-3](https://www.nsnam.org/) network simulations visually. Drag nodes onto a canvas, wire them with channels, configure devices/applications/mobility in the properties panel, and the app emits a ready-to-build C++ ns-3 program.

Built with Tauri 2 (Rust) + React 19 + TypeScript + Vite. Uses [React Flow](https://reactflow.dev/) for the canvas, [Monaco](https://microsoft.github.io/monaco-editor/) for code preview, and [Zustand](https://github.com/pmndrs/zustand) for state.

## ns-3 version compatibility

The GUI is decoupled from any specific ns-3 source tree. It does **not** vendor ns-3, ship as a submodule, or pin a commit. Instead, the ns-3 install path is a per-project setting (`SimulationConfig.ns3InstallPath`) — point it at any compatible release on disk and the generated `.cc` file is run against that install.

To switch ns-3 versions:

1. Install / build the new ns-3 release somewhere on disk.
2. Open the project's Simulation Settings and update **ns-3 install path** to the new location.
3. Re-run. No GUI rebuild required.

The version-compatibility surface lives in `src/codegen/templates/` — if a future ns-3 release renames a class or changes a helper API, update the template, not the path.

## Prerequisites

- Node.js 20+ and npm
- Rust toolchain (stable, 1.77+) — see [Tauri prerequisites](https://tauri.app/start/prerequisites/) for platform-specific deps
- An ns-3 install you can point the GUI at (any release the codegen targets)

## Development

```bash
npm install
npm run tauri:dev      # launches the desktop app with HMR
```

## Build

```bash
npm run tauri:build    # produces a platform bundle in src-tauri/target/
```

## Other scripts

| Command           | What it does                                |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Vite dev server only (no Tauri shell)       |
| `npm run build`   | Type-check + Vite production build          |
| `npm run lint`    | ESLint over the TypeScript sources          |
| `npm run preview` | Preview the built frontend in a browser     |

## Layout

```
src/
  codegen/         C++ ns-3 code generation (templates + assembler)
  components/      Canvas, Palette, Properties, ProjectTree, BottomPanel, Modals
  models/types.ts  Project / node / link / config schemas
  store/           Zustand stores (project state, UI state)
  utils/           Channel detection, project file I/O
  validation/      Pre-codegen validation rules
src-tauri/         Rust backend (Tauri commands, file dialogs, shell)
```
