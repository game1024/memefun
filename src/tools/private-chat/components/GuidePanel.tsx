import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧填写手机状态和人物资料，在表单底部编辑对话，中间会实时预览。图片支持 PNG / JPG / WebP / BMP；切换到视频可导出 MP4 / MOV / MKV / GIF / WebM，从对话顶部滚动到底部。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('对话语法')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">A说：文本内容</code>
            <div className="syntax-note">{t('我发出的消息（右侧绿色气泡）')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">B说：文本内容</code>
            <div className="syntax-note">{t('对方发来的消息（左侧白色气泡）')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">时间：9月3日 19:27</code>
            <div className="syntax-note">{t('居中的时间分隔')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">撤回：火神撤回了一条消息</code>
            <div className="syntax-note">{t('居中的撤回提示')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A说：[红包：恭喜发财，大吉大利]</code>
            <div className="syntax-note">{t('红包消息，中英文冒号都支持')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A说：[转账：520]</code>
            <div className="syntax-note">
              {t(
                '转账消息，金额自动格式化；我发出的显示「已被接收」，对方发来的显示「已收款」',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A说：[转账：0.01：未接收]</code>
            <div className="syntax-note">
              {t(
                '未被接收的转账：金额后加「未接收」，显示为橙色卡片；我发出的显示「你发起了一笔转账」',
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('示例')}</div>
        <pre className="guide-sample">{`A说：火神君，你今天的训练迟到了
时间：9月3日 19:27
B说：抱歉，路上排队买汉堡了
撤回：火神撤回了一条消息
A说：我都看到了
A说：输的人请吃汉堡
B说：[红包：赢了给你买十个汉堡]
B说：[转账：520]
A说：[转账：0.01：未接收]`}</pre>
      </div>

      <div className="guide-tip">
        {t(
          '所有内容都在浏览器本地生成，头像与对话不会上传到任何服务器。导出的手机截图带透明圆角背景，适合直接分享。',
        )}
      </div>
    </aside>
  );
}
