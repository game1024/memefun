# 导出结果验证

## 1. 首次导出协议弹窗（`useExportAgreement`）

位置：`src/shared/hooks/useExportAgreement.tsx`，三个手机工具与表情包工具都在 `handleExport` 开头调用 `ensureExportAgreed()`，并在 JSX 末尾渲染 `agreementModal`。

验收流程（每个工具首次导出都会触发；全局只记一次）：

1. 全新 profile 打开任意工具，确认 `localStorage['memefun:app:export-agreement:v1'] === null`，初始无 `.ant-modal`。
2. 点击导出按钮 → 出现 `.ant-modal`，标题「导出前请阅读并同意」。
3. **未勾选复选框时**「同意并导出」按钮 `disabled`；复选框文案含「我已阅读并同意上述协议，承诺不将导出内容用于任何违法用途」。
4. 点「不同意」/取消 → 弹窗关闭，不产生下载，不写 storage。
5. 再点导出 → 弹窗重现且 checkbox 重置为未勾选；勾选后「同意并导出」可点。
6. 点「同意并导出」→ 下载开始，`localStorage` 写入 `accepted`。
7. 刷新页面、切到其他工具（如 `/moments`、`/meme`）再导出 → 不再弹窗，直接导出。
8. 回到默认/未同意状态测另一工具：清掉 storage 后该工具也会弹窗，且未勾选时同样禁用。
9. 控制台不应有 Antd 弃用警告：Modal 使用 `mask={{ closable: false }}`（不要用已废弃的 `maskClosable`）。

Playwright 片段：

```js
await page.getByRole('button', { name: /导出图片|导出表情包/ }).click();
const modal = page.locator('.ant-modal');
await modal.waitFor({ state: 'visible', timeout: 5000 });
const ok = page.getByRole('button', { name: '同意并导出' });
console.log(await ok.isDisabled()); // true
await page.getByRole('checkbox').check();
const dlPromise = page.waitForEvent('download', { timeout: 60000 });
await ok.click();
const dl = await dlPromise;
await dl.saveAs(`${outDir}/export-check.png`);
```

> 编辑文字后直接点导出：`handleExport` 会先 `blur()` 当前编辑元素并等待一帧，再捕获 DOM；测试时要覆盖“编辑中未提交直接点导出”。

## 2. 导出文件名与格式

- 表情包：`表情包-<模板名>-<YYYYMMDD-HHMMSS>.png`（如 `表情包-你们立字据-20261214-223828.png`）
- 私聊：`微信对话-<时间戳>.png`
- 飞书私聊：`飞书对话-<时间戳>.png`
- 飞书群聊：`飞书群聊-<时间戳>.png`
- 群聊：`微信群聊-<时间戳>.png`
- 朋友圈：`朋友圈-<时间戳>.png`
- 微信零钱：`微信零钱-<时间戳>.png`
- 微信聊天列表：`微信聊天列表-<时间戳>.png` / `.mp4` 等
- 微信好友列表：`微信好友列表-<时间戳>.png` / `.mp4` 等
- 知乎提问：`知乎提问-<时间戳>.png` / `.mp4` 等
- X 帖子：`X帖子-<时间戳>.png` / `.mp4` 等
- 格式选择会反映在扩展名上；浏览器不支持所选格式时会回退 PNG 并 `message.warning`。表情包仅提供 PNG / JPG / WebP / BMP（`imageOnly`，无视频模式/无「导出类型」栏）。
- `ImageEstimate` 显示预计体积；不要依赖它做正确性判断，以真实下载文件为准。

## 3. 表情包导出专项

导出节点是 `.meme-canvas`（注意不是外层 `.meme-preview-frame`，外层的圆角/阴影不应进入导出）。`MemeTool.handleExport` 在导出前：

```ts
if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
node.classList.add('is-exporting');
// ... exportElement(node, ...)
finally { node.classList.remove('is-exporting'); }
```

验收：

- 导出图片为整张模板矩形（无预览卡片圆角/阴影），文字位置/字体/字号/粗斜体/下划线/删除线/白描边与预览一致。
- 空白文字区域的占位框（`.meme-text.is-placeholder`，显示「点击输入」）在导出图中**不可见**（CSS `.meme-canvas.is-exporting .meme-text.is-placeholder { display: none; }`）。测试：清空一个字段并提交（显示占位）→ 导出 → 检查图片对应位置为空白。
- 楼下人群名称（带白色 `-webkit-text-stroke` + `paint-order: stroke fill`）导出时白描边应保留；但**编辑选中文字时描边必须临时禁用**，否则白色描边盖住选区高亮（见 `references/meme-tool.md`）。
- 用 PIL 检查输出尺寸（`standard`=2× 预览帧宽，`hd`=3×，`ultra`=4×，`max`=5×，受 `16000/offsetHeight` 上限约束）并缩放到模板尺寸后目视检查。
- 浏览器中 `html-to-image` 捕获时若正在编辑，`.is-editing` 的绿色描边/背景会进入导出；必须确保已 blur 提交且等待一帧后再捕获。

```python
from PIL import Image
im = Image.open(r"C:/Users/ROG/AppData/Local/Temp/memefun-debug/export-check.png").convert("RGB")
print(im.size)
im.resize((1344, 758), Image.LANCZOS).save(r"C:/Users/ROG/AppData/Local/Temp/memefun-debug/export-preview.png")
```

## 4. 灵动岛水印（所有手机工具）

组件 `src/shared/components/StatusBar.tsx`：`.dynamic-island` 内文本为 `memefun·虚构`。
样式 `src/shared/styles/phone.css`：宽 102、高 27、flex 居中、`font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.8);`。

验收：

- `/private-chat`、`/group-chat`、`/moments` 三个工具：`.dynamic-island` 的 `textContent === 'memefun·虚构'`，`scrollWidth <= clientWidth` 不溢出。
- 导出 PNG（任选图片格式）顶部区域能看到白色加粗水印；视频/GIF 同样经由 `toCanvas(node)` 截取包含 `StatusBar` 的节点，因此也会包含。
- 用 PIL 裁导出图顶部检查，例如 1197×2508 的私聊导出图裁 `(0, 0, w, h*0.085)` 即可看到灵动岛。

## 5. 导出面板 UI

- `src/shared/components/ExportSettings.tsx`：
  - 导出类型 `Segmented size="large"`（仅手机工具）。
  - 格式、清晰度 `Segmented size="middle"`（正常大小，不是 small）；`imageOnly` 时不渲染导出类型栏，只显示图片格式。
  - 「限时免费」标签已永久移除（项目已决定一直免费），CSS 里也不应残留 `.export-promo-tag`。
- 表情包工具右侧面板仅有「导出设置」+ 格式 + 清晰度 + 导出按钮 + 预计体积 + 提示文案（不再有文字输入表单）；宽度 320px。
- 检查 1440 宽度下 5 个视频格式（MP4/MOV/MKV/GIF/WebM）不换行/不截断。

## 6. 视频导出检查

视频/动图回归见 `references/video-export-backgrounds.md`。通用步骤：

```bash
ffprobe -v error -show_entries stream=codec_name,pix_fmt,width,height -of json out.webm
ffmpeg -v error -y -i out.webm -vf "select='eq(n,10)'" -vsync 0 frame.png
```

用 PIL 取关键像素验证背景色（私聊/群聊 `rgb(237,237,237)`；朋友圈 `rgb(255,255,255)`；评论面板 `rgb(247,247,247)`；白色气泡 `rgb(255,255,255)` 且与背景可区分）。同时验证 GIF 导出流程与 `exportElement` 回退提示（`result.mime !== result.requestedMime` 时 warning）。
