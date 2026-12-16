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
    name: 'memefun',
    description: '向世界分享有趣的梗',
    action: {
      default_title: '打开 memefun',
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
