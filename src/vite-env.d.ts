/// <reference types="vite/client" />

/** ISO timestamp of the build, injected by vite.config.ts. */
declare const __BUILD_DATE__: string;

interface ImportMetaEnv {
  readonly VITE_WEB3FORMS_ACCESS_KEY?: string;
  readonly VITE_HCAPTCHA_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
