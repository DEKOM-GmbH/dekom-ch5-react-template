# DEKOM CH5 React Touchpanel Template

This template is the start point for all DEKOM Crestron HTML5 (CH5) touch panel and XPanel projects. It uses React, Vite, TypeScript, HeroUI and Tailwind CSS. It does not use Construct.

> We build this template again in phases. Completed phases: toolchain, core (joins, components, overlays, XPanel environments), analog page router, showcase (demo room and gallery), emulator, dev and deploy tooling, and core sharing with projects (`npm run sync-core`). Next phase: move the first live project to this template. <!-- showcase -->

## Requirements

- Node.js 22 or newer
- A 3-series or 4-series processor, or a VC-4, with SSL and authentication enabled ([Crestron docs](https://sdkcon78221.crestron.com/sdk/Crestron_HTML5UI/Content/Topics/Platforms/X-CS-Settings.htm))
- A TSW/TS x60 or x70 panel, or the Crestron One app

## Stack

| Package      | Version | Notes                                          |
| ------------ | ------- | ---------------------------------------------- |
| React        | 19.3    |                                                |
| Vite         | 8.4     | Single-file build via `vite-plugin-singlefile` |
| TypeScript   | 6.0     |                                                |
| HeroUI       | 2.8.10  | Same major version as all live projects        |
| Tailwind CSS | 3.4 LTS | `tailwind.config.js` + PostCSS                 |
| React Router | 7       | `MemoryRouter` only                            |
| CrComLib     | 2.21.0  | Pinned                                         |
| WebXPanel    | 2.8.0   | Pinned                                         |

## Scripts

| Script                | What it does                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------- |
| `npm run dev`         | Starts the dev server on localhost                                                          |
| `npm run dev:host`    | Starts the dev server for other devices too (for example, a panel browser)                  |
| `npm run dev:emu`     | Starts the dev server with the built-in emulator. You do not need a processor.              |
| `npm run check`       | Runs the Prettier check, ESLint, TypeScript and the unit tests                              |
| `npm run test`        | Runs only the unit tests (Vitest)                                                           |
| `npm run build`       | Makes a production build in `dist/`, then runs the build check                              |
| `npm run build:dev`   | Same as `build`, with sourcemaps and eruda                                                  |
| `npm run build:emu`   | Makes a static web build with the emulator in `dist-emulator/` (refer to the section below) |
| `npm run preview:emu` | Serves `dist-emulator/` on localhost. Use it to examine the web build before you upload it. |
| `npm run archive`     | Puts `dist/` into `archive/<name>.ch5z`                                                     |
| `npm run compile`     | Runs all steps before a delivery: check, smoke test, version bump, build, archive, joins    |
| `npm run deploy`      | Uploads the archive to the devices in `deploy.config.js`                                    |
| `npm run smoke`       | Opens each page one time in the emulator (headless Chromium) and reports errors             |
| `npm run smoke:build` | Makes `dist-emulator/` and runs the same smoke test on it over `file:///`                   |
| `npm run joins`       | Writes `archive/join-list.csv` from `src/joins.ts` for the processor programmer             |
| `npm run sync-core`   | Updates `src/core/` and the shared scripts from the template (refer to the section below)   |
| `npm run format`      | Formats all files with Prettier                                                             |

## From the clone to the panel

1. **Set up each computer one time.** Run `npm install`. Set the environment variable `CHROMIUM_95_PATH` to the `chrome.exe` of your Chromium 95 (refer to "Smoke test" below). If you do not have Chromium 95, run `npx playwright install chromium`.
2. **Start a project.** Run `npm run new-project -- --name af12345_kunde-raum`. This command removes the showcase and changes the project name. Then edit `src/config.ts` (name, logo, XPanel site, admin PIN), `src/joins.ts`, `src/routes.ts`, `src/strings.ts` and `src/pages/`.
3. **Build the UI with the emulator.** Run `npm run dev:emu`. Write the behavior of the processor in `src/emulatorScenario.ts`. Thus, you can click through all pages without a processor. To start with the system on, put `VITE_EMULATOR_PRESET=running` in your own `.env.local`.
4. **Test the UI with the real processor.** `npm run dev` connects through WebXPanel to an entry of `config.xpanel.development`. To select an entry, put `VITE_XPANEL_ENVIRONMENT=office` in `.env.local`. With `npm run dev:host`, the browser of a panel can also open the dev server.
5. **Give the joins to the programmer.** `npm run joins` writes `archive/join-list.csv`. Send this file to the person who writes the SIMPL or C# program.
6. **Compile.** `npm run compile` does these steps: it runs the checks and opens each page in the emulator. It increases the patch version (`-- --minor`, `-- --major` or `-- --no-bump`). It builds and writes `archive/<name>.ch5z` and the join list. The admin page and the console show the version. Thus, you can see which build a panel runs.
7. **Deploy.** Write the panel and processor addresses and logins in `deploy.config.js`. Then run `npm run deploy -- panel` (or `-- xpanel`, or `-- --all`). If there is no saved login, ch5-cli asks for it.
8. **Commit** `archive/`, `package.json` and `package-lock.json` together. Thus, the history contains each delivered build with its version.

`deploy.config.js` is intentionally separate from `src/config.ts`. The bundle does not contain this file. Thus, the device logins stay in git and do not go into a `.ch5z`.

## Conventions

- **Commit the archives.** Git tracks `archive/*.ch5z` intentionally. Thus, the history contains each delivered build.
- **Pre-commit hook.** `simple-git-hooks` and `lint-staged` run Prettier and ESLint on the staged files. `npm install` installs the hook.
- **Deploy targets.** Use only `touchscreen` (panels) and `controlsystem` (XPanel on the processor).
- **Scale.** `ui.rootFontSize` in `src/config.ts` sets the root `font-size`. This value scales all rem-based sizes.
- **Brand colors.** Set them one time in `brandColors` in `tailwind.config.js`. The light theme and the dark theme use them.
- **Light and dark.** `ui.theme` in `src/config.ts` sets the design at the first start. With `ui.showThemeToggle`, the top bar shows a switch. Each panel keeps its last setting. Pages do not need `dark:` classes. The `stone` scale changes to the reverse order under `.dark`. Thus, `bg-stone-100` is a light page in light mode and a dark page in dark mode. The HeroUI colors (`content1`, `default`, ...) also change automatically. For items that must stay dark in the two modes, for example overlays, use `black` or `zinc`.

## Project files

All the items that are different in each job are in these files and in `src/pages/`. `src/core/` is the same in all projects.

| File                      | What goes in it                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `src/config.ts`           | Project name and logo, XPanel environments (site + dev), admin PIN, scale, light/dark |
| `src/joins.ts`            | All joins with readable names. The DEKOM defaults are the start point.                |
| `src/routes.ts`           | The page for each value of the analog page join, and the tabs                         |
| `src/strings.ts`          | All UI text (German)                                                                  |
| `src/emulatorScenario.ts` | The behavior of the simulated processor in `npm run dev:emu`                          |
| `deploy.config.js`        | The panels and XPanel for the deploy, with their logins (not in the bundle)           |
| `core.lock.json`          | The template commit of `src/core/`. `npm run sync-core` writes this file.             |

### Joins

Declare each join one time in `src/joins.ts`. Then use it as a typed value. Do not use bare numbers:

```ts
export const joinMap = defineJoinMap({
  ...defaultJoinMap, // page 1, processor ready 4, start 11, shutdown 99, admin 6/7, room name serial 1
  audio: { volume: analogJoin(31), microphonesMute: digitalJoin(32) },
});

<CrSlider join={joinMap.audio.volume} />
<CrMuteButton join={joinMap.audio.microphonesMute} device="microphone" />
```

Pages and components do not call `window.CrComLib` directly. ESLint blocks these calls outside `src/core/`. Pages and components use these items:

- **Components** in `src/core/components`: `CrButton`, `CrAnalogButton` (one analog join, one value for each button), `CrConfirmButton` (asks before it pulses), `CrMuteButton`, `CrSlider`, `CrToggle`, `CrProgressBar`, `CrProgressCircular`, `CrSerialText`. All components accept `visibleJoin` / `enabledJoin`. `CrButton` also accepts `loadingJoin`. The components pass all other props to HeroUI.
- **Hooks** in `src/core/joins`: `useDigitalJoin`, `useAnalogJoin`, `useSerialJoin` (value + `set` / `pulse`), and `useRampingJoin` for RCB ramps.
- **`sendJoin`** for code outside components: `sendJoin.pulse(joinMap.power.shutdown)`.

All feedback goes through one shared store. Each join has only one CrComLib subscription, for all the components that show it. The store does not send a value to the processor on unmount.

### Pages and the page join

The processor selects the page that the panel shows. It uses the analog page join (`system.currentPage`, analog 1). The panel only follows this join. A navigation tab only pulses its request join and waits for the answer. `src/routes.ts` maps the numbers to pages:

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

- Pages with `layout: "start"` use the full screen (`src/layouts/StartLayout.tsx`).
- Pages with `layout: "main"` get the top bar, the volume strip and the bottom navigation (`src/layouts/MainLayout.tsx`). When the page changes, only the content area changes.
- `section: "admin"` puts a page into the admin navigation. On admin pages, the bottom bar shows only the admin tabs. The top bar shows **Admin verlassen** (pulses `admin.leave`, digital 7). Pages with no section are in `"main"`.

The pages of the template are a small but real meeting room:

- **Präsentation** (100): source tiles with names and signal state from the processor, and display power with warm-up. A small drawing of the display shows what the room sees.
- **Mikrofone** (200): fader, mute and live level meter for each microphone, mute all, and echo cancellation.
- **Kamera** (300): camera select, PTZ direction pad and zoom, presets (tap to recall, hold to save), and speaker tracking that locks the manual control. The processor sends the camera and preset names. The home button is visible only while `camera.homeAvailable` (digital 408) is high. In the emulator, select "Kamera hinten" to see the pad with no center button.
- **System** (1000): the admin page.

These pages stay after `npm run new-project`. They are the start point for the project.

- Routes with `navigation` become tabs in the bottom bar, in the sequence of the table.
- If the panel does not know a page number (or the number is 0 before the processor answers), the panel keeps the current page. It logs a warning one time. At startup, the panel logs duplicate numbers or paths.

### XPanel environments

`config.xpanel.site` is the real processor. **All production builds use it.** Thus, a delivered `.ch5z` cannot point to the office. `config.xpanel.development` contains processors only for the dev server. Production builds do not contain them. The dev server selects an entry in this sequence:

1. `VITE_XPANEL_ENVIRONMENT=office` in your own `.env.local`.
2. `whenOpenedOnHost`: the host name that you used to open the dev server.
3. The first development entry.

If an environment has two or more IPIDs, XPanel shows an IPID picker in the top bar. Each browser keeps the selection. On the dev server, a badge in the bottom-left corner shows the environment, host, IPID and connection state.

### Overlays

- **Offline**: the panel reports `Csig.Control_Systems_Offline_fb`, or XPanel has no CIP connection.
- **Processor starting**: the panel is connected, but the program did not set `system.processorReady` (digital 4) yet.
- **Shutdown dialog** and **admin PIN dialog**: they pulse `power.shutdown` (99) and `admin.enter` (6).
- **Admin PIN.** The processor can send the PIN on `admin.processorPin` (serial 6). Thus, you can change the PIN on site without a new panel file. While that join is empty, the panel uses `admin.pin` in `src/config.ts`. The dialog closes after `admin.pinDialogTimeoutSeconds` with no key press (0 = never).

<!-- showcase:start -->

## Showcase

Run `npm run dev:emu` and push **System einschalten**. The template then operates as a completed DEKOM meeting room panel. The reference projects (PwC, CITTI, Sparkasse, Hessische Justiz, Varian) are the model. All pages run with the emulator. Thus, each button does what the processor does.

**Demo room.** Extra pages in the normal layout, next to the pages of the template:

| Tab            | Page | Shows                                                                                                                                          |
| -------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Videokonferenz | 400  | Teams Room: next meeting and join, call with a video address (on-screen keyboard), mute, camera off, leave, share content after a confirmation |
| Raum           | 500  | Light scenes and dimmers, sun protection with live position, climate setpoint knob                                                             |
| Galerie        | 2000 | The component gallery below                                                                                                                    |

Admin pages (PIN from `src/config.ts`):

- **Raumkonfiguration** (1100): combine and split two rooms with hold-to-confirm.
- **Medientechnik** (1200): projector and display power with warm-up and input, and the projector lift.
- **Videomatrix** (1300): one source for each output, interlocked rows, and "Aus".
- **Audiomatrix** (1400): mixer crosspoints with input level meters and output mutes.
- **Ereignisse** (1500): starts a fire alarm, a processor restart, a "controlled from the adjacent room" lock and a processor message. Use this page to see how the panel reacts.

**Gallery.** One page for each component type. Each example has a **Joins** chip. The chip shows the joins of the example and the code to copy:

| Page         | Shows                                                                                                                                                                                              |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons      | Momentary, processor toggle, interlocked group, mute, HeroUI variants, visible/enabled/loading by join, hold to confirm, status ring, one analog join with one value per button (`CrAnalogButton`) |
| Audio        | 6-channel mixer with live level meters, master, rotary knobs, volume that ramps while you hold the button                                                                                          |
| Quellen      | Source tiles with names and signal state, three-step share flow                                                                                                                                    |
| Matrix       | 4 × 6 crosspoint grid, routing summary, presets (tap to recall, hold to save)                                                                                                                      |
| Raum         | Clickable SVG floor plan, room combine with moving wall, light scenes and dimmers, blinds, climate knob                                                                                            |
| Kamera       | PTZ direction pad, zoom, presets, tracking                                                                                                                                                         |
| Displays     | Power with warm-up ring, input select, lift, multiview layout pictures                                                                                                                             |
| Konferenz    | Dial pad, call status and timer, privacy mute, back to Teams                                                                                                                                       |
| Eingaben     | PIN dialog (PIN from the processor, timeout), German on-screen keyboard, select, text field                                                                                                        |
| Overlays     | Processor restart, fire alarm, room combined, toast from a serial join, shutdown dialog                                                                                                            |
| Look & Feel  | Brand color presets, root font size, light / dark, animated status icons (equalizer, connecting, live, loading)                                                                                    |
| Sitzungssaal | Patterns for court and council rooms: start wizard with a seating plan for attendance, attendance list, public display only after a confirmation (`CrConfirmButton`)                               |

The showcase joins are in the range 2000–2999. The main tabs of the demo room are an exception: they follow the convention (digital 24–25). All showcase files are in `src/showcase/`.

### Starting a customer project

```sh
npm run new-project -- --name af12345_kunde-raum
```

This command deletes `src/showcase/`. It removes each line with the marker `// showcase`, and each `showcase:start` / `showcase:end` block (for example, this README section). It sets the package name for the archive and deploy files and formats the result. Run it one time, on a clean working tree.

<!-- showcase:end -->

## Keep the core of a project up to date

`src/core/` and the shared scripts (`compile`, `deploy`, `smoke-test`, `export-joins`, `check-build`, `sync-core`) are the same in all projects. They come from this template. The sync does not change the project files (`src/config.ts`, `joins.ts`, `routes.ts`, `strings.ts`, `pages/`, `emulatorScenario.ts`, `deploy.config.js`, `tailwind.config.js`).

| Command                                                   | What it does                                                       |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| `npm run sync-core`                                       | Gets core from the latest `core-v*` tag of the template on GitHub  |
| `npm run sync-core -- --ref claude/main`                  | Gets core from a branch, tag or commit                             |
| `npm run sync-core -- --from ../dekom-ch5-react-template` | Gets core from a local template folder (offline, or for core work) |
| `npm run sync-core -- --check`                            | Only reports: the age of core, the core changes, the local edits   |
| `npm run sync-core -- --force`                            | Replaces core, also where the project has edits                    |
| `npm run sync-core -- --keep-dependencies`                | Does not change the package versions in `package.json`             |

How the sync operates:

1. `core.lock.json` in the project contains the template ref and commit of the core. It also contains a hash of each shared file. `npm run new-project` writes the first lock file.
2. If the project has an edited, deleted or new shared file, the sync shows it in a list and stops. Fix the core in the template, so that all projects get the fix. `--force` overwrites the files.
3. The sync gets the template with your normal git login (a blobless clone into a temporary folder). Then it replaces `src/core/` and the shared scripts.
4. The sync applies the package versions from the template (HeroUI, CrComLib, React, Vite, ...). It also updates the shared `package.json` scripts.
5. The sync writes the lock file again. It shows the template commits that changed core after the last sync.
6. If the packages changed, run `npm install`. Then run `npm run compile`. Commit core, the scripts, `package.json` and `core.lock.json` together. Thus, the history shows the core of each delivered build.

**Release the core.** After you merge a core change here, add a tag: `git tag core-v1.2.0 && git push origin core-v1.2.0`. Projects then get a known state, not the current state of a branch.

## How the Crestron libraries go into the build

`index.html` loads three classic scripts in this sequence. They must be next to `index.html` in `dist/`:

1. `index.js` (WebXPanel)
2. `cr-com-lib.js` (CrComLib)
3. the app

`vite.config.ts` copies them from `node_modules` with `vite-plugin-static-copy`. Thus, they always agree with `package.json`. The WebXPanel worker has a hashed file name, so a glob (`*.worker.js`) finds it. After each build, `scripts/check-build.mjs` stops the build with an error if one of these files is missing.

Do not put Crestron libraries in `public/`. Those copies do not follow version updates. Put logos, the favicon and other images in `public/assets/`. Refer to them as `./assets/<file>`.

The two Vite warnings `<script src="./index.js"> ... can't be bundled without type="module"` are normal. The build copies those scripts. It does not bundle them.

## Emulator

`npm run dev:emu` runs the UI with the CrComLib emulator, not with a processor. There is no XPanel connection. The scenario is `src/emulatorScenario.ts`. It uses the same `joinMap` as the UI and the readable builders from `src/core/emulator`:

```ts
onPress(power.start, [
  setDigital(power.starting, true),
  rampAnalog(power.startupProgress, { from: 0, to: 65535, durationMs: 3000 }),
]),
onAnalogChange(audio.volume, [followAnalog(audio.volume)]),
onPress(audio.microphoneMute, [toggleDigital(audio.microphoneMute)]),
```

For actions that need time on a real system (start-up, warm-up), use a delayed event (`emulatorDelayedEvents`). Only `dev:emu` and `build:emu` contain the emulator. Panel builds do not contain it.

**Start presets.** `emulatorStartPresets` contains named start states. They override `onStart`: `running` (system on, Präsentation page) and `admin`. To select one, put `VITE_EMULATOR_PRESET=running` in your own `.env.local`. For jobs with two or more rooms or sites, add one preset for each room.

**Web preview for the client.** `npm run build:emu` makes a static build with the emulator in `dist-emulator/`. You do not need a processor or a panel to open it.

1. Run `npm run build:emu`.
2. Run `npm run preview:emu` and examine the build in the browser.
3. Upload the contents of `dist-emulator/` to a static web host, for example a folder on the company web server.
4. Send the link to the client.

The build uses relative paths. Thus, it operates in a subfolder too. It contains `window.dev`, but not eruda. The build also reads `VITE_EMULATOR_PRESET` from your `.env.local`. Remove that line before the build if the client must start on the start page. Do not use `dist-emulator/` for a panel: `npm run archive` uses only `dist/`.

**Smoke test.** `npm run smoke` starts the emulator and opens each page of `src/routes.ts` one time through the page join. `npm run smoke:build` does the same with the emulator build over `file:///`, the same way a panel opens the app. `npm run compile` runs `npm run smoke` before each build.

The test fails if a page throws an error, stays blank or does not open. In light and in dark mode, it also fails if an element has a `bg-` color class but no background color, or if a hover class (`hover:` or `data-[hover=true]:`) has no effect. It saves a light and a dark screenshot of each page in `smoke-screenshots/`.

Chromium 95 is the reference panel browser (TSx60 series). If the colors or the layout are not correct in Chromium 95, the build is not ready. Set `CHROMIUM_95_PATH` to its `chrome.exe`. Without it, the test uses the Chromium of Playwright and shows a warning. On Windows (PowerShell), for the current window:

```powershell
$env:CHROMIUM_95_PATH = "C:\Tools\chromium-95\chrome.exe"
```

To keep the value, run `setx CHROMIUM_95_PATH "C:\Tools\chromium-95\chrome.exe"` one time and open a new terminal.

## Debugging

In the browser console (and in eruda on a panel), all builds have `window.dev`. Production builds do not have it:

| Command                              | What it does                                              |
| ------------------------------------ | --------------------------------------------------------- |
| `dev.help()`                         | Shows the list of commands                                |
| `dev.joins()`                        | Shows all joins that the UI uses now, with their values   |
| `dev.pages()`                        | Shows the page numbers from `src/routes.ts`               |
| `dev.page(100)`                      | Shows page 100, as if the processor had set the page join |
| `dev.press(21)`                      | Pulses digital 21 to the processor (or the emulator)      |
| `dev.send("analog", 31, 30000)`      | Sends a value to the processor                            |
| `dev.feedback("digital", 121, true)` | Simulates feedback only on this panel, without processor  |
| `await dev.smokeTest()`              | Opens each page one time and shows a table of errors      |

`npm run build:dev` contains [eruda](https://github.com/liriliri/eruda), an on-screen dev console, and `window.dev`. Use it on a panel to examine the console, the network and `navigator.userAgent`. The startup log shows the project name and the version.

## CH5 web components

`src/globals.d.ts` gives JSX types for the CH5 web components (`ch5-button`, `ch5-video`, ...). Thus, you can use them where React has no equivalent component.

## Writing rules for documentation

Write all English text in this repository in [ASD-STE100 Simplified Technical English](https://www.asd-ste100.org/). This rule applies to the README, code comments, JSDoc, and script and console messages. It does not apply to the UI text in `src/strings.ts` and on the pages, which is German.

- Write one instruction in each sentence. Use the imperative ("Run `npm run compile`.").
- Keep procedural sentences to 20 words or fewer, and descriptive sentences to 25 words or fewer.
- Use the active voice and the simple tenses.
- Use one word for one meaning. For example, use "for example", not "e.g.". Use "one time", not "once".
- Do not use contractions ("does not", not "doesn't").
