# 微信聊天列表工具（`src/tools/wechat-chat-list/`）

模拟微信首页「微信」Tab 会话列表的子应用。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'wechat-chat-list', title: '微信聊天列表', path: '/wechat-chat-list', icon: <UnorderedListOutlined /> }`
- 工具中心卡片使用默认绿色图标样式，不需要额外 `is-*` 类。
- 目录：
  - `index.tsx`：配置载入/清洗、localStorage 持久化、导出（文件名 `微信聊天列表-<时间戳>`）
  - `types.ts`：`OfficialAvatarId`（`news` / `file-transfer` / `official-accounts` / `service-accounts` / `customer-service` / `wechat-team` / `folded-chats` / `wechat-pay`）、`ChatListItem { id, name, preview, time, unread, official, avatar }`、`ChatListConfig { status, chats }`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:wechat-chat-list:v1'`、`MAX_CHATS = 40`、`SAMPLE_CHATS`、`DEFAULT_CONFIG`、`createChatId` / `makeSampleChats` / `isSampleChats`
  - `components/officialAvatars.tsx`：8 个官方预置头标的纯 SVG 实现（`OFFICIAL_AVATAR_PRESETS`、`isOfficialAvatarId`、`OfficialAvatar`）
  - `components/ChatListPreview.tsx`：手机壳内整页预览（`.wcl-page`，含 `data-export-scroll` / `data-export-inner`）
  - `components/SettingsPanel.tsx`：手机信息 + 聊天列表编辑卡片 + 导出面板
  - `components/ChatAvatarPicker.tsx`：头像 Popover（官方预置 3 列 × 3 行（8 个）+ 角色头像 4 列 + 上传）
  - `components/GuidePanel.tsx`：使用说明
  - `styles.css`：预览与设置面板样式

## 2. 视觉规范（按 375×812 参考图实测，CSS px）

- 字体：已加入 `phone.css` 的 `.phone-screen:has(.wcl-page)` 微信字体栈。
- 页面底色：列表纯白 `#ffffff`；状态栏与顶栏 `#ededed`；底部标签栏与 Home 指示条区域 `#f7f7f7`；标签栏顶部 1px `#d9d9d9` 分隔线。
- 手机壳：通过 `.phone-screen:has(.wcl-page)` 将 `.home-indicator::after` 改为 `#acacac` 且 `opacity: 1`；灵动岛水印 `memefun·虚构` 保留。
- 顶栏：高 37px（状态栏 50px 之下，列表起点 y=87），居中标题 `微信(N)`，16.5px / 600 `#191919`；右侧搜索（19px）与加号圆圈（21px）图标，`right: 16px`、间距 19px。
- 会话行：高 `67.4px`；左内边距 `14.6px`；头像 46×46、圆角 7px；文字区左间距 12px（起点 x≈72.4）。
  - 标题 16px / 500 `#191919`，行高 21px；右侧时间 12px `#b2b2b2`（`flex: none`，不省略）。
  - 预览 13px / 行高 18px `#b2b2b2`，单行省略（占满文字区宽度，不受时间列限制）。
  - 行分隔线 `#e5e5e5`，从 x≈72.4px 到右边缘（`::after` + `scaleY(0.8)`）。
  - 未读角标：红色 `#e45c5c` 白字，高 16.5px、最小宽 16.5px，`top: 0; right: -4.5px`；>99 显示 `99+`。
- 底部标签栏：高 46px，4 等分；图标 26px，标签 11px / 行高 12px；当前项「微信」绿色 `#58be6a`（实心气泡 + 角标 `left: 50%; margin-left: 5px`），其余「通讯录 / 发现 / 我」为 `#191919` 线性图标。
- 官方预置头标（颜色取样自参考图）：腾讯新闻环形三色笔触（`#fcd454` / `#ec345c` / `#6cd4ac`）+ 蓝企鹅 `#2454d4`；文件传输助手 `#58c070`；公众号 `#3c84e4`；服务号浅蓝底 `#50acfc` + 白色双菱形；客服消息蓝底 `#3e84e4` + 白色气泡（左下尾巴）；微信团队 `#58bc68`；折叠的聊天浅灰底 `#f4f4f4` + 橙色气泡 `#eca450` + 橙色减号徽标（白减号）；微信支付 `#07c160` + 白气泡 + 对勾。

## 3. 数据与交互规则

- 官方预置共 8 个：腾讯新闻、文件传输助手、公众号、服务号、客服消息、微信团队、折叠的聊天、微信支付；选中后 `official` 为对应 id（`avatar` 保留但不渲染）。选角色头像或上传时 `official: null` 并写入 `avatar`。
- 标题和角标由未读数派生：`totalUnread = sum(unread)`；`totalUnread > 0` 时标题 `微信(N)`、底部角标显示（>99 → `99+`），为 0 时只显示「微信」且无角标。`unread` 取值 0–999。
- 新增会话默认 `name: '新聊天'`、`unread: 0`、`official: null`，头像优先选尚未使用的角色预置，否则用 `makePaletteAvatar`。最多 40 条。
- 「填入示例」「清空」走 Popconfirm；清空后 `chats: []` 是合法状态（空列表提示 `.wcl-empty-hint`）。
- 全部编辑走 `useConfigHistory`（撤销 / 重做），`usePersistConfig` 400ms 防抖持久化。载入时 `readChats` 会清洗字段、去重 `id`、限制最多 40 条；`chats` 不是数组时才回退默认 5 条。
- 会话卡片拖拽排序：使用 `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`（`SettingsPanel.tsx` 内 `DndContext` / `SortableContext`，`ChatEditor` 用 `useSortable({ id: chat.id })`）。只有卡片头部左侧的 `.wcl-drag-handle`（`HolderOutlined`，`touch-action: none`）绑定拖拽 listeners/attributes，PointerSensor 需移动 6px 才激活，KeyboardSensor 支持空格拿起 + 上下方向键 + 空格放下；拖拽结束调用 `index.tsx` 的 `reorderChats`（`arrayMove`），`setConfig(..., { coalesce: false, key: 'chats:reorder' })` 保证一次拖动占一步历史。`aria` 播报为中文。
- 表单紧凑尺寸：`ChatEditor` 内名称 / 预览 / 时间 / 未读均用 `size="small"`（24px 高），卡片头像 32px、内边距 8px 10px、间距 6px，单卡高度约 110px（此前约 136px）。
- 导出使用 `useExportSettings` 全量格式（图片 + 视频 / GIF）；列表 `.wcl-list` 带 `data-export-scroll`，会话超出可视区时可滚动并支持滚动视频导出。

## 4. 验收要点（Playwright + PIL/ffprobe）

1. 工具中心共 12 张卡片，「微信聊天列表」可进入 `#/wechat-chat-list`，顶部标题「微信聊天列表」。
2. 默认预览：5 行（腾讯新闻 / 文件传输助手 / 黑子 / 公众号 / 微信团队）；标题 `微信(2)`，仅第一行角标 `2`，底部「微信」角标 `2`；4 个标签文案正确；灵动岛 `memefun·虚构` 不溢出；无 console/page error。
3. 头像 Popover：官方预置 8 项名称完整、角色头像 7 个、上传按钮存在；切换「服务号」/「客服消息」/「折叠的聊天」/「微信支付」实时更新预览 `data-official`；切换角色预置 `img` src 变化；Ctrl+Z / Ctrl+Shift+Z 可撤销重做头像更改。
4. 未读联动：行未读改 100 → 行角标与标题/底部角标均为 `99+`；另一行改 3 → 标题 `微信(5)`；改回 0 恢复 `微信(2)`。
5. 名称 / 预览 / 时间输入实时更新预览；「添加会话」追加第 6 行，撤销移除、`Ctrl+Y` 重做；刷新后编辑与头像保留。
6. 首次导出 PNG：弹协议 → 未勾选禁用 → 勾选同意后下载 `微信聊天列表-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0。
7. 14 行时 `.wcl-list` `scrollHeight - clientHeight > 0`；切视频导出 MP4（h264、约 30fps、8–10s），抽第 1 帧与末帧确认从顶部滚动到底部。
7b. 拖拽排序：`.wcl-drag-handle` 数量等于卡片数；拖动第 1 张卡片手柄到第 3 张卡片位置 → 卡片顺序与预览顺序同步变化；一次 `Ctrl+Z` 恢复原顺序、`Ctrl+Y` 重做；刷新后顺序保留；聚焦手柄 `Space` → `ArrowDown` → `Space` 可键盘下移一位；拖拽后输入框仍可编辑、头像 Popover 仍可打开、添加会话正常；无 console warning/error。卡片高度约 110px、名称输入框高 24px（`ant-input-sm`）。
8. 清空 → 0 行、标题「微信」、无角标、显示空提示；撤销恢复；填入示例恢复默认 5 行；撤销回到原列表。
