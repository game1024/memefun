---
name: video-export-backgrounds
description: 排查并修复 memefun 导出视频中的背景色问题（聊天/朋友圈气泡与背景混色、不同格式颜色不一致）。当导出的 MP4/MOV/MKV/WebM/GIF 与预览颜色不同，或只有 WebM 背景发白时使用。
---

# 视频导出背景色排查

## 症状

- 私聊导出的 WebM 中，对方的白色气泡与聊天背景混在一起。
- 同一个预览，MP4/MOV 背景正常，WebM 背景变白。
- 朋友圈视频的帖子背景或评论面板颜色和预览不一致。

## 关键背景

视频不是直接录制 DOM，而是合成：

1. `html-to-image` 捕获整个手机（`phoneCanvas`）。
2. `html-to-image` 捕获滚动内容（`contentCanvas`，背景通常透明）。
3. 每一帧把手机图、背景色、完整内容图依次画到 `videoCanvas`。

滚动容器带有 `data-export-scroll`，内容层带有 `data-export-inner`。

## 已确认的两个坑

### 1. 填充色必须取滚动容器的有效背景

不要固定使用 `.phone-screen` 的背景色：

- 聊天：`.chat-body` 背景透明，应回退到手机屏幕的 `#ededed`。
- 朋友圈：`.moments-body` 背景是白色，应使用 `#ffffff`。
- 评论面板：`#f7f7f7`。

正确逻辑：

```ts
const screenBackground = getComputedStyle(screen).backgroundColor || '#ededed';
const scrollBackground = getComputedStyle(scrollContainer).backgroundColor;
const backgroundColor =
  scrollBackground &&
  scrollBackground !== 'transparent' &&
  scrollBackground !== 'rgba(0, 0, 0, 0)'
    ? scrollBackground
    : screenBackground;
```

### 2. WebM 不要依赖 MediaRecorder 的颜色还原

在本项目/Edge 环境里，`canvas.captureStream()` + `MediaRecorder` 录出的 WebM 会把手机屏背景录成白色，即使 `canvas.getImageData()` 明明是 `#ededed`。MP4/MOV 走 WebCodecs 正常，WebM 走 MediaRecorder 异常。

解决：WebM 也走 Mediabunny + WebCodecs：

```ts
import { WebMOutputFormat, CanvasSource } from 'mediabunny';

const outputFormat = new WebMOutputFormat();
const source = new CanvasSource(videoCanvas, {
  codec: 'vp9',
  quality,
  keyFrameInterval: 2,
});
```

`src/shared/lib/exportVideo.ts` 中所有非 GIF 视频格式都优先走 `tryEncodeOffline()`；MediaRecorder 只作为 WebCodecs 不可用时的回退。

### 3. MediaRecorder 回退时画布必须设置 `alpha: false`

MediaRecorder 对带 alpha 的 Canvas 录屏会把透明/半透明区域变成白色。即使当前主要走 WebCodecs，回退路径也要用不透明画布：

```ts
const ctx = videoCanvas.getContext('2d', { alpha: false });
```

实测：同一张灰色背景画布，`alpha: true` 的 MediaRecorder 结果背景变白，`alpha: false` 正常保留 `#ededed`。

### 4. 区分“代码修了”和“运行的是旧代码”

WXT 开发模式下，修改 `exportVideo.ts` 后要刷新扩展页面；懒加载的 chunk 可能不会立即热更新。用户反馈“还是有问题”时：

1. 先用生产构建抽帧验证代码本身。
2. 再重启 `pnpm dev:edge`，或让用户刷新页面 / 在 `edge://extensions` 重新加载扩展。
3. 确认新导出的文件不是旧下载文件。

## 验证方法（必做）

不要只看预览或 canvas 像素，要解码导出文件：

```bash
ffprobe -v error -show_entries stream=codec_name,pix_fmt,width,height -of json out.webm
ffmpeg -v error -y -i out.webm -vf "select='eq(n,10)'" -vsync 0 frame.png
```

```python
from PIL import Image
img = Image.open('frame.png').convert('RGB')
print(img.getpixel((300, 900)))   # 聊天背景应为 (237,237,237)
print(img.getpixel((600, 700)))   # 朋友圈评论面板应为 (247,247,247)
```

对照项：

- 私聊/群聊背景：`rgb(237,237,237)`
- 朋友圈背景：`rgb(255,255,255)`
- 朋友圈点赞/评论面板：`rgb(247,247,247)`
- 白色气泡：`rgb(255,255,255)`（必须在灰色背景上可区分）

## 其他注意事项

- 导出前先确认 `getComputedStyle(scrollContainer).backgroundColor`，不要假设所有工具的背景一致。
- 新增工具时，若滚动容器设置了不透明背景，视频合成会自动使用它；透明则回退手机屏幕色。
- 改动 `exportVideo.ts` 后，至少回归验证 MP4 和 WebM 各一帧，并检查私聊与朋友圈两种工具。
- MediaRecorder 回退路径仍可能复现颜色问题；如果浏览器支持 WebCodecs，应确保不会落到回退分支。
