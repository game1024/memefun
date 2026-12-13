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
    name: 'memefun BETA',
    description: '向世界分享有趣的梗。此扩展程序目前处于 Beta 版测试阶段。',
    action: {
      default_title: '打开 memefun',
    },
  },
  webExt: {
    binaries: edgeBinary ? { edge: edgeBinary } : {},
  },
});
