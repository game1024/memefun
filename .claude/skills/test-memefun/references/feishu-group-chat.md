# 飞书群聊工具（`src/tools/feishu-group-chat/`）

模拟飞书风格群聊页面（参考 3 张飞书群聊截图）：群名 + 成员数顶栏、群置顶消息、多成员连续气泡圆角、@ 样式、红色闪电加急角标、引用回复块、入群系统提示、底部长表情回复。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'feishu-group-chat', title: '飞书群聊', path: '/feishu-group-chat', icon: <UsergroupAddOutlined /> }`
- 工具中心卡片图标共用 `is-feishu` 类（蓝 `#3370ff` / 浅蓝底 `#eef3ff`）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入/持久化、导出（文件名 `飞书群聊-<时间戳>`）
  - `types.ts`：`FeishuGroupConfig { groupName, memberCount, robotCount, pinnedText, pinnedBy, members, status, text }`、`FeishuGroupMember { letter, name, avatar, signature }`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:feishu-group-chat:v1'`、Kuroko 默认成员 A 黑子（我）/ B 火神 / C 黄濑 / D 绿间（均带签名）、`SAMPLE_TEXT`、默认群名「奇迹的世代」、10 名群成员、群置顶公告（置顶人 D → 绿间）
  - `parser.ts`：`parseFeishuGroupChat`，输出 `message | date | time | notice | invite` 项；消息项含 `from`（成员字母）、`text`、`quote`、`reactions`、`urgent`、`urgentTo`、`replyCount`、`readCount`、`readTotal`
  - `richText.ts`：`tokenizeMessage`（@ 提及 + URL 蓝链）、`resolveMemberToken`（字母 → 昵称）、`resolveMentionLettersText`（引用块内 @A 解析）、`splitMetaLinks`（签名中的 URL / 11 位手机号变蓝）、`resolveReactorName`（表情回复人解析）
  - `avatar.ts`：`isPresetAvatar`（预置头像圆形 `scale(1.18)`）
  - `components/FeishuGroupPreview.tsx`：手机壳内整页预览
  - `components/SettingsPanel.tsx`：手机信息 / 群聊信息 / 群置顶消息 / 群成员（昵称+头像+签名）/ 对话脚本 / 导出面板
  - `components/GuidePanel.tsx`：语法说明 + 示例
  - `styles.css`：预览样式（`fg-*` 前缀）与手机壳配色覆盖
- 共享资源：飞书表情渲染使用 `src/shared/components/FeishuEmoji.tsx` + `src/shared/lib/feishuEmoji.ts` + `src/shared/styles/feishu-emoji.css`，雪碧图 `src/assets/feishu/emoji-sprite.png`。

## 2. 视觉规范（375×812）

- 手机壳：白底；`.phone-screen:has(.fg-page)` 覆盖 `.status-bar` 白底、`.home-indicator` 为 `#f5f6f8` 底 + `#b3b3b3` 横条；保留灵动岛水印 `memefun·虚构`。
- 顶栏（48px）：左侧返回 chevron + 浅灰圆形 `…`；中间标题 18px / 600 `#1f2329` + 小 chevron，下方副标题 12px `#8f959e`：`{memberCount} 名群成员`，`robotCount > 0` 时追加 ` | {robotCount} 个机器人`；右侧仅摄像机图标（无电话听筒）+ 三点更多。
- 标签栏（38px，底边 `#ebedf0`）：`消息`（激活胶囊 `#e3eafa`、`#2c5ce0`）、`云文档`、`文件`、`Pin`，最右为三点 `…`（不是私聊的 `+`）。
- **群置顶消息卡片**（`pinnedText` 非空时显示在标签栏下方，不随聊天滚动）：`margin: 8px 12px 6px`，白底、1px `#e6e8eb` 边框、圆角 14px、轻阴影；左侧 30px 橙色 `#ee8a3f` 圆形置顶图标（白色上箭头+横线）；标题 16px / 500 单行省略；下方 13px `#8f959e`「由 {置顶人} 置顶」其中置顶人蓝色 `#2b5ce0`（`pinnedBy` 可填成员字母或昵称）；右侧 X 关闭图标 `#4e5969`。
- 消息区（`data-export-scroll` / `data-export-inner`）：
  - 日期分隔（`fg-date-divider`，14px/500 `#2b2c30` + 两侧 1px `#e5e6eb` 横线，左右 24px）、时间（14px `#707277` 居中）、撤回胶囊（同私聊）。
  - **入群系统提示**（`邀请：D 青峰`）：居中、无气泡，15px / 1.65 `#8f959e`，`绿间 邀请 青峰 加入此群，新成员入群可查看所有历史消息`，邀请人与被邀请人蓝色 `#2b5ce0`，最大宽 330px。
  - 消息行：左右 16px 内边距；头像槽 33px + 8px 间距，头像圆形 33px；消息内容列 `flex: 1`（为了给发送者行足够宽度）。
  - **发送者行**（仅同组第一条显示）：14px / 1.35 `#8a9099`，`昵称 | 个性签名`；昵称最多 150px 省略，`|` 为 `#b0b4bb`，签名单行省略；签名中的 URL 和 11 位手机号显示蓝色 `.fg-meta-link`（`#2b5ce0`）。同组后续气泡不显示头像与发送者行。
  - 气泡：基础圆角 12px，最大宽 273px，内边距 10px 13px，正文 17px / 1.58 `#1f2329`；A（我）= 蓝底 `#d5e2fd`，其他成员 = 灰底 `#f2f3f5`。
  - **已读标识**（仅 A 的消息，位于气泡右侧底对齐，17×17，绿色 `#43ad97`）：默认/全部已读 → 圆环 + 对勾（`.fg-read-check`）；部分已读（`0 ≤ readCount < readTotal`）→ 圆形进度条 `.fg-read-progress`：外圈圆环 + 内部饼形扇区（从 12 点方向顺时针，半径 6，与外圈内缘留白约 3px，比例 = readCount / readTotal；0 人已读只显示空心圆环）；readTotal 取 `已读：n/m` 的 m，否则取群成员数 memberCount。
  - **连续气泡圆角**（同私聊）：第一条 `is-first` 左下角 4px；后续 `is-cont` 左上角 4px；中间气泡（`is-cont` 且非 `is-last`）左下角也 4px；最后一条左下角 12px；右侧两角恒 12px；同组间距 4px（`.is-followed`），不同发送者 24px。
  - **@ 样式**：`@A` / `@我的昵称`（提及当前用户）→ 蓝底 `#2f5ee6` 白字圆角胶囊 `.fg-mention.is-self`（`display: inline-block; line-height: 1.35; padding: 0 7px 2px`，用 2px 底部内边距抵消 Noto Sans SC 字形在行框内偏下约 1px 的问题，保证白字与蓝底光学垂直居中）；`@其他人`、`@所有人` → 蓝色 `#2b5ce0` 文字 `.fg-mention`；成员字母 `@B` 自动替换为成员昵称。消息正文中的 URL 渲染为蓝色 `.fg-link`（`word-break: break-all`）。
  - **引用回复块**（消息开头 `[引用：A：原消息]`）：气泡内顶部，左侧 2px `#c9cdd4` 竖线 + 6px 间距，文字 15px `#8f959e` 单行省略，格式 `作者: 引用内容`（作者字母解析为昵称，引用内容中的 `@A` 字母也解析为 `@昵称`，但不做蓝色高亮）。
  - **加急标识**（`加急：B`）：气泡左上角绝对定位 24×24 红色角标 `.fg-urgent-flag`（`#de5b4f` 三角形圆角外沿 + 白色闪电）。气泡下方另起一行 `.fg-urgent-line`：红色实心闪电图标 `#e2574c` + 灰色「加急给」`#9a9a9c` + 蓝色目标昵称 `#2b5ce0`。目标可写成员字母或昵称（`加急：` 留空则只显示角标，不显示加急行）。
  - **回复数入口**（`回复数：2`）：气泡下方蓝色 `#2b5ce0` 15px，实心对话气泡图标（内含 3 个白点）+「N 条回复」。
  - **表情回复 chip**：气泡底部（同私聊）：高 25px 胶囊，A 气泡底 `#bfd1f9`、他人气泡底 `#e4e6eb`，内含 20px 雪花图表情 + 1px 分隔线 + 13px 回复人昵称。
- 悬浮回到底部按钮（`.fg-scroll-down`）：内容溢出且当前不在底部时显示在右侧（`position: absolute; right: 12px; bottom: 112px`），44px 白色圆形 + 阴影 + 双下箭头，点击平滑滚动到底部；滚动到底后自动隐藏。导出/截图会包含当前显示的按钮（与参考图 3 一致）。
- 底部输入区：白色输入框高 49px、圆角 13px、`发送给 {群名称}` 17px `#8f959e` + 右侧展开图标；下方 42px 七图标工具栏（笑脸、@、麦克风、图片、Aa、加号、浅灰发送箭头）。

## 3. 脚本语法与解析

```text
日期：今天
时间：15:29
A说：@B 周末的练习赛可以开始报名了吗
加急：B
回复数：2
B说：[引用：A：@B 周末的练习赛可以开始报名了吗] @A 可以，先确认大家的时间
C说：我周六下午都有空
C说：地点还是老地方吗
表情回复：OK
邀请：D 青峰
日期：昨天
时间：昨天 21:10
D说：@所有人 场馆已经约好了，周六下午两点集合
B说：赛程表 https://example.com/schedule 大家记得看
表情回复[C]：THUMBSUP
A说：@D 好的，我带训练服
```

- `X说：`：A–Z 任意成员字母；A 为我（蓝色气泡 + 已读勾选）；未配置字母回退为 `成员X` + 调色板头像。
- `[引用：作者：原消息] 正文`：写在消息正文最前面，生成引用回复块；作者可写成员字母或昵称；方括号内按第一个中/英文冒号拆分作者与内容。
- `加急：B` / `加急：火神`：附着到**紧邻的上一条消息**；给气泡加红色闪电角标，并记录加急目标（字母自动解析为昵称）。
- `回复数：2`：附着到上一条消息，显示「2 条回复」（0 隐藏，上限 999）。
- `已读：7` / `已读：7/10` / `已读：全部`：附着到上一条消息，设置已读人数；分母省略时取配置的群成员数。`readCount >= readTotal` 或未写该行 → 绿色对勾；`0 ≤ readCount < readTotal` → 圆形进度条（如 `已读：7` 且群成员 10 显示 70% 扇区）；`已读：0` 显示空心圆环；仅对 A（我）的消息生效，其他人消息忽略该标识。
- `表情回复：OK` / `C表情回复：OK` / `表情回复[C]：OK`：附着到上一条消息；`reactor` 解析顺序：方括号内容 > 字母前缀 > `null`（自动：取第一个不是该消息发送者的成员，如 2 人场景即对方）；支持表情 key（`OK`、`THUMBSUP`、`DONE`…不区分大小写）或中文名（`赞`、`鼓掌`…）；未知表情退化为文字。
- `邀请：D 青峰`：`邀请人 被邀请人`，中间用空白分隔；邀请人可写成员字母；被邀请人原样显示；渲染标准入群文案。
- `日期：` / `时间：` / `撤回：`：同飞书私聊。
- 群置顶消息不是脚本行，而是在右侧「群置顶消息」面板设置（内容 + 置顶人）；置顶内容清空即隐藏整条卡片。

## 4. 踩坑记录

- **@ 解析顺序**：`richText.ts` 必须优先匹配 `@所有人` → 已知成员昵称（按长度倒序）→ 字母/ASCII 串 → 中文兜底（要求后接空白/标点/行尾，避免吞掉后续正文）。`@A` 这类单字母解析为成员昵称，等于 A 的昵称时标记 `self` 用于蓝底胶囊。
- **引用块里的 @**：不能复用主文本的蓝色高亮，只做 `@A → @昵称` 文本替换（引用块整体灰色）。
- **加急/回复数/已读/表情回复的附着对象**：只能附着到 `items` 最后一项且类型必须是 `message`（遇到日期/时间/邀请/撤回后不跨过）。`加急`、`回复数`、`已读` 不产生新 item，只修改最后一条消息对象。
- **已读进度扇区**：用 SVG path `M12 12 L12 6 A6 6 0 largeArc 1 endX endY Z` 从 12 点顺时针绘制（`largeArc = fraction > 0.5`），不要用 conic-gradient（html-to-image 导出兼容性差）；进度条与对勾共用 `.fg-read-check` 容器尺寸 17px 和绿色 currentColor。
- **在脚本里写独立的 `引用：` 行不会生效**（会被忽略）；引用必须内联在 `X说：` 的消息开头 `[引用：…] 正文`。
- **表情雪碧图**：复用共享 `FeishuEmoji`（`<img>` 窗口方案），生产与开发导出 PNG/视频都验证可显示；不要改成 background-image。
- **头像**：预置头像圆形裁剪需 `scale(1.18)`，外层 `.fg-avatar` `overflow: hidden; border-radius: 50%`。
- **滚动按钮**：`ResizeObserver` 观察 `.fg-scroll` 与其第一个子元素（`.fg-scroll-inner`）更新显示状态；新增消息自动滚到底部后按钮隐藏；点击按钮平滑滚动。导出节点 `.phone-frame` 包含该按钮，参考图中的悬浮按钮即来自此元素。
- **设置面板**：成员编辑器需要保留 A 不可删除（A 是“我”），添加成员按字母自动分配未使用头像；`memberCount` 只影响顶栏副标题，与可发言成员列表数量无关。

## 5. 验收要点（Playwright + PIL/ffprobe）

1. 工具中心共 11 张卡片，「飞书群聊」可进入 `#/feishu-group-chat`，顶部标题「飞书群聊」，卡片图标共享 `is-feishu` 蓝色样式。
2. 默认预览：标题「奇迹的世代」、副标题「10 名群成员」；标签栏 消息/云文档/文件/Pin/…；置顶卡片 `[群公告] …`、`由 绿间 置顶`；`今天` 日期分隔、`15:29` 时间；Kuroko 成员对话。
3. @ 样式：`@B` → `@火神` 蓝色文字（`rgb(43,92,224)`）；B 消息 `@A` → `@黑子` 蓝底白字胶囊（bg `rgb(47,94,230)`、白字、`.is-self`）；`@所有人`、`@D`→`@绿间` 为蓝色文字；消息内 URL 蓝色 `.fg-link`。
4. 加急：A 第一条气泡有 `.fg-urgent-flag` 红色角标，气泡下方 `.fg-urgent-line` 文案「加急给 火神」（目标蓝色）；回复数显示「2 条回复」；同一人连续气泡圆角依次 (tl,bl)=(12,4)/(4,4)/(4,12)，仅同组第一条显示头像与发送者行。已读：默认示例第一条 A 消息 `已读：7`（群成员 10）显示 `.fg-read-progress`（扇区比例 0.7，aria-label「已读 7/10」），后续未写 `已读` 的 A 消息显示对勾；`已读：0` 只显示空心圆环且无 pie path；`已读：8/12` → 2/3 扇区；`已读：12`（≥10）→ 对勾；`已读：全部` → 对勾；B 等其他成员消息不显示已读标识。
5. 引用与入群：B 气泡内引用块文本 `黑子: @火神 周末的练习赛可以开始报名了吗`（单行省略）；邀请行 `绿间 邀请 青峰 加入此群，新成员入群可查看所有历史消息`，两个名字在 `.fg-invite-name` 中且为蓝色。
6. 表情回复：C 消息后有 `OK` 雪碧图 + 回复人「黑子」（默认另一位成员）；`表情回复[C]：THUMBSUP` 在 B 气泡底部显示点赞雪碧图 + 「黄濑」；多回复/未知表情回退正常。
7. 设置修改：改群名称 → 顶栏与输入框占位同步；改群成员数/机器人数 → 副标题变为 `12 名群成员 | 35 个机器人` 样式；改置顶内容/置顶人（字母或昵称）→ 置顶卡片实时更新，清空内容后卡片隐藏。刷新后配置保留。
8. 导出 PNG：`飞书群聊-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0，导出图含置顶卡片、加急角标、@ 胶囊、雪花图表情（生产构建同样验证）；MP4 视频导出成功。
9. 滚动按钮：内容溢出且未到底部时显示 `.fg-scroll-down`，点击后滚到底部且按钮隐藏；滚动消息时重新出现。
10. 回归飞书私聊：共享 FeishuEmoji 迁移后 `/feishu-chat` 表情回复仍正常渲染与导出。
