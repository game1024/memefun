import { SAMPLE_TEXT } from '../defaults';

export default function GuidePanel() {
  return (
    <aside className="guide-panel">
      <h2 className="guide-title">B站评论快速上手</h2>
      <p className="guide-desc">
        在右侧设置成员、手机状态和界面文案，在评论脚本中编辑主评论与回复列表，中间实时预览。第一条
        X评论 是主评论，其余 X回复 会按顺序显示在「相关回复」里。
      </p>

      <div className="guide-section">
        <div className="guide-section-title">评论语法</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">A评论：文本内容</code>
            <div className="syntax-note">主评论（显示在「评论详情」顶部），A 对应成员 A</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">B回复：文本内容</code>
            <div className="syntax-note">
              一条相关回复，可写多条；回复数量与「相关回复共 N 条」自动统计
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">C回复[黑子]：文本内容</code>
            <div className="syntax-note">
              指定回复某位用户，显示为「回复 黑子: 内容」（被回复人昵称灰显）；方括号里可写昵称或成员字母（如 [A]）
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">时间：12月10日</code>
            <div className="syntax-note">跟在上一条评论/回复后面，显示在底部信息行</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">地区：贵州</code>
            <div className="syntax-note">IP 属地，跟在时间后面显示</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">点赞：4</code>
            <div className="syntax-note">点赞数，大于 0 时显示在点赞图标旁</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">点踩：1</code>
            <div className="syntax-note">点踩数（可选），大于 0 时显示在点踩图标旁</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">[搜索：烹饪及享用]</code>
            <div className="syntax-note">
              写在评论内容中，显示为带放大镜图标的蓝色搜索词
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">成员与标识</div>
        <div className="syntax-note">
          右侧可设置 A、B、C、D… 每位成员的昵称、头像和等级（LV1–LV6），还能继续添加 E、F、G…
          新成员。开启「UP」或「大会员」后昵称显示为粉色，并出现 UP 徽标或头像角标。
        </div>
        <pre className="guide-sample">{SAMPLE_TEXT}</pre>
      </div>

      <div className="guide-tip">
        所有内容都在浏览器本地生成，头像、昵称与评论不会上传到任何服务器。导出的手机截图和视频带「memefun·虚构」水印，内容均为虚构，仅供娱乐。
      </div>
    </aside>
  );
}
