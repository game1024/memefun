# 表单撤销 / 重做（`src/shared/hooks/useConfigHistory.ts`）

所有 12 个子应用的表单配置（以及宫格拼图的图片 + 设置状态）统一使用文档级快照历史，而不是逐输入框原生撤销。

## 1. 用法

```ts
const { state: config, setState: setConfig } = useConfigHistory<ChatConfig>(loadConfig);
```

- Hook 内部维护 `past / future` 快照栈（默认上限 60 步），`stateRef` 总是最新配置，避免同 tick 连续更新读到旧值。
- 各工具原来的 `setConfig((prev) => ({ ...prev, ...patch }))` 写法无需修改；仍由 `usePersistConfig` 防抖 400ms 持久化，撤销/重做后的状态会自动保存。
- `setConfig(updater, options?)` 可传：
  - `coalesce: false`：离散操作强制新开一步（清空、填入示例、表情包编辑文字/切换模板/恢复默认）。
  - `key`：手动指定合并 key（默认由 `collectChangedPaths` 自动对比前后配置得到，如 `status.signal`、`text`、`members[A].name`）。
  - `label`：预留的动作名称（目前未展示 UI）。
- 返回值还包含 `seal()`：结束当前合并窗口（清除 `lastCoalesceRef`），下一次修改即使 key 相同也新开一步；宫格拼图在画布 pointerdown 时调用，保证每次拖动 / 分割线调整单独成步。
- 可选项 `ConfigHistoryOptions<T>`：`limit`（默认 60）、`coalesceMs`（默认 600）、`onLiveStatesChange(states)`。每次编辑 / 撤销 / 重做 / reset 后，回调收到仍可从历史到达的全部状态（当前状态在前，随后是撤销栈与重做栈）；持有 object URL 等外部资源的工具（宫格拼图）据此释放不再被任何快照引用的资源。其它工具不传该回调，行为不变。

## 2. 合并与路径规则

- 同一 key 在 600ms 内的连续修改合并为一步：输入文字、拖动 Slider（信号/电池）、InputNumber、表情包拖动文字位置等。
- 不同字段 key 不同，各自独立成步（例如先改成员签名再改置顶内容，需按两次撤销）。
- 数组长度变化编码为 `path#lenN`：增加/删除成员、上传/删除朋友圈图片相邻操作不会误合并。
- 成员数组（带 `letter`）按字母定位项，因此 `members[A].name`、`members[A].avatar`、`members[A].signature` 各自合并。
- 无实际字段变化（diff 为空）的更新直接忽略，不写历史。

## 3. 快捷键与守卫

- `Ctrl/Cmd + Z` 撤销；`Ctrl/Cmd + Shift + Z` 或 `Ctrl + Y` 重做。
- 监听在 `window` 捕获阶段，输入框/文本域内同样由应用接管（统一按停顿合并粒度撤销，避免原生 undo 栈与 React 状态错位）。
- 以下情况不拦截：
  - `event.isComposing` / keyCode 229（中文输入法组合态）；
  - `document.activeElement.isContentEditable`（表情包预览内联编辑中，交给浏览器原生处理；提交后再走应用历史）；
  - 有打开的 Antd Modal（`.ant-modal-wrap` 可见，如首次导出协议弹窗）。
- 无论当前能否撤销都 `preventDefault()`，防止原生 undo 意外改动受控输入框。

## 4. 踩坑记录

- **不要在 `useState` 的 updater 里做历史记录**：React StrictMode 可能重复调用 updater；Hook 在外部计算 `next` 后传入值。
- **同 tick 连发**：通过 `stateRef.current` 同步更新，连续 `setConfig` 不会基于旧状态计算。
- **弹窗判断**：Antd 关闭的 Modal 仍保留 `.ant-modal-wrap` 节点（`display: none`），必须检查 computed style，不能只数节点。
- **表情包文字提交**：`updateText` 传 `coalesce: false`，每次失焦/Enter 提交占一步；拖动 `moveText` 用自动 key 合并。
- **持久化**：撤销/重做只恢复配置，不会恢复导出设置（格式/清晰度/手机比例不在历史内）。
- **历史生命周期**：只在当前工具页面会话内有效；切换工具或刷新后重置，不持久化历史栈。

## 5. 验收要点（Playwright）

1. 私聊：在「对方昵称」全选后快速输入两个字 → `Ctrl+Z` 一次整段恢复原昵称；`Ctrl+Shift+Z` 与 `Ctrl+Y` 重做；再撤销生效。
2. 离散操作：点击 `清空` 确认后文本清空 → `Ctrl+Z` 恢复完整原文；网络 Segmented 切换到 4G → `Ctrl+Z` 回到 5G（等待 250ms 让选中样式完成）。
3. Slider：聚焦信号滑块连按 3 次左方向键（60ms 间隔）→ 一次 `Ctrl+Z` 回到 5 格。
4. 多字段：飞书群聊先改成员签名再改置顶内容 → 第一次撤销只恢复置顶内容，第二次恢复签名。
5. 弹窗守卫：点导出打开协议弹窗后按 `Ctrl+Z`，表单不变。
6. 成员/头像：微信群聊添加成员后撤销恢复成员列表；私聊切换预置头像后撤销恢复原头像。
7. 表情包：点击画布文字 → `contentEditable` 内输入并 Enter 提交 → `Ctrl+Z` 恢复编辑前文字；编辑中不报错。
8. 持久化：输入后撤销，等待 >700ms 刷新页面，值保持撤销后的结果。
9. 其余工具（群聊、朋友圈、B站评论、飞书私聊、飞书群聊、微信零钱、微信聊天列表、微信好友列表）至少验证一个输入框的输入→撤销。
10. 微信聊天列表：切换官方预置头像（如折叠的聊天 / 微信支付）后 Ctrl+Z 恢复原头像；添加会话后撤销移除；清空确认后撤销恢复完整列表。
11. X 帖子：编辑用户头像 / 昵称 / 账号 / 认证后 Ctrl+Z 恢复并同步预览；主帖 / 回复 / 引用切换作者、置顶、添加 / 移除用户可撤销；切换回复线程线、清空广告域名或引用帖子后可撤销；回复拖动排序一次拖动占一步历史（Ctrl+Z 恢复原顺序、Ctrl+Y 重做），键盘排序（折叠与展开状态）同样可撤销。
11. 微信好友列表：改好友名（分组随拼音变化）后 Ctrl+Z 恢复原名与原分组；切换头像后撤销恢复；添加好友后撤销移除；清空确认后撤销恢复完整列表。
12. 微信聊天列表拖拽排序：拖动手柄调整顺序后一次 Ctrl+Z 恢复原顺序、Ctrl+Y 重做；键盘 Space/方向键排序同样可撤销；`collectChangedPaths` 对带 `id` 的数组项优先按 `id` 定位（`letter` 仍优先）。

## 6. 宫格拼图（`#/collage`）

- 历史状态是 `CollageState { images: CollageImage[]; settings: CollageSettings }`（`useConfigHistory<CollageState>`，`limit: 40`，`onLiveStatesChange: releaseUnusedUrls`）。`settings` 仍由 `usePersistConfig` 防抖 400ms 写回 `memefun:collage:settings:v2`，撤销 / 重做后的设置会自动保存；历史栈不持久化。
- 离散操作（`coalesce: false`）：添加图片（一次多选 / 拖入 / 粘贴整批算一步）、替换、移除、清空、缩略图排序、画布交换、旋转、水平 / 垂直翻转、单图重置、全局重置，以及每次点击的设置（模式、比例、模板、背景色、图片适应、分辨率、格式、拼接方向、重置分割）。
- 滑块（间距 / 外边距 / 圆角）：`key: setting:<field>`，600ms 内连续调节合并为一步（与其它工具 Slider 一致，键盘连按方向键算一步；不要给 Slider 接 `onChangeComplete` 去 `seal()`，rc-slider 每次 keyup 都会触发，会把连按方向键拆成多步）。
- 画布拖动：
  - 格内平移在 `CollageWorkbench` 本地 `livePan` 实时预览，pointerup 时 `onPanCommit` 提交一次（`coalesce: false`）——一次拖动一步；拖去交换时直接丢弃 `livePan`，不产生多余历史步。
  - 分割线调整 `resizeCells` 用 `key: resize:<templateId>`；画布 pointerdown 调 `onGestureStart` → `seal()`，所以连续两次快速拖动是两步、单次连续拖动是一步（拖动中停顿超过 600ms 再移动会拆步，与 Slider 同样的合并窗口限制）。
- 选中按图片 id：`selectedId` 存 id，`selectedIndex` 由 `images.findIndex` 推导；排序 / 交换 / 撤销后选中跟随同一张图，图片被移除 / 清空 / 撤销掉后自动清空。画布交换由 `swapImages` 设置 `selectedId`（被拖动图片），`finishDrag` 不再调用 `onSelect`。
- object URL 生命周期：`createdUrlsRef` 记录会话内创建过的所有 URL，`pendingUrlsRef` 暂存多文件加载中尚未提交的 URL；`releaseUnusedUrls` 把当前状态 + 撤销栈 + 重做栈 + pending 里的 URL 视为存活，其余立即 `revokeObjectURL`（新操作清空重做栈 / 历史超限淘汰时会释放对应资源）；卸载时释放全部。移除 / 清空 / 替换时不能立即 revoke，否则撤销后图片无法显示。StrictMode 下清理 effect 会先跑一次，`unmountedRef` 需在 effect body 里重置为 `false`（否则上传会被当成已卸载而丢弃）。
- 验收：`test-collage-undo.mjs`（100 条断言），覆盖添加 / 设置 / 单图变换 / 平移 / 分割线拖动（连续两次快速拖动分步）/ 交换（无幽灵步、选中跟随）/ 移除 / 清空 / 替换 / 全局重置的撤销重做、object URL 存活、持久化与重做栈失效。
