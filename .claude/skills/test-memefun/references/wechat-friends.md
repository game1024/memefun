# 微信好友列表工具（`src/tools/wechat-friends/`）

模拟微信「通讯录」Tab 页面的子应用，核心是**按好友名称首字的拼音首字母自动归类**。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'wechat-friends', title: '微信好友列表', path: '/wechat-friends', icon: <ContactsOutlined /> }`
- 工具中心卡片使用默认绿色图标样式，不需要额外 `is-*` 类。
- 目录：
  - `index.tsx`：配置载入/清洗、localStorage 持久化、导出（文件名 `微信好友列表-<时间戳>`）
  - `types.ts`：`FriendItem { id, name, subtitle, avatar }`、`FriendsConfig { status, wechatUnread, friends }`
  - `pinyin.ts`：`GROUP_LETTERS`（A–Z + `#`）、`getFriendGroup(name)`、`groupFriends(friends)`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:wechat-friends:v1'`、`MAX_FRIENDS = 200`、`SAMPLE_FRIENDS`（25 位示例好友）、`DEFAULT_CONFIG`（状态栏 12:59 / 5G / 5 格 / 86%，`wechatUnread: 36`）
  - `components/ContactIcons.tsx`：7 个官方入口头标的纯 SVG（新的朋友 / 仅聊天的朋友 / 群聊 / 标签 / 公众号 / 服务号 / 企业微信联系人）+ 索引条 ↑ ☆ + 底部四标签图标（通讯录选中态为绿色实心）
  - `components/FriendsPreview.tsx`：手机壳内整页预览（`.wfr-page`，带 `data-export-scroll` / `data-export-inner`）
  - `components/SettingsPanel.tsx`：手机信息 + 页面信息（底部微信未读数）+ 好友编辑卡片 + 导出面板
  - `components/FriendAvatarPicker.tsx`：头像 Popover（7 个角色头像 + 上传）
  - `components/GuidePanel.tsx`：使用说明
  - `styles.css`：预览与设置面板样式

## 2. 拼音归类算法（`pinyin.ts`）

- 使用浏览器内建 ICU `Intl.Collator('zh-CN')` 拼音排序 + 23 个拼音首字母下界汉字（`阿 八 嚓 哒 妸 发 旮 哈 丌 咔 垃 妈 拿 哦 啪 七 然 撒 塌 挖 昔 压 匝`，对应 `ABCDEFGHJKLMNOPQRSTWXYZ`，拼音无 I/U/V 开头），从后向前找最后一个 `<=` 该字的边界字返回字母。零依赖，不新增 pinyin 包。
- 常见多音姓氏覆盖表 `SURNAME_OVERRIDES`：曾→Z、单→S、解→X、仇→Q、区→O、查→Z、翟→Z、覃→Q、乐→Y、朴→P、缪→M、尉→Y、召→S、折→S、繁→P、员→Y、秘→B、种→C、藏→Z；复姓前缀覆盖 `COMPOUND_SURNAME_OVERRIDES`：万俟→M、单于→C、尉迟→Y、长孙→Z。
- `getFriendGroup(name)` 扫描规则：先 trim；按复姓前缀判断；再逐字符扫描——拉丁字母直接返回大写字母；汉字（`㐀-鿿豈-﫿`）返回拼音首字母；数字返回 `#`；其余（空格、标点、符号、emoji）跳过继续看下一个字符；全部无结果（空字符串/纯符号）返回 `#`。因此 `(雅迪.九号)…` → 跳过 `(` → 雅 → Y；`✨星星` → 星 → X；`123号店` → `#`。
- `groupFriends` 按 `GROUP_LETTERS` 顺序输出非空分组（A→Z 后 `#`），**组内保持原数组添加顺序**（不按全拼重排）。
- 右侧编辑卡片里的分组标签 `.wfr-group-chip[data-group]` 实时调用 `getFriendGroup(friend.name)`，`#` 时加 `.is-symbol` 灰色样式。

## 3. 视觉规范（按 375×812 参考图实测，CSS px）

- 字体：已加入 `phone.css` 的 `.phone-screen:has(.wfr-page)` 微信字体栈。
- 页面底色：列表纯白 `#ffffff`；状态栏与顶栏 `#ededed`；分组条与底部标签栏 / Home 指示条区域 `#f7f7f7`（Home 横条 `#acacac`、`opacity: 1`）；标签栏顶部 1px `#d9d9d9`。灵动岛水印 `memefun·虚构` 保留。
- 顶栏：高 37px，居中标题「通讯录」16.5px / 600 `#191919`；右侧搜索 19px + 加号圆圈 21px，`right: 16px`、间距 19px。
- 滚动体 `.wfr-body` 相对定位；`.wfr-list` 为滚动容器；右侧索引条 `.wfr-index` 绝对定位 `right: 3px; top: 50%; translateY(-50%)`，29 项（↑、☆、A–Z、#）每项 `16px × 16.3px`、字号 10.5px / `#191919`，总高 472.7px（9:19.5 / 9:16 / 9.5:16 三种比例下均不溢出）。
- 行 `.wfr-row`：高 `52.4px`，左内边距 `14.5px`、右内边距 `29px`（给索引条留位）；头像/官方图标 38×38、圆角 6px；文字区距头像 15.5px（起点 x≈68）；名称 16px / 400 / 行高 22px `#191919`；副标题 13px / 行高 17px `#707070`；分隔线 `#e5e5e5`，从 x=68px 到右边缘。
- 分组条 `.wfr-section-band`：高 30px，`#ededed` 底，左内边距 15.5px，字号 12px `#6b6b6b`；单字母分组与「我的企业及企业联系人」共用。
- 固定官方入口（`TOP_CONTACT_ENTRIES`）：新的朋友（橙 `#eea650`，人像 + 加号徽标）、仅聊天的朋友（橙 `#ee9e52`，气泡 + 人像）、群聊（绿 `#58bc6c`，双人）、标签（蓝 `#4480d8`，白吊牌 + 圆孔）、公众号（蓝 `#3c84e4`，双叶，与聊天列表一致）、服务号（浅蓝 `#50acfc`，双菱形）、企业微信联系人（蓝 `#4480d4`，气泡 + 节点簇），其后是「我的企业及企业联系人」分组条 + 企业微信联系人行。
- 列表末尾 `.wfr-footer`：高 52.7px，居中「N个朋友」15px `#707070`，N = `friends.length`。
- 底部标签栏：高 46px，4 等分，图标 26px，标签 11px；当前项「通讯录」绿色 `#58be6a` 实心人像 + 三条横线；「微信」为黑色描边气泡图标（非绿色填充），右上角红色角标 `#e45c5c` 显示 `wechatUnread`（0 隐藏，>99 → `99+`）；「发现 / 我」黑色描边。

## 4. 配置与交互规则

- `wechatUnread` 0–999，默认 36（对应参考图底部「微信」角标 36）。
- 好友 `subtitle` 可选，留空只显示一行名称；上传头像会压缩为 256px 内 PNG data URL（`readAvatarFile`）。
- 「填入示例」「清空」走 Popconfirm；清空后 `friends: []` 合法（空提示 `.wfr-empty-hint`，预览只剩官方入口 + 「0个朋友」）。
- 全部编辑走 `useConfigHistory`（撤销 / 重做），`usePersistConfig` 400ms 防抖持久化；载入时 `readFriends` 清洗字段、去重 id、最多 200 位；实现「添加好友」默认名称「新好友」（→ X 组），头像优先未使用的角色预置。
- 导出使用 `useExportSettings` 全量格式（图片 + 视频 / GIF）；列表带 `data-export-scroll`，好友多时自动滚动并支持视频导出（25 位示例约 42s 视频）。

## 5. 验收要点（Playwright + PIL/ffprobe）

1. 工具中心共 12 张卡片，「微信好友列表」可进入 `#/wechat-friends`；顶栏「通讯录」。
2. 默认：前 6 个官方入口 + 「我的企业及企业联系人」+ 企业微信联系人；25 位示例分组字母顺序 `A,B,C,D,F,G,H,J,L,M,Q,R,S,T,X,Y,Z`；安藤→A，白井/坂本/柏木→B，赤司/川上→C，黑子/火神/黄濑→H，绿间（副标题 京都）/铃木→L，木村→M，Riko→R，紫原/佐藤→Z；底部 `25个朋友`；索引条 2 图标 + 27 字母/符号 = 29 项；底部「微信」角标 36、通讯录绿色高亮。
3. 拼音规则：将第一位好友改名依次为 曾政→Z、单田芳→S、解忧→X、仇先生→Q、翟先生→Z、覃先生→Q、(雅迪.九号)电动车→Y、alice→A、123号店→#、✨星星→X、空字符串→#、安藤→A；卡片分组标签 `data-group` 与预览所在分组同步；`Ctrl+Z` 恢复原名与原分组。
4. 未读角标：填 0 隐藏，128 → `99+`，36 恢复。副标题：给安藤填「河南」→ 预览显示第二行，行高仍 52.4。
5. 头像 Popover 7 个角色头像可切换并撤销；添加好友 → 26 位「新好友」归入 X 组，撤销移除、`Ctrl+Y` 重做；刷新后编辑与新增保留。
6. 清空 → 0 位、无字母分组、显示空提示；撤销恢复；填入示例恢复默认 25 位。
7. 首次导出 PNG：弹协议 → 未勾选禁用 → 勾选同意后下载 `微信好友列表-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0。
8. 25 位时列表 `scrollHeight - clientHeight = 1611`；MP4 导出 h264、1196×2508、30fps、约 42s，末帧显示底部 `25个朋友`。
