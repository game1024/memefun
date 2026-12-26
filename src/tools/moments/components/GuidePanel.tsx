import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('朋友圈快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧设置成员、手机状态和朋友圈图片，底部编辑动态脚本，中间实时预览。每个字母代表一位成员，同一个字母的内容会合并成一条动态。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('动态语法')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">A内容：文本内容</code>
            <div className="syntax-note">
              {t('A 对应成员 A 发的动态正文，多条内容会换行合并')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A图片：[1][2][3]</code>
            <div className="syntax-note">
              {t('引用上传的第 1、2、3 张图片；单张保留原长宽比，2–9 张显示为 1:1 方图')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A时间：11分钟前</code>
            <div className="syntax-note">{t('动态下方的时间文案')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A点赞：[孙悟空][猪八戒]</code>
            <div className="syntax-note">{t('点赞名单，用方括号包裹每个昵称')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A评论：[孙悟空]带我一个！</code>
            <div className="syntax-note">{t('评论：方括号里是昵称，后面是评论内容')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A评论：[猪八戒] 回复 [孙悟空]师父我错了！</code>
            <div className="syntax-note">{t('回复评论，显示「猪八戒 回复 孙悟空：…」')}</div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('多位成员')}</div>
        <div className="syntax-note">
          {t(
            '右侧可设置 A、B、C、D… 每位成员的昵称和头像，还能继续添加 E、F、G… 新成员。每个 X内容： 会开始一条新动态；后续同字母的图片、时间、点赞和评论会归入最近一条动态。同一成员可以发布多条动态，动态按脚本顺序展示。',
          )}
        </div>
        <pre className="guide-sample">{`C内容：训练结束后大家一起去野餐，拍了几张照片～
C图片：[1][2][3]
C时间：11分钟前
C点赞：[黑子][火神][绿间]
C评论：[火神]你是来训练还是来拍照的？
C评论：[黄濑] 回复 [黑子]下次一定拍到你！
A内容：今天的天很蓝，适合投篮。
A图片：[5]
A时间：1小时前
A点赞：[火神][黄濑]`}</pre>
      </div>

      <div className="guide-tip">
        {t(
          '图片只在浏览器本地处理，不会上传服务器；每行以 A、B、C… 开头，中英文冒号均可。',
        )}
      </div>
    </aside>
  );
}
