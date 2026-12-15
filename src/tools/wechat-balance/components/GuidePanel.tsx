export default function GuidePanel() {
  return (
    <aside className="guide-panel">
      <h2 className="guide-title">微信零钱快速上手</h2>
      <p className="guide-desc">
        在右侧输入零钱余额，中间实时预览微信「我的零钱」页面。这个工具只需要设置余额，其余界面内容按参考图固定呈现。
      </p>

      <div className="guide-section">
        <div className="guide-section-title">余额设置</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">我的零钱 · ¥100.00</code>
            <div className="syntax-note">
              支持整数与两位小数，大额余额会自动添加千分位分隔符
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">¥ 图标 · 零钱通 · 充值 / 提现</code>
            <div className="syntax-note">页面装饰文案与参考图保持一致，不可点击</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">导出图片 · PNG / JPG / WebP / BMP</code>
            <div className="syntax-note">静态页面，仅支持图片导出；清晰度与其它工具共用设置</div>
          </div>
        </div>
      </div>

      <div className="guide-tip">
        余额与预览都在浏览器本地生成，不会上传到任何服务器。导出的截图带「memefun·虚构」水印，页面内容均为虚构，仅供娱乐。
      </div>
    </aside>
  );
}
