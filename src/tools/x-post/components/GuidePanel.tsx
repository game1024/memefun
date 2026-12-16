export default function GuidePanel() {
  return (
    <aside className="guide-panel">
      <h2 className="guide-title">X 帖子快速上手</h2>
      <p className="guide-desc">
        在右侧编辑主帖与回复，中间实时预览 X（Twitter）暗色模式的帖子详情页。默认文案为《黑子的篮球》主题示例。
      </p>

      <div className="guide-section">
        <div className="guide-section-title">编辑说明</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">主帖 · 置顶 / 认证 / Follow</code>
            <div className="syntax-note">
              可设置头像、昵称、@账号、蓝标或金标认证，以及是否显示「Pinned」；右侧固定显示 Follow、Grok 与更多图标
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">正文 · @提及 / #话题 / 链接自动变蓝</code>
            <div className="syntax-note">
              换行与空行按原样保留；@SeirinHigh、#黑子的篮球、https://… 等会自动显示为 X 蓝色
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">媒体 · 最多 2 张</code>
            <div className="syntax-note">
              1 张时 16:9 展示，2 张时双列方形；上传图片会压缩为最长边 1280px 的 JPEG。填写「时长」（如 0:17）会显示时长角标与静音按钮，留空则按普通图片展示
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">互动数据 · 浏览 / 回复 / 转发 / 喜欢 / 书签</code>
            <div className="syntax-note">
              「浏览」显示为加粗数字 + Views（支持 128.6K 等写法）；回复、转发、喜欢、书签可直接填写数字或 3.2K，留空或 0 不显示
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">回复 · 线程线 / 广告 / 引用帖子</code>
            <div className="syntax-note">
              回复卡片可折叠编辑；开启「线程线」会在头像下方绘制连接到下一条回复的竖线，关闭则与下一条之间显示分割线。「广告」填域名后显示 Ad from … 并隐藏时间与 Grok 图标；「引用帖子」可为回复附加嵌套卡片
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">小技巧</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">默认示例 · 5 条回复</code>
            <div className="syntax-note">
              包含长文列表、@ 提及、链接、单图海报、双列视频封面、广告回复与引用帖子；可一键清空或填入示例
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">拖动排序 · 左侧手柄</code>
            <div className="syntax-note">
              拖动回复卡片左侧的 ⠿ 手柄可调整回复顺序，预览实时同步；聚焦手柄后按空格 + 上下方向键也可排序，Ctrl + Z 可撤销
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">Ctrl / Cmd + Z 撤销</code>
            <div className="syntax-note">
              Ctrl/Cmd + Shift + Z 或 Ctrl + Y 重做；编辑内容自动保存在本地
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">手机比例 · 9:19.5 / 9:16 / 9.5:16</code>
            <div className="syntax-note">
              使用预览右侧的比例浮层切换；回复较多时可在预览中滚动，视频导出会从顶部匀速滚动到底部
            </div>
          </div>
        </div>
      </div>

      <div className="guide-tip">
        所有内容都在浏览器本地生成，不会上传服务器。导出的图片和视频带「memefun·虚构」水印，请勿伪造他人发言或用于其他违法用途。
      </div>
    </aside>
  );
}
