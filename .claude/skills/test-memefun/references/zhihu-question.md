# 知乎提问工具（`src/tools/zhihu-question/`）

模拟知乎「问题详情」页的子应用：问题标题 + 回答列表（相关搜索 + 评论区）+ 底部固定操作栏。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'zhihu-question', title: '知乎提问', path: '/zhihu-question', icon: <QuestionCircleOutlined />, ... }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-zhihu` 类（蓝色 `#1772f6` / 浅蓝底 `#e8f1fe`）。
- 目录：
  - `index.tsx`：配置状态、localStorage 载入校验、导出（文件名 `知乎提问-<时间戳>`）
  - `types.ts`：`ZhihuAuthorBadge`（`gold` / `quill` / `laurel`）、`ZhihuComment`、`ZhihuAnswer`、`ZhihuConfig`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:zhihu-question:v1'`、`MAX_ANSWERS = 8`、`MAX_COMMENTS = 20`、`MAX_SEARCHES = 6`、`MAX_COUNT = 999999`、`SAMPLE_*`（《黑子的篮球》默认示例）、`DEFAULT_CONFIG`、`makeSampleAnswers` / `isSampleAnswers` / `makeNewAnswer` / `makeNewComment`
  - `parser.ts`：`parseAnswerParagraphs`（按非空行分段 + 解析 `[[文字]]`）、`parseSearchLines`（每行一个、最多 6 个）
  - `avatar.ts`：`isPresetAvatar`（预置头像在圆形内 `scale(1.18)`）
  - `components/ZhihuBadges.tsx`：`AUTHOR_BADGE_OPTIONS`、`AuthorBadgeIcon`（金六边形皇冠 / 紫圆钢笔 / 蓝圆月桂对勾气泡）、`CommentBadgeIcon`（红色小杯子）
  - `components/ZhihuPreview.tsx`：手机壳内整页预览（`.zh-page`，滚动区 `.zh-body` 带 `data-export-scroll` / `data-export-inner`，底部固定操作栏 `.zh-bottombar`）
  - `components/SettingsPanel.tsx`：手机信息 / 问题 / 评论输入框 / 回答卡片（作者、徽章、数值、编辑信息、正文、相关搜索、评论列表）/ 导出面板
  - `components/GuidePanel.tsx`：使用说明
  - `styles.css`：预览与设置面板样式

## 2. 视觉规范（按参考图实测，375×812 CSS px）

- 字体：沿用 `.phone-screen` 默认移动端字体栈（PingFang SC / HarmonyOS Sans / Noto Sans SC / Microsoft YaHei…）。
- 页面底色：全白 `#ffffff`；状态栏白底（`.phone-screen:has(.zh-page) .status-bar`），底部 Home 指示条区域白底、横条 `#111`；灵动岛水印 `memefun·虚构` 保留。
- 顶栏 `.zh-nav`：高 28px（状态栏 50px 之下），左返回箭头（24px 线性、`#3c3c3e`），右侧蓝色 `#1772f6` 的「邀请回答」（人像 + 加号）「写回答」（方框 + 钢笔）与黑色搜索放大镜（21px）。
- 问题区 `.zh-question`：`padding: 22px 16px 17px`，底部分隔线 1px `#eaeaea`；标题 19.5px / 600 / 行高 28px `#1a1a1a`；信息行 14px / 行高 20px `#96959d`：`知乎 · {回答数} 个回答 · {关注数} 个关注` + 右箭头。
- 回答 `.zh-answer`：`padding: 17px 16px 18px`；回答之间 6px 浅灰带 `#f5f4f9`。
  - 作者行：头像 38px 圆形（预置头像放大 1.18），文字列距头像 10px、上移 3px；昵称 17px / 600 / 行高 24px；徽章 18px 紧跟在昵称后（固定顺序 gold → quill → laurel）；一句话介绍 13px / 行高 18px `#96959d`；右侧「+ 关注」胶囊高 30px、圆角 15px、底 `#ebf3fe`、字 15px `#1772f6` 与 22px 分享箭头。
  - 赞同行：距作者行 10px，13px / 行高 18px `#96959d`：`{赞同数} 人赞同了该回答 ›`；右侧蓝色耳机图标 + `{听过数} 人听过`（听过数 0 隐藏）。
  - 正文：距赞同行 8px，17.3px / 行高 26.8px，`#1a1a1a`；每行一段，段间距 20px；`[[文字]]` 渲染为 1.5px 灰色虚线 `#c7c7cd` 下划线 + 右侧 14px 气泡问号图标 `#c2c2c8`。
  - 编辑信息：有正文时距正文 22px（无正文时 10px），13px `#96959d`；留空隐藏。
  - 相关搜索：距编辑信息 18px，两列网格（列宽等分、列间距 12px、行间距 10px）；胶囊高 30px、圆角 15px、底 `#f8f8fa`、左内边距 10px / 右 8px，13px 放大镜 `#3c3c3e` + 14px 文字 `#3c3c3e`，超出省略。
- 评论区 `.zh-comments`：距上方 24px，标题 `评论 {N}` 17px / 600 / 行高 24px。
  - 输入行：距标题 13px，头像 34px 圆形 + 13px 间距 + 37px 高胶囊（圆角 18.5px、底 `#f8f8fa`、左内边距 15px / 右 11px）；占位文案 15px `#9c9ca2`；右侧 25px 笑脸与 25px 几何居中 SVG `@` 图标（`#4f5157`，`line-height: 1`，不使用文字字形）。
  - 评论列表：距输入行 16px，评论间距 14px；头像 34px 圆形 + 11px 间距；昵称 16px / 600 / 行高 22px，红标 15px；正文 16px / 行高 23px（距昵称 2px）；信息行距正文 5px、13px / 行高 18px：日期 · 地区 `#96959d`、热评 `#e59e4e`、回复 `#3a3a3a`；右侧心形 + 点赞数（>0 显示）与裂心图标（`#9a99a1`，间距 16px）。
  - 底部「查看全部评论 ›」居中 14px `#96959d`，距上方 15px；评论数 > 0 或存在评论时显示整个评论区与「查看全部评论」。
- 底部固定操作栏 `.zh-bottombar`：位于滚动区之外、Home 指示条之上，高 66px、白底、左右内边距 16px：
  - 左侧浅灰胶囊（底 `#f8f8fa`、高 44px、圆角 22px、右内边距 12px）：34px 圆形作者头像 + 昵称（14px / 600、`max-width: 4.2em` 省略），**不显示「+ 关注」**。
  - 右侧 5 个 24px 图标：空心圆角上三角（赞同数）、下三角、五角星（收藏数）、带尾巴评论气泡（评论数）、竖三点；计数 13px `#1a1a1a` 以 `top: -8px; left: 13px` 叠在图标右上，数值为 0 时隐藏；无回答时整条操作栏隐藏。

## 3. 数据与交互规则

- 问题：`title`、`answerCount`、`followCount`（字符串，支持千分位逗号），默认 `《黑子的篮球》奇迹世代谁最强？` / `1,610` / `2070`。
- 回答字段：`name`、`avatar`、`headline`、`badges`、`likes`（赞同数，同时用于赞同行与底部上三角）、`listened`（0 隐藏）、`collects`（底部星标）、`commentCount`（「评论 N」与底部气泡数；为 0 时回退为评论条数）、`content`、`editInfo`、`searches`（每行一个，最多 6 个）、`comments`。
- 底部操作栏固定展示**第一位回答**的作者头像、昵称与赞同 / 收藏 / 评论数。
- 评论字段：`name`、`avatar`、`badge`（红标）、`content`、`time`、`region`、`hot`（热评）、`likes`。全局 `commentAvatar`（默认绿间）与 `commentPlaceholder`（默认「写评论」）在「评论输入框」面板设置；该面板位于「回答」面板**上方**（面板顺序：手机信息 → 问题 → 评论输入框 → 回答）。
- 默认示例（《黑子的篮球》主题，仅 1 条回答）：回答作者「黑子哲也」/ 一句话介绍「幻之第六人」/ 徽章 gold + quill / 赞同 1233 / 听过 9 / 收藏 149 / 评论 341 / 编辑信息「编辑于 2026-11-22 11:32 · 广东」/ 6 段正文（第 5 段 `[[所以谁才是真正的第一？]]`，第 6 段「评论区来说说你的答案。」）/ 6 个搜索胶囊（奇迹世代谁最强 / 青峰大辉有多强 / 赤司的天帝之眼 / 黑子消失的运球 / 火神的zone / 绿间三分球）/ 2 条评论：火神大我（红标 + 热评，1008 赞）、黄濑凉太（热评，438 赞）。
- 相关圈子与广告卡片按需求裁剪为**不生成**；顶部作者行的「+ 关注」与分享图标、评论输入行的笑脸 / @ 图标保留。
- 新增回答默认昵称「新答主」，新增评论默认昵称「新评论」、时间「刚刚」；头像优先选未使用的角色预置，否则 `makePaletteAvatar`。回答上限 8 条、每条评论上限 20 条。清空后 `answers: []` 合法（`.zh-empty` 提示，底部操作栏隐藏）。
- 全部编辑走 `useConfigHistory`（撤销 / 重做），`usePersistConfig` 400ms 防抖持久化；载入时清洗字段、去重 id、限制数量与数值上限 999999。
- 导出沿用 `useExportSettings` 全量格式（图片 + 视频 / GIF）；`.zh-body` 可滚动，支持滚动视频导出。

## 4. 踩坑记录

- 评论输入框右侧 `@` 不要用文字字形（字体基线因字体不同会偏移），改用 24 viewBox 的 SVG `AtIcon`（圆 + 圆弧尾巴），与笑脸 SVG 一样走 flex 居中；`.zh-comment-pill` 设 `line-height: 1`。
- 搜索胶囊列宽固定 165.5px：可用文字宽度约 129px，14px 字号下最多约 9 个汉字；文案超出会省略（默认 6 个示例已确认不截断）。
- 回答头像 / 评论头像 / 底部栏头像均为圆形，预置头像需在圆形裁剪容器内 `transform: scale(1.18)`；面板头像按钮同样加 `img.is-preset`。
- 默认示例只有 1 条回答；`isSampleAnswers` 用 JSON 比较，`SAMPLE_ANSWERS` 必须保持稳定 id。

## 5. 验收要点（Playwright + PIL/ffprobe）

1. 工具中心共 12 张卡片，「知乎提问」图标为蓝色 `is-zhihu`，可进入 `#/zhihu-question`，顶部标题「知乎提问」。
2. 默认预览：标题「《黑子的篮球》奇迹世代谁最强？」单行；信息行 `知乎 · 1,610 个回答 · 2070 个关注`；1 条回答（黑子哲也 / 幻之第六人 / 2 个徽章 / `1233 人赞同了该回答` / `9 人听过`）；6 段正文含虚线下划线「所以谁才是真正的第一？」与气泡图标；6 个两列搜索胶囊全部不截断；编辑信息、`评论 341`、写评论输入行（头像为绿间，笑脸与 @ 垂直居中）、2 条评论（火神大我带红标与热评 1008、黄濑凉太热评 438，正文两行）、`查看全部评论 ›`；页面无「相关圈子」「广告」字样；底部操作栏为作者头像 + 「黑子哲也」（无「+ 关注」）+ 1233 / 149 / 341；无 console/page error。
3. 面板分区顺序：手机信息 → 问题 → 评论输入框 → 回答；导入 / 清空 / 填入示例均走 Popconfirm。
4. 实时编辑：改标题 / 回答数联动预览；改回答昵称、一句话介绍、徽章开关（3 个徽章可独立切换，顺序固定金→紫→蓝）、赞同 / 听过 / 收藏 / 评论数联动对应位置（听过 0 隐藏、底部数值同步）；正文追加 `[[重点句]]` 生成第二个下划线；相关搜索超过 6 行只显示 6 个；编辑信息清空后隐藏。
5. 评论：添加评论后预览与计数 +1，可改昵称 / 内容 / 日期 / 地区 / 点赞 / 红标 / 热评并实时同步，移除后恢复；评论数填 0 且无评论时评论区隐藏。
6. 回答：添加回答后预览增加第 2 条「新答主」，移除恢复；头像 Popover 切换预置头像实时更新；`Ctrl+Z` / `Ctrl+Shift+Z` 撤销重做头像更改；清空 → `.zh-empty` 且底部栏隐藏，撤销恢复；填入示例恢复默认；刷新后编辑保留。
7. 首次导出 PNG：弹协议 → 未勾选禁用 → 勾选同意后下载 `知乎提问-<YYYYMMDD-HHMMSS>.png`，高清 1197×2508，四角 alpha=0，内容含灵动岛水印。
8. 导出 MP4：h264、1196×2508、30fps、约 17s（默认滚动距离约 660px）；首帧显示问题与回答顶部，末帧显示 `查看全部评论`、评论与底部操作栏，背景保持白底。
