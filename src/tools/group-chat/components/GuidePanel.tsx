import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('群聊快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧设置群名称、群聊人数和成员，底部编辑对话脚本，中间实时预览。图片支持 PNG / JPG / WebP / BMP；视频支持 MP4 / MOV / MKV / GIF / WebM，会从对话顶部滚动到底部。',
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
            <div className="syntax-note">{t('成员 B 的消息（左侧，昵称显示在气泡上方）')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">时间：9月3日 19:27</code>
            <div className="syntax-note">{t('居中的时间分隔')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">撤回：绿间撤回了一条消息</code>
            <div className="syntax-note">{t('居中的撤回提示')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">D说：[红包：年糕基金，每人一份]</code>
            <div className="syntax-note">{t('红包消息，中英文冒号均可')}</div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">B说：[转账：520]</code>
            <div className="syntax-note">
              {t('转账消息，金额自动格式化；A 发出的显示「已被接收」，其他成员发来的显示「已收款」')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">A说：[转账：0.01：未接收]</code>
            <div className="syntax-note">
              {t(
                '未被接收的转账：金额后加「未接收」，显示为橙色卡片；我发出的显示「你发起了一笔转账」，其他人发来的显示「转账给你」',
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('成员映射')}</div>
        <div className="syntax-note">
          {t(
            '用 A-Z 代表成员。A 永远是我；右侧可修改每个人的昵称和头像，还能继续添加 E、F、G… 新成员。',
          )}
        </div>
        <pre className="guide-sample">{`A说：今天的练习赛，大家辛苦了
时间：9月3日 19:27
B说：黄濑，你怎么也在群里
撤回：绿间撤回了一条消息
D说：[红包：年糕基金，每人一份]
B说：[转账：500]
A说：[转账：0.01：未接收]`}</pre>
      </div>

      <div className="guide-tip">
        {t(
          '所有内容都在浏览器本地生成，不上传服务器。群名称和人数会显示在聊天顶部，格式为「群名 (人数)」。',
        )}
      </div>
    </aside>
  );
}
