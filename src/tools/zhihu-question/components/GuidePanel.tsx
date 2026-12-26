import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('知乎提问快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧编辑问题、回答与评论，中间实时预览知乎问题详情页。回答卡片按顺序向下排列，第一位回答同时驱动底部固定操作栏。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('编辑说明')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('问题标题 · 回答数 / 关注数')}</code>
            <div className="syntax-note">
              {t(
                '显示在顶部的标题与「知乎 · N 个回答 · N 个关注」信息行，数字可自由填写（支持千分位逗号）',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('回答 · 昵称 / 头像 / 徽章')}</code>
            <div className="syntax-note">
              {t(
                '可添加多条回答；昵称旁最多显示三个徽章：优秀答主（金）、盐选作者（紫）、认证徽章（蓝）。「一句话介绍」留空则不显示',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('赞同 / 听过 / 收藏 / 评论')}</code>
            <div className="syntax-note">
              {t(
                '赞同数显示为「N 人赞同了该回答」并用于底部赞同图标；听过数大于 0 才显示「N 人听过」；收藏数与评论数显示在底部固定操作栏',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('回答正文 · 每行一段')}</code>
            <div className="syntax-note">
              {t('空行会自动忽略，每行渲染为一段；用')} <b>[[文字]]</b>{' '}
              {t('包裹可生成虚线下划线并在右侧显示讨论气泡（参考图重点句样式）')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('相关搜索 · 每行一个（最多 6 个）')}</code>
            <div className="syntax-note">
              {t('显示在回答下方的两列胶囊搜索词，带放大镜图标；「编辑信息」留空则不显示')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('评论列表 · 头像 / 昵称 / 红标 / 热评')}</code>
            <div className="syntax-note">
              {t(
                '每条评论可设置内容、日期、地区与点赞数；评论数大于 0 时显示「评论 N」、写评论输入框与「查看全部评论」。写评论头像与占位文案在「评论输入框」中设置',
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('小技巧')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('Ctrl / Cmd + Z 撤销')}</code>
            <div className="syntax-note">
              {t('Ctrl/Cmd + Shift + Z 或 Ctrl + Y 重做；编辑内容自动保存在本地')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('相关圈子 · 广告卡片')}</code>
            <div className="syntax-note">
              {t('按参考图裁剪为不显示，只保留问题、回答、相关搜索与评论')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('手机比例 · 9:19.5 / 9:16 / 9.5:16')}</code>
            <div className="syntax-note">
              {t('使用预览右侧的比例浮层切换；回答较多时可在预览中滚动，视频导出会从顶部匀速滚动到底部')}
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
