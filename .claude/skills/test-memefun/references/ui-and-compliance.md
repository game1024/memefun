# 界面与合规检查

## 1. 主界面（工具中心）注意事项

- 用户要求「注意事项」提示放在工具中心**底部**（`src/app/ToolLauncher.tsx` 中 `.tool-notice` 位于 `.tool-categories` 卡片区之后，与内容列同宽 960px 居中，距卡片 40px），首页滚动到底部可见，不放在顶部或侧边。
- 选择器 `.tool-launcher .tool-notice`：`role="note"`、有警示图标、标题「注意事项」。
- 文案强调：本工具仅供娱乐、创作与学习，生成内容均为虚构；严禁用于诈骗、伪造证据、冒充他人、造谣诽谤等违法违规用途；滥用后果自负。
- 样式在 `src/app/app.css` 的 `.tool-notice*`（暖色警示卡片 `#fffaf0` / `#ffe1b0`，`max-width: 960px; margin: 40px auto 0`）。
- Playwright 检查：`await page.goto('chrome-extension://<id>/app.html')` 等 `.tool-launcher`；1440 / 1280 / 1024 / 1000 宽度下断言 `.tool-notice` 存在且在 `.tool-categories` 下方（`notice.y >= categories.bottom + 20`）、与内容列左右对齐、无横向溢出；滚动到 `.tool-launcher` 底部后提示完整可见。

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

在 `/private-chat`、`/group-chat`、`/moments`、`/wechat-balance` 四个路由都要验证；水印属于 `PhoneFrame` → `StatusBar`，预览、图片导出、视频/GIF 导出共用同一 DOM，因此导出也应包含。

## 4. 导出面板尺寸与样式

- 格式、清晰度 `Segmented` 使用 `size="middle"`（Ant Design 默认普通尺寸），不是 `small`；导出类型用 `size="large"`。
- 检查 `.export-settings .ant-segmented`：第二个/第三个不应带 `ant-segmented-sm`；5 个视频格式选项在 361px 面板宽度内不溢出、不截断。
- 表情包导出面板 `imageOnly`：只有「格式」「清晰度」两个字段标签，格式为 PNG/JPG/WebP/BMP，无导出类型分段控件。

## 5. 布局检查清单（历史反馈）

- 工具中心 12 个工具卡片，按三个分组展示：**微信（6 个工具）** 微信私聊 / 微信群聊 / 微信朋友圈 / 微信零钱 / 微信聊天列表 / 微信好友列表；**飞书（2 个工具）** 飞书私聊 / 飞书群聊；**其他平台（4 个工具）** B站评论 / 知乎提问 / X 帖子 / 表情包。分组标题 `.tool-category-title` 前有彩色竖条（微信 `#07c160` / 飞书 `#3370ff` / 其他平台 `#8b5cf6`），旁边显示「N 个工具」计数胶囊与说明文案；工具定义在 `src/app/tools.tsx` 的 `category: 'wechat' | 'feishu' | 'other'`，分组顺序由 `TOOL_CATEGORIES` 控制。
- 表情包模板选择器必须位于 `.preview-area` **内部左侧**（不是顶部横条、不是最左 GuidePanel、不是靠右贴预览图），纵向排列缩略图 + 下方名称，选中项绿色边框/浅绿底；超过一屏可滚动（由 sidebar/页面滚动承接）。
- 左侧原有 GuidePanel（表情包快速上手 + 使用技巧 + 提示）保留，不要删改其结构；<1180px 按现有响应式隐藏 GuidePanel，但模板选择仍在预览区可见。
- 预览区 `.meme-workbench` 不设 max-width 居中，保证宽屏（1920）下模板列靠预览区最左、预览图在剩余空间居中。
- 表情包还原按钮：图标按钮（Undo 图标）放在预览图右侧、与预览图顶部对齐；不使用文字按钮。
- 表情包右侧没有文字表单，只有导出设置；修改文案全部在预览里点击完成。
- 图片/视频导出结果用 Read/PIL 目视复核一遍，不能只信 DOM 断言。

## 6. 小字号必须用 scale 控制（Mac 最小字体踩坑）

- 现象：在 macOS 的 Chrome/Edge 上（中文环境或用户设置过「最小字号」，常见 12px），CSS `font-size` 低于浏览器最小字号的文字会被强行放大到最小值渲染。表现：字号调到很小时预览不再变小 / 与设计值不符 / 预览与导出不一致（表情包字号 `field.fontSize * scale` 再叠加 run 的 `em` 相对字号时尤其容易出现）。
- 注意：`getComputedStyle(el).fontSize` 仍返回设定的值，看不出被 clamp；必须量实际渲染尺寸或看截图/导出图。
- 规则：以后设置字体大小时，凡是目标字号可能低于最小字号的，**不要把 `font-size` 直接设得很小**，而是用 `transform: scale()` 控制视觉大小：
  1. 基准 `font-size` 取不小于最小字号的值（按「目标字号 ÷ k」反推，保证 ≥ 12px）；
  2. 用 `transform: scale(k)`（按需 `display: inline-block` 并设置 `transform-origin`）缩到目标视觉大小；
  3. `transform` 不改变布局尺寸：需要换行、占位或点击区域时相应调整容器宽高；
  4. 导出（html-to-image / canvas）走同一套渲染，避免预览与导出不一致。
- 复现/验证：Windows/Linux 上可在 Chrome/Edge「设置 → 外观 → 自定义字体 → 最小字号」临时设为 12px 复现（Mac 默认环境可能已触发）。用 `Range.getBoundingClientRect()` 量文字实际宽高，或截图/导出后目视对比（如 50% 行确实约为 100% 行的一半）。涉及字号设置、小号标签、表情包 `A-`/`A+` 与 run `em` 字号时，在最小字号 12px 下回归预览与导出。
