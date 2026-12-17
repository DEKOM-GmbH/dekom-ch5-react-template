/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Only for the dev server: the name of a config.xpanel.development entry, for example "office" */
  readonly VITE_XPANEL_ENVIRONMENT?: string;
  /** Only for npm run dev:emu: a start preset from emulatorStartPresets, for example "running" */
  readonly VITE_EMULATOR_PRESET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** The package.json version. vite.config.ts puts it into the build. */
declare const __APP_VERSION__: string;
