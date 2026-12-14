/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Dev server only: name of a config.xpanel.development entry, e.g. "office" */
  readonly VITE_XPANEL_ENVIRONMENT?: string;
  /** npm run dev:emu only: a start preset from emulatorStartPresets, e.g. "running" */
  readonly VITE_EMULATOR_PRESET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** package.json version, injected by vite.config.ts */
declare const __APP_VERSION__: string;
