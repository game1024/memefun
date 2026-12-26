import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('微信好友列表快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧编辑好友信息，中间实时预览微信「通讯录」页面。好友会按名称首字的拼音首字母自动归入对应分组，无需手动选择字母。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('拼音自动归类')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('首字拼音首字母 → A–Z 分组')}</code>
            <div className="syntax-note">
              {t('分组顺序固定为 A → Z，符号/数字归入最后的 # 分组；同一分组内保持添加顺序')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('自动跳过标点与表情')}</code>
            <div className="syntax-note">
              {t(
                '如「(雅迪…)」按「雅」归入 Y 组；英文名按首字母归类（a–z → A–Z）；数字开头或纯符号归入 #',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('常见多音姓氏按姓氏读音')}</code>
            <div className="syntax-note">
              {t('曾 → Z、单 → S、解 → X、仇 → Q、区 → O、查 → Z、翟 → Z、覃 → Q、乐 → Y 等')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('右侧卡片实时显示分组字母')}</code>
            <div className="syntax-note">
              {t('修改好友名称时，名称右侧的分组标签（A–Z / #）会同步变化')}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('页面元素')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('官方入口 · 固定显示')}</code>
            <div className="syntax-note">
              {t('新的朋友、仅聊天的朋友、群聊、标签、公众号、服务号、企业微信联系人按参考图固定呈现')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('副标题（可选）')}</code>
            <div className="syntax-note">
              {t('每位好友可填写第二行文字（如地区、签名）；留空则只显示一行名称')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('N个朋友 · 微信未读角标')}</code>
            <div className="syntax-note">
              {t('列表末尾的朋友数自动统计；底部「微信」标签的红色角标可在右侧「页面信息」修改，填 0 隐藏')}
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
