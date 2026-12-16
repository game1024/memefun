# X 帖子工具（`src/tools/x-post/`）

模拟 X（Twitter）暗色「Lights out」帖子详情页的子应用：主帖 + 筛选栏 + 线程回复列表。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'x-post', title: 'X 帖子', path: '/x-post', icon: <XOutlined />, ... }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-x` 类（黑底 `#0f1419` + 白色图标）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入校验、导出（文件名 `X帖子-<时间戳>`）
  - `types.ts`：`XVerified`（`none` / `blue` / `gold`）、`XMediaItem { image, duration }`、`XCounts { replies, reposts, likes, bookmarks }`（均为字符串，支持 `3.2K`）、`XQuote`、`XMainPost`、`XReply`、`XPostConfig`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:x-post:v1'`、`MAX_REPLIES = 20`、`MAX_MEDIA = 2`、`MAX_TEXT = 4000`、`SAMPLE_MAIN`、`SAMPLE_REPLIES`（5 条《黑子的篮球》示例）、`SAMPLE_QUOTE`、`makeSampleReplies` / `isSampleReplies` / `makeNewReply`
  - `parser.ts`：`tokenizeXText`（链接 / @提及 / #话题 分词）、`formatHandle`（自动补 @）、`showCount`（空或 0 隐藏计数）
  - `avatar.ts`：`isPresetAvatar`
  - `media.ts`：`readMediaFile`（上传媒体压缩为最长边 1280px 的 JPEG data URL）
  - `mediaPosters.ts`：默认示例的 5 张内置 SVG 海报 data URL（`X_POSTER_MAIN` 青蓝 KUROKO 16:9、`X_POSTER_PHANTOM` 浅青 The Phantom Sixth Man 16:9、`X_POSTER_WATCH` / `X_POSTER_WINTER` 两张方形、`X_POSTER_TACTICS` 深色球场→战术板 16:9）
  - `components/XIcons.tsx`：返回箭头、置顶图钉、`VerifiedBadge`（蓝标圆 + 金标扇贝）、Grok、更多、星芒、回复 / 转发 / 喜欢 / 书签 / 分享 / 静音 / 折叠箭头 / 悬浮气泡等 SVG
  - `components/XPreview.tsx`：手机壳内整页预览（`.x-page`，滚动区 `.x-body` 带 `data-export-scroll` / `data-export-inner`，右下固定 `.x-fab`）
  - `components/SettingsPanel.tsx`：手机信息 / 主帖卡片 / 回复折叠卡片（媒体编辑、认证切换、线程线、广告、引用帖子、计数）/ 导出面板；回复列表使用 `@dnd-kit/core` + `@dnd-kit/sortable` 拖动排序
  - `components/GuidePanel.tsx`：使用说明
  - `styles.css`：预览与表单样式

## 2. 视觉规范（按参考图实测，375×812 CSS px）

- 配色：纯黑底 `#000000`；正文 `#e7e9ea`；次要文字 / 图标 `#71767b`；分割线 `#2f3336`；X 蓝 `#1d9bf0`；Follow 胶囊白底 `#eff3f4` + 深色字 `#0f1419`。
- 手机壳：`.phone-screen:has(.x-page)` 黑底；状态栏白色图标 / 文字（信号、电池、网络全白）；灵动岛 `#1c1f23` 带 1px 内描边，水印 `memefun·虚构` 保留；Home 指示条黑底 + `#e7e9ea` 横条。
- 字体栈：`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif`。
- 顶栏 `.x-nav`：高 48px，左返回箭头（24px，`#e7e9ea`）与标题 `Post`（18px / 700），`gap: 26px`、`padding-left: 14px`。参考图的顶栏无底部分隔线。
- 主帖 `.x-main`：左右内边距 16px。
  - 置顶行 `.x-pinned`：距顶 10px、左边距 22px，图钉图标 15px + `Pinned`（13px `#71767b`），高 16px、下间距 4px。
  - 作者行：头像 38px 圆角方形（radius 8px）+ 8px 间距；昵称 17px / 700 / 行高 22px，金色或蓝色认证徽章 17px；@账号 15px / 行高 20px `#71767b`；右侧固定 `Follow` 胶囊（高 30px、圆角 15px、13.5px / 700、左右内边距 12px）+ 21px Grok 圆斜线图标（`#eff3f4`）+ 18px 横向三点（`#71767b`）。
  - 正文：距作者区 10px，17px / 行高 22.7px，`white-space: pre-wrap`（保留换行与空行）；`@提及` / `#话题` / 链接渲染为 `#1d9bf0`。
  - 媒体 `.x-media-grid`：主帖距正文 12px；单张 16:9 圆角 16px；两张为 `1fr 1fr` 网格、间距 6px、方形 1:1；图片 `object-fit: cover`。时长角标（左下 `left/bottom: 8px`，高 21px、圆角 4px、`rgba(0,0,0,.78)`、13px 白字）与静音圆钮（右下 28px 圆 `rgba(0,0,0,.6)`）仅在 `duration` 非空时显示。
  - 标签行 `.x-label`：距媒体 8px，星芒图标 16px + `Made with AI`；广告回复显示 `Ad from {adFrom}`（15px / 行高 20px `#71767b`）。
  - 元信息行 `.x-meta`：距上方 16px，15px / 行高 20px `#71767b`：`{timeText} · {views} Views`，其中 views 为白色 700，`·` 两侧 4px 边距，`Views` 左侧额外 4px（flex 子项前导空格会被折叠，必须用 margin）。
  - 主帖互动栏：`.x-main-rule` 内容宽 1px `#2f3336`（上距 14px）下方高 43px 的 5 项动作栏（回复 / 转发 / 喜欢 / 书签 / 分享，无 Grok），`justify-content: space-between`、左右 padding 6px / 3px；图标 21px、计数 14px `#71767b`，空或 0 不显示计数。
- 筛选栏 `.x-filter`：高 30px、左右内边距 16px、底部 1px `#2f3336`；左 `Relevant` + 下箭头，右 `View quotes` + 右箭头（15px `#71767b`）。
- 回复 `.x-reply`：`padding: 12px 16px 8px`、头像 38px 圆角方形 + 8px 间距（文字列起点 x=62、宽 297）。
  - 单行头部 `.x-reply-head`：昵称 15px / 700（`flex: 0 0 auto; max-width: 58%`，超长才截断）、认证 17px、@账号 15px `#71767b`（可收缩省略）、`· Nov 25`、右侧更多图标（`margin-left: auto`）。广告回复隐藏时间；`adFrom` 非空时不显示 Grok 图标。
  - 正文 `.x-reply-text`：距头部 2px，15px / 行高 19.5px，`pre-wrap`；媒体距上方 10px（单张 16:9、两张方形 1:1）。
  - 互动栏 `.x-actions.is-reply`：高 30px、上距 2px，6 项（回复 / 转发 / 喜欢 / Grok / 书签 / 分享）或广告 5 项（无 Grok）；图标 19px、计数 13px。
  - 线程线：`.x-reply.is-thread::after` 位于 `left: 34px; top: 56px; bottom: -12px; width: 2px; background: #2f3336`，连接下一条回复头像顶部；未开启线程线的回复与下一条之间渲染 1px `#2f3336` 分割线（筛选栏下方第一条之前不渲染）。
  - 引用卡片 `.x-quote`：`margin-top: 10px; padding: 12px; border: 1px solid #2f3336; border-radius: 16px`；头部 20px 小头像 + 15px 昵称 / 认证 16px / @账号 / `· 时间`（单行省略）；`Replying to @handle` 15px `#71767b`；正文 15px / 19.5px；媒体 2-up 圆角 12px。
- 右下悬浮圆形按钮 `.x-fab`：绝对定位于 `.x-page` 右下（right 18px / bottom 14px），52px 圆，`rgba(29,155,240,.35)` 底 + `rgba(255,255,255,.4)` 气泡图标，`pointer-events: none`。

## 3. 数据与交互规则

- 主帖字段：`pinned`、`name`、`handle`、`avatar`、`verified`、`text`、`media`（≤2）、`aiLabel`、`timeText`、`views`、`counts`。
- 「回复 / 转发 / 喜欢 / 书签」四个计数输入框的前缀带对应线性图标（`ReplyIcon` / `RepostIcon` / `LikeIcon` / `BookmarkIcon`，14px，`.x-count-prefix` + `.x-count-prefix-icon`），主帖、回复与引用卡片共用 `CountsEditor`。
- 回复字段：`id`、`name`、`handle`、`avatar`、`verified`、`time`、`text`、`media`（≤2）、`aiLabel`、`adFrom`（非空即广告回复：显示 `Ad from …`、隐藏时间与 Grok 图标）、`thread`、`counts`、`quote`（可空）。
- `handle` 显示时自动补 `@`；`replyTo` 同理；计数为字符串，空或 `0` 不显示；`views` 加粗显示。
- 认证切换为互斥按钮（蓝标 / 金标，可再次点击取消为无认证）。
- 媒体上传：`添加媒体` 打开文件选择器并追加到末尾（最多 2 张）；`更换图片` 替换对应图片；`时长` 留空为静态图，填写后显示时长角标与静音钮；最多 10MB、图片压缩为最长边 1280px JPEG。
- 回复卡片可折叠：默认折叠，仅显示「回复 N · 昵称」摘要与 广告 / 引用 / 媒体 小标签；新增回复会自动展开；「填入示例」「清空」会重置展开状态并走 Popconfirm。
- 回复拖拽排序（dnd-kit）：`SettingsPanel.tsx` 内 `DndContext`（`closestCenter`）+ `SortableContext`（`verticalListSortingStrategy`），`ReplyEditor` 用 `useSortable({ id: reply.id })` 把 `ref` / `transform` / `transition` 挂到 `.x-reply-card`。只有卡片头部左侧的 `.x-drag-handle`（`HolderOutlined`，`touch-action: none`）绑定 listeners/attributes，PointerSensor 需移动 6px 才激活，KeyboardSensor 支持空格拿起 + 上下方向键 + 空格放下；拖拽结束调用 `index.tsx` 的 `reorderReplies`（`arrayMove`），`setConfig(..., { coalesce: false, key: 'replies:reorder', label: '调整回复顺序' })` 保证一次拖动占一步历史；`aria` 播报为中文。
- 清空后 `replies: []` 合法（显示 `.x-empty` 提示）；载入时清洗字段、去重 id、限制最多 20 条回复 / 每条 2 张媒体。
- 全部编辑走 `useConfigHistory`（撤销 / 重做），`usePersistConfig` 400ms 防抖持久化；导出沿用 `useExportSettings` 全量格式（图片 + 视频 / GIF）。
- 默认示例《黑子的篮球》主题：主帖作者黑子哲也（金标，`@KurokoTetsuya`，置顶，4 段正文，青蓝 KUROKO 海报 0:17，Made with AI，`2:00 PM · Nov 25, 2026`，`128.6K` Views，158 / 226 / 824 / 67）；5 条回复依次为：黑子哲也长文列表 + 海报（线程线）、黑子哲也链接 + 双图 0:28/0:23、TactiBoard 广告回复（`tactiboard.example`，334 / 3.2K）、黄濑凉太（线程线）、黑子哲也引用回复（引用帖子 + 双图 0:29/0:23）。共 7 张媒体、5 个时长角标、3 个 Made with AI、1 个广告标签、1 个引用卡片、2 条线程线、2 条分割线、4 条带 Grok 图标的回复（广告回复没有）。

## 4. 踩坑记录

- `.x-meta` 是 flex 容器，`<span> Views</span>` 的前导空格会被折叠成 0；需要用 `.x-meta-views + span { margin-left: 4px }` 补间距。
- 回复头部的昵称不能和 @账号 一起等比例收缩，否则 3 字中文名也会被截成「紫…」；昵称用 `flex: 0 0 auto; max-width: 58%`，只让 @账号 收缩，长昵称仍可省略。
- 默认海报是 SVG data URL，通过 `encodeURIComponent` 编码后存进 localStorage；不要放入二进制资源，否则示例无法离线持久化。
- 线程线用 `::after` 从当前回复延伸 `bottom: -12px` 以接上下一条回复的 padding-top，不能只画在头像列内，否则会断开。
- 面板中的头像按钮与媒体缩略图不要用 `isPreset` 圆形放大逻辑（X 头像是圆角方形）；`AvatarButton` 隐藏文件输入与昵称输入在同一容器中，测试选择器要加 `input[placeholder="昵称"]` 避免命中 hidden file input。
- 蓝标按钮的 class 必须同时带 `is-blue` 与 `is-active`（`x-verify-btn is-blue is-active`），否则 `.x-verify-btn.is-blue.is-active` 高亮样式不生效，只有金标会高亮。
- 拖动 handle 必须与卡片折叠 toggle 分开两个按钮，否则点击手柄会误触发展开 / 折叠；排序后展开状态按 id 保存因此跟随卡片移动。

## 5. 验收要点（Playwright + PIL/ffprobe）

1. 工具中心共 12 张卡片，「X 帖子」图标黑底白字 `is-x`，可进入 `#/x-post`，顶栏标题 `Post`。
2. 默认预览：置顶主帖（黑子哲也 / @KurokoTetsuya / 金标 / Follow / 17px 中文正文 4 段 / 青蓝海报 + `0:17` + 静音钮 / `Made with AI` / `2:00 PM · Nov 25, 2026 · 128.6K Views` / 158、226、824、67，主帖无 Grok）；筛选栏 Relevant / View quotes；5 条回复（依次为 黑子长文列表、黑子链接双图、TactiBoard 广告、黄濑凉太、黑子「点这里：」引用回复）、1 个引用卡片、7 张媒体、时长角标 `0:17, 0:28, 0:23, 0:29, 0:23`、3 个 `Made with AI`、1 个 `Ad from tactiboard.example`、2 条线程线 `.x-reply.is-thread`、2 条 `.x-divider`、4 条回复带 Grok（仅广告回复没有）；@ 提及 4 个、链接 5 个为 `.x-token` 蓝色；右下 `.x-fab` 存在；无 console/page error。
3. 实时编辑：改昵称 / 账号（自动补 @）联动；蓝标 / 金标互斥切换且按钮高亮正确（蓝标 active 背景 `rgb(234,245,254)` / 文字 `rgb(29,155,240)`，金标取消高亮）；置顶开关显示 / 隐藏 `Pinned`；正文 `#话题`、`@提及`、链接分词变蓝；计数修改（`999` 显示、`0` 或留空隐藏）；时间与浏览量联动（`128.6K Views` 含间距）；头像 Popover 切换后 `Ctrl+Z` / `Ctrl+Shift+Z` 撤销重做。
4. 媒体：主帖「添加媒体」上传 PNG 后变为双列 2 张（`.x-media-grid.is-multi`），填写时长 `0:09` 显示角标，移除后恢复 1 张。
5. 回复：点击卡片头部展开 / 折叠；改昵称实时同步摘要与预览；切换线程线使线程线 -1、分割线 +1，切回恢复；添加回复（第 6 条「新用户」自动展开）并移除；为第 2 条回复开启 / 关闭引用帖子使 `.x-quote` 数量 2 ⇄ 1；清空广告域名后隐藏 `Ad from`、显示时间与 Grok 图标，填回恢复；清空 → `.x-empty`，撤销恢复；填入示例恢复默认 5 条。
5b. 拖动排序：`.x-drag-handle` 数量等于卡片数；拖动第 1 张卡片手柄到第 3 张卡片位置 → 卡片顺序与预览顺序同步变化（[长文, 链接双图, 广告, 黄濑, 引用] → [链接双图, 广告, 长文, 黄濑, 引用]）；一次 `Ctrl+Z` 恢复原顺序、`Ctrl+Y` 重做；再拖回第 1 位与撤销 / 重做正常；刷新后顺序保留；聚焦手柄 `Space` → `ArrowDown` → `Space` 可键盘下移一位且撤销恢复；拖动后展开编辑输入框、头像 Popover、添加回复均正常；无 console warning/error。
6. 刷新持久化：修改主帖昵称后等待防抖 900ms 重载页面仍保留。
7. 首次导出 PNG：弹协议 → 未勾选禁用 → 勾选同意后下载 `X帖子-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0，黑底与白色灵动岛水印正常。
8. 导出 MP4：h264、1196×2508、30fps、1299 帧、约 43.3s（默认滚动距离 1676px）；首帧显示主帖顶部与海报，末帧显示末尾黄濑凉太 → 黑子哲也引用卡片的操作栏，黑底无露白。
