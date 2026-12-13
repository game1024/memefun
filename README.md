<h1 align="center"> memefun </h1>

<p align="center">
  <img style="margin:0 auto" width="100" height="100" src="public/icon/128.png" alt="memefun logo">
</p>

<p align="center">
  向世界分享有趣的梗
</p>

<p align="center">
  <img src="https://api.visitorbadge.io/api/visitors?path=game1024.memefun&countColor=%234ecdc4" alt="Visitors">
  <br/>

  <a href="https://github.com/game1024/memefun/stargazers">
    <img src="https://img.shields.io/github/stars/game1024/memefun?style=for-the-badge&color=yellow" alt="GitHub Stars">
  </a>
  <a href="https://github.com/game1024/memefun/forks">
    <img src="https://img.shields.io/github/forks/game1024/memefun?style=for-the-badge&color=8a2be2" alt="GitHub Forks">
  </a>
  <a href="https://github.com/game1024/memefun/issues">
    <img src="https://img.shields.io/github/issues-raw/game1024/memefun?style=for-the-badge&label=Issues&color=orange" alt="GitHub Issues">
  </a>
  <br/>

  <a href="https://github.com/game1024/memefun/commits">
    <img src="https://img.shields.io/github/commit-activity/m/game1024/memefun?style=for-the-badge" alt="Commit Activity">
  </a>
  <img src="https://img.shields.io/github/package-json/v/game1024/memefun?style=for-the-badge&color=brightgreen" alt="Version">
  <img src="https://img.shields.io/badge/status-Beta-orange?style=for-the-badge" alt="Beta">
  <br/>

  <img src="https://img.shields.io/badge/Platform-Edge%20%2F%20Chrome-lightblue?style=for-the-badge" alt="Platform">
  <img src="https://img.shields.io/badge/Manifest-V3-blue?style=for-the-badge" alt="Manifest V3">
  <img src="https://img.shields.io/badge/language-TypeScript-blue?style=for-the-badge" alt="TypeScript">
</p>

<p align="center">
  <a href="https://www.star-history.com/game1024/memefun">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/badge?repo=game1024/memefun&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/badge?repo=game1024/memefun" />
      <img alt="Star History Rank" src="https://api.star-history.com/badge?repo=game1024/memefun" />
    </picture>
  </a>
</p>

# 🚀 特性

- 浏览器本地渲染，文字、图片和头像不会上传服务器
- 微信私聊、微信群聊、微信朋友圈三种工具，统一工具中心入口
- 表单编辑 + 实时手机预览，手机高度固定，内容过长时可在预览中滚动
- 自定义手机状态栏：时间、信号强度、网络（3G / 4G / 5G）、剩余电量
- 自定义昵称与头像，预置黑子的篮球角色头像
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
| B站 / 知乎 / 推特 | 更多平台的梗图模板 | 🚧 规划中 |

# 💾 安装

📦 **方式 1：Edge 加载项商店（Beta）**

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
2. 选择「微信私聊」「微信群聊」或「微信朋友圈」
3. 左侧查看语法说明，中间手机预览实时更新，右侧编辑表单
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

# 🔧 技术实现

- **框架**：WXT 0.21 + React 19 + Ant Design 6，Manifest V3
- **截图**：`html-to-image` 捕获 DOM，Canvas 合成手机壳与完整滚动内容
- **图片导出**：PNG / JPG / WebP / BMP，按当前预览可见区域截图
- **视频导出**：Mediabunny + WebCodecs 离线编码 MP4 / MOV / MKV / WebM；GIF 使用 `gifenc`；WebCodecs 不可用时回退 MediaRecorder
- **清晰度**：普清 / 高清 / 超清 / 原图对应 2× / 3× / 4× / 5×；GIF 宽度对应 360 / 480 / 600 / 720px，10fps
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
   └─ moments/           # 子应用：微信朋友圈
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

# ⚠️ 注意事项

- 本工具仅用于娱乐、创作和学习，生成的对话、朋友圈等均为虚构内容
- 请勿用于伪造证据、诈骗、冒充他人或侵犯他人合法权益
- 头像、图片等素材请确保拥有合法使用权；默认示例仅用于功能演示
- 当前为 Beta 版，功能和界面可能继续调整
- 视频导出速度与体积受浏览器、设备和清晰度影响

# 🔄 反馈

如果使用中遇到问题，或想提议新工具 / 新语法，欢迎通过以下方式反馈：

- [GitHub Issues](https://github.com/game1024/memefun/issues) — 提交 bug 或功能建议
- 反馈时请附上浏览器版本、使用的工具、导出格式和复现步骤

# 📄 开源协议

当前仓库尚未添加 `LICENSE` 文件；在明确开源协议之前，默认保留所有权利。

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

<p align="center">
  <a href="https://www.star-history.com/#game1024/memefun&type=date&legend=top-left">
    <img src="https://api.star-history.com/chart?repos=game1024/memefun&type=date&legend=top-left" alt="Star History Chart">
  </a>
</p>

如果 memefun 对你有帮助，欢迎点一个 ⭐ Star！
