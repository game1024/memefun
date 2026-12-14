# 界面与合规检查

## 1. 主界面（工具中心）注意事项

- 用户要求「注意事项」提示**位于主界面最顶部**（`src/app/ToolLauncher.tsx` 中 `.tool-notice` 在 `.tool-launcher-head` 之前），打开即可见，不能放在卡片下方。
- 选择器 `.tool-launcher .tool-notice`：`role="note"`、有警示图标、标题「注意事项」。
- 文案强调：本工具仅供娱乐、创作与学习，生成内容均为虚构；严禁用于诈骗、伪造证据、冒充他人、造谣诽谤等违法违规用途；滥用后果自负。
- 样式在 `src/app/app.css` 的 `.tool-notice*`（暖色警示卡片 `#fffaf0` / `#ffe1b0`，`margin: 0 auto 24px`，max-width 960）。
- Playwright 检查：`await page.goto('chrome-extension://<id>/app.html')` 等 `.tool-launcher`；断言 `.tool-notice` 存在、可见且 `box.y` 小于 `.tool-launcher-head` 的 y。

## 2. 开源协议、免责声明与 README

- 根目录 `LICENSE` 为 GNU GPL v3.0 完整官方文本（674 行，从 `https://www.gnu.org/licenses/gpl-3.0.txt` 获取，不要手写删改）。
- `package.json` 有 `"license": "GPL-3.0-only"`（可保留 `"private": true` 防误发 npm，不影响开源）。
- README：
  - 顶部有 GPL-3.0 协议徽章；
  - 有「⚠️ 免责声明」章节（虚构内容、禁止违法用途、与腾讯/微信等平台无关联、素材版权、按现状提供不担保）；
  - 有「📄 开源协议」章节，原「私有仓库/授权说明」已替换；
  - 工具表包含「表情包 | 内置表情包模板，自定义文字生成表情包 | ✅ 已上线」。
- 全局不得再出现 `BETA` / `Beta` / `beta` 标记（扩展名 `wxt.config.ts` 为 `memefun`，描述 `向世界分享有趣的梗`；README 无 Beta 徽章/「Beta 版」注意事项）。可用 `Grep` 全仓搜索确认（忽略 node_modules/.output）。
- 导出面板不得出现「限时免费 / 限时免费标签」：`ExportSettings.tsx` 无该元素，`export.css` 无 `.export-promo-tag` 残留。
- 构建产物 manifest 的 name/description 来自 `wxt.config.ts`，可检查 `.output/edge-mv3/manifest.json` 无 BETA。

## 3. 灵动岛水印

详见 `references/export-checks.md` 第 4 节。快速断言：

```js
const info = await page.locator('.dynamic-island').evaluate(el => ({
  text: el.textContent,
  fontWeight: getComputedStyle(el).fontWeight,
  fontSize: getComputedStyle(el).fontSize,
  overflow: el.scrollWidth > el.clientWidth,
}));
// { text: 'memefun·虚构', fontWeight: '700', fontSize: '11px', overflow: false }
```

在 `/private-chat`、`/group-chat`、`/moments` 三个路由都要验证；水印属于 `PhoneFrame` → `StatusBar`，预览、图片导出、视频/GIF 导出共用同一 DOM，因此导出也应包含。

## 4. 导出面板尺寸与样式

- 格式、清晰度 `Segmented` 使用 `size="middle"`（Ant Design 默认普通尺寸），不是 `small`；导出类型用 `size="large"`。
- 检查 `.export-settings .ant-segmented`：第二个/第三个不应带 `ant-segmented-sm`；5 个视频格式选项在 361px 面板宽度内不溢出、不截断。
- 表情包导出面板 `imageOnly`：只有「格式」「清晰度」两个字段标签，格式为 PNG/JPG/WebP/BMP，无导出类型分段控件。

## 5. 布局检查清单（历史反馈）

- 工具中心 4 个工具卡片：微信私聊 / 微信群聊 / 微信朋友圈 / 表情包。
- 表情包模板选择器必须位于 `.preview-area` **内部左侧**（不是顶部横条、不是最左 GuidePanel、不是靠右贴预览图），纵向排列缩略图 + 下方名称，选中项绿色边框/浅绿底；超过一屏可滚动（由 sidebar/页面滚动承接）。
- 左侧原有 GuidePanel（表情包快速上手 + 使用技巧 + 提示）保留，不要删改其结构；<1180px 按现有响应式隐藏 GuidePanel，但模板选择仍在预览区可见。
- 预览区 `.meme-workbench` 不设 max-width 居中，保证宽屏（1920）下模板列靠预览区最左、预览图在剩余空间居中。
- 表情包还原按钮：图标按钮（Undo 图标）放在预览图右侧、与预览图顶部对齐；不使用文字按钮。
- 表情包右侧没有文字表单，只有导出设置；修改文案全部在预览里点击完成。
- 图片/视频导出结果用 Read/PIL 目视复核一遍，不能只信 DOM 断言。
