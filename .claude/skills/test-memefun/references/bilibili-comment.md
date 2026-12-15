# B站评论工具（`src/tools/bilibili-comment/`）

模拟 B 站「评论详情」页的子应用：主评论 + 相关回复列表 + 底部输入栏。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'bilibili-comment', title: 'B站评论', path: '/bilibili-comment', icon: <CommentOutlined />, ... }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-bilibili` 类（粉色 `#ed7098` / 浅粉底 `#fff0f5`）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入校验、导出（文件名 `B站评论-<时间戳>`）
  - `types.ts`：`BiliMember`、`BiliConfig`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:bilibili-comment:v1'`、`SAMPLE_TEXT`、`DEFAULT_MEMBERS`、`DEFAULT_CONFIG`
  - `parser.ts`：`parseThread`、`parseContentSegments`
  - `avatar.ts`：`isPresetAvatar`（判断是否预置头像，用于圆形头像放大）
  - `components/BilibiliPreview.tsx`：手机壳内整页预览（状态栏配色、粉色顶栏、评论详情标题栏、可滚动评论区、底部输入栏）
  - `components/SettingsPanel.tsx`：手机信息 / 成员（昵称、头像、等级、UP、大会员）/ 评论脚本 / 界面文案 / 导出面板
  - `components/GuidePanel.tsx`：语法说明 + 示例
  - `styles.css`：预览、手机壳配色覆盖与成员编辑样式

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

## 3. 脚本语法与解析

```text
A评论：我才不是呢，我爸做菜的手艺我一点儿没传承。😂
A时间：12月10日
A地区：贵州
A点赞：4
B回复：没事，你会吃就是传承人🐶
B时间：12月10日
B地区：广东
B点赞：1
D回复：[搜索：烹饪及享用]，你传承了享用🐶
```

- 评论行正则：`^([A-Za-z])\s*(评论|回复)(?:\s*[\[【]\s*([^\]】]*?)\s*[\]】])?\s*[:：]\s*(.*)$`；第一条 `评论` 为主评论，之后的 `评论` 与所有 `回复` 依次进入 replies；若没有 `评论` 行则把第一条回复提升为主评论。中英文冒号均可，字母自动转大写。
- 指定回复：`C回复[黑子]：内容` / `C回复[黑子]:内容`（方括号可用 `[]` 或 `【】`，前导 `@` 会自动去掉）会记录 `replyTo`，渲染时在正文开头显示 `回复 黑子: 内容`：`回复 ` 与冒号沿用正文黑色，只有被回复人昵称灰显 `#94989c`，不加 `@`。方括号里若是单个成员字母（如 `[A]`）则解析为该成员的昵称；其他内容原样显示，不要求该用户存在于成员列表。
- 属性行正则：`^(?:[A-Za-z]\s*)?(时间|地区|点赞|点踩)\s*[:：]\s*(.*)$`，字母前缀可选，始终作用于最近一条评论块；点赞/点踩取数字并限制 ≤ 999999。
- 成员按字母 A–Z 配置昵称 / 头像 / 等级 / `up` / `vip`，脚本中出现未定义字母时回退为 `成员X` + `makePaletteAvatar`。A 不可删除，最多 26 人。
- 默认成员使用黑子的篮球角色：A 黑子 LV4、B 火神 LV2、C 黄濑 LV3（UP）、D 绿间 LV6（大会员），头像与昵称对应。旧版设计参考昵称（最好的喷口水十三世 / 杨枝甘露呀12138 / 我的养生故事 / 我-新鲜萝卜皮）在载入时通过 `isLegacyDefaultMembers` 自动迁移为当前默认成员，用户改过的成员不会被覆盖。
- 空文本时显示「暂无评论内容」，不渲染回复区与底部提示。

## 4. 踩坑记录

- **圆形头像与预置头像**：`src/assets/avatars/*.png` 是白底 + 圆角方形插画（四角不透明），直接 `border-radius: 50%` 后白角仍会露出来，看起来像圆角方块而非圆形。方案：`.bili-avatar-frame` 负责圆形裁剪（`overflow: hidden; border-radius: 50%`），预置头像（`isPresetAvatar`）额外 `transform: scale(1.18)` 让插画填满圆形；角标必须放在 frame 外面，否则会被 `overflow: hidden` 裁掉。面板里的成员头像按钮同样加 `img.is-preset { transform: scale(1.18) }`。
- **状态栏配色**：不要改共享 `StatusBar`/`phone.css`，用 `.phone-screen:has(.bili-page)` 作用域覆盖即可；注意 `.battery-icon.low/critical` 也会改电池颜色，选择器要写成 `.battery-icon .battery-shell i` 保持足够优先级。
- **水印**：`PhoneFrame` 自带 `StatusBar` 灵动岛水印 `memefun·虚构`，黑底状态栏上把 `.dynamic-island` 背景改 `#2b2b2e` 保证可见，不能删除。
- **导出**：沿用 `PhoneFrame` + `data-export-scroll`（`.bili-body`）/ `data-export-inner`（`.bili-body-inner`），图片与视频导出自动可用；`getCaptureStyle` 会去掉手机外阴影，圆角外 alpha=0。文件名前缀 `B站评论-`。

## 5. 验收要点（Playwright + PIL/ffmpeg）

1. 工具中心出现 5 张卡片，「B站评论」可进入 `#/bilibili-comment`，顶部标题显示「B站评论」。
2. 默认预览：主评论「黑子」/ LV4 / 正文两行；`相关回复共3条`；3 条回复昵称「火神 / 黄濑 / 绿间」、等级 LV2/LV3/LV6、黄濑有 UP 标、绿间有「大」角标、第 3 条含蓝色搜索词 `烹饪及享用`；底部提示与输入框占位文案正确；无 console/page error。
3. 成员编辑：改昵称 → 主评论昵称实时变化；等级下拉切 LV6 → 徽标与颜色变化；点 UP / 大会员切换 → 徽标、粉色昵称、头像角标出现（两者同时开启时两个角标不重叠）。
4. 脚本：追加 `E回复：...` + 时间/地区/点赞 → 回复数变 4、未定义成员回退「成员E」+ 调色板头像；`[搜索：xxx]` 蓝色高亮；追加 `C回复[火神]：内容` 与 `C回复[B]：内容` 都应显示 `回复 火神: 内容`（`.bili-reply-target` 灰 `rgb(148,152,156)`，`回复` 与冒号为正文色），`C回复[路人]：` 原样显示 `回复 路人: 内容`；刷新页面后修改仍保留（防抖 400ms，重载前等 ~700ms）。
5. 清空 → 显示「暂无评论内容」且无回复区；填入示例 → 恢复默认文案与 3 条回复。
6. 导出 PNG：尺寸 1197×2508（高清），四角 alpha=0，状态栏 `rgb(0,0,0)`、顶栏 `rgb(237,112,152)`、内容区白底；导出文件名 `B站评论-<YYYYMMDD-HHMMSS>.png`。
7. 导出 MP4：长回复列表时视频从顶部滚到底部（抽末帧应看到最后一条回复与底部提示），背景保持白底、顶栏粉色不变；首次导出仍走协议弹窗。
