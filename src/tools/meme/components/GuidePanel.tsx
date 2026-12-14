import type { MemeTemplate } from '../types';

export default function GuidePanel({ template }: { template: MemeTemplate }) {
  return (
    <aside className="guide-panel">
      <h2 className="guide-title">表情包快速上手</h2>
      <p className="guide-desc">
        在预览左侧选择表情包模板，点击预览中的文字直接编辑；选中部分文字后，可在预览上方设置字体、字号、粗体、斜体、下划线和删除线；按住文字拖动可调整位置。右侧可选择格式和清晰度导出 PNG /
        JPG / WebP / BMP 图片。
      </p>

      <div className="guide-section">
        <div className="guide-section-title">当前模板：{template.name}</div>
        <div className="syntax-list">
          {template.fields.map((field) => (
            <div key={field.id} className="syntax-item">
              <code className="syntax-code">{field.label}</code>
              <div className="syntax-note">
                预设文案：「{field.defaultText}」，点击预览中的文字即可修改，清空后显示占位提示。
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">使用技巧</div>
        <div className="syntax-note">
          - 点击文字进入编辑：单行文字按 Enter 或点击别处完成，Esc 取消；多行文字可按 Enter 换行。
          <br />- 编辑时拖选部分文字，再点击预览上方工具栏的按钮，可为这部分文字单独设置字体、字号、粗体、斜体、下划线和删除线。
          <br />- 按住文字拖动可调整位置；预览图右上角的还原按钮会重置文案、样式和位置。
          <br />- 文字会随图片等比缩放，预览和导出效果一致；名称类文字建议 2–6 个字。
        </div>
      </div>

      <div className="guide-tip">
        所有文字都在浏览器本地渲染，不会上传服务器。生成的图片均为虚构内容，请勿用于伪造证据、诈骗、冒充他人等任何违法违规用途。
      </div>
    </aside>
  );
}
