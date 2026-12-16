# 飞书私聊工具（`src/tools/feishu-chat/`）

模拟飞书风格私聊页面的子应用：顶栏昵称 + 个性签名 + 标签栏、日期/时间分隔、连续气泡圆角分组、已读勾选、气泡底部表情回复。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'feishu-chat', title: '飞书私聊', path: '/feishu-chat', icon: <SendOutlined /> }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-feishu` 类（蓝色 `#3370ff` / 浅蓝底 `#eef3ff`）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入/持久化、导出（文件名 `飞书对话-<时间戳>`）
  - `types.ts`：`FeishuChatConfig { otherName, signature, myAvatar, otherAvatar, status, text }`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:feishu-chat:v1'`、`SAMPLE_TEXT`（黑子的篮球默认对话）、`DEFAULT_CONFIG`（对方 火神，签名「篮球就是我的全部！」，我的头像 黑子，状态栏 22:01 / 5G / 86%）
  - `parser.ts`：`parseFeishuChat`，输出 `message | date | time | notice` 项；消息项含 `from`、`text`、`reactions[]`
  - `avatar.ts`：`isPresetAvatar`（预置头像圆形放大 `scale(1.18)`，同 bilibili）
  - 表情元数据与渲染已移到共享层：`src/shared/lib/feishuEmoji.ts`（key → 雪碧图坐标 + 中文名、`resolveFeishuEmoji`）与 `src/shared/components/FeishuEmoji.tsx`（雪碧图窗口组件，带 `src/shared/styles/feishu-emoji.css`），飞书私聊/群聊共用
  - `components/FeishuPreview.tsx`：手机壳内整页预览（顶栏、标签栏、滚动消息区、底部输入区与工具栏）
  - `components/SettingsPanel.tsx`：手机信息 / 对方昵称 / 个性签名 / 双方头像 / 对话脚本 / 导出面板
  - `components/GuidePanel.tsx`：语法说明 + 示例
  - `styles.css`：预览样式与手机壳配色覆盖
- 资源：`src/assets/feishu/emoji-sprite.png`（复制自飞书 `D:\Feishu\app\assets\emoji\sprite-min.png`，1785×1728，272 个表情的雪碧图，约 633KB）。如需更新表情表，用同目录 `sprite-meta.json` 的 `keyMap` + `coords` 和 `emojiKeyToI18n.json` 的 `zh-CN` 名重新生成 `emoji.ts`。

## 2. 视觉规范（按 375×812 参考图比例）

- 字体：`.fc-page` 继承 `phone.css` 的 `.phone-screen` 现代无衬线字体栈（macOS PingFang SC，Windows 优先 Noto Sans SC）；不要把它加进微信 `WeChat Sans Std` 规则。
- 手机壳：白底；`.phone-screen:has(.fc-page)` 覆盖 `.status-bar` 白底、`.home-indicator` 为 `#f5f6f8` 底 + `#b3b3b3` 横条；灵动岛水印 `memefun·虚构` 保留。
- 顶栏（高 48px）：左侧返回 chevron + 浅灰圆形 `…`（`#f2f3f5` 27px 圆、3 个 3px 点）；中间绝对居中、`width: calc(100% - 140px)` 最大 232px——标题 18px / 600 `#1f2329` + 12px 灰色 chevron，下方签名 12px `#8f959e` 单行省略；**签名中的 `http(s)://` 网址用 `#4a66b5` 蓝色显示**（参考图中「预发mock:」灰 + 链接蓝）；右侧电话+摄像机图标与三点更多。
- 标签栏（高 38px，底部 1px `#ebedf0`）：`消息` 激活（蓝底胶囊 `#e3eafa`、图标与文字 `#2c5ce0`、500 字重）、`云文档`（蓝文档图标）、`文件`（黄文件夹图标）、`Pin`（绿图钉图标）、最右 `+`。字号 15px。
- 消息区（`data-export-scroll` / `data-export-inner`）：
  - 日期分隔：`日期：11月27日` → 14px / 500 `#2b2c30`，两侧 `#e5e6eb` 1px 横线（左右 24px 外边距、gap 12px）。
  - 时间分隔：`时间：11月27日 14:15` → 14px `#707277` 居中，下边距 20px。
  - 消息行：左右 16px 内边距；头像槽 33px + 间距 8px，头像圆形 33px（预置头像 `scale(1.18)`）；气泡左起点 x≈57px，最大宽 273px。
  - **同一发送者连续气泡（核心细节）**：气泡基础圆角 12px。分组中第一条 `is-first` → 左下角 4px；后续气泡 `is-cont` → 左上角 4px；中间气泡（`is-cont` 且非 `is-last`）左下角也是 4px、左上角 4px；最后一条左下角保持 12px；右侧两角始终 12px。同组气泡间距 4px（`.is-followed`），不同发送者间距 24px；**仅同组第一条显示头像**，其余占位留空。
  - 气泡配色：对方（B）灰底 `#f2f3f5`，我（A）蓝底 `#d5e2fd`；正文 17px / 1.58，颜色 `#1f2329`，内边距 10px 13px。
  - 已读勾选：我（A）的每条气泡右侧、底对齐 17px 绿色 `#43ad97` 圆圈对勾（`margin-bottom: 1px`，gap 7px）。
  - **气泡底部表情回复**：渲染在气泡内部文字下方（`margin-top: 8px`），胶囊 chip 高 25px、圆角 999px；我气泡 chip 底 `#bfd1f9`、对方气泡 chip 底 `#e4e6eb`；内容 = 20px 雪花图表情 + 1px 竖线分隔 + 13px 回复人昵称（我的显示「我」，对方显示对方昵称，颜色 `#5d697d`）。
- 底部输入区（总高约 99px，上方无边框）：底色 `#f5f6f8`；白色输入框高 49px、圆角 13px、左右 10px 外边距，占位文字 `发送给 {对方昵称}` 17px `#8f959e`，右侧 18px 展开图标；下方 42px 工具栏（7 个图标均分：笑脸、@、麦克风、图片、Aa、加号圆圈、浅灰发送箭头 `#b4b8c0`）。

## 3. 脚本语法与解析

```text
日期：11月27日
时间：11月27日 14:15
B说：黑子，周末的练习赛你来看了吗
B说：青峰那家伙又放我们鸽子了
A说：去了，火神君最后那个灌篮很帅
表情回复：OK
B说：对方的消息
A表情回复：赞
B表情回复：THUMBSUP
撤回：火神撤回了一条消息
```

- `A说：` = 我（蓝色气泡 + 已读勾选），`B说：` = 对方（灰色气泡）；中英文冒号均可。
- `日期：` → 带横线日期分隔；`时间：` → 居中灰色时间；`撤回：` → 居中浅灰胶囊提示。
- `表情回复：OK` / `[OK]` / `赞`（正则 `^(?:([AaBb])\s*)?表情回复\s*[：:]\s*(.*)$`）：给**紧邻的上一条消息**附加一个表情回复；若上一条是 `日期/时间/撤回` 分隔则忽略。
  - 不写字母：若目标是 A（我的消息）由对方回复（显示对方昵称）；若目标是 B（对方消息）由我回复（显示「我」）。
  - 写 `A表情回复：` → 我回复；`B表情回复：` → 对方回复。
  - 同一气泡可多行追加多个回复；相同 emoji + 回复人自动去重。
  - 表情解析：`resolveFeishuEmoji` 支持 key（`OK`、`THUMBSUP`、`DONE`、`APPLAUSE`、`SMILE`…，key 匹配不区分大小写）或中文名（`赞`、`鼓掌`、`笑哭`…，来自 `emojiKeyToI18n.json` 的 zh-CN 字段）；未知表情退化为 chip 内灰色文字（`fc-emoji-fallback`，最多 96px 省略）。
- 默认对话为黑子的篮球（A=黑子/我，B=火神/对方）。

## 4. 踩坑记录

- **雪碧图在导出中消失**：必须用 `<img>` 绝对定位在 `overflow: hidden` 的窗口内（`FeishuEmoji.tsx`），不要用 CSS `background-position`；html-to-image 对每张 `<img>` 内联 data URL，开发版（localhost 资源）与生产版（`chrome-extension://` 资源）导出 PNG/视频都已验证表情正常显示。生产构建会把雪碧图打进 `.output/edge-mv3/assets/emoji-sprite-*.png`。
- **连续气泡圆角**：不要在 parser 里分组，直接在预览中看相邻 item（`items[index ± 1]` 是否同为 `message` 且 `from` 相同）计算 `is-first` / `is-cont` / `is-last` 与 `.is-followed`；注意 reaction 不影响相邻判断。
- **头像圆形与预置头像**：与 bilibili 相同，预置头像是白底圆角方形插画，圆形裁剪需要 `img.is-preset { transform: scale(1.18) }` 且外层 `.fc-avatar` 负责 `overflow: hidden; border-radius: 50%`。
- **签名截断**：签名容器单行 `text-overflow: ellipsis`，内部把 URL 拆成 `<span class="fc-signature-link">` 仍可正常省略。
- **导出**：沿用 `PhoneFrame` + `data-export-scroll`（`.fc-scroll`）/ `data-export-inner`，图片与视频/GIF 导出自动可用；文件名前缀 `飞书对话-`；3× 高清导出 1197×2508，四角 alpha=0。
- **首次导出协议**：沿用 `useExportAgreement`；`localStorage['memefun:app:export-agreement:v1']` 必须是裸字符串 `accepted`（不是 JSON 带引号）。

## 5. 验收要点（Playwright + PIL/ffmpeg）

1. 工具中心共 10 张卡片，「飞书私聊」可进入 `#/feishu-chat`，顶部标题「飞书私聊」，卡片图标蓝色系 `is-feishu`。
2. 默认预览：标题「火神」、下方签名「篮球就是我的全部！」、标签栏 消息/云文档/文件/Pin、日期分隔「11月27日」、时间「11月27日 14:15」、Kuroko 对话；灵动岛 `memefun·虚构` 不溢出；无 console/page error。
3. 编辑对方昵称与签名（含 `https://...`）→ 顶栏标题/签名实时变化，URL 部分有 `.fc-signature-link` 蓝色 span；底部占位文字同步为 `发送给 <昵称>`。
4. 连续气泡：输入 B 连续 3 条 → 圆角依次为 (tl,bl)=(12,4) / (4,4) / (4,12)，右侧始终 12；仅第 1 条有头像；行间距第一条后有 `is-followed`。A 连续消息同理且每条都有绿色已读勾选。
5. 表情回复：A 消息后 `表情回复：OK` → 该气泡内出现橙色 OK 雪碧图 + 分隔线 + 对方昵称；B 消息后 `表情回复：赞` → 出现点赞雪碧图 + 「我」；`A表情回复：` / `B表情回复：` 指定回复人正确；未知表情显示 fallback 文案；多行回复形成多个 chip；刷新后配置保留。
6. 导出 PNG：`飞书对话-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0，导出图中气泡圆角、雪碧图表情与预览一致（生产构建同样验证）；MP4 视频导出成功（h264，约 7.7s，抽取帧检查底部内容可见）。
7. 切换 9:16 / 9.5:16 时顶栏、输入区与消息滚动区正常（`.fc-scroll` 自适应高度，底部输入区不被裁切）。
