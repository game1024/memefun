---
name: test-memefun
description: 验证与测试 memefun 浏览器扩展的完整指南与踩坑经验，覆盖 WXT 开发模式、Playwright 加载开发版扩展、导出图片/视频回归、视频背景色、B站评论工具、表情包内联富文本编辑、首次导出协议弹窗、灵动岛水印、布局与合规检查。当需要测试/验收 memefun 改动、复现导出问题或排查开发模式缓存问题时使用。
---

# test-memefun

验证 memefun 改动时的总入口。**不要只看预览代码或静态检查**：至少跑 `pnpm compile`，并用 Playwright 在真实扩展页里交互，必要时解码导出文件逐像素检查。

## 快速流程

1. 工作目录 `E:/GitHub/memefun`，开发模式后台启动：`pnpm dev:edge`
   - WXT dev server：`http://localhost:3000`
   - 开发版扩展示例输出：`.output/edge-mv3-dev`
   - WXT 用 web-ext 启动的 Edge profile 通常在 `%TEMP%/tmp-web-ext--<pid>-<随机串>/`
2. 改完代码先跑 `pnpm compile`（tsc）。
3. 用 Playwright 加载 `.output/edge-mv3-dev` 做端到端测试（脚本放临时目录，不要提交）。
4. 导出类改动必须下载文件并检查像素/尺寸/格式；视频用 ffprobe/ffmpeg 抽帧。
5. 收尾跑 `pnpm build:edge` 确认生产构建通过、资源（图片/WebP/CSS/chunk）都被打包。

所有临时脚本、截图、下载文件统一放：
`C:/Users/ROG/AppData/Local/Temp/memefun-debug/`（该目录已有 `node_modules/playwright-core`，脚本从这里运行；不要往仓库加测试依赖或产物）。

## 路由与关键存储键

| 工具 | Hash 路由 | 页面根选择器 |
| --- | --- | --- |
| 工具中心 | `#/` | `.tool-launcher` |
| 微信私聊 | `#/private-chat` | `.phone-frame` / `.meme-canvas`（见各工具） |
| 微信群聊 | `#/group-chat` | `.phone-frame` |
| 微信朋友圈 | `#/moments` | `.phone-frame` |
| 微信零钱 | `#/wechat-balance` | `.phone-frame` / `.wcb-page`（见 `references/wechat-balance.md`） |
| 微信聊天列表 | `#/wechat-chat-list` | `.phone-frame` / `.wcl-page`（见 `references/wechat-chat-list.md`） |
| 微信好友列表 | `#/wechat-friends` | `.phone-frame` / `.wfr-page`（见 `references/wechat-friends.md`） |
| 飞书私聊 | `#/feishu-chat` | `.phone-frame` / `.fc-page`（见 `references/feishu-chat.md`） |
| 飞书群聊 | `#/feishu-group-chat` | `.phone-frame` / `.fg-page`（见 `references/feishu-group-chat.md`） |
| B站评论 | `#/bilibili-comment` | `.phone-frame` / `.bili-page`（见 `references/bilibili-comment.md`） |
| 知乎提问 | `#/zhihu-question` | `.phone-frame` / `.zh-page`（见 `references/zhihu-question.md`） |
| X 帖子 | `#/x-post` | `.phone-frame` / `.x-page`（见 `references/x-post.md`） |
| 表情包 | `#/meme` | `.meme-canvas` |
| 图片处理 | `#/image-editor` | `.image-workbench` / `.image-crop-viewport` |
| 宫格拼图 | `#/collage` | `.collage-workbench` / `.collage-stage` |

- 扩展页 URL：`chrome-extension://<id>/app.html#<route>`，`<id>` 从 service worker URL host 获取。
- 首次导出协议：`memefun:app:export-agreement:v1`，同意后值为 `accepted`。
- 表情包配置：`memefun:meme:config:v1`（结构见 `references/meme-tool.md`）。
- B站评论配置：`memefun:tool:bilibili-comment:v1`（结构见 `references/bilibili-comment.md`）。
- 其他：导出偏好 `memefun:app:export:v1`、手机比例 `memefun:app:phone-ratio:v1`、各工具 `memefun:...:config` 本地键。

## References（按需读取）

- [Playwright 与开发模式环境](references/playwright-dev-harness.md)
  - 启动脚本模板、如何拿扩展 id、下载文件、**Vite 开发服务器返回旧模块的排查与 touch 刷新**、读取/解析用户 Edge profile 里的 localStorage（LevelDB）。
- [导出结果验证](references/export-checks.md)
  - 图片/视频导出检查、下载命名、首次导出协议弹窗（含 checkbox）流程、表情包占位提示导出隐藏、导出文件名与格式。
- [视频导出背景色](references/video-export-backgrounds.md)
  - 原 `video-export-backgrounds` skill：WebM 背景发白、MediaRecorder 颜色、合成背景色取值、抽帧验证。
- [表情包工具](references/meme-tool.md)
  - 模板/默认文案样式/位置、`preview-area` 内左侧模板选择列、内联 contentEditable 编辑、选中文字设置字体/字号/粗体/斜体/下划线/删除线、拖拽移动、恢复默认图标按钮、占位符与导出、所有已知 DOM/React 坑。
- [B站评论工具](references/bilibili-comment.md)
  - 评论详情页视觉规范（粉色顶栏、黑色状态栏、等级/UP/大会员徽标、蓝色搜索词）、表单卡片数据结构（主评论 `root` + 相关回复 `replies`、折叠卡片、回复对象、点赞点踩）、旧版脚本 `text` 自动迁移、回复拖动排序与自定义键盘坐标、圆形头像与预置头像缩放坑、状态栏配色覆盖、导出与验收要点。
- [微信零钱工具](references/wechat-balance.md)
  - 「我的零钱」页面视觉规范（黄色 ¥ 圆形图标、余额数字、零钱通提示、充值/提现按钮、常见问题）、仅设置余额的配置与格式化规则、图片导出与验收要点。
- [微信聊天列表工具](references/wechat-chat-list.md)
  - 微信首页会话列表视觉规范（顶栏「微信(N)」、67.4px 会话行、底部四标签栏）、8 个官方预置 SVG 头像（腾讯新闻 / 文件传输助手 / 公众号 / 服务号 / 客服消息 / 微信团队 / 折叠的聊天（浅灰底 + 橙色气泡与减号）/ 微信支付）、未读数联动标题与角标、增删改会话与导出验收要点。
- [微信好友列表工具](references/wechat-friends.md)
  - 微信「通讯录」页面视觉规范（52.4px 好友行、30px 分组条、右侧 ↑/☆/A–Z/# 索引条、底部通讯录高亮标签栏）、7 个官方入口 SVG 图标、**首字拼音首字母自动归类算法**（ICU zh-CN collator + 边界字 + 多音姓氏覆盖 + 跳过前导标点/表情）、底部微信未读角标、增删改好友与导出验收要点。
- [知乎提问工具](references/zhihu-question.md)
  - 知乎问题详情页视觉规范（白色状态栏、蓝色顶栏操作、19.5px 问题标题、38px 回答头像、三色徽章、17.3px/26.8px 正文、两列搜索胶囊、34px 评论头像与 37px 输入胶囊、固定底部操作栏不含 + 关注）、结构化配置、`[[文字]]` 虚线下划线、`评论输入框` 位于回答上方、默认《黑子的篮球》示例（1 条回答 + 2 条评论）、导出与验收要点。
- [X 帖子工具](references/x-post.md)
  - X 暗色帖子详情页视觉规范（纯黑底、白色状态栏、48px 顶栏、38px 圆角方形头像、金标扇贝认证 / 蓝标认证、Follow 胶囊、17px/22.7px 主帖正文、16:9 与双列方形媒体、两列动作栏、Relevant / View quotes、15px/19.5px 回复、线程线、引用卡片、广告回复、右下悬浮圆形按钮）、`@/#/链接` 自动变蓝、**用户池**（`users` + `userId` 引用，主帖 / 回复 / 引用作者统一下拉选择，旧版内嵌作者字段自动迁移去重，TactiBoard 规范化为赤司征十郎）、默认《黑子的篮球》5 条回复示例、dnd-kit 回复拖动排序与居中键盘坐标、导出与验收要点。
- [飞书私聊工具](references/feishu-chat.md)
  - 飞书风格私聊页面视觉规范（昵称+签名顶栏、标签栏、日期/时间分隔、底部输入区）、连续气泡圆角分组规则、已读勾选、气泡底部表情回复与飞书表情雪碧图（`src/assets/feishu/emoji-sprite.png` + `src/shared/lib/feishuEmoji.ts`）、脚本语法、导出与验收要点。
- [飞书群聊工具](references/feishu-group-chat.md)
  - 飞书风格群聊视觉规范（群名+成员数顶栏、群置顶消息卡片、@ 自我蓝底胶囊 / 其他人蓝色文字、红色闪电加急角标与加急给行、引用回复块、入群系统提示、带头像的连续气泡与底部长表情回复）、成员/置顶设置、脚本语法与验收要点。
- [宫格拼图](references/collage.md)
  - 拼图 / 长图拼接两种模式（无「模板」Tab）；8 种画布比例（3:4 默认）；2–9 张图 158 个归一化坐标模板（2→10、3→13、4→24、5→26、6→22、7→23、8→20、9→20；含叠加画中画、爱心裁剪、风车 X 四边形，1 张图无布局）；单图选中微调（替换 / 顺时针旋转 90° / 水平翻转 / 垂直翻转 / 重置）、格子内拖动平移与跨格拖拽交换（拼图与长图均支持，变换随图走）；**撤销 / 重做**（`Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` / `Ctrl+Y`，图片 + 设置统一快照，见 `references/undo-history.md` 第 6 节）；**重置**（单图 `.collage-cell-reset` 清该图平移 / 旋转 / 翻转；顶栏 `.collage-reset-all` 一键恢复添加顺序、全部单图变换、格子分割与全部设置为默认，图片保留）；**非叠放模板分割线调整**（拖动内部分割线改行高 / 列宽：同一行高度同步、同一列宽度同步，错位布局只影响真实边线段，夹紧 4% 最小格 / 2% 线距，`customCells` 持久化与「重置分割」）；长图纵向 / 横向无缝拼接；绘制口径、实测模板坐标、`memefun:collage:settings:v2` 与验收脚本 `test-collage-v2.mjs`、`test-collage-toolbar.mjs`、`test-collage-resize.mjs`、`test-collage-reset.mjs`、`test-collage-undo.mjs`。
- [界面与合规检查](references/ui-and-compliance.md)
  - 工具中心侧边注意事项、GPL-3.0 LICENSE/README/免责声明、无 BETA/限时免费、灵动岛水印 `memefun·虚构`、导出面板 Segmented 尺寸、布局对齐检查、**小字号必须用 `transform: scale()` 控制（Mac 最小字号踩坑）**。
- [表单撤销 / 重做](references/undo-history.md)
  - 共享 `useConfigHistory` 快照历史：`Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` / `Ctrl+Y` 重做、同字段 600ms 合并、清空/示例/成员增删/表情包编辑与模板操作各占一步、IME/Modal/contentEditable 守卫；`seal()` 与 `onLiveStatesChange`（宫格拼图拖动分步与 object URL 回收）、验收脚本要点。

## 最小回归清单

- [ ] `pnpm compile` 通过；`pnpm build:edge` 通过且新资源进入 `.output/edge-mv3/assets`
- [ ] 工具中心 14 个卡片，按分组展示：微信 6（私聊 / 群聊 / 朋友圈 / 零钱 / 聊天列表 / 好友列表）、飞书 2（私聊 / 群聊）、其他平台 6（B站评论 / 知乎提问 / X 帖子 / 表情包 / 图片处理 / 宫格拼图），每个分组标题 `.tool-category-title`、计数 `.tool-category-count` 与说明 `.tool-category-desc` 正确，卡片可进入对应工具
- [ ] 「注意事项」提示条位于首页卡片区底部（与内容列同宽居中，滚动到底部可见），不放在顶部或侧边
- [ ] 三个手机工具：灵动岛显示 `memefun·虚构`，加粗 11px、不溢出；导出图片包含水印
- [ ] 导出面板：格式/清晰度 `Segmented` 为 middle 尺寸；无「限时免费」标签；图标/文字不截断
- [ ] 首次导出：弹协议 → 未勾选时「同意并导出」禁用 → 取消不导出/不写存储 → 勾选并同意后导出且记住；刷新/换工具不再弹
- [ ] 表情包：默认文案/位置/样式正确；点击文字内联编辑；拖选文字可设字体/字号/B/I/U/S；拖动移动；空白占位可点；导出无占位框；右上角还原图标按钮置灰/生效正确；刷新持久化
- [ ] B站评论：默认主评论/3 条回复/等级/UP/大会员/搜索词正确；表单卡片编辑（主评论 + 相关回复折叠卡片、成员作者下拉、回复对象、点赞点踩）与成员昵称等级标识实时生效；回复增删、鼠标拖动与键盘排序（折叠/展开状态均可）、清空/填入示例、旧脚本迁移、撤销重做与刷新持久化正常；PNG 四角 alpha=0、MP4 滚动到末条（见 `references/bilibili-comment.md`）
- [ ] 微信零钱：默认余额 ¥100.00、黄色 ¥ 图标/零钱通/充值提现/常见问题完整；修改余额实时更新（两位小数、千分位、留空 ¥0.00）；刷新后保留；仅图片导出且 PNG 四角 alpha=0（见 `references/wechat-balance.md`）
- [ ] 微信聊天列表：默认 5 行 + 标题「微信(2)」+ 角标 2；8 个官方预置头像（含服务号 / 客服消息 / 折叠的聊天 / 微信支付）/ 角色头像 / 上传可切换；未读数联动标题与底部角标（>99 显示 99+）；增删会话、清空/填入示例、撤销重做与刷新持久化正常；拖动手柄排序（含键盘 Space/方向键）预览同步且一步撤销、刷新保留，卡片表单为 small 尺寸（约 110px 高）；PNG 四角 alpha=0、多行列表 MP4 可滚动到底部（见 `references/wechat-chat-list.md`）
- [ ] 知乎提问：默认《黑子的篮球》1 条回答（黑子哲也，金 + 紫徽章，6 段正文含 `[[所以谁才是真正的第一？]]` 虚线下划线，6 个两列搜索胶囊不截断）+ 2 条评论（火神大我带红标 / 黄濑凉太，均带热评）；评论输入框在评论区上方且笑脸与 @ 垂直居中；底部操作栏为作者头像 + 昵称（无「+ 关注」）+ 1233 / 149 / 341；面板顺序为 手机信息 / 问题 / 评论输入框 / 回答；无相关圈子与广告；增删回答评论、徽章、头像、撤销重做、清空/填入示例、刷新持久化、PNG 1197×2508 四角 alpha=0 与 MP4 滚动均正常（见 `references/zhihu-question.md`）
- [ ] X 帖子：默认《黑子的篮球》主帖（黑子哲也 + 金标认证 + 置顶 + 17px 正文 + 16:9 青蓝海报 0:17 + Made with AI + `2:00 PM · Nov 25, 2026 · 128.6K Views` + 158/226/824/67）+ 5 条回复（黑子长文列表+海报 → 黑子链接+双图 → 赤司征十郎广告回复 → 黄濑凉太 → 黑子哲也引用回复；2 条线程线 / 2 条分割线 / 3 个 Made with AI / 1 个 Ad from tactiboard.example / 1 个引用帖子 / 7 张媒体 / 5 个时长角标 / 4 条带 Grok 回复）；@ 提及与链接变蓝；**用户池** 3 人（黑子哲也 / 赤司征十郎 / 黄濑凉太）头像、昵称、@账号、蓝标/金标认证编辑同步到全部内容；主帖 / 回复 / 引用作者通过「用户」下拉选择（`.x-user-select`），新增回复默认主帖作者、可切换用户；添加用户、移除被引用用户回退「已移除用户」、只剩 1 位不可移除；旧版内嵌作者配置迁移去重（TactiBoard → 赤司征十郎）；回复卡片折叠编辑、添加/移除、线程线/广告/引用切换、主帖置顶/媒体上传双列/计数/撤销重做/清空填入示例/刷新持久化正常；回复卡片左侧手柄 dnd-kit 拖动排序（预览同步、一步撤销重做、键盘 Space/方向键折叠与展开状态均有效、刷新保留）；PNG 1197×2508 四角 alpha=0、MP4 43s 滚动到底部（见 `references/x-post.md`）
- [ ] 微信好友列表：默认 25 位示例 + 6 个官方入口 + 企业微信联系人 + 右侧索引条 + 底部「微信」角标 36；改好友名实时按首字拼音首字母归组（含曾→Z、单→S、解→X、仇→Q、翟→Z、覃→Q、(雅迪…)→Y、alice→A、123→#、emoji 跳过）；副标题、头像、未读角标、增删/清空/填入示例、撤销重做与刷新持久化正常；PNG 四角 alpha=0、MP4 可滚动到底部（见 `references/wechat-friends.md`）
- [ ] 飞书私聊：默认 Kuroko 对话、顶栏昵称+签名（URL 蓝色）、连续气泡圆角分组（首条左下 4px / 后续左上 4px）、仅首条头像、我的消息蓝色气泡+已读勾选；`表情回复：OK` 在气泡底部渲染雪碧图表情与回复人昵称；图片/视频导出中表情正常显示（见 `references/feishu-chat.md`）
- [ ] 飞书群聊：群名+成员数副标题、群置顶消息卡片（置顶人蓝色）、@我 蓝底胶囊 / @其他人 蓝色文字、红色闪电加急角标与「加急给 昵称」、引用回复块、入群提示蓝名、N 条回复、已读对勾/部分已读圆形进度条（`已读：7`）、长消息表情回复；导出 PNG 1197×2508 四角 alpha=0、表情雪碧图正常（见 `references/feishu-group-chat.md`）
- [ ] 小字号（最小字号 12px / Mac 环境）：过小字号用 `transform: scale()` 控制，预览与导出一致且真的变小（见 `references/ui-and-compliance.md` 第 6 节）
- [ ] 撤销/重做：所有 12 个工具表单与宫格拼图中 `Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` 与 `Ctrl+Y` 重做；同一字段连续输入/拖动 Slider 合并为一步；清空/填入示例/增删成员/头像选择/表情包文字编辑可撤销；弹窗打开或表情包 contentEditable 编辑中不拦截；撤销后刷新仍保持（见 `references/undo-history.md`）
- [ ] 图片处理：无左侧教程列（所见即所得，画布占满预览区）；点击 / 拖拽 / 粘贴上传，裁剪框移动与 8 手柄缩放（按住 Alt 拖动手柄时以选区中心对称缩放：中心不变、对边/对角同步移动，自由比例下边手柄只改自身方向，锁比例时等比缩放，到达图片边缘停止）、比例预设（自由 / 原始 / 1:1 / 4:3 / 3:4 / 16:9 / 9:16，切换时基于整图居中取最大选区不会越切越小）与锁定比例缩放正常；裁剪形状（矩形 / 圆角矩形可调圆角 / 圆形自动锁定 1:1 / 椭圆 / 心形，圆形下切换其他比例改为椭圆）预览遮罩与轮廓、导出裁剪路径（形状外透明，JPG/BMP 填白）正确；键盘 W/A/S/D 移动选区 1px、Shift + W/A/S/D 移动 10px、Ctrl/⌘ + 方向键调整大小（单独按方向键不移动选区；Ctrl/⌘ + W/A/S/D 是浏览器保留快捷键，不拦截；左上角固定，比例锁定时保持比例，宽高输入框聚焦时不触发，拖动画布后自动失焦，整图/边界无变化时画布内显示提示，快捷键侧栏位于 preview-area 右侧、画布卡片之外，顶部与卡片对齐且高度自适应内容，每条快捷键之间有分割线；每条快捷键文字在左、键帽组合在右（单 WASD 键簇 / Shift + WASD 键簇 / Ctrl·⌘ + 箭头键簇，均为倒 T 排列：W / ↑ 在上、A S D / ← ↓ → 一行），文字与 Shift / Ctrl·⌘ 键帽底部对齐到键簇底行，不遮挡画布）正常；输出尺寸默认跟随裁剪，宽高输入、锁定比例、100% / 75% / 50% / 25% 与还原正确；PNG / JPG / WebP / AVIF / GIF / BMP 导出尺寸、文件头、像素与透明通道正确（JPG / BMP 透明填白，GIF 为 256 色 1 位透明，AVIF 首次导出懒加载 WASM 编码器，需 manifest CSP 含 `'wasm-unsafe-eval'`）；EXIF 方向、大尺寸校验与刷新后格式偏好持久化正常；无质量滑块，JPG / WebP / AVIF 固定 100% 质量
- [ ] 宫格拼图：空状态 dropzone + 空提示 + 导出禁用；模式切换只有「拼图 / 长图拼接」两项；点击 / 拖拽 / 多选 / 粘贴添加 1–9 张（超出 9 张提示并截断），缩略图带序号 / 左下拖拽手柄 / 右上移除；1 张图无模板网格（提示至少 2 张）直接铺满；2–9 张模板数 10/13/24/26/22/23/20/20（glyph 子元素数 = 图片数），默认第一个模板、数量变化回退第一个、恢复数量后记住的模板继续生效；8 个比例（3:4 / 1:1 / 9:16 / 2:3 / 1:2 / 4:3 / 3:2 / 16:9，默认 3:4）切换后归一化模板采样不变，输出尺寸 3:4@1440=1080×1440、1:1=1440×1440、9:16=810×1440、16:9=1440×810；特殊模板像素与参考一致（3-1/3-2/3-3、4-1 风车 X、4-2/4-4、5-1/5-2、7-4、8-8、8-9、9-1、2-1/2-2 爱心、2-3/2-4）；选中格子 → 高亮 + 底部工具条（替换图片 / 旋转 90° / 水平翻转 / 垂直翻转 / 重置，滤镜与调节暂不做），Esc 取消；单图「重置」在该图无旋转 / 翻转 / 平移时禁用，点击后只还原该图变换；顶栏「清空 / 重置 / 添加图片」中的「重置」在无任何改动时禁用，确认后按 `seq` 恢复添加顺序、清空全部单图变换与 `customCells`、设置回到 `DEFAULT_SETTINGS`（模式回拼图，比例 / 模板 / 样式 / 导出设置全部默认），图片保留、选中清除、toast「已重置为默认设置」；格内拖动在 cover 下平移（导出像素验证、pan 限制 ±1），跨格拖动交换图片且旋转 / 翻转 / 平移随图走；替换图片重置变换；长图拼接纵向 / 横向无缝排列（3 图 `600×2600` / `2600×600`），导出 `长图-*.png` 尺寸与接缝像素正确；长图内单图旋转 / 翻转 / 替换 / 拖拽交换同样正常；样式滑块（间距 0–8% 步长 0.5、外边距 0–10%、圆角 0–50%，间距 / 圆角仅矩形格）、8 个背景色色板、图片适应、分辨率 1080/1440/2048/2880、格式 PNG/JPG/WebP；缩略图鼠标或键盘（空格拿起 + 方向键 + 空格放下）排序后预览同步；分割线调整（非叠放模板）：悬停内部分割线出现青柠高亮 + `row-resize` / `col-resize` 光标，拖横向线同一行格子高度同步、拖纵向线同一列格子宽度同步，错位模板只影响有该边界的格子，最小格 4% / 线距 2% 夹紧，导出像素与调整后边界一致，叠加 / 爱心 / 风车模板不显示可调整提示且拖动不变；支持「重置分割」（按钮在布局区标题行右侧 `.collage-section-tools`，与 `N / M` 计数标签并排）、切模板 / 重选模板恢复默认、切比例与刷新（`customCells`）保留；文件名 `拼图-…` / `长图-…`（英文 `collage-…` / `long-image-…`）；刷新后图片清空但设置（`memefun:collage:settings:v2`，含 mode / ratioId / templateId / stitchDirection / 样式 / customCells）恢复；`Ctrl/Cmd+Z` 撤销、`Ctrl/Cmd+Shift+Z` / `Ctrl+Y` 重做覆盖添加 / 移除 / 清空 / 替换 / 排序 / 交换 / 单图变换 / 格内平移（一次拖动一步）/ 分割线拖动（一次拖动一步）/ 设置（滑块 600ms 合并、点击各占一步）/ 重置，撤销移除或清空后图片仍可解码显示（object URL 不提前 revoke），撤销后的设置刷新仍保持；中英文文案完整（英文面板无中文）
- [ ] 微信私聊/群聊/朋友圈：背景色、气泡、视频导出按 `references/video-export-backgrounds.md` 抽帧检查
- [ ] 左下角评分入口：社交链接最后一项「评分」（金色星标）跳转 Chrome 应用商店 `fgjbbbgcmopbajkcpbebghlniicoekcn`；评分提示 `memefun:app:rating-prompt:v1` 记录 `{ lastShownAt, rated }`，每 7 天最多弹一次（打开后延迟 1.4s 弹出、无悬停时 12s 自动隐藏、悬停/聚焦暂停、Esc 或 × 关闭、刷新不重复弹），点「去评分」或评分按钮后 `rated: true` 永久不再弹；微信二维码打开时隐藏提示；中英文文案正确
- [ ] 改动尚未明确要求提交时不要 commit/push（用户偏好仅在要求时直接推 master）
