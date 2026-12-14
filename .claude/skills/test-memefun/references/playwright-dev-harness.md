# Playwright 与开发模式环境

## 1. 启动开发模式

```bash
cd "E:/GitHub/memefun"
pnpm dev:edge > "C:/Users/ROG/AppData/Local/Temp/memefun-debug/dev-edge.log" 2>&1 &
```

日志里出现 `Started dev server @ http://localhost:3000`、`Built extension`、`Opened browser` 即启动成功。dev 版扩展输出目录是 `.output/edge-mv3-dev`。

## 2. Playwright 脚本模板

在 `C:/Users/ROG/AppData/Local/Temp/memefun-debug/` 下写 `*.mjs` 并用该目录运行（那里有 `playwright-core`）：

```js
import { chromium } from 'playwright-core';

const ext = 'E:/GitHub/memefun/.output/edge-mv3-dev';
const outDir = 'C:/Users/ROG/AppData/Local/Temp/memefun-debug';
const context = await chromium.launchPersistentContext(
  `${outDir}/profile-${Date.now()}`, // 每次测试用全新临时 profile，保证 localStorage 干净
  {
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless: true,
    deviceScaleFactor: 1,
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: true,
  },
);

let sw = context.serviceWorkers()[0];
if (!sw) sw = await context.waitForEvent('serviceworker', { timeout: 15000 });
const id = new URL(sw.url()).host;

const page = await context.newPage();
page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text()); });
await page.goto(`chrome-extension://${id}/app.html#/meme`);
await page.waitForSelector('.meme-canvas', { timeout: 20000 });
await page.waitForTimeout(1000);
// ... 测试步骤 ...
await context.close();
```

运行：

```bash
(cd "C:/Users/ROG/AppData/Local/Temp/memefun-debug" && node check-xxx.mjs)
```

要点：

- 每次用新的带时间戳的 profile 目录，避免旧 localStorage/协议同意状态干扰。
- 断言尽量用页面上真实交互（`click`/`keyboard`/`mouse`），不要只 `evaluate` 读 React 状态。
- 页面报错要监听 `pageerror` 与 `console error` 输出。
- 需要看布局时 `page.screenshot` / `locator.screenshot` 保存到临时目录再用 Read 看图。
- 不同宽度回归用 `page.setViewportSize(...)`（如 1440×1000、1100×760、1920×1080）。

## 3. 常见 Playwright 兼容问题

- **Antd Popconfirm 按钮点击报 `outside of the viewport`**：弹层实际可见且坐标在视口内，但 Playwright actionability 仍失败。用
  ```js
  await page.locator('.ant-popover:visible .ant-btn-primary').click({ force: true });
  ```
  或选择器 `.ant-popover:visible .ant-btn-primary`（Antd 两个中文字按钮在 DOM 里可能带空格，别用 `getByRole('button', { name: '恢复' })`）。
- **Antd Select / Modal 动画**：点击后 `waitForTimeout(300~500)` 等稳定再断言，或 `waitFor({ state: 'visible' })`。
- **下载文件**：
  ```js
  const dlPromise = page.waitForEvent('download', { timeout: 60000 });
  await page.getByRole('button', { name: '导出表情包' }).click();
  const dl = await dlPromise;
  console.log(dl.suggestedFilename());
  await dl.saveAs(`${outDir}/export-check.png`);
  ```
- **不要忘记** `new Promise(r => requestAnimationFrame(() => r()))` 等 React 状态刷新，尤其是编辑框 blur 提交后马上导出/读取 DOM。

## 4. ⚠️ Vite 开发服务器返回旧模块（高频坑）

现象：源码已经改了，Playwright 新开浏览器加载开发版扩展，页面行为却还是旧代码；直接
`curl -s http://localhost:3000/src/tools/meme/index.tsx` 也能看到旧的转换结果。WXT 的 Vite 服务偶发不会把一次文件写入登记为失效（尤其连续两次 Edit / Python 脚本写入之后）。

排查与解决：

```bash
# 1) 直接核对 dev server 返回的模块内容
curl -s "http://localhost:3000/src/tools/meme/components/MemePreview.tsx" | grep -c "期望出现的新标识"
# 2) 如果没更新，touch 源文件触发 watcher，轮询直到出现新内容
touch src/tools/meme/components/MemePreview.tsx
for i in 1 2 3 4 5; do sleep 1; curl -s "http://localhost:3000/src/..." | grep -c "新标识" && break; done
```

- 改完文件若测试结果异常，**先做这一步**，再怀疑逻辑。
- CSS 同理：`curl -s http://localhost:3000/src/tools/meme/styles.css` 检查。
- 新建文件（新路由/新组件）也可能需要 touch 引用它的文件（如 `src/app/tools.tsx`）。
- 兜底：重启 `pnpm dev:edge` 后台进程，或 `pnpm build:edge` 后用 `.output/edge-mv3` 测生产构建（注意生产版没有 HMR）。
- 懒加载工具的旧 chunk 也可能残留，用户反馈“改了没用”时先让其刷新扩展页/重新加载扩展。

## 5. 读取用户正在运行的 Edge profile 里的 localStorage

用户说“按我当前存储/当前页面状态”时，WXT 启动的 Edge profile 目录在：

```
C:/Users/ROG/AppData/Local/Temp/tmp-web-ext--<pid>-<随机>/Default/Local Storage/leveldb/
```

定位命令（PowerShell，查 `--user-data-dir` 指向 `tmp-web-ext--` 的主进程）：

```powershell
Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*tmp-web-ext--*' } | Select-Object -First 1 ProcessId,CommandLine
```

在浏览器仍运行时复制整个 `leveldb` 目录到临时目录再解析（`000003.log` 是追加日志，**同 key 多次写入，最后一条出现位置即最新值**）：

```python
import json
p = r"C:/Users/ROG/AppData/Local/Temp/memefun-debug/user-leveldb-copy/000003.log"
data = open(p, "rb").read()
key = b"memefun:meme:config:v1"
pos = 0
last = None
while True:
    i = data.find(key, pos)
    if i < 0: break
    pos = i + 1
    j = i + len(key)
    # LevelDB varint 长度
    length, shift, k = 0, 0, j
    while True:
        b = data[k]; k += 1
        length |= (b & 0x7f) << shift
        if not (b & 0x80): break
        shift += 7
    raw = data[k:k + length]
    if len(raw) == length and raw[0] == 0:  # 0 = UTF-16LE 值
        try:
            last = json.loads(raw[1:].decode("utf-16-le"))
        except Exception:
            pass
print(json.dumps(last, ensure_ascii=False, indent=1))
```

记录结构说明：key 前缀为 `_chrome-extension://<id>\x00\x01`，value 首字节是编码（`0` = UTF-16LE），随后是 JSON。其它 `memefun:*` 键同理。

## 6. 开发/构建收尾

- 每次修改后：`cd "E:/GitHub/memefun" && pnpm compile`
- 生产构建检查：`pnpm build:edge`，确认 `.output/edge-mv3/assets` 里有新 CSS/JS/图片资源。
- 临时脚本、profile、截图都留在 Temp，**不要提交**。
- 用户要求推送时才提交：直接在 `master` 上 `git add` + `git commit` + `git push origin master`（提交信息末尾按约定加 `Co-Authored-By: Claude Code <noreply@anthropic.com>`）。
