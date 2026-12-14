/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Dev server only: name of a config.xpanel.development entry, e.g. "office" */
  readonly VITE_XPANEL_ENVIRONMENT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
