# 表情包工具（`src/tools/meme/`）

新子应用「表情包」：模板图片 + 自定义文字生成表情包。已验证一系列 DOM/React/富文本坑，改动此工具前先读本文。

## 1. 结构与布局

- 注册：`src/app/tools.tsx` → `{ id: 'meme', title: '表情包', path: '/meme', icon: <SmileOutlined />, load: () => import('@/tools/meme') }`
- 目录：
  - `index.tsx`：配置状态、导出、重置
  - `templates.ts`：模板定义（图片、尺寸、字段、默认文案/默认富文本样式/位置）
  - `defaults.ts`：默认配置、localStorage 载入与旧预设迁移
  - `types.ts`：`MemeTextField`、`MemeTextRun`、`MemeRichText`、`MemePositionValues`、`MemeConfig`
  - `richText.ts`：富文本规范化、样式范围应用、切片/去尾换行、相等比较
  - `runStyle.ts`：`getRunCssStyle`（fontSize 用 `em` 相对字段基础字号；bold false → 400，true/缺省继承基础 800）
  - `textStyle.ts`：`getMemeTextStyle(field, scale)`（绝对定位、百分比坐标/宽度、transform、字号/描边）
  - `components/TemplatePicker.tsx`：预览区域左侧的纵向模板选择列（缩略图用默认富文本样式渲染）
  - `components/MemePreview.tsx`：预览 + 内联编辑 + 字体工具栏 + 拖拽 + 右侧还原按钮
  - `components/ExportPanel.tsx`：右侧导出设置（无文字表单）
  - `components/GuidePanel.tsx`：左侧使用说明（保持原有指南列）
  - `styles.css`：预览、工具栏、模板选择、编辑/占位样式
- 布局要点：
  - 顶部工具栏在 `.meme-preview-toolbar`（固定 `min-height: 62px`，避免进入编辑时预览跳动）；非编辑状态显示提示文案，编辑状态两行：字体 chips + 字号/粗斜体下划线删除线按钮。
  - 预览区域（`.preview-area`）内：`.meme-workbench`（width 100%，无 max-width）flex row，左侧 `.meme-template-picker` 固定 152px 靠左，右侧 `.meme-workbench-preview` flex 1 且 `.meme-preview { max-width: 760px; margin: 0 auto }` 使预览图在剩余空间居中。
  - **还原按钮**（`UndoOutlined` 图标、`aria-label="恢复默认"`、`.meme-preview-reset`）位于 `.meme-preview-stage-row` 内、`.meme-preview-body`（包含 frame + caption）右侧，`align-items: flex-start` 顶部对齐；不在工具栏内。带 `Popconfirm` 确认，`disabled={isDefault}`。
  - 右侧 `ExportPanel` 宽 320px（`.form-panel.meme-export-panel`），仅导出设置；不要再把文字表单加回来（用户明确要求点击预览文字直接编辑）。
  - 1280 以下：全局规则隐藏最左 `.guide-panel`，但模板选择在 `.preview-area` 内，仍保持可见。

## 2. 模板资源与字段

- 图片：`src/assets/memes/你们立字据.webp`（1344×758，由 219KB JPEG 转 WebP q82 ≈ 36.5KB）。**可以使用中文文件名**（Vite/WXT 构建正常，已有中文头像先例），import 写法 `import img from '@/assets/memes/你们立字据.webp'`。
- 新增模板：在 `MEME_TEMPLATES` 添加 `{ id, name, description, image, width, height, fields: [...] }`；模板选择列自动出现，缩略图自动叠加 `defaultRuns ?? [{text: defaultText}]` 的默认文字样式。建议模板缩略图容器使用 16/9 `object-fit: cover`。
- 当前「你们立字据」默认配置（已按用户当前浏览器存储固化，改之前先确认）：
  - `upstairsSpeech` 楼上的人说的话：`x 76.79, y 11.38, width 24, fontSize 48, maxLength 20`，默认 `你们这些混蛋`
  - `upstairsName` 楼上人背部名称：`x 74.5, y 59, width 18, fontSize 42, rotation -6, maxLength 8`，默认 `产品经理`
  - `downstairsSpeech` 楼下的人说的话：`x 25.95, y 41.88, width 46, fontSize 64, maxLength 40, multiline: true`，`defaultText: '产品经理，快跳吧！\n我打赌你不敢跳'`，`defaultRuns: [{ text: '产品经理，快跳吧！\n' }, { text: '我打赌你不敢跳', fontSize: 0.7, bold: false }]`
  - `downstairsCrowdName` 楼下人群名称：`x 31.05, y 81.4, width 36, fontSize 40, fontWeight 800, color #111, strokeColor #fff, strokeWidth 12, maxLength 20`，默认 `设计、研发、运营、测试`
- `defaultText` 仍是纯文本（GuidePanel 展示/旧逻辑用），`defaultRuns?: MemeRichText` 才是带字体/字号/粗体等样式默认值的来源。`defaults.ts` 的 `getFieldDefaultRuns(field)` 统一提供 fallback；`isDefault` 用 `areRichTextEqual(normalizeRichText(runs), getFieldDefaultRuns(field))` + 位置相等判断，不能只比纯文本/是否含样式。

## 3. 数据模型与持久化（v1）

```ts
interface MemeTextRun {
  text: string;
  font?: string;       // CSS font-family
  fontSize?: number;   // 相对字段基础字号的倍数，1 省略；渲染为 em
  bold?: boolean;      // true=800, false=400, undefined=继承字段字重
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
}
type MemeRichText = MemeTextRun[];
type MemeTextValues = Record<string, MemeRichText>; // fieldId -> runs
interface MemePoint { x: number; y: number }        // 百分比中心点
interface MemeConfig {
  templateId: string;
  texts: Record<string, Record<string, MemeRichText>>;     // templateId -> fieldId -> runs
  positions: Record<string, Record<string, MemePoint>>;    // templateId -> fieldId -> point
}
```

- **STORAGE_KEY 保持 `memefun:meme:config:v1`**（用户明确要求就使用 v1，不要升 v2）。不要靠换 key 刷新默认值。
- 兼容旧版本存储：
  - 旧 value 是纯字符串或 `[{text,font}]` 数组 → `parseRuns` 解析；
  - `LEGACY_TEXT_DEFAULTS` / `LEGACY_POSITION_DEFAULTS`（liziju：文本旧预设 你们立字据/火神/一言为定！/楼下众人；位置旧默认 upstairsSpeech `{25,16}`、`{79,14}`）只在存储值恰好等于旧默认且无自定义样式时替换为当前模板默认；任何用户自定义文本/拖动位置/样式必须保留。
  - 若从用户真实 profile 提取最新存储来更新模板默认（`templates.ts` 的 x/y 与 `defaultRuns`），记得同步 `LEGACY_*` 映射以覆盖历史默认值。
- 持久化用 `usePersistConfig(STORAGE_KEY, config)`（防抖 400ms）；拖拽/提交编辑/重置都走 `setConfig`。

## 4. 内联编辑 + 拖拽（MemePreview）

- **点击 vs 拖拽**：所有可移动文字 `.meme-text.is-movable`（`pointer-events: auto; cursor: grab; touch-action: none; user-select: none`）。`pointerdown` 记录起点并 `setPointerCapture`；`pointermove` 位移 < 4px 视为点击；≥4px 开始拖拽（每次 move 调用 `onMoveField` 更新百分比坐标，x 用 canvasWidth，y 用 `canvasWidth * template.height / template.width` 换算，clamp 0..100，保留两位小数）。`pointerup` 若没移动 → `beginEdit(fieldId, clientX, clientY)`。
- **进入编辑**：
  - 状态 `editingId`、refs：`editRef`、`editingIdRef`、`editingOriginalRef`（Esc 取消还原）、`pendingCaretRef`、`savedRangeRef`。
  - 正在编辑的元素不是 React 受控 children：渲染 `<div key={`${id}:edit`} ref={editRef} contentEditable suppressContentEditableWarning data-placeholder="点击输入" />`，在 `useEffect([editingId])` 里用 `buildEditorFragment(runs)` 手动 `replaceChildren`、`focus()`，用 `document.caretRangeFromPoint(clientX, clientY)` 定位光标（失败则放到末尾）。**不要给 contentEditable 渲染 React children**，否则 selectionchange 引起的重渲染会覆盖用户输入或重置光标。
  - 编辑态与非编辑态必须用不同 `key`（`id:edit` vs `id`），否则 React 复用同一个 DOM 节点时会把旧的命令式文本节点和新的受控 spans 叠加，提交后文本会出现两份！
  - 点击画布空白（`target.closest('.meme-text')` 为空）时 `commitEditing()`；点击其他文字时 `beginEdit` 先提交旧字段；单行 Enter 提交，Esc 取消（还原 original runs）。blur 也提交。
- **读回 DOM → runs**（`readRunsFromElement`）：
  - 编辑 span 用 `data-font`、`data-font-size`、`data-bold`（`'1'`/`'0'`）、`data-italic`、`data-underline`、`data-strike` + 对应内联样式；解析时继承父级 style 并在 span 上覆盖；`buildEditorFragment` 与 `renderRuns` 都要与 `getRunCssStyle` 保持一致。
  - `BR` 视为 `\n`；`DIV`/`P`/`LI` 块级元素在边界处补 `\n`（Chrome 默认 Enter 会生成 `<div>...</div>`）。但**多行 Enter 现在主动 `preventDefault()` + `document.execCommand('insertLineBreak')`**：会生成纯文本 `\n` 节点且光标/后续输入正确；不要用默认 Enter，也不要用手工插入 `'\n'` 文本节点（Chrome 在 CDP/输入时可能把内容插到尾部换行之前导致丢行）。
  - 提交时：单行把 `\n+` 替换为空格；多行 `trimRichTextEndNewlines`；`normalizeRichText` → `sliceRichText(maxLength)` → 再 normalize → 全是空白则设为 `[]`（占位状态）。注意 contentEditable 空元素可能含浏览器注入的 `<br>`，空白归零后不会误存空格。
  - 粘贴：`onPaste` preventDefault，仅取 `text/plain`（单行把换行转空格），通过 `insertTextAtSelection` 手动插入并在光标后继续。
- **富文本样式应用（不要用 Range.extractContents）**：
  - 早期用 `extractContents` 包 span，勾选「默认」清除字体时会因为 Range 仍在旧 `span[data-font]` 内而把文字插回旧字体 span，清除失败。现方案：
    1. `getSelectionOffsets(el, range)` 用 Range.toString 字符偏移（`selectNodeContents(el)` + `setEnd`）得到 `[start,end)`——与 DOM 文本节点一致；
    2. `readRunsFromElement(el)` → `normalizeRichText` → `applyStyleToRange(runs, start, end, updater)`；
    3. `el.replaceChildren(buildEditorFragment(nextRuns))` 重建编辑 DOM；`setSelectionByOffsets(el,start,end)` 恢复选区；更新 `activeStyle`。
  - 字体 chips、`A-`/`A+`（步进 0.1，范围 0.5–3，`fontSize===1` 省略）、B/I/U/S 都复用 `applyStyleChange`。
  - **小字号与 Mac 最小字号**：run 的 `fontSize` 是 `em` 相对字段基础字号，而字段基础字号已是 `field.fontSize * scale`（预览 scale≈0.5x），0.5em 时很容易跌破浏览器最小字号（Mac/中文环境常见 12px），Chrome 会把文字强行放大渲染，且 `getComputedStyle().fontSize` 看不出来。以后凡是设置可能过小的字体大小，不要直接把 `font-size` 设得很小，要用 `transform: scale()` 控制视觉大小（基准字号 ≥ 最小字号，按「目标字号 ÷ k」反推）。详见 `references/ui-and-compliance.md` 第 6 节。
  - `selectionchange` 监听（仅当选区在编辑元素内）：保存 `savedRangeRef`、根据光标起点所在 run 计算 `activeStyle`（`getRunStyleAtOffset`），并 `hasSelection = !range.collapsed`。**没有非折叠选区时工具栏按钮全部 disabled**（`controlsDisabled`），提示文案「先拖选文字再设置样式」。
  - 工具栏按钮必须 `onMouseDown={(e) => e.preventDefault()}`（`keepSelection`），否则点击按钮会抢焦点/清选区并触发 blur 提前提交；onClick 里 `el.focus({ preventScroll: true })` 后用 `savedRangeRef` 或当前选区应用。
  - `activeStyle.bold` 默认 `true`（基础字重 800 ≥ 600；`getBaseBold`）；点击 B 会把该范围设为 `bold:false`（font-weight 400），再点设回 `true`（800）。underline+strike 同时存在时合并成 `textDecorationLine: 'underline line-through'`。
- **占位文字（空白字段）**：
  - 非编辑且 `plain.trim()===''` 时渲染 `.meme-text.is-placeholder` 灰色文字「点击输入」+ 虚线框；点击进入编辑时编辑元素为空，用 CSS `.meme-text.is-editing:empty::before { content: attr(data-placeholder); }` 显示占位。
  - 导出时通过 `node.classList.add('is-exporting')` 隐藏 `.is-placeholder`（CSS `.meme-canvas.is-exporting .meme-text.is-placeholder { display: none; }`）；导出完成后移除 class。测试时必须清空一个字段并提交后导出，检查导出图该位置无「点击输入」。
  - 注意 `.meme-text.is-movable.is-editing` 覆盖 hover/placeholder 样式（优先级要写 `.is-movable.is-editing` 与 `.is-movable.is-editing:hover`）；`z-index:2`、`background: rgba(255,255,255,.94)`、绿色 `outline`、`caret-color`、`touch-action:auto`、`user-select:text`。
- **楼下人群名称描边与选区**：
  - 该字段基础样式带 `WebkitTextStroke`（白描边 12px 按 scale）与 `paintOrder: 'stroke fill'`。编辑选中时白色描边会盖住蓝色选区高亮，导致“选中样式不对”。修复：在 `.meme-text.is-movable.is-editing` 上强制 `paint-order: normal !important; -webkit-text-stroke: 0 !important;`（非编辑/导出时恢复描边）。验证：选中「研发、运营」等片段截图应看到清晰的蓝色高亮 + 黑字；提交/导出后仍为白描边效果。
- **还原按钮**：
  - `UndoOutlined` 图标按钮在预览图右侧顶部对齐；`Popconfirm` 标题「恢复当前模板的预设文案、样式和位置？」`okText="恢复" cancelText="取消" onConfirm={onReset} disabled={isDefault}`；按钮 `aria-label="恢复默认"`、`title="恢复默认文案、样式与位置"`、`disabled={isDefault}`。
  - `resetTemplate` 同时重置 `texts` 与 `positions` 为 `getDefaultTexts/getDefaultPositions`；`isDefault` 用富文本相等 + 位置默认判断。测试注意 Playwright 点击 popconfirm 确认按钮可能报 `outside of the viewport`（见 `playwright-dev-harness.md`），用 `.ant-popover:visible .ant-btn-primary` + `{ force: true }`；同时用 `page.evaluate(el => el.click())` 确认 JS 逻辑。
- **导出**：见 `references/export-checks.md` 第 3 节；`imageOnly` 导出面板只显示图片格式，不使用滚动视频导出。

## 5. 表情包验收脚本要点

1. 全新 profile 打开 `#/meme`，等 `.meme-canvas` + ~1s 让 ResizeObserver 计算 scale（初始 scale=0 时文字不渲染是正常的）。
2. 检查默认 4 个 `.meme-canvas .meme-text`：文案、`left/top` 百分比、`innerHTML`（第二行应为 `font-size: 0.7em; font-weight: 400;`）。
3. 检查 `.form-panel input.ant-input, .form-panel textarea` 数量为 0；右侧只有导出设置；模板选择 `.meme-template-picker` 在 `.preview-area` 内最左侧（x ≈ previewArea.x + 28），预览图在其右侧居中。
4. 点击 `downstairsCrowdName` 对应文字 → 选区 → 截图确认高亮不被白描边遮挡。
5. 编辑 upstairs：`Ctrl+A` + `insertText` 改文案；拖选部分文字，点字体/字号/BIUS，校验 `.meme-text.is-editing` innerHTML 与 localStorage runs；点画布空白提交（`page.locator('.meme-canvas').click({ position: { x: 8, y: 8 } })`）后确认预览 DOM 无重复文本。
6. 多行字段：光标移到末尾 `Enter` + `insertText('第三行')` → 提交后 runs 文本包含 `\n第三行`。
7. 拖拽另一个文字：`mouse.move/down/move(steps)/up` 位移 > 4px → `left/top` 改变且不进入编辑；点击（无位移）→ 进入编辑。
8. 清空字段 → 显示占位「点击输入」→ 点击占位可重新输入；保持一个占位导出 PNG，确认导出图不含占位。
9. 导出：首次需勾选协议；用 PIL 检查尺寸并缩放到 1344×758 目视检查文字位置/字体/白描边/无占位/无选中绿框。
10. 刷新页面校验持久化；点还原图标按钮 + Popconfirm 恢复默认，按钮重新置灰。
11. 不同宽度（1440 / 1100 / 1920）截图确认：模板列靠预览区左侧、预览图居中、还原按钮位于预览图右侧顶部对齐且不越出 `.preview-area`/不压到右侧面板。
