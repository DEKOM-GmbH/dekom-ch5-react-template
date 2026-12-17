# DEKOM CH5 React Touchpanel Template

The starting point for every DEKOM Crestron HTML5 (CH5) touch panel and XPanel project. Built with React, Vite, TypeScript, HeroUI and Tailwind CSS. No Construct involved.

> This template is being rebuilt in phases. Done: toolchain, core (joins, components, overlays, XPanel environments), analog page router, showcase (demo room and gallery), emulator, dev and deploy tooling, sharing the core with projects (`npm run sync-core`). Next: moving the first live project onto it. <!-- showcase -->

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

| Script              | What it does                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`       | Dev server on localhost                                                                  |
| `npm run dev:host`  | Dev server reachable from other devices (e.g. a panel browser)                           |
| `npm run dev:emu`   | Dev server against the built-in emulator, no processor needed                            |
| `npm run check`     | Prettier check, ESLint, TypeScript, unit tests                                           |
| `npm run test`      | Unit tests (Vitest) only                                                                 |
| `npm run build`     | Production build into `dist/`, then the build check                                      |
| `npm run build:dev` | Same, with sourcemaps and eruda                                                          |
| `npm run archive`   | Packs `dist/` into `archive/<name>.ch5z`                                                 |
| `npm run compile`   | Everything before a delivery: check, smoke test, version bump, build, archive, join list |
| `npm run deploy`    | Uploads the archive to the devices in `deploy.config.js`                                 |
| `npm run smoke`     | Opens every page once in the emulator (headless Chromium) and reports errors             |
| `npm run joins`     | Writes `archive/join-list.csv` from `src/joins.ts` for the processor programmer          |
| `npm run sync-core` | Updates `src/core/` and the shared scripts from the template (see below)                 |
| `npm run format`    | Formats everything with Prettier                                                         |

## From clone to panel

1. **Set up once per machine.** `npm install`, then `npx playwright install chromium` (the browser for the smoke test).
2. **Start a project.** `npm run new-project -- --name af12345_kunde-raum` removes the showcase and renames the project. Then edit `src/config.ts` (name, logo, XPanel site, admin PIN), `src/joins.ts`, `src/routes.ts`, `src/strings.ts` and `src/pages/`.
3. **Build the UI against the emulator.** `npm run dev:emu`. Describe what the processor does in `src/emulatorScenario.ts`, so every page can be clicked through without a processor. Put `VITE_EMULATOR_PRESET=running` in your own `.env.local` to start with the system already on.
4. **Try it against the real processor.** `npm run dev` connects through WebXPanel to an entry of `config.xpanel.development` (pick one with `VITE_XPANEL_ENVIRONMENT=office` in `.env.local`). `npm run dev:host` makes the dev server reachable from a panel's browser.
5. **Hand the joins over.** `npm run joins` writes `archive/join-list.csv`; send it to whoever writes the SIMPL or C# program.
6. **Compile.** `npm run compile` checks, opens every page in the emulator, raises the patch version (`-- --minor`, `-- --major` or `-- --no-bump`), builds and writes `archive/<name>.ch5z` plus the join list. The admin page and the console show the version, so a panel tells you which build it runs.
7. **Deploy.** Put the panel and processor addresses and logins in `deploy.config.js`, then `npm run deploy -- panel` (or `-- xpanel`, or `-- --all`). Without a saved login, ch5-cli asks for it.
8. **Commit** `archive/`, `package.json` and `package-lock.json` together, so every delivered build is in the history with its version.

`deploy.config.js` is separate from `src/config.ts` on purpose: nothing in it is bundled, so the device logins stay in git and never end up inside a `.ch5z`.

## Conventions

- **Archives are committed.** `archive/*.ch5z` is tracked in git on purpose, so every delivered build is in the history.
- **Pre-commit hook.** `simple-git-hooks` + `lint-staged` run Prettier and ESLint on staged files. It installs itself on `npm install`.
- **Deploy targets.** Only `touchscreen` (panels) and `controlsystem` (XPanel on the processor).
- **Scale.** `ui.rootFontSize` in `src/config.ts` sets the root `font-size`, which scales every rem-based size.
- **Brand colors.** Set once in `brandColors` in `tailwind.config.js`; the light and the dark theme both use them.
- **Light and dark.** `ui.theme` in `src/config.ts` is the design on first start; with `ui.showThemeToggle` the top bar gets a switch, and each panel remembers its choice. Pages need no `dark:` classes: the `stone` scale flips under `.dark` (so `bg-stone-100` is a light page in light mode and a dark one in dark mode), and HeroUI colors (`content1`, `default`, ...) flip by themselves. Use `black` or `zinc` for anything that must stay dark in both, like overlays.

## Project files

Everything that changes from job to job lives in these files and in `src/pages/`. `src/core/` is the same in every project.

| File                      | What goes in it                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `src/config.ts`           | Project name and logo, XPanel environments (site + dev), admin PIN, scale, light/dark |
| `src/joins.ts`            | Every join with a readable name, starting from the DEKOM defaults                     |
| `src/routes.ts`           | Which page belongs to which value of the analog page join, and the tabs               |
| `src/strings.ts`          | All UI text (German)                                                                  |
| `src/emulatorScenario.ts` | What the fake processor does in `npm run dev:emu`                                     |
| `deploy.config.js`        | Panels and XPanel to deploy to, with their logins (never bundled)                     |
| `core.lock.json`          | Which template commit `src/core/` came from, written by `npm run sync-core`           |

### Joins

Joins are declared once in `src/joins.ts` and passed around as typed values, never as bare numbers:

```ts
export const joinMap = defineJoinMap({
  ...defaultJoinMap, // page 1, processor ready 4, start 11, shutdown 99, admin 6/7, room name serial 1
  audio: { volume: analogJoin(31), microphonesMute: digitalJoin(32) },
});

<CrSlider join={joinMap.audio.volume} />
<CrMuteButton join={joinMap.audio.microphonesMute} device="microphone" />
```

Pages and components never call `window.CrComLib` themselves (ESLint blocks it outside `src/core/`). They use:

- **Components** in `src/core/components`: `CrButton`, `CrAnalogButton` (one analog join, a value per button), `CrConfirmButton` (asks before it pulses), `CrMuteButton`, `CrSlider`, `CrToggle`, `CrProgressBar`, `CrProgressCircular`, `CrSerialText`. All take `visibleJoin` / `enabledJoin` (and `CrButton` takes `loadingJoin`) and pass every other HeroUI prop through.
- **Hooks** in `src/core/joins`: `useDigitalJoin`, `useAnalogJoin`, `useSerialJoin` (value + `set` / `pulse`), `useRampingJoin` for RCB ramps.
- **`sendJoin`** for code outside components: `sendJoin.pulse(joinMap.power.shutdown)`.

All feedback goes through one shared store: one CrComLib subscription per join however many components show it, and nothing is ever sent to the processor on unmount.

### Pages and the page join

The processor decides which page is shown, through the analog page join (`system.currentPage`, analog 1). The panel only follows it; a navigation tab just pulses its request join and waits for the answer. `src/routes.ts` maps the numbers to pages:

```ts
export const pageRoutes = definePageRoutes([
  { pageNumber: 10, path: "/", layout: "start", page: PageStart },
  { pageNumber: 15, path: "/loading", layout: "start", page: PageLoading },
  {
    pageNumber: 100,
    path: "/main/presentation",
    layout: "main",
    page: PagePresentation,
    navigation: {
      label: "Präsentation",
      requestJoin: joinMap.navigation.presentation,
      icon: ComputerScreenShareIcon,
    },
  },
]);
```

DEKOM page numbers: 10 start, 15 loading, 99 shutdown, 100 to 400 main pages, 1000 and up admin. Navigation request joins: digital 21 to 24.

- `layout: "start"` pages are full screen (`src/layouts/StartLayout.tsx`).
- `layout: "main"` pages get the top bar, the volume strip and the bottom navigation (`src/layouts/MainLayout.tsx`). Only the content area changes when the page changes.
- `section: "admin"` puts a page into the admin navigation: on admin pages the bottom bar shows only the admin tabs and the top bar shows **Admin verlassen** (pulses `admin.leave`, digital 7). Pages without a section belong to `"main"`.

The template's own pages are a small but real meeting room: **Präsentation** (100: source tiles with names and signal state from the processor, display power with warm-up and a small drawing of the display that shows what the room sees) and **Mikrofone** (200: fader, mute and live level meter per microphone, mute all, echo cancellation), plus the admin **System** page (1000). They stay after `npm run new-project` as the starting point.

- Routes with `navigation` become tabs in the bottom bar, in table order.
- A page number the panel doesn't know (or 0 before the processor answers) keeps the current page and logs a warning once. Duplicate numbers or paths are logged at startup.

### XPanel environments

`config.xpanel.site` is the real processor. **Every production build uses it**, so a delivered `.ch5z` can never point at the office. `config.xpanel.development` lists processors for the dev server only (they are removed from production builds). The dev server picks one by:

1. `VITE_XPANEL_ENVIRONMENT=office` in your own `.env.local`, or
2. `whenOpenedOnHost`: the host name you opened the dev server on, or
3. the first development entry.

With more than one IPID in an environment, XPanel shows an IPID picker in the top bar; the choice is remembered per browser. On the dev server a badge in the bottom-left corner shows the environment, host, IPID and connection state.

### Overlays

- **Offline**: the panel reports `Csig.Control_Systems_Offline_fb`, or XPanel lost its CIP connection.
- **Processor starting**: connected, but the program has not set `system.processorReady` (digital 4) yet.
- **Shutdown dialog** and **admin PIN dialog**: pulse `power.shutdown` (99) and `admin.enter` (6).
- **Admin PIN.** The processor can send the PIN on `admin.processorPin` (serial 6), so it can be changed on site without a new panel file; `admin.pin` in `src/config.ts` is the fallback while that join is empty. The dialog closes after `admin.pinDialogTimeoutSeconds` without a key press (0 = never).

<!-- showcase:start -->

## Showcase

Run `npm run dev:emu` and press **System einschalten**: the template behaves like a finished DEKOM meeting room panel, modelled on the reference projects (PwC, CITTI, Sparkasse, Hessische Justiz, Varian). Every page runs against the emulator, so every button does what the processor would do.

**Demo room.** Extra pages in the normal layout, next to the template's own pages:

| Tab            | Page | Shows                                                                                                                                               |
| -------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Videokonferenz | 300  | Teams Room: next meeting and join, call by video address (on-screen keyboard), mute, camera off, leave, share content into the call after a confirm |
| Kamera         | 400  | Camera select, PTZ pad and zoom, presets (tap recall, hold save), speaker tracking that locks manual control                                        |
| Raum           | 500  | Light scenes and dimmers, sun protection with live position, climate setpoint knob                                                                  |
| Galerie        | 2000 | The component gallery below                                                                                                                         |

Admin (PIN from `src/config.ts`): **Raumkonfiguration** (1100, combine and split two rooms with hold-to-confirm), **Medientechnik** (1200, projector and display power with warm-up and input, projector lift), **Videomatrix** (1300, one source per output, interlocked rows, "Aus"), **Audiomatrix** (1400, mixer crosspoints with input level meters and output mutes) and **Ereignisse** (1500, trigger a fire alarm, processor restart, "controlled from next door" lock and a processor message, to see how the panel reacts).

**Gallery.** One page per component type, each example with a **Joins** chip showing the joins it uses and code to copy:

| Page         | Shows                                                                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Buttons      | Momentary, processor toggle, interlocked group, mute, HeroUI variants, visible/enabled/loading by join, hold to confirm, status ring, one analog join with a value per button (`CrAnalogButton`) |
| Audio        | 6-channel mixer with live level meters, master, rotary knobs, hold-to-ramp volume                                                                                                                |
| Quellen      | Source tiles with names and signal state, three-step share flow                                                                                                                                  |
| Matrix       | 4 × 6 crosspoint grid, routing summary, presets (tap recall, hold save)                                                                                                                          |
| Raum         | Clickable SVG floor plan, room combine with moving wall, light scenes and dimmers, blinds, climate knob                                                                                          |
| Kamera       | PTZ direction pad, zoom, presets, tracking                                                                                                                                                       |
| Displays     | Power with warm-up ring, input select, lift, multiview layout pictures                                                                                                                           |
| Konferenz    | Dial pad, call status and timer, privacy mute, back to Teams                                                                                                                                     |
| Eingaben     | PIN dialog (PIN from the processor, timeout), German on-screen keyboard, select, text field                                                                                                      |
| Overlays     | Processor restart, fire alarm, room combined, toast from a serial join, shutdown dialog                                                                                                          |
| Look & Feel  | Brand color presets, root font size, light / dark, animated status icons (equalizer, connecting, live, loading)                                                                                  |
| Sitzungssaal | Court and council room patterns: start wizard with a seating plan for attendance, attendance list, show on the public display only after a confirm (`CrConfirmButton`)                           |

Showcase joins are in the 2000–2999 range, except the demo room's main tabs, which follow the convention (digital 23–25). All of it lives in `src/showcase/`.

### Starting a customer project

```sh
npm run new-project -- --name af12345_kunde-raum
```

This deletes `src/showcase/`, removes every line marked `// showcase` (and `showcase:start` / `showcase:end` blocks, like this README section), sets the package name used for the archive and deploy files, and formats the result. Run it once, on a clean working tree.

<!-- showcase:end -->

## Keeping core up to date in a project

`src/core/` and the shared scripts (`compile`, `deploy`, `smoke-test`, `export-joins`, `check-build`, `sync-core`) are the same in every project and come from this template. Project files (`src/config.ts`, `joins.ts`, `routes.ts`, `strings.ts`, `pages/`, `emulatorScenario.ts`, `deploy.config.js`, `tailwind.config.js`) are never touched.

| Command                                                   | What it does                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| `npm run sync-core`                                       | Takes core from the latest `core-v*` tag of the template on GitHub |
| `npm run sync-core -- --ref claude/main`                  | From a branch, tag or commit instead                               |
| `npm run sync-core -- --from ../dekom-ch5-react-template` | From a local template folder (offline, or while working on core)   |
| `npm run sync-core -- --check`                            | Only reports: how far behind, which core changes, edited locally?  |
| `npm run sync-core -- --force`                            | Replaces core even where it was edited in the project              |
| `npm run sync-core -- --keep-dependencies`                | Leaves the package versions in `package.json` alone                |

How it works:

1. `core.lock.json` in the project holds the template ref and commit it came from and a hash of every shared file. `npm run new-project` writes the first one.
2. If a shared file was edited, deleted or added in the project, the sync lists it and stops. Fix core in the template instead, so every project gets the fix; `--force` overwrites.
3. The template is fetched with your normal git login (a blobless clone into a temp folder), then `src/core/` and the shared scripts are replaced.
4. Package versions from the template are applied (HeroUI, CrComLib, React, Vite, ...), and the shared `package.json` scripts are updated.
5. The lock is rewritten and the template's commits that touched core since the last sync are printed.
6. Then `npm install` if packages changed, `npm run compile`, and commit core, scripts, `package.json` and `core.lock.json` together, so the history shows which core every delivered build has.

**Releasing core.** After a core change is merged here, tag it: `git tag core-v1.2.0 && git push origin core-v1.2.0`. Projects then pull a known state instead of whatever is on a branch.

## How the Crestron libraries get into the build

`index.html` loads three classic scripts that must sit next to it in `dist/`, in this order:

1. `index.js` (WebXPanel)
2. `cr-com-lib.js` (CrComLib)
3. the app

`vite.config.ts` copies them from `node_modules` with `vite-plugin-static-copy`, so they always match `package.json`. The WebXPanel worker has a hashed file name, so it is matched by glob (`*.worker.js`). After every build, `scripts/check-build.mjs` fails the build if any of these files is missing.

Do not put Crestron libraries in `public/`: those copies would not follow version updates. Logos, favicon and other images go in `public/assets/` and are referenced as `./assets/<file>`.

The two Vite warnings `<script src="./index.js"> ... can't be bundled without type="module"` are expected: those scripts are copied, not bundled.

## Emulator

`npm run dev:emu` runs the UI against the CrComLib emulator instead of a processor (no XPanel connection is made). The scenario is `src/emulatorScenario.ts`, written against the same `joinMap` as the UI with readable builders from `src/core/emulator`:

```ts
onPress(power.start, [
  setDigital(power.starting, true),
  rampAnalog(power.startupProgress, { from: 0, to: 65535, durationMs: 3000 }),
]),
onAnalogChange(audio.volume, [followAnalog(audio.volume)]),
onPress(audio.microphoneMute, [toggleDigital(audio.microphoneMute)]),
```

Things that take time on a real system (start-up, warm-up) use a delayed event (`emulatorDelayedEvents`). The emulator is only included in `dev:emu`; panel builds don't contain it.

**Start presets.** `emulatorStartPresets` holds named start states laid over `onStart`: `running` (system on, Präsentation page) and `admin`. Choose one with `VITE_EMULATOR_PRESET=running` in your own `.env.local`. Multi-room or multi-site jobs add one preset per room.

**Smoke test.** `npm run smoke` starts the emulator, opens every page of `src/routes.ts` once through the page join and fails when a page throws, stays blank or isn't reached. `npm run compile` runs it before every build.

## Debugging

In the browser console (and in eruda on a panel) every build except production has `window.dev`:

| Command                              | What it does                                              |
| ------------------------------------ | --------------------------------------------------------- |
| `dev.help()`                         | Lists the commands                                        |
| `dev.joins()`                        | Every join the UI uses right now, with its value          |
| `dev.pages()`                        | Page numbers from `src/routes.ts`                         |
| `dev.page(100)`                      | Shows page 100, as if the processor had set the page join |
| `dev.press(21)`                      | Pulses digital 21 to the processor (or the emulator)      |
| `dev.send("analog", 31, 30000)`      | Sends a value to the processor                            |
| `dev.feedback("digital", 121, true)` | Fakes feedback on this panel only, no processor involved  |
| `await dev.smokeTest()`              | Opens every page once and prints a table of errors        |

`npm run build:dev` includes [eruda](https://github.com/liriliri/eruda), an on-screen dev console, and `window.dev`. Use it on a panel to check the console, network and `navigator.userAgent`. The startup log shows the project name and version.

## CH5 web components

`src/globals.d.ts` types the CH5 web components (`ch5-button`, `ch5-video`, ...) for JSX, so they can be used where React has no equivalent.
