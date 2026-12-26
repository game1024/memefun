import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('微信聊天列表快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧编辑聊天列表，中间实时预览微信「微信」首页的消息列表。会话头像、名称、消息预览、时间和未读角标都可以自由修改。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('编辑说明')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('官方预置 · 8 个')}</code>
            <div className="syntax-note">
              {t(
                '腾讯新闻、文件传输助手、公众号、服务号、客服消息、微信团队、折叠的聊天、微信支付；点击会话左侧头像即可切换',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('角色头像 / 上传图片')}</code>
            <div className="syntax-note">
              {t('头像面板里也可以挑选预置角色头像，或上传本地图片（10MB 以内）')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('未读角标 · 标题括号数字')}</code>
            <div className="syntax-note">
              {t(
                '单个会话未读数大于 0 时头像右上角出现红色角标；全部未读数之和显示为「微信(N)」与底部「微信」角标，超过 99 显示 99+',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('时间 · 12:42 / 周日 / 11月18日')}</code>
            <div className="syntax-note">{t('时间列直接按输入内容显示，支持任意文本')}</div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('小技巧')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('拖动排序 · 左侧手柄')}</code>
            <div className="syntax-note">
              {t(
                '拖动会话卡片左侧的 ⠿ 手柄可调整顺序，预览实时同步；聚焦手柄后按空格 + 上下方向键也可排序，Ctrl + Z 可撤销',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('Ctrl / Cmd + Z 撤销')}</code>
            <div className="syntax-note">
              {t('Ctrl/Cmd + Shift + Z 或 Ctrl + Y 重做；编辑内容自动保存在本地')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('手机比例 · 9:19.5 / 9:16 / 9.5:16')}</code>
            <div className="syntax-note">
              {t('使用预览右侧的比例浮层切换；会话较多时列表可在预览中滚动')}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-tip">
        {t(
          '所有内容都在浏览器本地生成，不会上传服务器。导出的图片和视频带「memefun·虚构」水印，请勿用于伪造证据、诈骗或其他违法用途。',
        )}
      </div>
    </aside>
  );
}
