export default function GuidePanel() {
  return (
    <aside className="guide-panel">
      <h2 className="guide-title">图片处理快速上手</h2>
      <p className="guide-desc">
        上传图片后在中间画布拖动裁剪框，右侧设置输出尺寸与导出格式，一键完成裁剪、缩放与格式转换。全部在浏览器本地完成，不上传服务器。
      </p>

      <div className="guide-section">
        <div className="guide-section-title">三步完成</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">上传 · 点击 / 拖拽 / Ctrl+V 粘贴</code>
            <div className="syntax-note">
              支持 PNG、JPG、WebP、GIF、BMP、AVIF，单张不超过 50MB；动图（GIF、动态 WebP）只保留当前一帧
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">裁剪 · 拖动选区与 8 个手柄</code>
            <div className="syntax-note">
              拖动选区内部移动位置，拖动边或角改变大小；「比例」可切换自由、原始、1:1、4:3、3:4、16:9、9:16，每次切换都会在整张图片内重新居中取最大选区，固定比例下缩放自动保持比例
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">缩放 · 输出宽高</code>
            <div className="syntax-note">
              输出尺寸默认等于裁剪区域；打开「锁定比例」后修改宽度会自动计算高度，也可用 100% / 75% / 50% / 25% 快捷缩放。放大超过 100% 会损失清晰度
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">转换 · PNG / JPG / WebP / AVIF / GIF / BMP</code>
            <div className="syntax-note">
              PNG 无损并支持透明；JPG 体积小，透明区域填充为白色；WebP 体积更小且支持透明；AVIF 压缩率最高（首次导出加载 WASM 编码器）；GIF 为静态单帧、最多 256 色；BMP 为未压缩 24 位位图。JPG / WebP / AVIF 固定以 100% 质量导出
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">小技巧</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">← ↑ ↓ → · Shift · Ctrl / ⌘</code>
            <div className="syntax-note">
              ← ↑ ↓ → 移动选区 1px，Shift + ← ↑ ↓ → 移动 10px；Ctrl / ⌘ + ← ↑ ↓ → 调整大小（← / → 改宽，↑ / ↓ 改高，左上角固定），再加 Shift 每次 10px。固定比例时自动保持比例；输出宽高输入框聚焦时仍用于输入数字。初始选区为整张图片，需先用 Ctrl / ⌘ + ← ↑ ↓ → 或拖动手柄缩小选区后再移动
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">100% · 恢复裁剪尺寸</code>
            <div className="syntax-note">
              点击缩放快捷项「100%」回到裁剪区域的原始像素大小；画布左上角的深色标签实时显示当前选区的像素尺寸
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">还原 / 更换图片</code>
            <div className="syntax-note">
              画布右上角「还原」会重置裁剪框、比例与输出尺寸；「更换图片」会保留已选的导出格式偏好
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">导出文件名</code>
            <div className="syntax-note">
              自动命名为「原文件名-宽x高.扩展名」，例如 photo-1080x1080.webp，方便一次处理多张素材
            </div>
          </div>
        </div>
      </div>

      <div className="guide-tip">
        所有图片仅在本机浏览器中解码、裁剪与导出，不会上传服务器。请确保你拥有所处理图片的合法使用权。
      </div>
    </aside>
  );
}
