<h1 align="center"> memefun </h1>

<p align="center">
  <img style="margin:0 auto" width="100" height="100" src="public/icon/128.png" alt="memefun logo">
</p>

<p align="center">
  向世界分享有趣的梗
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.1.1-brightgreen?style=for-the-badge" alt="Version">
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
- 微信私聊、微信群聊、微信朋友圈、B站评论、表情包五种工具，统一工具中心入口
- 表单编辑 + 实时手机预览，手机高度固定，内容过长时可在预览中滚动
- 自定义手机状态栏：时间、信号强度、网络（3G / 4G / 5G）、剩余电量
- 自定义昵称与头像，预置黑子的篮球角色头像
- 预览右侧浮层可切换手机屏幕比例：9:19.5 / 9:16 / 9.5:16，选择会自动保存
- 图片导出：PNG / JPG / WebP / BMP
- 视频导出：MP4 / MOV / MKV / WebM，另支持 GIF
- 清晰度可选普清 / 高清 / 超清 / 原图；图片按当前预览可见区域导出，视频从内容顶部匀速滚动到底部
- MP4 / MOV / MKV / WebM 通过 WebCodecs 离线编码，导出耗时与视频时长解耦；浏览器不支持时自动回退到 MediaRecorder
- 编辑内容自动保存在浏览器本地，刷新后继续编辑

# 🧰 工具

| 工具 | 功能 | 状态 |
| --- | --- | --- |
| 微信私聊 | A / B 对话、时间、撤回、红包、转账 | ✅ 已上线 |
| 微信群聊 | A-Z 成员、群名与人数、红包、转账 | ✅ 已上线 |
| 微信朋友圈 | 多成员动态、图片、点赞、评论与回复 | ✅ 已上线 |
| B站评论 | 评论详情页：主评论、相关回复、等级、UP / 大会员标识、点赞点踩 | ✅ 已上线 |
| 表情包 | 内置表情包模板，自定义文字生成表情包 | ✅ 已上线 |
| 知乎 / 推特 | 更多平台的梗图模板 | 🚧 规划中 |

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
2. 选择「微信私聊」「微信群聊」「微信朋友圈」「B站评论」或「表情包」
3. 左侧查看语法说明，中间手机预览实时更新（右侧浮层可切换手机比例），右侧编辑表单
4. 在导出面板选择「导出图片 / 导出视频」、格式与清晰度，点击导出
5. 刷新或重新打开页面后，上次编辑的内容仍会保留

# ✍️ 脚本语法

## 微信私聊

- `A说：内容` — 我发出的消息（右侧绿色气泡）
- `B说：内容` — 对方发来的消息（左侧白色气泡）
- `时间：9月3日 19:27` — 居中的时间分隔
- `撤回：火神撤回了一条消息` — 居中的撤回提示，后面直接写要显示的文案
- `[红包：标题]` — 红包消息，可放在 `A说` / `B说` 的内容中；`[红包]` 会使用默认标题「恭喜发财，大吉大利」
- `[转账：金额]` — 转账消息，金额自动格式化为两位小数；我（A）发出的显示「已被接收」，对方（B）发来的显示「已收款」
- `[转账：金额：未接收]` — 未被接收的转账，显示为橙色卡片；我（A）发出的显示「你发起了一笔转账」，对方（B）发来的显示「转账给你」
- 中英文冒号均可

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

- 设置群名称与群聊人数，聊天顶部显示「群名 (人数)」
- A-Z 代表成员：昵称和头像都可以修改，可继续添加 E、F、G… 新成员
- `A` 代表我（右侧绿色气泡）；其余成员在左侧，气泡上方显示昵称
- 支持时间分隔、撤回提示、红包和转账（我发出的转账显示「已被接收」，其他成员发来的显示「已收款」；金额后加「未接收」可显示未接收状态）

```text
A说：今天的练习赛，大家辛苦了
时间：9月3日 19:27
B说：黄濑，你怎么也在群里
撤回：绿间撤回了一条消息
D说：[红包：年糕基金，每人一份]
B说：[转账：500]
```

在对话中用 `A说：` / `B说：` 等字母指定发言成员；`撤回：` 后面直接写要显示的提示文案。

## 微信朋友圈

- 成员 A、B、C、D… 对应动态作者，每个人的昵称和头像都可以设置，可继续添加 E、F、G…；默认成员为 A 黑子、B 火神、C 黄濑、D 绿间
- 脚本中用字母表示成员发的动态；每个 `X内容：` 会开始一条新动态，后续同字母的图片、时间、点赞和评论归入最近一条，同一成员可以发布多条动态
- 图片用 `[1]`～`[9]` 引用上传的图片；单张图片保留原长宽比，2–9 张显示为 1:1 方图
- 支持时间、点赞名单、评论和「回复」评论
- 支持手机状态栏，以及图片 / 视频 / GIF 导出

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

## B站评论

- 生成 B 站「评论详情」页：粉色顶栏、主评论、相关回复列表与底部评论输入框
- 成员 A、B、C、D… 可分别设置昵称、头像、等级（LV1–LV6）与「UP」「大会员」标识；开启后昵称显示为粉色，并出现 UP 徽标或头像角标
- 第一条 `X评论：` 为主评论；`X回复：` 为相关回复，回复数量自动统计
- `X回复[昵称]：内容` 可指定回复对象（方括号里写昵称或成员字母，如 `C回复[火神]：`），显示为「回复 火神: 内容」（被回复人昵称灰显）
- `时间：` / `地区：` / `点赞：` / `点踩：` 跟在对应评论后；评论内容里的 `[搜索：关键词]` 会显示为蓝色搜索词
- 支持手机状态栏、界面文案自定义，以及图片 / 视频 / GIF 导出

```text
A评论：我才不是呢，我爸做菜的手艺我一点儿没传承。😂
A时间：12月10日
A地区：贵州
A点赞：4
B回复：没事，你会吃就是传承人🐶
B时间：12月10日
B地区：广东
B点赞：1
C回复[火神]：🤣🤣🤣快学习哈哈哈
C时间：3天前
C地区：青海
D回复：[搜索：烹饪及享用]，你传承了享用🐶
D时间：3天前
D地区：广东
```

# 🔧 技术实现

- **框架**：WXT 0.21 + React 19 + Ant Design 6，Manifest V3
- **截图**：`html-to-image` 捕获 DOM，Canvas 合成手机壳与完整滚动内容
- **图片导出**：PNG / JPG / WebP / BMP，按当前预览可见区域截图
- **视频导出**：Mediabunny + WebCodecs 离线编码 MP4 / MOV / MKV / WebM；GIF 使用 `gifenc`；WebCodecs 不可用时回退 MediaRecorder
- **清晰度**：普清 / 高清 / 超清 / 原图对应 2× / 3× / 4× / 5×；GIF 宽度对应 360 / 480 / 600 / 720px，10fps
- **手机比例**：屏幕宽度固定 375px，高度随 9:19.5 / 9:16 / 9.5:16 切换，图片和视频导出同步当前比例
- **本地持久化**：ahooks 的 `useLocalStorageState` / `useDebounceEffect`，数据不离开浏览器

## 项目结构

采用「主应用 → 子应用」的组织方式：主应用负责壳、路由和工具注册，每个工具是 `src/tools/` 下的独立模块，按需加载。

```text
src/
├─ entrypoints/          # WXT 入口（app 页面 + background）
├─ app/                  # 主应用
│  ├─ MainApp.tsx        # 壳 + 路由 + 工具懒加载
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
   ├─ bilibili-comment/  # 子应用：B站评论
   └─ meme/              # 子应用：表情包
```

新增工具：在 `src/tools/` 下新建模块并默认导出一个页面组件，然后在 `src/app/tools.tsx` 注册路径和懒加载函数即可。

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
- 本工具与腾讯公司及微信、Bilibili、知乎、X（原 Twitter）等任何平台均无关联，也未获得其授权或认可；文中提及的平台名称、商标、角色头像及示例素材版权归各自权利人所有，仅用于功能演示。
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
