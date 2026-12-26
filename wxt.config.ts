import { existsSync } from 'node:fs';

import { defineConfig } from 'wxt';

// Edge isn't auto-detected by web-ext, so tell it where the binary lives.
const edgeBinary = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
].find(existsSync);

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    default_locale: 'zh_CN',
    name: '__MSG_extName__',
    description: '__MSG_extDescription__',
    action: {
      default_title: '__MSG_actionTitle__',
    },
    // The image editor's AVIF encoder is WebAssembly (@jsquash/avif), which
    // requires 'wasm-unsafe-eval' in addition to the default MV3 CSP.
    content_security_policy: {
      extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
    },
  },
  webExt: {
    binaries: edgeBinary ? { edge: edgeBinary } : {},
    // Edge's compat-layer relaunch starts the browser in a new process and
    // closes the `--remote-debugging-pipe` that web-ext uses, so
    // `Extensions.loadUnpacked` fails with "CDP connection closed before
    // response to Extensions.loadUnpacked". Keep the original process alive
    // instead (same flags Playwright passes to Edge); other Chromium browsers
    // ignore unknown switches.
    chromiumArgs: ['--edge-skip-compat-layer-relaunch', '--do-not-de-elevate'],
  },
});
