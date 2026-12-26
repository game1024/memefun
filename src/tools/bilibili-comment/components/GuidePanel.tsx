import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('B站评论快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧设置成员、手机状态和界面文案，用表单卡片编辑主评论与回复列表，中间实时预览。主评论显示在「评论详情」顶部，其余回复按顺序显示在「相关回复共 N 条」里。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('编辑说明')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('主评论 · 成员 / 内容 / 时间 / 地区')}</code>
            <div className="syntax-note">
              {t('显示在「评论详情」顶部的第一条评论；在「成员」一栏选择作者，在「回复」一栏可留空')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('相关回复 · 可添加多条')}</code>
            <div className="syntax-note">
              {t('回复以折叠卡片展示，点击卡片展开编辑；「相关回复共 N 条」与卡片数量自动同步')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('回复对象 · 成员字母或昵称')}</code>
            <div className="syntax-note">
              {t(
                '在「回复」一栏填写成员字母（如 B）或任意昵称，显示为「回复 火神: 内容」（被回复人昵称灰显）；留空则直接显示评论内容',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">[搜索：烹饪及享用]</code>
            <div className="syntax-note">
              {t('写在评论内容中，显示为带放大镜图标的蓝色搜索词')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('点赞 / 点踩')}</code>
            <div className="syntax-note">{t('点赞数与点踩数，大于 0 时才显示在互动栏图标旁')}</div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('成员与标识')}</div>
        <div className="syntax-note">
          {t(
            '右侧可设置 A、B、C、D… 每位成员的昵称、头像和等级（LV1–LV6），还能继续添加 E、F、G… 新成员。开启「UP」或「大会员」后昵称显示为粉色，并出现 UP 徽标或头像角标。',
          )}
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('小技巧')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('拖动排序 · 左侧手柄')}</code>
            <div className="syntax-note">
              {t(
                '拖动回复卡片左侧的 ⠿ 手柄可调整回复顺序，预览实时同步；聚焦手柄后按空格 + 上下方向键也可排序，Ctrl + Z 可撤销',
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
              {t('使用预览右侧的比例浮层切换；回复较多时可在预览中滚动，视频导出会从顶部匀速滚动到底部')}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-tip">
        {t(
          '所有内容都在浏览器本地生成，头像、昵称与评论不会上传到任何服务器。导出的手机截图和视频带「memefun·虚构」水印，内容均为虚构，仅供娱乐。',
        )}
      </div>
    </aside>
  );
}
