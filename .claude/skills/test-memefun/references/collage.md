# 宫格拼图（`#/collage`）

把 1–9 张图片拼成宫格大图或长图的 WYSIWYG 工具（无左侧 guide 列：`.collage-workbench` + `.form-panel.collage-settings`）。主题色为醒图风格的亮青柠绿 `#bbf549`：填充（模式选中标签、主按钮、滑块轨道、拖影边框）用 `#bbf549`，悬停 / 按下 `#a9e434` / `#92cc26`，浅底文字与图标用深绿 `#3f6212`，青柠底上的文字用深墨色 `#14210a`，边框 / 选中描边 `#9bd926`；入口卡片图标 `.tool-card-icon.is-collage` 为 `#4d7c0f` on `#ecfccb`。AntD `ConfigProvider`（`index.tsx`）除 `colorPrimary/colorPrimaryHover/colorPrimaryActive/colorTextLightSolid` 外，必须给 `components.Button` 设 `primaryColor: #14210a`（主按钮深色文字，antd v6 不认全局 `colorTextLightSolid` 来改主按钮）以及与 `defaultHoverColor/defaultHoverBorderColor/defaultActiveColor/defaultActiveBorderColor` 深绿 / `#9bd926`（否则默认按钮悬停变成浅青柠字看不清），并在 `styles.css` 里加 `.collage-theme .ant-btn-primary` 深字兜底。

布局系统按成熟参考 App 重做（参考分析与实测记录：`C:/Users/ROG/AppData/Local/Temp/memefun-debug/collage-ref/notes.md`）：顶部只保留「拼图 / 长图拼接」两个模式（**「模板」Tab 暂不做**），拼图模式支持 8 种画布比例与按图片数量分组的 158 个模板（归一化坐标，跨比例拉伸），并支持单图替换 / 旋转 90° / 水平翻转 / 垂直翻转、格子内拖动平移、跨格拖动交换（拼图与长图拼接都支持）。

## 文件

| 文件 | 说明 |
| --- | --- |
| `src/tools/collage/templates.ts` | 模板类型（`rect` / `poly` / `heart`）、`HEART_PATH_DATA`（A 圆润 / B 瘦长心形，100×100 路径）、构建辅助 `R/P/H/G/B/C`、158 个模板（`2-1` … `9-20`）、`SINGLE_TEMPLATE`、`getTemplatesForCount`、`resolveTemplate`、`MIN_COLLAGE_IMAGES = 2` |
| `src/tools/collage/render.ts` | `buildCellGeometries`（margin/gap/radius → Path2D + bbox）、`drawCollage`、`hitTestCollage`、`getCollageOutputSize`、`renderCollage`；`drawImageTransformed`（旋转 / 翻转 / 平移，未裁剪时由调用方 clip）；`getOrientedSize`、`getPanSlack`、`screenDeltaToImageLocal`；长图：`computeStitchLayout`、`drawStitch`、`hitTestStitch`、`renderStitch`；`buildExportFileName(format, mode)`、`downloadBlob` |
| `src/tools/collage/resize.ts` | 分割线调整：`isResizableTemplate`（全矩形且互不重叠、≥2 格）、`applyCustomCells`、`getDividerLines`、`hitTestDivider`、`getLineDeltaBounds`、`applyLineDelta`、`roundCoord`、`MIN_CELL_SIZE = 0.04`、`MIN_LINE_GAP = 0.02` |
| `src/tools/collage/defaults.ts` | `RATIO_OPTIONS`（顺序 3:4 / 1:1 / 9:16 / 2:3 / 1:2 / 4:3 / 3:2 / 16:9）、`RESOLUTION_OPTIONS`、`BACKGROUND_PRESETS`、`DEFAULT_SETTINGS`、`isDefaultSettings`、`getRatio`、`loadCollageSettings`（含 `parseCustomCells` 校验）；持久化键 `memefun:collage:settings:v2` |
| `src/tools/collage/types.ts` | `CollageImage`（含 `seq` 创建序号、`rotation: 0/90/180/270`、`flipX`、`flipY`、`panX`、`panY`）、`CollageSettings`、`CanvasRatio`、`CollageMode`、`StitchDirection`、`MAX_COLLAGE_IMAGES = 9`、`isImageAdjusted`、`resetImageAdjustments` |
| `src/tools/collage/imageFile.ts` | 解码图片，成功时保留 object URL 给缩略图（移除 / 清空 / 替换 / 卸载时 revoke） |
| `src/tools/collage/index.tsx` | 单一历史状态 `CollageState { images, settings }`（`useConfigHistory`，limit 40，`onLiveStatesChange` 回收 object URL）；图片列表（带各自变换状态）、添加 / 替换 / 移除 / 清空 / 排序、选中按图片 id（`selectedId` → 推导 `selectedIndex`）、旋转 / 翻转 / 平移提交（`panImage`）/ 交换、`resetImage`（单图重置）/ `resetAll`（全局重置）、`canReset`、`resizeCells`（提交 `customCells` + `templateId`）、导出、设置持久化；`template = applyCustomCells(baseTemplate, settings.customCells, settings.templateId)` |
| `src/tools/collage/components/CollageWorkbench.tsx` | 标题栏（清空 / 重置 / 添加图片）、空状态 dropzone、Canvas 预览（DPR ≤ 2）、画布指针交互（pointerdown 调 `onGestureStart` 封口撤销合并窗口；分割线悬停 / 拖动调整格子 → 选中 / 格内平移（本地 `livePan` 实时预览，松开时 `onPanCommit` 提交一次）/ 跨格交换 + 拖拽幽灵图）、底部单图微调工具条、拖入 / 加载浮层 |
| `src/tools/collage/components/SettingsPanel.tsx` | 模式切换（Segmented）、缩略图（dnd-kit 排序 + 点击选中）、比例选择（括号比例图标）、模板线框网格（SVG）、布局区标题栏右侧 `.collage-section-tools`（已调整时显示 `.collage-reset-split`「重置分割」按钮 + `N / M` 计数标签）与底部提示文案、样式滑块 / 色板 / 图片适应、拼接方向、导出设置与底部导出按钮 |
| `src/i18n/en/collage.ts` | 英文文案（已在 `src/i18n/en/index.ts` 合并）；工具标题 / 描述在 `src/app/tools.tsx` + `src/i18n/en/app.ts` |

## 模式与比例

- `settings.mode`：`'collage'`（拼图，默认）/ `'stitch'`（长图拼接）。切换模式会清空选中格。
- 拼图画布比例来自 `settings.ratioId`（`CanvasRatio { width, height }`），只影响画布宽高与模板拉伸，不改变模板拓扑；输出长边 = `settings.resolution`（1080 / 1440 / 2048 / 2880，默认 1440），另一边按比例四舍五入：
  - 3:4 @1440 → 1080×1440；1:1 → 1440×1440；9:16 → 810×1440；2:3 → 960×1440；16:9 → 1440×810；9:16 @1080 → 608×1080。
- 模板缩略图 SVG `viewBox="0 0 100 (100*h/w)"`，容器 `aspect-ratio = ratio.width / ratio.height`；格子顺序 = 图片顺序（`cells[i]` 对应 `images[i]`）。

## 模板清单（158 个）

| 数量 | 模板数 | id 范围 | 说明（#1 为默认） |
| --- | --- | --- | --- |
| 1 | — | 仅 `SINGLE_TEMPLATE`（`single`） | 直接铺满画布；`SettingsPanel` 只显示「至少再添加 1 张」提示，无模板网格 |
| 2 | 10 | `2-1` … `2-10` | #1 圆润双爱心（A）、#2 瘦长双爱心（B）、#3 上小下大留白、#4 底图 + 居中竖框、#5 上下对半、#6 左右对半、#7 左 60、#8 上 60、#9 左 40、#10 上 40 |
| 3 | 13 | `3-1` … `3-13` | #1 左大 + 右侧两小叠加（右边缘留白）、#2 底图铺满 + 居中上下两小图、#3 上下对半 + 中央叠加方块、#4 三行、#5 三列、#6 上 2/3 下二、#7 左一右二、#8 左二右一、#9 上一下二、#10 上二下一、#11 左一右二(1/3+2/3)、#12 0.2/0.58/0.22 窄宽窄、#13 左 0.3 + 右二 |
| 4 | 24 | `4-1` … `4-24` | #1 风车 X 四边形（白色斜带）、#2 顶部三小 + 下大、#3 三条带 + 居中胶囊叠加、#4 底图 + 顶部三小、#5 上下对半 + 居中竖条分成两格、#6 2×2、#7 四行、#8 四列、#9 左一右三、#10 左三右一、#11–#24 错位 / 三带 / 四格不等分等 |
| 5 | 26 | `5-1` … `5-26` | #1 2×2 + 中央竖框叠加、#2 底图铺满 + 居中偏上 2×2 四小格、#3 五行、#4 五列、#5/#6 左右 2+3 / 3+2、#7 上四下一、#8 左四右一、#9/#25 五格拼贴、其余两带 / 三列 / 三带组合 |
| 6 | 22 | `6-1` … `6-22` | #1 2 列 × 3 行；其余错落分格 / 多带组合 |
| 7 | 23 | `7-1` … `7-23` | #1 上四下三（实测）；#4 三列 25/50/25（图 1 在中间大格，实测）；#9 左半 2×2（图 4–7）+ 右半三行（图 1–3，实测，与线框猜测不同） |
| 8 | 20 | `8-1` … `8-20` | #1 2 列 × 4 行（实测）；#8 左右两半错落（实测：左 0–38.7%/38.7–77.3% + 底部 y 77.3–100% x=25% 二分；右顶部 0–22.4% x=75% 二分 + 22.4–61.5%/61.5–100%）；#9 三条带 y 0–24.9%/25.2–74.9%/75.1–100%（实测，图序见下） |
| 9 | 20 | `9-1` … `9-20` | #1 上大（图 1，y 0–50%）+ 下方 2 行 × 4 列（图 2–5 / 6–9，实测）；其余为 3 列 / 多带组合 |

实测关键坐标（与参考图一致，归一化）：

- **2-1 爱心 A**：图 1 bbox `x .084–.643, y .190–.597`；图 2 `x .532–.917, y .521–.801`；白底。
- **2-2 爱心 B**：图 1 `x .071–.649, y .197–.755`；图 2 `x .622–.935, y .535–.833`。
- **2-3**：图 1（下大）`y .449–1` 全宽；图 2（上小）`x .295–.702, y .085–.356`。
- **2-4**：图 1 全画布；图 2 `x .252–.748, y .160–.837`。
- **3-1**：主图 `x 0–.749` 全高；小图 `x .500–.817`，上 `y .162–.479`、下 `y .518–.835`。
- **3-2**：底图全画布；小图 `x .297–.703`，上 `y .144–.460`、下 `y .539–.855`（小图之间的空隙露出的是底图，不是白色）。
- **3-3**：上下对半 `y=0.5`；中央 `x .228–.772, y .274–.726`。
- **4-1 风车 X**（图 1 右上 / 图 2 左上 / 图 3 右下 / 图 4 左下）：E `(80.44,0)(100,0)(100,76.77)(51.91,49.07)`；N `(0,0)(76.09,0)(48.79,47.27)(0,19.17)`；S `(100,81.15)(100,100)(22.31,100)(50,52.36)`；W `(0,23.56)(46.90,50.56)(18.35,100)(0,100)`；白底。
- **4-2 / 4-4 顶部三小格**：`[.124–.349] [.388–.615] [.654–.879] × y .115–.386`；4-2 下方大格 `y .462–1`（图 1 在下，图 2–4 在上）；4-4 底图全画布。
- **4-3**：三条带各 1/3；图 4 胶囊 `x .229–.771, y .392–.609`。
- **4-5**：图 1 `y 0–.496`、图 2 `y .496–1`；竖条 `x .316–.679`，图 3 `y .153–.476`、图 4 `y .478–.839`。
- **5-1**：2×2 图 1–4；图 5 中央 `x .321–.682, y .274–.726`。
- **5-2**：图 1 全画布；2×2 小格：左列 `x .288–.481`、右列 `x .524–.716`；上行 `y .190–.384`、下行 `y .424–.619`（整体水平居中、垂直偏上）。
- **7-4**：左列 `x 0–.25` 上下对半；中列 `x .25–.75` 分 `0–.25 / .25–.75 / .75–1`；右列 `x .75–1` 上下对半；图 1 在中央大格。
- **7-9**：左半 2×2（左上=图 4、右上=图 5、左下=图 6、右下=图 7）；右半三行（上=图 1、中=图 2、下=图 3）。
- **8-8**：左半 x 50%：图 1 `y 0–.387`、图 2 `y .387–.773`、底排 `y .773–1` 在 x=25% 二分（图 5 / 图 6）；右半：顶排 `y 0–.224` 在 x=75% 二分（图 7 / 图 8）、图 3 `y .224–.615`、图 4 `y .615–1`。
- **8-9**：顶带 `y 0–.249`：图 3 `x 0–.5`、图 7 `.5–.75`、图 8 `.75–1`；中带 `y .249–.751`：图 1 `0–.5`、图 2 `.5–1`；底带 `y .751–1`：图 5 `0–.25`、图 6 `.25–.5`、图 4 `.5–1`。
- **9-1**：图 1 `y 0–.5` 全宽；`y .5–.75` 图 2/3/4/5 各 25%；`y .75–1` 图 6/7/8/9 各 25%。
- 其余模板坐标来自参考 App 布局面板线框量测（已把 1/3、1/2、1/4、1/5 等明显设计值规整），与真实模板可能有 ±1–2% 偏差；`collage-ref/notes.md` 有全部 # 号对应的线框量测。

模板编写约定（`templates.ts`）：

- `tpl(count, index, cells)` 生成 id `${count}-${index}`；`cells.length` 必须等于 count。
- `G(cols, rows)` 行优先；`B([yEnd, xs[]], …)` 水平带；`C([xEnd, ys[]], …)` 垂直列（**都从 0 开始累积**，非 0 起点要手写 `R(...)`，曾因此写出 5-16 重叠 bug）；`R/P/H` 分别为矩形 / 多边形 / 爱心。
- 绘制顺序 = `cells` 数组顺序，叠加模板把底图放在第 0 格、叠加格放在后面即可（数组顺序本身保证底图先画）。
- 可用 `node .../collage-ref/validate-templates.mjs`（Node 24 直接 import `.ts`）校验数量、id、越界、覆盖率与重叠。

## 绘制口径

- `buildCellGeometries(template, width, height, { gap, margin, radius })` 生成每个格子的 `Path2D` 与 bbox（像素）：
  - `margin`（0–10%，短边百分比）：把整个布局缩放进画布内缩区（`mapX/mapY`），对矩形、多边形、爱心统一生效。
  - `gap`（0–8%，短边百分比）：只对矩形格子的内部边各内缩 `gap/2`（贴画布边不缩）；多边形 / 爱心不受影响。默认 0 → 参考模板无间隙。
  - `radius`（0–50%，格子短边百分比）：只作用于矩形格子（`arcTo` 圆角矩形）；默认 0。
  - 爱心：`HEART_PATH_DATA[heart]`（100×100）通过 `Path2D.addPath(base, new DOMMatrix([w/100,0,0,h/100,x,y]))` 拉伸进格子 bbox。
  - 多边形：顶点映射成画布像素并闭合。
- 图片变换：`drawImageTransformed(ctx, image, x, y, w, h, fit)` 在已 clip 的上下文里 `translate(中心) → rotate(rotation) → scale(flipX?-1:1, flipY?-1:1)`，再用旋转后的本地盒子（90°/270° 时宽高互换）绘制：
  - `cover`：`scale = max(boxW/iw, boxH/ih)`，`slack = drawn - box`；绘制偏移 = `(panX/2) * slackX`、`(panY/2) * slackY`（`panX/panY ∈ [-1,1]`，0 居中）。
  - `contain`：等比缩放居中，无平移（slack = 0）。
- 格子命中：`hitTestCollage` 反向遍历（后画的叠加格优先），用共享 1×1 canvas 的 `isPointInPath(path, x, y)`；长图用 `hitTestStitch`（按 layout 坐标归一化后判断矩形）。
- 选中 / 拖放高亮：`selectedIndex` 画白底 + 青柠色实线（`selectionColor = #9bd926`，`CollageWorkbench.SELECTION_COLOR`；线宽 `max(1.5, min(w,h) * SELECTION_LINE_RATIO)`，`SELECTION_LINE_RATIO = 0.0065`，白色底纹宽度为 2×），**描边先 `ctx.clip(geometry.path)` 裁到格子内部**形成内描边：四边可见宽度一致（青柠 L/2 + 白色 L/2，预览 584 CSS / DPR 2 下约 1.9 + 1.9 CSS px），贴着画布边缘的格子不会再被裁掉一半而显得更细，也不会压到相邻格子；`dropTargetIndex` 虚线同样裁剪；导出时不传，不影响导出图。
- 分割线手柄（预览高亮）：`highlightDivider` 不再画整条细线，而是在每条可拖交互区间中心画一个比选中边框更宽的青柠色圆角药丸手柄（`DIVIDER_HANDLE_THICKNESS = 0.022`（画布短边比例，`render.ts` 导出给 Workbench 计算命中区），长度 = 区间长 × 0.5，夹在 0.1–0.36 归一化之间；填充 `selectionColor` + 阴影 + 0.72 白描边），多条 disjoint 区间各画一枚；命中容差 `slopCss = max(9, cssShort * 0.022 / 2 + 4)` CSS px。
- 预览：`stageSize` 减 `STAGE_PADDING * 2 = 44`，以画布逻辑比例（拼图 = `ratio.width/height`，长图 = `layout.width/height`）适配；canvas 像素 = CSS × min(dpr, 2)。长图很窄/很宽时按比例缩成细长条（与参考一致）。舞台 `.collage-stage` 为深灰底 `#1a1a1a`（参考 App 画布周围实测 rgb(26,26,26)，非纯黑；无棋盘格），`.collage-canvas` 直角显示（`border-radius: 0`，与导出一致）+ `0 0 0 1px rgba(255,255,255,.16)` 浅色描边与深色投影；加载浮层改为深灰半透明 `rgba(26,26,26,.62)` + 浅色文字。预览卡片 `.collage-workbench` 仍是 14px 圆角（只裁卡片，不裁 canvas）。

## 分割线调整（非叠放模板的格子尺寸）

参考 App 的「智能模式」：除叠放 / 爱心 / 风车 X 以外的模板都可以拖动内部分割线调整行高、列宽。

- **可调整范围**：`isResizableTemplate` = 至少 2 个格子、全部为 `rect`、两两不重叠（允许贴边）。因此排除：叠加类 `2-4`、`3-1`、`3-2`、`3-3`、`4-3`、`4-4`、`4-5`、`5-1`、`5-2`，爱心 `2-1` / `2-2`，风车 X `4-1`，以及单图 `SINGLE_TEMPLATE`。带留白的 `2-3`、`4-2` 仍可调整。其余 146 个模板都支持。
- **分割线模型（`resize.ts`）**：
  - 把所有格子的内部边界坐标（0 < x,y < 1）按 4 位小数归并成「横向线 y」「纵向线 x」；同一坐标上的所有格子边属于同一条线（错位布局里被其他大格隔开的同 y / 同 x 边也归为同一条线，所以左右两列同一高度的行高会一起变化）。
  - 每条线另有 `intervals`：把贴在这条线上的格子边的区间合并（只合并相交 / 相接，跨空隙保留多段）。命中检测 `hitTestDivider` 只在 `intervals` 范围内生效（例如 7-1 上四下三的 x=0.25 竖线只覆盖上排，下半部分指针不会命中；9-15 的 y=0.22 只在左右两列边缘命中，中间整高格不命中），高亮也只画这些区间。拖动任一区间都会移动整条线。
  - **拖动效果 `applyLineDelta`**：横向线 y 移动 δ → 所有 bottom≈y 的格子（线上方）高度 += δ，所有 top≈y 的格子（线下方）y += δ、高度 −= δ；纵向线 x 同理（right≈x 的格子宽度 += δ；left≈x 的格子 x += δ、宽度 −= δ）。所以同一行的格子高度同步变化、同一列的格子宽度同步变化 ✓；单列纵向布局没有内部竖线 → 只能改高度，单行横向布局只能改宽度。
  - **夹紧 `getLineDeltaBounds`**：相邻分割线（含画布 0 / 1 边）至少保留 `MIN_LINE_GAP = 0.02`；线上方 / 左方与下方 / 右方的格子至少保留 `MIN_CELL_SIZE = 0.04`（按画布归一化尺寸）。两方向约束取交集，若初始模板有更小间距（4-2 的小格间隙 0.039 > 0.02，安全）也不会出现负范围。
  - 更新后的坐标四舍五入到 4 位小数（`roundCoord`），保证共享边继续精确对齐。
- **画布交互（`CollageWorkbench`）**：
  - 命中半径 `DIVIDER_HIT_SLOP = 8` CSS px，换算成归一化容差 `tolX/tolY = slop * (canvasPx/CSSpx) / innerSizePx`；归一化坐标考虑外边距 `marginPx = margin/100 * min(W,H)`（`innerW/innerH`）。
  - pointerdown 时先做分割线命中（优先于选中 / 平移 / 交换）；命中后进入 `resizeSessionRef`（记录起始 cells、线坐标、归一化/CSS 比例、δ 范围），实时 `onResizeCells(applyLineDelta(startCells, ...))`；pointerup 提交（状态已实时写入），pointercancel 回滚到 startCells。拖出范围时通过 `Math.min/max` 夹紧，鼠标继续移动不累积误差。
  - 悬停：无拖拽会话时 pointermove 更新 `hoverDivider`，画布加 `.is-resize-v`（`cursor: col-resize`）或 `.is-resize-h`（`row-resize`）；离开画布 / 按下后清除；切模板 / 模式时 useEffect 重置。`drawCollage` 的 `highlightDivider` 在每个 `intervals` 区间中心画宽药丸手柄（见上一条），不再画整条细线。
  - 文件拖入、图片选中、格内平移、拖拽交换逻辑保持不变；分割线命中时不会触发选中 / 平移。
- **持久化与重置**：`settings.customCells: CustomCellRect[] | null`（`[x, y, w, h]` 归一化）与 `settings.templateId` 绑定；`resizeCells` 同时写入 `templateId = template.id` 与四舍五入后的 cells；`applyCustomCells` 仅在 `template.id === templateId`、base 可调整、cell 数量一致时生效（数量变化回退模板时自动忽略，恢复数量后若 templateId 匹配会重新生效）。`loadCollageSettings` 用 `parseCustomCells` 逐项校验（2–9 项、4 个数、x/y ≥ -1e-4、w/h > 0.001、x+w / y+h ≤ 1.0002）。切换模板（点击模板 chip 时传 `customCells: null`）、再次点击当前模板、点击「重置分割」按钮都会恢复模板默认几何；切换比例保留归一化自定义几何；刷新后保留。`SettingsPanel` 布局区标题行 `.panel-section-head` 右侧为 `.collage-section-tools`：已调整时显示 `.collage-reset-split`「重置分割」按钮（在 `N / M` 计数标签左侧；初版放在底部 `.collage-layout-foot` 提示文案右侧会挤压文案换行，已移到标题行）；底部 `.collage-layout-foot` 只显示说明文案：可调整模板为「拖动格子之间的分割线可调整行高 / 列宽…」，已调整时改为「已调整格子尺寸…」，不可调整模板显示「当前模板包含叠加、爱心或风车格子，不支持调整格子尺寸。」。

## 长图拼接

- `computeStitchLayout(images, direction)`：
  - 纵向：`commonWidth = max(旋转后各图 width)`；每格高度 = `commonWidth * h / w`；自上而下无缝累加。
  - 横向：`commonHeight = max(旋转后各图 height)`；每格宽度 = `commonHeight * w / h`；自左向右无缝累加。
  - 上限：`MAX_STITCH_EDGE = 16384`、`MAX_STITCH_PIXELS = 36_000_000`，超出时整体等比缩小（`scale = min(1, 16384/total, sqrt(36e6/(common*total)))`）。
  - 每段用 `cover` 绘制（段宽高比与旋转后原图一致 → 实际为完整等比显示，不裁剪），因此没有平移溢出（`getPanSlack` 始终 0）。
- 测试数据（`collage-src/`）：`img1..9.png` 为纯色（1 红 `#e63946`、2 青绿 `#2a9d8f`、3 蓝 `#457b9d` 且 200×600 竖图、4 橙 `#f4a261`、5 紫 `#9b5de5`、6 青 `#00bbf9`、7 粉 `#f15bb5`、8 黄 `#fee440`、9 绿 `#8ac926`；除 img3 外均 600×200）；`asym-quad.png` 为 600×600 四象限图（TL 红 / TR 蓝 / BL 绿 / BR 黄），用于验证爱心坐标、旋转 / 翻转 / 平移与拖拽。
- 例：`[asym(600×600), img1(600×200), img3(200×600)]` → 纵向 `600 × 2600`（600 + 200 + 1800），横向 `2600 × 600`（600 + 1800 + 200）。

## 单图微调与拖动交互

- 选中：pointerdown 命中格子即 `onSelect(index)`（父组件存成 `selectedId`，`selectedIndex` 由 id 推导，排序 / 交换 / 撤销后选中跟随同一张图片；图片不存在时自动清除）；点击空白处 / Esc / 再次点击已选中的缩略图（`.collage-thumb-select`）取消。选中格在画布上高亮描边，缩略图加 `.is-selected`，底部浮出 `.collage-cell-toolbar`（AnimatePresence，退出动画约 0.4s，测试里等待 detached 再断言）。
- 工具条（5 项，`.collage-cell-tool`）：
  - 替换图片 → 触发隐藏 input（`replaceTargetRef`），选中单文件解码后替换同一 id，保留位置、重置旋转 / 翻转 / 平移；旧 URL 不立即 revoke（可能在撤销栈里，由历史 live-states 回收统一释放；当前状态不再引用时当次即释放），toast「已替换第 N 张图片」。
  - 旋转（`RotateRightOutlined`，aria-label「顺时针旋转 90°」）：`rotation = (rotation + 90) % 360`。
  - 水平翻转 / 垂直翻转（自绘 `FlipIcon`，垂直方向旋转 90°）：切换 `flipX` / `flipY`，激活时 `aria-pressed=true` + `.is-active`。
  - 重置（`.collage-cell-reset`，`UndoOutlined`，title「恢复默认位置、旋转和翻转」）：只把选中图片的 `panX/panY/rotation/flipX/flipY` 还原默认；该图没有调整时 `disabled`（`:disabled` 灰色、无 hover）。英文 `Reset` / `Restore default position, rotation and flips`。
  - 滤镜、调节暂不做；撤销 / 重做见下方「撤销 / 重做」。
- 指针手势状态机（`CollageWorkbench` 的 `dragSessionRef`，Pointer Capture + `touch-action: none`）：
  1. 按下：选中格子；记录 `panStart`（当前 `panX/panY`）、当前格子的 `getPanSlack`（拼图 cover 有溢出时 > 0；长图恒 0）、旋转 / 翻转快照、canvas/CSS 比例。
  2. 移动超过 5px：若指针已进入其他格子 → 直接进入 `swap`；否则进入 `pan`。`pan` 中把 CSS 位移换算成 canvas 位移，用 `screenDeltaToImageLocal` 反旋转 / 反翻转得到图片本地位移，`pan = clamp(panStart + localDelta / (slack / 2), -1, 1)` 写入本地 `livePan` 状态（不改全局状态、不写历史），预览用 `renderImages`（把 `livePan` 叠加到 `images` 上）绘制。
  3. `pan` 中指针移出到别的格子 → **丢弃临时 pan 预览（`discardLivePan`，`setLivePan(null)`）**，再进入 `swap`：显示跟手幽灵图 `.collage-drag-ghost`、目标格虚线高亮。
  4. `swap` 中回到原格子 → 回到 `pan`；移出画布 → 目标为 null。
  5. 松开：若在 `swap` 且有不同目标格 → `onSwap(from, to)` 交换两张图片（图片对象带各自的 rotation / flip / pan 一起移动），父组件 `swapImages` 把 `selectedId` 设为被拖动图片的 id（选中跟随图片落到新格子）；若在 `pan` 且最终 pan 与 `panStart` 不同 → `onPanCommit(index, panX, panY)` 提交一次（`coalesce:false`，一次拖动 = 一步撤销）；否则丢弃 `livePan`。pointercancel 不提交。
  - 注意：拖拽交换时先经过 `pan` 会短暂平移图片，切到 `swap` 时必须丢弃临时 pan（否则交换后的图片带着意外偏移，且测试象限像素会偏）；因为 pan 只是本地预览，交换拖动不会产生多余的撤销步。
- 长图拼接同样使用这套手势：格内无溢出（不平移），拖到其他格子即交换。
- 缩略图排序（dnd-kit）：`reorderImages` 只重排 `images`；选中按 id 自动跟随，无需再修正下标。
- **重置**（不会移除图片）：
  - 单图：工具条「重置」只清该图的平移 / 旋转 / 翻转。
  - 全局：工作台顶栏动作区 `.collage-reset-all`（「清空 / 重置 / 添加图片」顺序，无图片时不显示），Popconfirm「重置为默认设置？/ 图片顺序、位置、旋转、翻转、格子分割以及比例、布局、样式和导出设置都会恢复默认；图片会保留。」确认后：`images` 按 `seq` 升序恢复添加顺序并 `resetImageAdjustments`、`setSelectedIndex(null)`、`settings` 重置为 `{ ...DEFAULT_SETTINGS }`（模式回拼图 / 3:4 / 模板回第一项 / 间距外边距圆角 0 / 白底 / cover / 1440 / PNG / 纵向 / `customCells: null`）、`message.success('已重置为默认设置')`；设置经 `usePersistConfig` 写回 `memefun:collage:settings:v2`。图片对象（object URL / 解码结果）保留。英文 `Reset` / `Reset to default settings?` / `Reset to default settings`。
  - `canReset`（`index.tsx`）= 有图片且（顺序非按 `seq` 升序 或 任一图片 `isImageAdjusted` 或 `!isDefaultSettings(settings)`），`loading` 时也禁用；无改动时按钮可见但禁用。重置后 `templateId` 回到 `''`（`templateId` 为具体 id 也算非默认设置）。
  - `CollageImage.seq` 在 `addFiles` 创建时递增（`id = collage-img-${seq}`），替换保留 `seq`、移除后新图继续递增，所以排序能还原「添加顺序」。
- **撤销 / 重做**（`Ctrl/Cmd+Z` 撤销，`Ctrl/Cmd+Shift+Z` 或 `Ctrl+Y` 重做，共用 `useConfigHistory` 的键盘守卫）：
  - 快照 `CollageState { images, settings }`，`limit: 40`。可撤销：添加（一次多选 / 拖入 / 粘贴整批算一步）、替换、移除、清空、缩略图排序、画布交换、旋转、水平 / 垂直翻转、单图重置、全局重置、格内平移（一次拖动一步）、分割线拖动（一次拖动一步）、模式 / 比例 / 模板 / 背景色 / 图片适应 / 分辨率 / 格式 / 拼接方向（每次点击一步）、间距 / 外边距 / 圆角滑块（600ms 内连续调节合并为一步，与其它工具一致）。
  - 所有离散操作传 `coalesce: false`；滑块 key `setting:<gap|margin|radius>`；分割线 key `resize:<templateId>`，画布 pointerdown 调 `onGestureStart` → 历史 `seal()` 结束上一个合并窗口，保证连续两次快速拖动各占一步。平移在 `CollageWorkbench` 本地预览、松开时提交，所以交换拖动不会留下无效步。
  - 图片 object URL 生命周期：`createdUrlsRef` 记录会话内创建过的全部 URL，`pendingUrlsRef` 暂存多文件解码中尚未提交的 URL；`useConfigHistory` 的 `onLiveStatesChange` 收到当前 + 撤销栈 + 重做栈里仍可达的状态，`releaseUnusedUrls` 立即 revoke 未被任何状态引用的 URL（重做栈被清空 / 历史超限淘汰时自动释放），卸载时释放全部。移除 / 清空 / 替换都不能立即 revoke，否则撤销后图片打不开。
  - 撤销恢复的 `settings` 照常经 `usePersistConfig` 写回 `memefun:collage:settings:v2`；撤销 / 重做不持久化历史栈（刷新即清空，与其它工具一致）。

## 持久化与导出

- 持久化键 `memefun:collage:settings:v2`（`usePersistConfig` 400ms 防抖）：`{ mode, ratioId, templateId, gap, margin, radius, background, fit, resolution, format, stitchDirection, customCells }`，默认 `DEFAULT_SETTINGS`：拼图 / 3:4 / templateId `''`（解析为当前数量第一个模板）/ gap 0 / margin 0 / radius 0 / 白底 / cover / 1440 / png / vertical / customCells `null`。`loadCollageSettings` 逐字段校验并回退默认值（`customCells` 由 `parseCustomCells` 校验，非法则 null）。**图片及其旋转 / 翻转 / 平移不持久化**，刷新后只剩设置。
- `templateId` 只在用户点击模板时写入；`resolveTemplate(count, templateId)` 找不到时回退 `templates[0]`，**不覆盖**已记住的 templateId（数量恢复后自动恢复原模板）。1 张图返回 `SINGLE_TEMPLATE`（无模板网格）。
- 拼图导出：`renderCollage` 用 `getCollageOutputSize(ratio, resolution)` 建临时 canvas → `drawCollage`（无选中 / 拖放高亮）→ `canvas.toBlob`（PNG 无损；JPG/WebP 0.95；浏览器不支持时 `formatFromMime` 回退并 warning）。
- 长图导出：`renderStitch` 按 `layout.width × layout.height` 原尺寸绘制并编码。
- 文件名：`拼图-YYYYMMDD-HHMMSS.<ext>` / `长图-YYYYMMDD-HHMMSS.<ext>`（英文 `collage-…` / `long-image-…`），扩展名 jpg / webp / png。

## 验收脚本与要点

脚本：`C:/Users/ROG/AppData/Local/Temp/memefun-debug/test-collage-v2.mjs`（400 条断言；运行：`cd C:/Users/ROG/AppData/Local/Temp/memefun-debug && node test-collage-v2.mjs`，依赖 dev server 已由 `pnpm dev:edge` 启动）。截图与导出文件在同目录 `v2-*`。

- 启动：工具中心 14 张卡片，最后一张「宫格拼图」描述含「长图拼接」、图标含 `is-collage`；点击进入 `#/collage`。
- 首次打开等 1.6s 会出现评分提示，测试用 `.floating-rate-tip-close` 点掉，避免挡住画布左下角。
- 空状态：dropzone、2 个空提示、无模板、导出禁用、底部「添加图片后即可导出拼图」、模式 Segmented 只有「拼图 / 长图拼接」（`.collage-mode-segmented`）、8 个比例图标顺序 `3:4 1:1 9:16 2:3 1:2 4:3 3:2 16:9`、默认 3:4。
- 1 张图：无 `.collage-template-chip`、显示「当前只有 1 张图片」提示、预览铺满、可导出（若导出为 3:4 @1440 为 1080×1440）。
- 模板数量与 glyph：2→10、3→13、4→24、5→26、6→22、7→23、8→20、9→20；每个模板 chip 的 `.collage-template-svg > *` 数量 = 图片数；默认第一项 `aria-pressed=true`、`.collage-section-tag` 为 `1 / N`。
- 像素验证（`.collage-canvas` `getImageData` 取相对坐标）：各特殊模板（3-1/3-2/3-3、4-1 风车、4-2/4-4、5-1/5-2、7-4、7-9 可加、8-8、8-9、9-1、2-1/2-2 爱心中心与白底、2-3/2-4 及 #5–#10 分割线两侧）与 `templates.ts` 坐标一致；切换 1:1 / 9:16 / 16:9 / 2:3 后同一模板采样仍成立（归一化坐标）。
- 比例与输出：1:1 → `1440 × 1440`、9:16 → `810 × 1440`、16:9 → `1440 × 810`、2:3 → `960 × 1440`。
- 选中 / 微调：点击格子出现 `.collage-cell-toolbar`（标题「第 N 张图片已选中」，4 个按钮 替换图片 / 旋转 / 水平翻转 / 垂直翻转）；翻转按钮 `aria-pressed` + `.is-active`；Esc 关闭（等 detached）。
- 拖拽交换（拼图）：用 `asym-quad` + `img2`、2 张图「左右等分」，选中左图先水平翻转 + 旋转 90°，再从 (0.25,0.5) 拖到 (0.75,0.5)：左格变 `img2`，右格 asym 象限应为 TL 黄 / TR 蓝 / BL 绿 / BR 红（rot90+flipH 在竖格裁剪后的结果）；选中项变为第 2 张且「水平翻转」仍为 `aria-pressed=true`（变换随图走）。再拖回去 → 象限恢复在左格、选中第 1 张。
- 替换图片：`page.waitForEvent('filechooser')` + `.collage-cell-tool` 文本「替换图片」→ 选文件；格子颜色变新图、缩略图 alt 更新、选中保持、翻转 / 旋转重置。
- 格内平移（拼图，3:4 画布 + `asym-quad` 单图）：初始 `(0.4,0.3)=红`、`(0.6,0.3)=蓝`；从 (0.45,0.5) 拖到 (0.8,0.5) → pan=+1，`(0.6,0.3)=红`；导出 PNG 在 1080×1440 上验证 `(0.6,0.3)` 红、`(0.72,0.3)` 蓝、`(0.05,0.3)` 红、底行 `(0.6,0.8)` 绿 / `(0.8,0.8)` 黄；再从左拖到右 → pan=-1，`(0.2,0.3)=红`、`(0.4,0.3)=蓝`。
- 导出（解码下载文件用 data URL 画到 canvas 取像素）：拼图 PNG/JPG/WebP 尺寸、模板颜色、背景色（黑色色板 `#111827` 采样）、文件名 `拼图-…`；分辨率 2048 + 1:1 → 2048×2048；9:16 + 1080 → 608×1080。JPG/WebP 容差取 16–18。
- 间距：3 张图三行模板，聚焦第一个 `.collage-slider-field .ant-slider-handle` 按 4 次 `ArrowRight` → 显示 2%，`(0.5, 1/3)` 出现白色缝隙（背景色），两侧格子颜色不变；4 次 `ArrowLeft` 复位。
- 长图拼接：模式切换隐藏比例 / 模板；2 个 `.collage-stitch-option`（纵向拼接 / 横向拼接）、默认纵向；3 图 `[asym, img1, img3]` 纵向 `600 × 2600`、横向 `2600 × 600`；导出 `长图-*.png` 尺寸与像素（含接缝 599/600 行 / 列）。**预览是缩小后的条带，接缝附近 1px 受取整影响，预览只测接缝上下各 4px 处；精确接缝在导出图上按 layout 1:1 验证。**
- 长图单图旋转 / 翻转（`asym-quad` 单图纵向 600×600）：旋转 90° → TL 绿 / TR 红 / BL 黄 / BR 蓝（导出逐象限验证）；再水平翻转 → TL 黄 / TR 蓝 / BL 绿 / BR 红；连续旋转 4 次回到 0° 只剩 flipH（TL 蓝 / TR 红）；垂直翻转 → TL 绿 / TR 黄 / BL 红 / BR 蓝。
- 长图交换：2 图纵向 `600 × 400`，从 (0.5,0.25) 拖到 (0.5,0.75) → 上下颜色互换、选中第 2 张、导出验证；横向同理会交换左右顺序。
- 持久化：改成一堆设置后等 ≥ 900ms（`usePersistConfig` 400ms 防抖 + 渲染时序）再读 `localStorage['memefun:collage:settings:v2']`；刷新后模式 / 方向 / 比例 / 分辨率 / 格式 / 背景 / templateId 恢复、图片清空、导出禁用。
- 英文（`localStorage['memefun:app:language:v1']='en'` 后刷新）：模式 `Collage / Long image`、空栏名 `Grid Collage`、空底部 `Add images to export a collage`、模板 `Layout 1`、比例 `Canvas ratio 3:4`、工具条 `Image 1 selected` / `Replace / Rotate / Flip H / Flip V`、旋转 aria `Rotate 90° clockwise`、方向 `Vertical / Horizontal`；`.collage-settings` 与工具条 innerText 不得含中文（`/[\u4e00-\u9fff]/`）；文件名 `collage-…` / `long-image-…`。

### 分割线调整测试（`test-collage-resize.mjs`，124 条断言）

脚本：`C:/Users/ROG/AppData/Local/Temp/memefun-debug/test-collage-resize.mjs`（运行方式同主测试；截图 `resize-hover.png` / `resize-2x2.png` / `resize-floating.png` / `resize-en.png`，导出 `resize-rows.png` / `resize-square.png`）。

- 3-4 三行：悬停 (0.5, 1/3) → 画布 class 含 `is-resize-h`、`cursor: row-resize`、线上采样为青柠高亮；移开后 class 清除、像素恢复；拖 y=1/3 → 0.5 后行变 0–0.5 / 0.5–2/3 / 2/3–1 并检查三行颜色；再拖 y=2/3 → 0.6；导出 PNG 在 719/720 行（img1→img2）与 863/864 行（img2→img3）精确验证；拖到最上夹紧；点 `.collage-reset-split` 恢复默认。3-4 没有竖线 → 无 `is-resize-v`。
- 3-5 三列：只有 `is-resize-v` + `col-resize`；格子中部竖向拖动只选中 / 平移不改行高；拖 x=1/3 → 0.45 后列宽 0–0.45 / 0.45–2/3 / 2/3–1；再次点击当前模板 chip 恢复默认（x=0.35 → 变回第 2 列）。
- 4-6 2×2：拖竖线 x=0.5 → 0.58（同列两格宽 0.58，右列两格 x=0.58）；再拖横线 y=0.5 → 0.6（同行两格高 0.6，下行 y=0.6）；竖线拖到最左 → 左列 0–0.04 右列 0.04–1；横线拖到最下 → 下行 0.96–1（4 个象限颜色逐一验证）。
- 7-1 上四下三：横线 y=0.5 → 0.58 四格上排同高、三格下排随动；上排竖线 x=0.25 → 0.30 只改上排前两格（下排 3 格不变）；下排 x=0.25 处拖动不会 resize，命中格子 → 选中工具条出现（拖拽幅度必须留在同一格内，否则会被当成拖拽交换）。
- 4-2 自由模板：三小格底线 y=0.385 → 0.425 三格同高（y=0.40 处三小格都从白色变为各自图片色，y=0.443 仍白）；单格右边线 x=0.349 拖到 0.43 被夹到 0.368（与 x=0.388 的间隙保持 2%，x=0.378 为白）；大格顶线 y=0.462 → 0.50（y=0.48 变白、y=0.52 为 img1）。
- 3-1 叠放 / 2-1 爱心 / 4-1 风车：`.collage-layout-foot .editor-note` 含「不支持调整格子尺寸」，悬停无 resize class，拖拽像素不变，无重置按钮。
- 持久化 / 比例 / 英文：3-4 改到 0.45 → 切 1:1 保持并导出 1440×1440（647/648 行边界）→ 等 ≥700ms 读 `localStorage['memefun:collage:settings:v2']`：`templateId='3-4'` 且 `customCells[0][3]≈0.45` → 刷新后重新上传 3 张图恢复自定义几何与重置按钮 → 切模板清除；`Reset split` / 英文提示且 `.collage-settings` 无中文。

### 重置测试（`test-collage-reset.mjs`，83 条断言）

脚本：`C:/Users/ROG/AppData/Local/Temp/memefun-debug/test-collage-reset.mjs`（运行方式同主测试；截图 `reset-cn-toolbar.png` / `reset-cn-confirm.png` / `reset-en-toolbar.png` / `reset-en-confirm.png` / `reset-en-1100.png`，导出 `reset-after.png`）。

- 空状态无 `.collage-reset-all`；上传 `asym-quad` + `img2`（模板 2-6 左右对半）后按钮可见且禁用（默认无改动）→ 点模板后启用；顶栏按钮顺序仍是 清空 / 重置 / 添加图片。
- 工具条 5 项（替换图片 / 旋转 / 水平翻转 / 垂直翻转 / 重置）单行且不超出舞台；未调整时 `.collage-cell-reset` 禁用、title 正确；旋转 + 水平翻转后启用，点击后恢复初始像素（`asym` TL 红 `[255,0,0]`）且翻转 `aria-pressed=false`、按钮重新禁用、另一格不受影响。
- 格内拖动平移（pan=-1 时 (0.1,0.3) 由红变蓝 `[0,0,255]`）后点单图重置恢复红。
- 全局重置：拖分割线 x=0.5→0.6 出现「重置分割」；右格 img2 旋转 + 垂直翻转；拖右格到左格交换（缩略图 alt 顺序 `img2 / asym-quad`）；再改 1:1、间距 2%、黑底、完整显示、2048、JPG、长图拼接 + 横向 → 点重置弹 Popconfirm 文案含标题 / 说明 → 取消保持原状态 → 确认后：toast「已重置为默认设置」、选中清除、2 张图保留且顺序恢复 `asym-quad / img2`、模式 / 比例 / 模板 / 滑杆 / 背景 / 分辨率 / 格式均回默认、分割重置按钮消失、输出 1080×1440 PNG、按钮重新禁用、持久化对象等于 `DEFAULT_SETTINGS`（含 `templateId: ''`、`customCells: null`）；两张图选中后单图重置均禁用（说明变换已清零）；再点模板 2-6 后像素验证左格 asym 红 / 右格 img2 青绿；二次重置后导出 `拼图-*.png` 为 1080×1440。
- 英文：`Reset` 按钮 / `Reset` 工具 / `Restore default position, rotation and flips` / `Reset to default settings?` 弹层与 `Reset to default settings` toast；面板、顶栏、工具条、弹层均无中文；1100×760 下 3 个顶栏按钮单行不溢出。

### 撤销 / 重做测试（`test-collage-undo.mjs`，100 条断言）

脚本：`C:/Users/ROG/AppData/Local/Temp/memefun-debug/test-collage-undo.mjs`（运行方式同主测试）。

- 添加 3 张（asym + img2 + img3）→ `Ctrl+Z` 回到 0 张 / dropzone / 导出禁用 → `Ctrl+Shift+Z` 恢复 3 张且缩略图 `naturalWidth > 0`（object URL 未被 revoke）→ `Ctrl+Y` no-op。
- 设置：模板与比例各自成步；撤销比例保留模板、撤销模板回到首个；`Ctrl+Y` 重做；背景 / 分辨率 / 格式每次点击独立成步并按逆序撤销；全部撤销后「重置」按钮重新禁用。
- 单图变换（3-5 三列 + asym 在左格）：旋转 90° 像素变绿、再水平翻转变黄；撤销翻转→绿且 `aria-pressed=false`、撤销旋转→红且单图重置禁用；重做→绿→黄；格内拖动平移（像素变蓝）后一次 `Ctrl+Z` 整段恢复黄、重做回蓝。
- 分割线：一次拖动一步（撤销 / 重做几何与「重置分割」按钮同步）；连续两次快速拖动（`dragCanvasQuick`，间隔远小于 600ms）各自成步，逐次撤销分别回到中间态与调整后状态；再撤销回到切模板前（3-5）。
- 画布交换：交换后缩略图顺序变化、选中跟随被拖图片显示「第 2 张图片已选中」；撤销后顺序恢复、选中跟随 asym 回到「第 1 张图片已选中」、平移状态保留；再撤一次直接到平移前（证明交换拖动没留下无效步）；重做 / 撤销对称。
- 移除 / 清空：撤销后缩略图数量、顺序、`naturalWidth > 0`、画布非空白；清空重做再撤销仍可恢复。
- 替换：换成 img1（像素实心红）→ 撤销恢复 asym 原像素与 alt、缩略图可解码 → 重做 / 再撤销。
- 全局重置：撤销恢复模板 3-5、重置按钮启用、asym 变换像素恢复；重做回默认。
- 持久化：改黑底等 950ms 读存储 → 撤销后等 950ms 存储为白底；撤销后做新编辑清空重做栈（`Ctrl+Y` 保持新值）。

## 已知注意

- 改过 `src/app/ToolLauncher.tsx`、`src/i18n/en/app.ts` 后 WXT dev server 可能仍返回旧模块（见 `playwright-dev-harness.md` 第 4 节），`touch` 后 `curl` 确认新文案出现再测。**同样适用于 `src/tools/collage/` 下的非入口模块**：改 `index.tsx` / `SettingsPanel.tsx` / `defaults.ts` / `render.ts` / `resize.ts` 后要 `touch` 并 `curl` 轮询（例如确认 `index.tsx` 含 `onResizeCells`、`SettingsPanel.tsx` 含 `collage-layout-foot`、`defaults.ts` 含 `parseCustomCells`），否则会出现 `onResizeCells is not a function` 或刷新后 `customCells` 丢失（旧 `loadCollageSettings` 不返回该字段 → 对象里根本没有这个 key）。这次排查就踩过这个坑。
- antd `Segmented` 选中态动画期间 `.ant-segmented-item-selected` 会滞后，判断用 `input:checked`（`selectedSegmented()`）；模式按钮 `拼图 / 长图拼接` 在 `.collage-mode-segmented` 内，点击用 `.ant-segmented-item-label` 精确匹配。
- 工具条有退出动画：断言消失要 `waitFor({ state: 'detached' })`（`toolbarGone()`），不要立刻 `count() === 0`。
- 小字号合规：比例图标里的 `9px` 文字用 `font-size: 12px + transform: scale(0.76)`（`.collage-ratio-glyph-label`）；工具条副提示同样用 12px + scale(0.88)（英文 0.84）。工具条主标签 / 按钮为 12px。
- 爱心与风车 X 是近似参考轮廓（Path2D 贝塞尔 / 实测四边形），非逐像素复刻；模板坐标里无实测图的那些来自线框量测（±1–2%）。
- 宫格拼图已接入 `useConfigHistory`（图片 + 设置统一快照，见「撤销 / 重做」）；滤镜 / 调节、「模板」Tab 仍暂未实现。image-editor 未接入撤销。
- `images` 的 object URL 生命周期：`loadCollageImage` 成功时不 revoke；移除、清空、替换、组件卸载时 revoke。
