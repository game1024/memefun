<h1 align="center"> memefun </h1>

<p align="center">
  <img style="margin:0 auto" width="100" height="100" src="public/icon/128.png" alt="memefun logo">
</p>

<p align="center">
  向世界分享有趣的梗
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.3.1-brightgreen?style=for-the-badge" alt="Version">
  <img src="https://img.shields.io/badge/license-GPL--3.0-blue?style=for-the-badge" alt="License">
  <br/>

  <img src="https://img.shields.io/badge/Platform-Edge%20%2F%20Chrome-lightblue?style=for-the-badge" alt="Platform">
  <img src="https://img.shields.io/badge/Manifest-V3-blue?style=for-the-badge" alt="Manifest V3">
  <img src="https://img.shields.io/badge/language-TypeScript-blue?style=for-the-badge" alt="TypeScript">
</p>

<p align="center">
  <img src="store-assets/promo-1400x560.png" alt="memefun 宣传图" width="100%">
</p>

# 🚀 特性

- 浏览器本地渲染，文字、图片和头像不会上传服务器
- 界面支持简体中文与 English：默认跟随浏览器语言，可在右上角随时切换并自动记住；生成的中文平台界面与示例内容保持原语言
- 微信私聊、微信群聊、微信朋友圈、微信零钱、微信聊天列表、微信好友列表、飞书私聊、飞书群聊、B站评论、知乎提问、X 帖子、表情包、图片处理、宫格拼图十四种工具，统一工具中心入口；工具中心按「微信 / 飞书 / 其他平台」分组展示
- 表单编辑 + 实时手机预览，手机高度固定，内容过长时可在预览中滚动
- 自定义手机状态栏：时间、信号强度、网络（3G / 4G / 5G）、剩余电量
- 自定义昵称与头像，预置黑子的篮球角色头像
- 预览右侧浮层可切换手机屏幕比例：9:19.5 / 9:16 / 9.5:16，选择会自动保存
- 图片导出：PNG / JPG / WebP / BMP
- 视频导出：MP4 / MOV / MKV / WebM，另支持 GIF
- 清晰度可选普清 / 高清 / 超清 / 原图；图片按当前预览可见区域导出，视频从内容顶部匀速滚动到底部
- MP4 / MOV / MKV / WebM 通过 WebCodecs 离线编码，导出耗时与视频时长解耦；浏览器不支持时自动回退到 MediaRecorder
- 宫格拼图：把 1–9 张图片拼成宫格大图或长图，8 种画布比例与 158 个拼图模板（含叠加画中画、爱心裁剪、风车 X 等），支持长图纵向 / 横向无缝拼接、单图微调（替换、旋转 90°、水平 / 垂直翻转、重置）、格子内拖动与拖拽交换顺序、一键重置为默认（恢复图片顺序、位置与全部设置，保留图片）、`Ctrl/Cmd + Z` 撤销 / `Ctrl/Cmd + Shift + Z` 重做（覆盖图片增删替换、排序、变换、分割线与设置），导出 PNG / JPG / WebP
- 编辑内容自动保存在浏览器本地，刷新后继续编辑
- 表单支持撤销 / 重做：`Ctrl/Cmd + Z` 撤销，`Ctrl/Cmd + Shift + Z` 或 `Ctrl + Y` 重做；同一字段的连续快速修改合并为一步，清空 / 填入示例、增删成员、切换模板等操作各占一步
- 界面动效：使用 Motion（`motion/react`）实现工具中心卡片错峰入场、卡片与图标弹簧悬停、图片处理拖入/提示/形状选中/导出彩带等微交互，仅作用于界面层，不影响任何导出内容，并遵循系统“减少动态效果”设置

# 🧰 工具

工具中心（点击截图可查看大图）：

[<img src="docs/screenshots/home.webp" alt="memefun 工具中心" width="100%">](docs/screenshots/home.webp)

全部 14 个子应用均已上线，更多平台的梗图模板正在规划中。

## 微信

|  |  |
| --- | --- |
| [<img src="docs/screenshots/private-chat.webp" alt="微信私聊" width="400">](docs/screenshots/private-chat.webp)<br>**微信私聊** · 一对一聊天，红包、转账、时间与撤回 | [<img src="docs/screenshots/group-chat.webp" alt="微信群聊" width="400">](docs/screenshots/group-chat.webp)<br>**微信群聊** · 多人对话，A–Z 成员、群名人数与红包转账 |
| [<img src="docs/screenshots/moments.webp" alt="微信朋友圈" width="400">](docs/screenshots/moments.webp)<br>**微信朋友圈** · 多成员动态、图片、点赞与评论 | [<img src="docs/screenshots/wechat-balance.webp" alt="微信零钱" width="400">](docs/screenshots/wechat-balance.webp)<br>**微信零钱** · 「我的零钱」页面，只需填写余额 |
| [<img src="docs/screenshots/wechat-chat-list.webp" alt="微信聊天列表" width="400">](docs/screenshots/wechat-chat-list.webp)<br>**微信聊天列表** · 微信首页会话列表，未读角标与自定义头像 | [<img src="docs/screenshots/wechat-friends.webp" alt="微信好友列表" width="400">](docs/screenshots/wechat-friends.webp)<br>**微信好友列表** · 微信通讯录，好友自动按拼音首字母分组 |

## 飞书

|  |  |
| --- | --- |
| [<img src="docs/screenshots/feishu-chat.webp" alt="飞书私聊" width="400">](docs/screenshots/feishu-chat.webp)<br>**飞书私聊** · 飞书风格气泡、已读勾选与表情回复 | [<img src="docs/screenshots/feishu-group-chat.webp" alt="飞书群聊" width="400">](docs/screenshots/feishu-group-chat.webp)<br>**飞书群聊** · 群聊 @、加急、引用回复与置顶消息 |

## 其他平台

|  |  |
| --- | --- |
| [<img src="docs/screenshots/bilibili-comment.webp" alt="B站评论" width="400">](docs/screenshots/bilibili-comment.webp)<br>**B站评论** · 评论详情页，表单编辑主评论与相关回复 | [<img src="docs/screenshots/zhihu-question.webp" alt="知乎提问" width="400">](docs/screenshots/zhihu-question.webp)<br>**知乎提问** · 问题详情页，多回答、评论与相关搜索 |
| [<img src="docs/screenshots/x-post.webp" alt="X 帖子" width="400">](docs/screenshots/x-post.webp)<br>**X 帖子** · X 暗色帖子详情页，用户池、媒体与线程回复 | [<img src="docs/screenshots/meme.webp" alt="表情包" width="400">](docs/screenshots/meme.webp)<br>**表情包** · 内置表情包模板，文字直接在预览中编辑 |
| [<img src="docs/screenshots/image-editor.webp" alt="图片处理" width="400">](docs/screenshots/image-editor.webp)<br>**图片处理** · 本地裁剪、缩放与 PNG / JPG / WebP / AVIF / GIF / BMP 格式转换 | [<img src="docs/screenshots/collage.webp" alt="宫格拼图" width="400">](docs/screenshots/collage.webp)<br>**宫格拼图** · 158 个模板、长图拼接、单图微调与分割线调整 |

# 💾 安装

📦 **方式 1：Edge 加载项商店**

商店版本正在准备中，上架后可直接从 Edge 加载项商店安装。

📥 **方式 2：手动安装**

1. 克隆仓库并构建：

```bash
git clone https://github.com/game1024/memefun.git
cd memefun
pnpm install
pnpm build:edge
```

2. 打开 `edge://extensions/`，开启左侧的「开发人员模式」
3. 点击「加载解压缩的扩展」，选择 `.output/edge-mv3` 文件夹
4. 将扩展固定到工具栏，点击图标即可打开工具中心

Chrome 用户把 `edge://extensions/` 换成 `chrome://extensions/`，并选择 `.output/chrome-mv3` 即可。

🛠️ **方式 3：开发模式**

```bash
pnpm install
pnpm dev:edge
```

WXT 会自动启动 Edge、加载开发版扩展并打开工具中心。

# 💻 系统要求

- 浏览器：Microsoft Edge / Google Chrome 等 Chromium 内核浏览器（Manifest V3）
- 视频导出：建议使用支持 WebCodecs 的较新版本；不支持时会自动回退到 MediaRecorder
- 开发环境：Node.js 20+、pnpm

# 📝 使用说明

1. 点击扩展图标，打开 memefun 工具中心
2. 选择「微信私聊」「微信群聊」「微信朋友圈」「微信零钱」「微信聊天列表」「微信好友列表」「飞书私聊」「飞书群聊」「B站评论」「知乎提问」「X 帖子」「表情包」「图片处理」或「宫格拼图」
3. 左侧查看使用说明，中间手机预览实时更新（右侧浮层可切换手机比例），右侧编辑表单
4. 在导出面板选择「导出图片 / 导出视频」、格式与清晰度，点击导出
5. 刷新或重新打开页面后，上次编辑的内容仍会保留

聊天脚本类工具（微信私聊 / 微信群聊 / 微信朋友圈 / 飞书私聊 / 飞书群聊）支持用下面的简单脚本生成内容，也可以用右侧表单编辑；中英文冒号均可。

## 微信私聊

- `A说：内容` — 我发出的消息（右侧绿色气泡）；`B说：内容` — 对方发来的消息（左侧白色气泡）
- `时间：9月3日 19:27` — 居中时间分隔；`撤回：火神撤回了一条消息` — 居中撤回提示
- `[红包：标题]` / `[红包]` — 红包消息（默认标题「恭喜发财，大吉大利」）
- `[转账：金额]` — 转账消息：A 发出显示「已被接收」，B 发来显示「已收款」
- `[转账：金额：未接收]` — 未接收的转账（橙色卡片）

```text
A说：宝宝你下班了吗
时间：9月3日 19:27
B说：早下班了
A说：那你在干什么
A说：[红包：恭喜发财，大吉大利]
撤回：火神撤回了一条消息
A说：[转账：0.01：未接收]
```

## 微信群聊

- `A` 为我（右侧绿色气泡），`B`、`C`、`D`… 为其他成员（左侧气泡上方显示昵称）；昵称、头像与群名人数在右侧设置
- 支持 `时间：`、`撤回：`、`[红包：标题]` 与 `[转账：金额]`（金额后加「未接收」显示未接收状态）

```text
A说：今天的练习赛，大家辛苦了
时间：9月3日 19:27
B说：黄濑，你怎么也在群里
撤回：绿间撤回了一条消息
D说：[红包：年糕基金，每人一份]
B说：[转账：500]
```

## 微信朋友圈

- `X内容：文字` 开始一条新动态（X 为成员字母 A、B、C…）；之后同字母的 `X图片：[1][2]`、`X时间：11分钟前`、`X点赞：[黑子][火神]`、`X评论：[黄濑]内容` 都归入该成员最近一条动态
- `[1]`～`[9]` 引用上传的图片；`X评论：[黄濑] 回复 [黑子]内容` 显示回复关系

```text
C内容：训练结束后大家一起去野餐，拍了几张照片～
C图片：[1][2][3][4]
C时间：11分钟前
C点赞：[黑子][火神][绿间]
C评论：[火神]你到底是来训练的还是来拍照的？
C评论：[黄濑] 回复 [黑子]下次一定拍到你！
A内容：今天的天很蓝，适合投篮。
A图片：[5]
A时间：1小时前
A点赞：[火神][黄濑]
```

## 飞书私聊

- `B说：` / `A说：` 对话（A 为我，蓝色气泡 + 已读勾选）；同一成员连续消息自动合并气泡，只显示首个头像
- `表情回复：OK` — 给上一条气泡加表情回复（默认对方回复我的 / 我回复对方的）；也可写 `A表情回复：OK`、`B表情回复：赞` 指定回复人；支持表情 key（`OK`、`THUMBSUP`、`DONE`…）或中文名（`赞`、`鼓掌`、`笑哭`…）
- `日期：11月27日` 带横线日期分隔、`时间：11月27日 14:15` 时间、`撤回：文案` 撤回提示

```text
日期：11月27日
时间：11月27日 14:15
B说：黑子，周末的练习赛你来看了吗
B说：青峰那家伙又放我们鸽子了
A说：去了，火神君最后那个灌篮很帅
表情回复：OK
撤回：火神撤回了一条消息
```

## 飞书群聊

- `A说：` 发言（A 为我，蓝色气泡）；`@昵称` 显示蓝底胶囊，`@其他人`、`@所有人` 与网址显示蓝色
- `[引用：A：原消息] 正文` 引用回复块；`加急：B` 给上一条气泡加急；`回复数：2` 显示回复入口；`已读：7` / `已读：7/10` 自定义已读人数
- `邀请：D 青峰` 入群系统提示；`表情回复：OK` / `C表情回复：赞` / `表情回复[D]：DONE` 表情回复；`日期：`、`时间：`、`撤回：` 同上

```text
日期：今天
时间：15:29
A说：@B 周末的练习赛可以开始报名了吗
加急：B
回复数：2
B说：[引用：A：@B 周末的练习赛可以开始报名了吗] @A 可以，先确认大家的时间
邀请：D 青峰
D说：@所有人 场馆已经约好了，周六下午两点集合
```

## 其他语法与小技巧

- **知乎提问**：回答正文每行一段，用 `[[文字]]` 包裹可生成虚线下划线与右侧讨论气泡
- **B站评论**：评论内容里的 `[搜索：关键词]` 显示为蓝色搜索词；旧版 `A评论：` / `B回复：` 脚本配置会自动迁移为表单
- **X 帖子**：正文中的 `@提及`、`#话题` 与链接自动显示为 X 蓝色；互动数字支持 `3.2K`、`128.6K` 等写法
- **表情包**：点击预览中的文字直接编辑；拖选部分文字可设置字体、字号、粗体、斜体、下划线、删除线，按住文字可拖动位置

# 🔧 技术实现

- **框架**：WXT 0.21 + React 19 + Ant Design 6，Manifest V3
- **动效**：`motion` 15（`motion/react`），根节点包裹 `MotionConfig reducedMotion="user"`；动效只加在工具中心、页头、浮动链接和图片处理的界面浮层上，工具页切换保持即时无过渡；手机预览 / 表情包画布等导出内容保持静态
- **截图**：`html-to-image` 捕获 DOM，Canvas 合成手机壳与完整滚动内容
- **图片导出**：PNG / JPG / WebP / BMP，按当前预览可见区域截图
- **视频导出**：Mediabunny + WebCodecs 离线编码 MP4 / MOV / MKV / WebM；GIF 使用 `gifenc`；WebCodecs 不可用时回退 MediaRecorder
- **清晰度**：普清 / 高清 / 超清 / 原图对应 2× / 3× / 4× / 5×；GIF 宽度对应 360 / 480 / 600 / 720px，10fps
- **手机比例**：屏幕宽度固定 375px，高度随 9:19.5 / 9:16 / 9.5:16 切换，图片和视频导出同步当前比例
- **图片处理**：`react-konva` 10 + `konva` 10 渲染裁剪画布与遮罩 / 手柄 / 三分线，指针交互用原生 Pointer Events 统一处理鼠标、触摸与手写笔；导出时用 Canvas 2D 直接从原图按裁剪区域重采样，PNG / JPG / WebP 走浏览器原生编码，`@jsquash/avif` 提供按需加载的 WASM AVIF 编码（CSP 增加 `'wasm-unsafe-eval'`），`gifenc` 负责 256 色 GIF 量化编码，BMP 复用共享的 24 位编码器
- **宫格拼图**：模板以归一化坐标定义（`src/tools/collage/templates.ts`：矩形 / 多边形 / 爱心三类格子，按图片数量输出 158 个模板），`drawCollage` 把格子路径缩放到任意比例的画布并同时驱动预览与导出；每个格子的旋转 / 翻转 / 平移在 clip 内作用于图片，爱心与风车 X 模板通过 `Path2D` 裁切；长图拼接由 `computeStitchLayout` 计算统一宽度 / 高度的无缝段并把每段按原始分辨率绘制；`src/tools/collage/resize.ts` 实现非叠放模板的分割线调整——把所有内部边界坐标归并为可拖动分割线（同坐标的格子边一起移动，错位布局只命中真实边线段），拖动一条线时贴着它的行 / 列格子同步改尺寸，并用相邻线间距 2% + 格子最小 4% 做夹紧；画布指针交互统一处理分割线拖动、单击选中、格内平移与跨格拖拽交换（拖出格子时还原临时平移并切换为交换模式）；缩略图排序用 dnd-kit 的 `rectSortingStrategy` + `sortableKeyboardCoordinates`；单图「重置」只还原选中图片的旋转 / 翻转 / 平移，顶栏「重置」按创建序号 `CollageImage.seq` 恢复添加顺序、清空所有单图变换与 `customCells` 并把设置恢复为 `DEFAULT_SETTINGS`（图片保留）；撤销 / 重做复用 `useConfigHistory` 的 `{ images, settings }` 快照（`onLiveStatesChange` 回收撤销栈不再引用的 object URL，`seal()` 让每次拖拽单独成步）；导出走 `canvas.toBlob`（PNG / JPG / WebP，后两者质量 0.95）
- **本地持久化**：ahooks 的 `useLocalStorageState` / `useDebounceEffect`，数据不离开浏览器

## 项目结构

采用「主应用 → 子应用」的组织方式：主应用负责壳、路由和工具注册，每个工具是 `src/tools/` 下的独立模块，按需异步加载并在空闲 / 悬停时预取，进入工具页即时切换。

```text
src/
├─ entrypoints/          # WXT 入口（app 页面 + background）
├─ app/                  # 主应用
│  ├─ MainApp.tsx        # 壳 + 路由 + 工具异步加载与预取
│  ├─ AppHeader.tsx      # 品牌 / 返回工具中心
│  ├─ ToolLauncher.tsx   # 工具中心首页
│  ├─ router.ts          # hash 路由
│  └─ tools.tsx          # 工具注册表
├─ shared/               # 共享层
│  ├─ components/        # 手机壳、状态栏、聊天气泡、头像、导出设置等
│  ├─ hooks/             # 导出偏好、配置持久化等
│  ├─ lib/               # 截图、图片压缩、聊天内容解析
│  ├─ styles/            # 手机 / 聊天 / 头像 / 导出 / 工作区样式
│  └─ types/             # 手机状态、消息段、导出类型
└─ tools/
   ├─ private-chat/      # 子应用：微信私聊
   ├─ group-chat/        # 子应用：微信群聊
   ├─ moments/           # 子应用：微信朋友圈
   ├─ wechat-balance/    # 子应用：微信零钱
   ├─ wechat-chat-list/  # 子应用：微信聊天列表
   ├─ wechat-friends/    # 子应用：微信好友列表
   ├─ feishu-chat/       # 子应用：飞书私聊
   ├─ feishu-group-chat/ # 子应用：飞书群聊
   ├─ bilibili-comment/  # 子应用：B站评论
   ├─ zhihu-question/    # 子应用：知乎提问
   ├─ x-post/            # 子应用：X 帖子
   ├─ meme/              # 子应用：表情包
   ├─ image-editor/      # 子应用：图片处理（react-konva 裁剪 / 缩放 / 格式转换）
   └─ collage/           # 子应用：宫格拼图 / 长图拼接
```

新增工具：在 `src/tools/` 下新建模块并默认导出一个页面组件，然后在 `src/app/tools.tsx` 注册路径、懒加载函数与 `category` 分组（`wechat` / `feishu` / `other`）即可。

## 开发命令

```bash
pnpm install
pnpm dev          # Chrome 开发模式
pnpm dev:edge     # Edge 开发模式（自动启动 Edge 并加载扩展）
pnpm dev:firefox  # Firefox 开发模式
pnpm compile      # 类型检查
pnpm build        # 构建到 .output/chrome-mv3
pnpm build:edge   # 构建到 .output/edge-mv3
pnpm zip          # 打包发布
```

# ⚠️ 免责声明

本工具仅供学习、娱乐与创作使用。

- 生成的对话、朋友圈等内容均为虚构内容，不代表任何真实人物或平台的立场与言论。
- 严禁将本工具用于伪造证据、诈骗、冒充他人、散布谣言、侵犯他人隐私、损害他人名誉或其他违法违规用途。因使用或滥用本工具产生的一切后果和法律责任由使用者自行承担，开发者不承担任何责任。
- 本工具与腾讯公司及微信、Bilibili、飞书（字节跳动）、知乎、X（原 Twitter）等任何平台均无关联，也未获得其授权或认可；文中提及的平台名称、商标、表情素材、角色头像及示例素材版权归各自权利人所有，仅用于功能演示。
- 头像、图片等素材请确保拥有合法使用权。
- 视频导出速度与体积受浏览器、设备和清晰度影响。
- 本软件按「现状」提供，不附带任何明示或暗示的担保，包括但不限于适销性、特定用途适用性及不侵权。在任何情况下，开发者均不对因使用或无法使用本软件而产生的任何直接、间接、附带、特殊或后果性损失承担责任。完整条款以 [LICENSE](LICENSE) 中的 GPL-3.0 协议为准。

# 🔄 反馈

如果使用中遇到问题，或想提议新工具 / 新语法，欢迎通过以下方式反馈：

- [GitHub Issues](https://github.com/game1024/memefun/issues) — 提交 bug 或功能建议
- 反馈时请附上浏览器版本、使用的工具、导出格式和复现步骤

# 📄 开源协议

本项目基于 [GNU General Public License v3.0](LICENSE)（GPL-3.0）开源发布。你可以自由使用、修改和分发本软件，但须遵守 GPL-3.0 的全部条款：衍生作品同样需要以 GPL-3.0 协议开源，并保留原作者的版权声明与署名。本软件不提供任何担保，详见 [LICENSE](LICENSE) 文件。

# 🙏 鸣谢

memefun 使用了以下开源项目，感谢开源社区：

- [WXT](https://wxt.dev/) — 浏览器扩展开发框架
- [React](https://react.dev/) — UI 框架
- [Ant Design](https://ant.design/) — 组件库
- [html-to-image](https://github.com/bubkoo/html-to-image) — DOM 截图
- [Mediabunny](https://mediabunny.dev/) — 视频封装与 WebCodecs 编码
- [gifenc](https://github.com/mattdesl/gifenc) — GIF 编码
- [ahooks](https://ahooks.js.org/) — React Hooks

示例头像与角色版权归原作者所有，仅用于功能演示。
