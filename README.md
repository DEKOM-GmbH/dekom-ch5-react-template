# DEKOM CH5 React Touchpanel Template

The starting point for every DEKOM Crestron HTML5 (CH5) touch panel and XPanel project. Built with React, Vite, TypeScript, HeroUI and Tailwind CSS. No Construct involved.

> This template is being rebuilt in phases. Phase 1 (this state) sets up the toolchain. Join hooks, components, routing, the showcase gallery and the emulator follow in the next phases.

## Requirements

- Node.js 22 or newer
- A 3- or 4-series processor or VC-4 with SSL and authentication enabled ([Crestron docs](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Platforms/X-CS-Settings.htm))
- A TSW/TS x60 or x70 panel, or the Crestron One app

## Stack

| Package      | Version | Notes                                          |
| ------------ | ------- | ---------------------------------------------- |
| React        | 19.3    |                                                |
| Vite         | 8.4     | Single-file build via `vite-plugin-singlefile` |
| TypeScript   | 6.0     |                                                |
| HeroUI       | 2.8.10  | Same major as all live projects                |
| Tailwind CSS | 3.4 LTS | `tailwind.config.js` + PostCSS                 |
| React Router | 7       | `MemoryRouter` only                            |
| CrComLib     | 2.21.0  | Pinned                                         |
| WebXPanel    | 2.8.0   | Pinned                                         |

## Scripts

| Script                  | What it does                                                        |
| ----------------------- | ------------------------------------------------------------------- |
| `npm run dev`           | Dev server on localhost                                             |
| `npm run dev:host`      | Dev server reachable from other devices (e.g. a panel browser)      |
| `npm run check`         | Prettier check, ESLint, TypeScript                                  |
| `npm run build`         | Production build into `dist/`, then the build check                 |
| `npm run build:dev`     | Same, with sourcemaps and eruda                                     |
| `npm run archive`       | Packs `dist/` into `archive/<name>.ch5z`                            |
| `npm run compile`       | `check` + `build` + `archive`: run this before every delivery       |
| `npm run deploy:panel`  | Uploads the archive to a touch panel (`-t touchscreen`)             |
| `npm run deploy:xpanel` | Uploads the archive to the processor as XPanel (`-t controlsystem`) |
| `npm run format`        | Formats everything with Prettier                                    |

Set the IP addresses in the `deploy:*` scripts for your project.

## Conventions

- **Archives are committed.** `archive/*.ch5z` is tracked in git on purpose, so every delivered build is in the history.
- **Pre-commit hook.** `simple-git-hooks` + `lint-staged` run Prettier and ESLint on staged files. It installs itself on `npm install`.
- **Deploy targets.** Only `touchscreen` (panels) and `controlsystem` (XPanel on the processor).
- **Scale.** The root `font-size` in `src/assets/css/App.css` scales the whole UI.
- **Brand colors.** Set in the HeroUI theme in `tailwind.config.js`.

## How the Crestron libraries get into the build

`index.html` loads three classic scripts that must sit next to it in `dist/`, in this order:

1. `index.js` (WebXPanel)
2. `cr-com-lib.js` (CrComLib)
3. the app

`vite.config.ts` copies them from `node_modules` with `vite-plugin-static-copy`, so they always match `package.json`. The WebXPanel worker has a hashed file name, so it is matched by glob (`*.worker.js`). After every build, `scripts/check-build.mjs` fails the build if any of these files is missing.

Do not put Crestron libraries in `public/`: those copies would not follow version updates. Logos, favicon and other images go in `public/assets/` and are referenced as `./assets/<file>`.

The two Vite warnings `<script src="./index.js"> ... can't be bundled without type="module"` are expected: those scripts are copied, not bundled.

## Emulator

`npm run dev:emu` runs the UI against the CrComLib emulator instead of a processor (no XPanel connection is made). The scenario lives in `src/emulator/scenario/` and is written with readable builders from `src/emulator/emulatorActions.ts`:

```ts
onPress(startPage.systemOnButton, [
  setDigital(startPage.systemStarting, true),
  rampAnalog(startPage.startupProgress, {
    from: 0,
    to: 65535,
    durationMs: 3000,
  }),
]);
```

Things that take time on a real system (start-up, warm-up) use a delayed event from `src/emulator/delayedEvents.ts`. The emulator is only included in `dev:emu`; panel builds don't contain it.

## Debugging on a panel

`npm run build:dev` includes [eruda](https://github.com/liriliri/eruda), an on-screen dev console. Use it on a panel to check the console, network and `navigator.userAgent`.

## CH5 web components

`src/globals.d.ts` types the CH5 web components (`ch5-button`, `ch5-video`, ...) for JSX, so they can be used where React has no equivalent.
