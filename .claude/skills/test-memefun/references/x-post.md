# X 帖子工具（`src/tools/x-post/`）

模拟 X（Twitter）暗色「Lights out」帖子详情页的子应用：主帖 + 筛选栏 + 线程回复列表。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'x-post', title: 'X 帖子', path: '/x-post', icon: <XOutlined />, ... }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-x` 类（黑底 `#0f1419` + 白色图标）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入校验与旧版作者字段迁移、导出（文件名 `X帖子-<时间戳>`）、回复排序 `reorderReplies`
  - `types.ts`：`XVerified`（`none` / `blue` / `gold`）、`XUser`（`id` / `name` / `handle` / `avatar` / `verified`）、`XMediaItem { image, duration }`、`XCounts { replies, reposts, likes, bookmarks }`（均为字符串，支持 `3.2K`）、`XQuote`（`userId` / `time` / `replyTo` / `text` / `media`）、`XMainPost`（`pinned` / `userId` / …）、`XReply`（`id` / `userId` / … / `quote`）、`XPostConfig`（`status` / `users` / `main` / `replies`）
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:x-post:v1'`、`MAX_REPLIES = 20`、`MAX_MEDIA = 2`、`MAX_USERS = 60`、`MAX_TEXT = 4000`、`SAMPLE_USERS`（黑子哲也 / 赤司征十郎 / 黄濑凉太）、`SAMPLE_MAIN`、`SAMPLE_REPLIES`（5 条《黑子的篮球》示例）、`SAMPLE_QUOTE`、`makeSampleUsers` / `ensureSampleUsers` / `makeSampleReplies` / `isSampleReplies` / `makeNewUser` / `makeNewReply`
  - `parser.ts`：`tokenizeXText`（链接 / @提及 / #话题 分词）、`formatHandle`（自动补 @）、`showCount`（空或 0 隐藏计数）
  - `avatar.ts`：`isPresetAvatar`
  - `media.ts`：`readMediaFile`（上传媒体压缩为最长边 1280px 的 JPEG data URL）
  - `mediaPosters.ts`：默认示例的 5 张内置 SVG 海报 data URL（`X_POSTER_MAIN` 青蓝 KUROKO 16:9、`X_POSTER_PHANTOM` 浅青 The Phantom Sixth Man 16:9、`X_POSTER_WATCH` / `X_POSTER_WINTER` 两张方形、`X_POSTER_TACTICS` 深色球场→战术板 16:9）
  - `components/XIcons.tsx`：返回箭头、置顶图钉、`VerifiedBadge`（蓝标圆 + 金标扇贝）、Grok、更多、星芒、回复 / 转发 / 喜欢 / 书签 / 分享 / 静音 / 折叠箭头 / 悬浮气泡等 SVG
  - `components/XPreview.tsx`：手机壳内整页预览（`.x-page`，滚动区 `.x-body` 带 `data-export-scroll` / `data-export-inner`，右下固定 `.x-fab`）；通过 `config.users` 按 `userId` 解析主帖 / 回复 / 引用作者，找不到时回退「已移除用户」+ `makePaletteAvatar`
  - `components/SettingsPanel.tsx`：手机信息 / 用户（头像、昵称、@账号、蓝标 / 金标、添加 / 移除）/ 主帖（用户下拉、置顶、Made with AI、正文、媒体、时间 / 浏览、计数）/ 回复折叠卡片（用户下拉、时间、线程线、正文、媒体、广告、引用帖子含引用作者下拉、计数）/ 导出面板；回复列表使用 `@dnd-kit/core` + `@dnd-kit/sortable` 拖动排序，键盘坐标使用共享 `src/shared/lib/keyboardSort.ts` 的 `createCenteredKeyboardCoordinates`
  - `components/GuidePanel.tsx`：使用说明
  - `styles.css`：预览与表单样式（含 `.x-user-*` 用户池编辑器）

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

- **用户池** `config.users: XUser[]`：每位用户包含 `id`、`name`、`handle`（可带或不带 @）、`avatar`、`verified`（蓝标 / 金标 / 无）。默认 3 位用户：`黑子哲也`（`@KurokoTetsuya`，金标，黑子头像）、`赤司征十郎`（`@AkashiSeijuro`，金标，赤司头像；id 仍为 `sample-user-tactiboard` 兼容旧配置）、`黄濑凉太`（`@KiseRyota`，蓝标，黄濑头像）。最多 `MAX_USERS = 60`，至少保留 1 位用户（只剩 1 位时不显示移除按钮）。
- 主帖 `main`、回复 `replies[]` 与引用 `quote` 都只保存 `userId`，不再内嵌 `name` / `handle` / `avatar` / `verified`；预览按 `userId` 从用户池解析作者，修改用户信息（昵称、账号、头像、认证）会同步到该用户的全部内容。找不到 `userId` 时预览回退「已移除用户」（无账号、无认证、`makePaletteAvatar`），作者下拉追加「已移除用户」兜底选项。
- 主帖字段：`pinned`、`userId`、`text`、`media`（≤2）、`aiLabel`、`timeText`、`views`、`counts`。
- 回复字段：`id`、`userId`、`time`、`text`、`media`（≤2）、`aiLabel`、`adFrom`（非空即广告回复：显示 `Ad from …`、隐藏时间与 Grok 图标）、`thread`、`counts`、`quote`（可空）。
- 引用帖子 `quote` 字段：`userId`、`time`、`replyTo`（显示为 `Replying to @handle`）、`text`、`media`（≤2）。开启引用时默认沿用当前回复的 `userId`、`time: 'Nov 25'`、`replyTo` 为该用户原始 `handle`、空正文。
- 新增用户默认 `新用户` / `@new_user` / 未认证，头像优先选未使用的角色预置，否则 `makePaletteAvatar`；新增回复默认使用主帖作者（若主帖作者已被移除则取第一位用户），`time: 'Nov 25'`、其余为空/关闭。
- 面板中的作者选择统一用 `UserSelect`（`.x-user-select`，前缀「用户」，下拉选项显示「昵称 · @账号」，已选状态用 `labelRender` 只显示昵称）：主帖卡片、展开的回复卡片、引用编辑卡片各一个；`aria-label` 分别为「主帖作者」「回复作者」「引用帖子作者」。认证切换只保留在「用户」面板的 `VerifyToggles`（`.x-verify-btn.is-blue` / `.is-gold`，再次点击取消）。
- 「回复 / 转发 / 喜欢 / 书签」四个计数输入框的前缀带对应线性图标，主帖、回复与引用卡片共用 `CountsEditor`。
- `handle` 显示时自动补 `@`；`replyTo` 同理；计数为字符串，空或 `0` 不显示；`views` 加粗显示。
- 媒体上传：`添加媒体` 打开文件选择器并追加到末尾（最多 2 张）；`更换图片` 替换对应图片；`时长` 留空为静态图，填写后显示时长角标与静音钮；最多 10MB、图片压缩为最长边 1280px JPEG。
- 回复卡片可折叠：默认折叠，仅显示「回复 N · 作者昵称」摘要与 广告 / 引用 / 媒体 小标签；新增回复会自动展开；「填入示例」「清空」会重置展开状态并走 Popconfirm。「填入示例」重置 5 条示例回复并通过 `ensureSampleUsers` 补齐缺失的 3 位示例用户（不覆盖已有用户的修改）。
- 回复拖拽排序（dnd-kit）：`SettingsPanel.tsx` 内 `DndContext`（`closestCenter`）+ `SortableContext`（`verticalListSortingStrategy`），`ReplyEditor` 用 `useSortable({ id: reply.id })` 把 `ref` / `transform` / `transition` 挂到 `.x-reply-card`。只有卡片头部左侧的 `.x-drag-handle`（`HolderOutlined`，`touch-action: none`）绑定 listeners/attributes，PointerSensor 需移动 6px 才激活，KeyboardSensor 支持空格拿起 + 上下方向键 + 空格放下；拖拽结束调用 `index.tsx` 的 `reorderReplies`（`arrayMove`），`setConfig(..., { coalesce: false, key: 'replies:reorder', label: '调整回复顺序' })` 保证一次拖动占一步历史；`aria` 播报为中文。键盘坐标使用 `createCenteredKeyboardCoordinates(replyIds)`（把拖拽矩形中心对准目标卡片中心，折叠 / 展开高度差很大时方向键也有效，且可连续按多次方向键）。
- 撤销 / 重做：全部编辑走 `useConfigHistory`，`usePersistConfig` 400ms 防抖持久化；新增 / 移除用户、切换作者、认证、排序、清空 / 填入示例都各占一步。导出沿用 `useExportSettings` 全量格式（图片 + 视频 / GIF）。
- **旧版配置迁移**：localStorage 没有 `users` 数组（旧结构把 `name` / `handle` / `avatar` / `verified` 直接存在 `main`、`replies[]`、`quote` 上）时，`migrateLegacyConfig` 按首次出现顺序抽取作者并按 @账号（无账号时按昵称 + 头像）去重生成 `users`，为主帖 / 回复 / 引用回填 `userId`；旧的示例广告账号 `TactiBoard` / `@tactiboard` 会规范化为 `赤司征十郎` / `@AkashiSeijuro`（新结构里若已有该旧账号名也会在 `readUser` 时规范化）。下一次防抖持久化即写为新结构。
- 默认示例《黑子的篮球》主题：主帖作者黑子哲也（`@KurokoTetsuya`，金标，置顶，4 段正文，青蓝 KUROKO 海报 0:17，Made with AI，`2:00 PM · Nov 25, 2026`，`128.6K` Views，158 / 226 / 824 / 67）；5 条回复依次为：黑子哲也长文列表 + 海报（线程线）、黑子哲也链接 + 双图 0:28/0:23、赤司征十郎广告回复（`@AkashiSeijuro`，`Ad from tactiboard.example`，334 / 3.2K）、黄濑凉太（`@KiseRyota` 蓝标，线程线）、黑子哲也引用回复（引用帖子作者黑子哲也 + 双图 0:29/0:23）。共 3 位用户、7 张媒体、5 个时长角标、3 个 Made with AI、1 个广告标签、1 个引用卡片、2 条线程线、2 条分割线、4 条带 Grok 图标的回复（广告回复没有）。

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
2. 默认预览：置顶主帖（黑子哲也 / @KurokoTetsuya / 金标 / Follow / 17px 中文正文 4 段 / 青蓝海报 + `0:17` + 静音钮 / `Made with AI` / `2:00 PM · Nov 25, 2026 · 128.6K Views` / 158、226、824、67，主帖无 Grok）；筛选栏 Relevant / View quotes；5 条回复（依次为 黑子长文列表、黑子链接双图、赤司征十郎广告、黄濑凉太、黑子「点这里：」引用回复）、1 个引用卡片（作者黑子哲也）、7 张媒体、时长角标 `0:17, 0:28, 0:23, 0:29, 0:23`、3 个 `Made with AI`、1 个 `Ad from tactiboard.example`、2 条线程线 `.x-reply.is-thread`、2 条 `.x-divider`、4 条回复带 Grok（仅广告回复没有）；@ 提及 4 个、链接 5 个为 `.x-token` 蓝色；右下 `.x-fab` 存在；无 console/page error。
3. 默认表单：面板顺序为 手机信息 → 用户 → 主帖 → 回复；用户 3 位（黑子哲也 / 赤司征十郎 / 黄濑凉太），账号与认证高亮正确（黑子金标、赤司金标、黄濑蓝标）；主帖用户下拉显示「黑子哲也」，回复 5 张折叠卡片摘要依次为 黑子哲也、黑子哲也、赤司征十郎、黄濑凉太、黑子哲也，广告 / 引用标签正确。
4. 用户池联动：改黑子昵称 → 主帖、3 条其回复、引用卡片与回复摘要同步；改 @账号 → `formatHandle` 自动补 @ 并同步；切换黄濑认证（蓝标 → 无 → 金标）→ 其回复徽标出现 / 消失；撤销 / 重做均正常。
5. 作者下拉：主帖用户下拉切换为黄濑凉太 → 昵称、账号、头像、蓝标同步；展开回复卡片切换作者为赤司征十郎 → 预览与卡片摘要同步；引用帖子编辑里的用户下拉切换作者 → 引用卡片昵称 / 账号 / 认证同步；`Ctrl+Z` 撤销恢复。
6. 添加回复：第 6 条卡片自动展开，默认作者为主帖作者（黑子哲也），下拉可切换为其他用户；新增回复正文 / 时间实时同步；移除后恢复 5 条。添加用户：新用户 `新用户` / `@new_user` / 未认证，出现在下拉选项中；可改昵称账号并选为回复作者；移除被引用的用户后预览回退「已移除用户」且下拉显示兜底选项，撤销可恢复；只剩 1 位用户时无移除按钮。
7. 引用帖子：在黄濑的回复上开启引用 → 新引用卡片作者默认黄濑凉太、`Replying to @KiseRyota`、蓝标；关闭后移除。
8. 媒体：主帖「添加媒体」上传 PNG 后变为双列 2 张（`.x-media-grid.is-multi`），填写时长 `0:09` 显示角标，移除后恢复 1 张。
9. 回复交互：点击卡片头部展开 / 折叠；改内容实时同步摘要；切换线程线使线程线 -1、分割线 +1，切回恢复；清空广告域名后隐藏 `Ad from`、显示时间与 Grok 图标，填回恢复；清空 → `.x-empty`，撤销恢复；填入示例恢复默认 5 条并重置折叠状态。
10. 拖动排序：`.x-drag-handle` 数量等于卡片数（测试前先 `scrollIntoViewIfNeeded`）；鼠标拖动第 1 张卡片手柄向下 → 卡片顺序与预览顺序同步变化（用回复正文前缀区分同名黑子回复）；一次 `Ctrl+Z` 恢复原顺序、`Ctrl+Y` 重做；聚焦手柄 `Space` → `ArrowDown` × 2 → `Space` 可将第 1 条下移两位且撤销恢复；展开高卡片后 `Space` → `ArrowDown` → `Space` 仍能下移一位；刷新后顺序保留。
11. 刷新持久化：修改用户昵称后等待防抖 900ms 重载页面仍保留；localStorage 含 `users` 数组，`main` / `replies[]` / `quote` 只含 `userId` 不再含 `name` / `handle` / `avatar` / `verified`。
12. 旧版迁移：向 `memefun:tool:x-post:v1` 写入旧结构（主帖 / 回复 / 引用内嵌作者字段，含 `TactiBoard` / `tactiboard` 账号）后重载 → 预览与表单正确，`users` 按首次出现去重为 3 人且顺序为黑子哲也 / 赤司征十郎 / 黄濑凉太，引用作者复用同一 `userId`，`TactiBoard` 规范化为 `赤司征十郎` / `@AkashiSeijuro`，防抖后存储为新结构。
13. 导出 PNG：首次导出弹协议 → 勾选同意后下载 `X帖子-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0，黑底与白色灵动岛水印正常。
14. 导出 MP4：h264、1196×2508、30fps、1299 帧、约 43.3s（默认滚动距离 1676px）；首帧显示主帖顶部与海报，末帧显示末尾黄濑凉太 → 黑子哲也引用卡片的操作栏，黑底无露白。
