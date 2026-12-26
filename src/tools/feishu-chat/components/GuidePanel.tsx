import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('飞书私聊快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧填写手机状态、对方昵称与个性签名、双方头像，在表单底部编辑对话，中间会实时预览飞书风格私聊页面。支持图片导出，也可切换到视频导出滚动对话。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('对话语法')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">A说：文本内容</code>
            <div className="syntax-note">
              {t('我发出的消息（左侧蓝色气泡，右下角带已读勾选）')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">B说：文本内容</code>
            <div className="syntax-note">
              {t(
                '对方发来的消息（左侧灰色气泡）；同一人连续发言时，第一条气泡左下角、后续气泡左上角会收窄为小圆角，且仅第一条显示头像',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">日期：11月27日</code>
            <div className="syntax-note">{t('居中的日期分隔，两侧带横线')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">时间：11月27日 14:15</code>
            <div className="syntax-note">{t('居中的灰色时间分隔')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">表情回复：OK</code>
            <div className="syntax-note">
              {t('给上一条气泡底部添加表情回复：默认由对方回复我的消息、由我回复对方的消息；可写')}{' '}
              <b>A表情回复：OK</b> / <b>B表情回复：赞</b>{' '}
              {t('指定回复人。支持飞书表情 key（OK、THUMBSUP、DONE…）或中文名（赞、鼓掌、笑哭…）')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">撤回：火神撤回了一条消息</code>
            <div className="syntax-note">{t('居中的撤回提示')}</div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('示例')}</div>
        <pre className="guide-sample">{`日期：11月27日
时间：11月27日 14:15
B说：黑子，周末的练习赛你来看了吗
B说：青峰那家伙又放我们鸽子了
A说：去了，火神君最后那个灌篮很帅
表情回复：OK
撤回：火神撤回了一条消息`}</pre>
      </div>

      <div className="guide-tip">
        {t(
          '所有内容都在浏览器本地生成，头像与对话不会上传到任何服务器。导出的手机截图带透明圆角背景与「memefun·虚构」水印，内容均为虚构，仅供娱乐。',
        )}
      </div>
    </aside>
  );
}
