# 微信零钱工具（`src/tools/wechat-balance/`）

模拟微信「我的零钱」页面的子应用。只有余额可设置，其余内容固定。改动前先读本文。

## 1. 结构与路由

- 注册：`src/app/tools.tsx` → `{ id: 'wechat-balance', title: '微信零钱', path: '/wechat-balance', icon: <WalletOutlined /> }`
- 工具中心卡片图标通过 `ToolLauncher` 加 `is-wechat-balance` 类（黄色 `#e0a800` / 浅黄底 `#fff6dc`）。
- 目录：
  - `index.tsx`：余额配置状态、localStorage 载入/持久化、图片导出（文件名 `微信零钱-<时间戳>`）
  - `types.ts`：`WalletConfig { balance: string }`
  - `defaults.ts`：`STORAGE_KEY = 'memefun:tool:wechat-balance:v1'`、`DEFAULT_CONFIG { balance: '100.00' }`、`WALLET_STATUS`（固定 21:53 / 5G / 5 格 / 86%）
  - `balance.ts`：`sanitizeBalanceInput`（输入清洗：仅数字和一个小数点，最多 9 位整数 + 2 位小数，保留 `12.` 这类中间态）、`formatBalance`（显示格式：固定两位小数 + 千分位，空/非法回退 `0.00`）
  - `components/WalletPreview.tsx`：手机壳内整页预览
  - `components/SettingsPanel.tsx`：仅「零钱余额」输入框 + 固定导出面板（`ExportSettings imageOnly`）
  - `components/GuidePanel.tsx`：使用说明
  - `styles.css`：预览样式与手机壳配色覆盖

## 2. 视觉规范（按 375×812 参考图比例）

- 字体：继承 `phone.css` 的微信字体栈（`'WeChat Sans Std', 'WeChat Sans', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'HarmonyOS Sans SC', 'HarmonyOS Sans', 'MiSans', 'Noto Sans SC', 'Source Han Sans SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`），通过 `.phone-screen:has(.wcb-page)` 命中。
- 手机壳：页面纯白底；通过 `.phone-screen:has(.wcb-page)` 把 `.status-bar` 改白底、`.home-indicator` 改白底 + 灰色 `#b3b3b3` 横条；灵动岛水印 `memefun·虚构` 保留。
- 顶栏：高 44px，白底无分隔线；左返回 chevron（`#191919`，strokeWidth 2），右侧「零钱明细」16px `#191919`（无居中标题）。
- 内容列：左右 `20px` 内边距，上 `42px` / 下 `38px`。
  - 黄色圆形图标：50×50，`#f6c544`，内部白色 `¥` 28px / 500。
  - 「我的零钱」：距图标 35px，16px / 400，`#191919`。
  - 余额数字：`¥` + 格式化余额，距标题 6px，42px / 700，`#191919`；长度 ≤ 10 用默认字号，11–13 加 `is-compact`（33px），更长加 `is-tiny`（26px）避免溢出。
  - 「转入零钱通，能赚又能花 ›」：距余额 12px，15px，`#daa15e`，右侧 13px chevron SVG。
  - 按钮区：宽 173px、通过 `margin-top: auto` 压向底部；「充值」绿底 `#57be6a` 白字、「提现」`#f2f2f2` 底 `#191919` 字；高 45px、圆角 8px、16px / 600、间距 15px。
  - 「常见问题」：距按钮区 67px，14px，`#576b95`。
- 三种手机比例（812 / 667 / 632）下按钮与 FAQ 均不溢出（已测）。

## 3. 配置与导出

- 只暴露余额设置；输入框 `#wcb-balance-input`，`prefix="¥"`，`inputMode="decimal"`，清洗在 `index.tsx` 的 `updateConfig` 中调用 `sanitizeBalanceInput`。
- 持久化走 `usePersistConfig`（400ms 防抖），storage key `memefun:tool:wechat-balance:v1`，载入时同样清洗 `balance`（保留空字符串，预览显示 `¥0.00`）。
- 静态页面无滚动区，`ExportSettings` 传 `imageOnly`（仅格式 PNG/JPG/WebP/BMP + 清晰度，无图片/视频切换），导出使用 `exportSettings.imageFormat`；首次导出协议弹窗沿用 `useExportAgreement`。
- 导出节点为 `PhoneFrame`（`.phone-frame`），高清 3× 输出 1197×2508，四角 alpha=0。

## 4. 验收要点（Playwright + PIL）

1. 工具中心共 11 张卡片，「微信零钱」可进入 `#/wechat-balance`，顶部标题「微信零钱」，卡片图标为黄色系 `is-wechat-balance`。
2. 默认预览：状态栏白底、时间 `21:53`；`零钱明细` / `我的零钱` / `¥100.00` / `转入零钱通，能赚又能花` / `充值` / `提现` / `常见问题` 全部存在；灵动岛 `memefun·虚构` 不溢出；无 console/page error。
3. 余额交互：清空 → `¥0.00`；输入 `1234.5` → `¥1,234.50`；输入 `abc12.3456x` → 输入框 `12.34`、预览 `¥12.34`；`999999999.99` → `¥999,999,999.99` 且带 `is-tiny` 不溢出；等待防抖后刷新，输入框与预览保留。
4. 导出面板只有「格式」「清晰度」两个分段控件（格式 PNG/JPG/WebP/BMP）；导出 PNG 文件名 `微信零钱-<YYYYMMDD-HHMMSS>.png`，尺寸 1197×2508，四角 alpha=0，导出图中字体与预览一致（Noto Sans SC 等）。
5. 切换 9:16 / 9.5:16 时，按钮与「常见问题」仍在屏幕内且不重叠。
