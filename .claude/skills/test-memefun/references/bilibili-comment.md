# B站评论工具（`src/tools/bilibili-comment/`）

模拟 B 站「评论详情」页的子应用：主评论 + 相关回复列表 + 底部输入栏。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'bilibili-comment', title: 'B站评论', path: '/bilibili-comment', icon: <CommentOutlined />, ... }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-bilibili` 类（粉色 `#ed7098` / 浅粉底 `#fff0f5`）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入校验与旧脚本迁移、导出（文件名 `B站评论-<时间戳>`）、回复排序 `reorderReplies`
  - `types.ts`：`BiliMember`、`BiliComment`（`id` / `letter` / `replyTo` / `content` / `time` / `region` / `likes` / `dislikes`）、`BiliConfig`（`root` + `replies`）
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:bilibili-comment:v1'`、`MAX_REPLIES = 50`、`MAX_COUNT = 999999`、`SAMPLE_ROOT`、`SAMPLE_REPLIES`、`makeSampleRoot` / `makeSampleReplies` / `isSampleComments` / `isCommentsEmpty` / `makeEmptyRoot` / `makeNewReply` / `createBiliId`、`DEFAULT_MEMBERS`、`DEFAULT_CONFIG`
  - `parser.ts`：`parseThread`（仅用于旧版 `text` 脚本迁移）、`parseContentSegments`（`[搜索：关键词]` 分词）
  - `avatar.ts`：`isPresetAvatar`（判断是否预置头像，用于圆形头像放大）
  - `components/BilibiliPreview.tsx`：手机壳内整页预览（状态栏配色、粉色顶栏、评论详情标题栏、可滚动评论区、底部输入栏）
  - `components/SettingsPanel.tsx`：手机信息 / 成员（昵称、头像、等级、UP、大会员）/ 评论内容（主评论卡片 + 相关回复折叠卡片、dnd-kit 拖动与键盘排序、添加 / 移除、填入示例 / 清空）/ 界面文案 / 导出面板
  - `components/GuidePanel.tsx`：表单编辑使用说明
  - `styles.css`：预览、手机壳配色覆盖、成员编辑与评论卡片表单样式

## 2. 视觉规范（对照设计参考）

- 状态栏：黑底白字。通过 `.phone-screen:has(.bili-page)` 覆盖 `StatusBar` 颜色（时间、信号、电池、网络标签），Dynamic Island 水印 `memefun·虚构` 仍为深灰胶囊白字，不能隐藏；底部 `.home-indicator` 改白底灰条。
- 字体：`.bili-page` 使用贴近 B 站 App 观感的现代无衬线字体栈：`-apple-system, BlinkMacSystemFont, 'PingFang SC', 'HarmonyOS Sans SC', 'HarmonyOS Sans', 'MiSans', 'Noto Sans SC', 'Source Han Sans SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`；macOS 为 PingFang SC，Windows 装有 Noto Sans SC 时优先用它（不要退回默认微软雅黑栈）；等级徽标 / UP 标仍用 `Arial, 'Segoe UI'`。
- 粉色顶栏：`#ed7098`，高 54px，左返回 + 主页图标，中间 `▶ 继续播放`，右竖三点。
- 标题栏：「评论详情」白底 42px，右侧灰色关闭 X，底部 1px `#e9eaec` 分隔线。
- 主评论：头像 40px 圆形；昵称 14px 灰色 `#94989c`；等级徽标 `LVn`（白字 8.5px，LV1 灰 / LV2 绿 `#93c9a4` / LV3 蓝 `#7fcbe6` / LV4 橙 `#ecb98d` / LV5 `#f09b57` / LV6 红 `#e2655e`）；正文 16.5px `#18191c`。
- 回复区：主评论下方 8px 灰色带 `#f1f2f4`；标题行「相关回复共 N 条」+「按时间」；回复头像 32px、正文 15.5px、第 1 条距标题行留白略小；每条回复底部细线 `#e8e9eb`（内容列右缩进对齐）。
- 信息行：左「时间 地区 回复」（时间/地区 `#b0b4ba`，回复 `#4a4d53`），右点赞 / 点踩 / 竖三点图标（`#94989c`，数量 > 0 才显示）。
- UP / 大会员：昵称变粉 `#e47c99`；UP 在等级徽标后加 `UP` 粉底白字小标 + 头像右下蓝色闪电角标 `#68c0ec`；大会员在头像右下粉底白字「大」角标。两者同时开启时闪电角标放左下，避免重叠。
- 指定回复前缀：正文开头显示 `回复 `（与正文同色 `#18191c`）+ 被回复人昵称（灰色 `#94989c`）+ 冒号 + 空格：`回复 与君疏: 内容`；不加 `@`，冒号前无空格。
- 搜索词：`[搜索：关键词]` 渲染为蓝色 `#2e6695` 文本 + 同色放大镜图标。
- 底部输入栏：白底顶部 1px 分隔线，圆角胶囊 `#f1f2f4` 显示占位文案，右侧表情图标。
- 顶部标题 / 底部提示 / 输入框占位文案可在「界面文案」面板修改；默认「评论详情」「ヾ(´3｀)ﾉ 再怎么找也没有啦」「不发没关系，请继续友善哦~」。

## 3. 数据结构与交互规则

- 配置结构：`{ members, status, root, replies, title, endText, inputPlaceholder }`；`BiliComment` 字段为 `id`、`letter`（成员字母 A–Z）、`replyTo`（回复对象：成员字母或任意昵称，可空）、`content`、`time`、`region`、`likes`、`dislikes`。
- 主评论 `root` 始终存在（默认作者 A 黑子）；主评论内容与回复对象都为空时隐藏主评论，若无相关回复则显示「暂无评论内容」，清空后不再渲染回复区与底部提示。有回复但主评论为空时只渲染回复区（不显示 8px 灰色分隔带）。
- 相关回复 `replies` 为有序数组；每条回复卡片默认折叠（仅显示拖动柄、序号「回复 N」、摘要「作者：内容」与回复对象标签「回复 昵称」），点击卡片展开编辑；新增回复自动展开；「填入示例」「清空」会重置折叠状态并走 Popconfirm。
- 回复对象解析：`replyTo` 为单个字母时解析为该成员当前昵称（成员改名后动态跟随）；否则原样显示；前导 `@` 在载入与预览时自动去掉。设置面板「回复」输入框保留用户输入，留空不显示前缀。
- 成员：A–Z 最多 26 人，A 不可删除；可在成员面板改昵称 / 头像 / 等级 LV1–LV6 / `up` / `vip`；评论通过「成员」下拉选择作者（选项显示「A · 黑子」，找不到当前字母时追加「X · 成员X」兜底）。脚本时代未定义成员的回退 `成员X` + `makePaletteAvatar` 仍保留。旧版设计参考昵称通过 `isLegacyDefaultMembers` 迁移为当前默认成员。
- 评论内容中的 `[搜索：关键词]` 继续由 `parseContentSegments` 渲染为蓝色 `#2e6695` 文本 + 放大镜图标。
- 数量限制：回复最多 `MAX_REPLIES = 50` 条，点赞 / 点踩取整并限制在 0–999999。载入时清洗字段、去重 `id`（`letter` 非法回退 `A`）。
- **旧版脚本迁移**：localStorage 中旧结构没有 `root` / `replies` 但有 `text` 时，`loadConfig` 用 `parseThread(parsed.text)` 转换为结构化评论（空 `text` → 空主评论）；下次防抖持久化即写为新结构。原脚本正则与语义见 git 历史，仅作为迁移输入，不再在 UI 提供脚本编辑。
- 撤销 / 重做：全部走 `useConfigHistory`；主评论字段按 `root.content` 等路径合并，回复字段按 `replies[<id>].content` 合并；增删回复由数组长度 diff 自动分步；排序 `setConfig(..., { coalesce: false, key: 'replies:reorder', label: '调整回复顺序' })` 一步历史；填入示例 / 清空 `coalesce: false`。
- 填表示例默认《黑子的篮球》主题：主评论 A 黑子「我才不是呢…😂」（12月10日 / 贵州 / 点赞 4）；3 条回复：B 火神「没事，你会吃就是传承人🐶」（12月10日 / 广东 / 点赞 1）、C 黄濑「🤣🤣🤣快学习哈哈哈」（3天前 / 青海）、D 绿间「[搜索：烹饪及享用]，你传承了享用🐶」（3天前 / 广东）。新增回复默认作者取非主评论作者的首位成员（默认 B 火神）、时间「刚刚」。
- 拖动排序（dnd-kit）：`SettingsPanel.tsx` 内 `DndContext`（`closestCenter`）+ `SortableContext`（`verticalListSortingStrategy`），`ReplyEditor` 用 `useSortable({ id: reply.id })`；仅卡片头部左侧 `.bili-drag-handle`（`HolderOutlined`，`touch-action: none`）绑定 listeners，PointerSensor 移动 6px 激活，KeyboardSensor 支持空格拿起 + 上下方向键 + 空格放下。**自定义 `createReplyKeyboardCoordinates`**：把被拖拽矩形中心对准目标卡片中心（dnd-kit 默认的 `sortableKeyboardCoordinates` 是底边对齐，展开后的高卡片会让碰撞中心仍停留在自己身上，导致方向键无效）。
- 导出沿用 `useExportSettings` 全量格式（图片 + 视频 / GIF）；`.bili-body` 仍带 `data-export-scroll` / `data-export-inner`。

## 4. 踩坑记录

- **圆形头像与预置头像**：`src/assets/avatars/*.png` 是白底 + 圆角方形插画（四角不透明），直接 `border-radius: 50%` 后白角仍会露出来，看起来像圆角方块而非圆形。方案：`.bili-avatar-frame` 负责圆形裁剪（`overflow: hidden; border-radius: 50%`），预置头像（`isPresetAvatar`）额外 `transform: scale(1.18)` 让插画填满圆形；角标必须放在 frame 外面，否则会被 `overflow: hidden` 裁掉。面板里的成员头像按钮同样加 `img.is-preset { transform: scale(1.18) }`。
- **状态栏配色**：不要改共享 `StatusBar`/`phone.css`，用 `.phone-screen:has(.bili-page)` 作用域覆盖即可；注意 `.battery-icon.low/critical` 也会改电池颜色，选择器要写成 `.battery-icon .battery-shell i` 保持足够优先级。
- **水印**：`PhoneFrame` 自带 `StatusBar` 灵动岛水印 `memefun·虚构`，黑底状态栏上把 `.dynamic-island` 背景改 `#2b2b2e` 保证可见，不能删除。
- **导出**：沿用 `PhoneFrame` + `data-export-scroll`（`.bili-body`）/ `data-export-inner`（`.bili-body-inner`），图片与视频导出自动可用；`getCaptureStyle` 会去掉手机外阴影，圆角外 alpha=0。文件名前缀 `B站评论-`。

## 5. 验收要点（Playwright + PIL/ffmpeg）

1. 工具中心共 12 张卡片（按平台分组），「B站评论」可进入 `#/bilibili-comment`，顶部标题显示「B站评论」。
2. 默认预览：主评论「黑子」/ LV4 / 正文两行；`相关回复共3条`；3 条回复昵称「火神 / 黄濑 / 绿间」、等级 LV2/LV3/LV6、黄濑有 UP 标、绿间有「大」角标、第 3 条含蓝色搜索词 `烹饪及享用`；底部提示与输入框占位文案正确；无 console/page error。
3. 默认表单：主评论卡片展开，字段为 成员下拉「A · 黑子」/ 回复对象（空）/ 内容 / 时间「12月10日」/ 地区「贵州」/ 点赞 4 / 点踩 0；`相关回复 · 3 条` 下 3 张折叠卡片，摘要依次为「火神：没事，你会吃就是传承人🐶」「黄濑：🤣🤣🤣快学习哈哈哈」「绿间：[搜索：烹饪及享用]，你传承了享用🐶」；面板顺序为 手机信息 → 成员 → 评论内容 → 界面文案。
4. 成员编辑：改昵称 → 主评论 / 回复昵称实时变化；等级下拉切 LV6 → 徽标与颜色变化；点 UP / 大会员切换 → 徽标、粉色昵称、头像角标出现（两者同时开启时两个角标不重叠）；移除 B 后其评论回退「成员B」+ 调色板头像，评论作者下拉仍保留兜底选项。
5. 主评论表单：改内容 / 时间 / 地区 / 点赞点踩 → 预览实时更新；作者下拉切到「B · 火神」→ 昵称、等级徽标与 UP/大会员标识随成员变化；回复对象填 `B` 显示 `回复 火神:`、填 `路人` 原样显示；`Ctrl+Z` / `Ctrl+Shift+Z` 撤销重做。
6. 相关回复：点击卡片头部展开 / 折叠；展开后改内容 → 预览与折叠摘要同步；回复对象填 `B` → 前缀「回复 火神:」+ 头部标签「回复 火神」，填 `路人` 原样显示，清空后前缀消失；点赞 / 点踩数字大于 0 才显示；添加回复 → 第 4 张卡片自动展开、默认作者火神、时间「刚刚」、预览「相关回复共4条」；移除后恢复 3 条。
7. 拖动 / 键盘排序：`.bili-drag-handle` 数量等于卡片数（测试前先 `scrollIntoViewIfNeeded` 让手柄进入 `.form-scroll` 可视区）；鼠标拖动第 1 张卡片手柄向下 → 卡片顺序与预览顺序同步变化；一次 `Ctrl+Z` 恢复原顺序、`Ctrl+Y` 重做；聚焦手柄 `Space` → `ArrowDown` → `Space` 可下移一位且撤销恢复（**折叠与展开状态都应生效**）；刷新后顺序保留。
8. 清空 / 示例：清空确认 → 主评论内容为空、无回复卡片、预览显示「暂无评论内容」且无回复区；撤销恢复；填入示例 → 恢复默认主评论与 3 条回复且全部折叠。
9. 刷新持久化：修改主评论 / 回复 / 成员后等待防抖 900ms 重载页面仍保留；localStorage 结构含 `root`、`replies` 且不再有 `text`。
10. 旧脚本迁移：向 `memefun:tool:bilibili-comment:v1` 写入旧结构 `{ status, text: 'A评论：…\nA时间：…\nB回复：…', title, endText, inputPlaceholder }` 后重载 → 表单与预览正确呈现（主评论、回复、回复对象 `C回复[火神]`、`[搜索：…]`、点踩），防抖后存储变为新结构。
11. 导出 PNG：尺寸 1197×2508（高清），四角 alpha=0，状态栏 `rgb(0,0,0)`、顶栏 `rgb(237,112,152)`、内容区白底；导出文件名 `B站评论-<YYYYMMDD-HHMMSS>.png`；首次导出仍走协议弹窗。
12. 导出 MP4：长回复列表时视频从顶部滚到底部（抽末帧应看到最后一条回复与底部提示），背景保持白底、顶栏粉色不变。
