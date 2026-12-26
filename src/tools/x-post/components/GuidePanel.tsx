import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('X 帖子快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧维护用户列表，再用表单编辑主帖与回复，中间实时预览 X（Twitter）暗色模式的帖子详情页。默认文案为《黑子的篮球》主题示例。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('编辑说明')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('用户 · 昵称 / @账号 / 头像 / 认证')}</code>
            <div className="syntax-note">
              {t(
                '默认预置黑子哲也、赤司征十郎、黄濑凉太三位用户，可继续添加；每位用户可设置头像、昵称、@账号与蓝标 / 金标认证。主帖、回复与引用帖子都从「用户」下拉选择作者，修改用户信息会同步到该用户的全部内容',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('主帖 · 置顶 / 正文 / 媒体 / 互动数据')}</code>
            <div className="syntax-note">
              {t(
                '右侧固定显示 Follow、Grok 与更多图标；可切换「置顶 Pinned」与「Made with AI」，正文中 @提及、#话题、链接自动显示为 X 蓝色',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('回复 · 用户下拉 / 线程线 / 广告 / 引用帖子')}</code>
            <div className="syntax-note">
              {t(
                '点击回复卡片展开编辑，作者直接从「用户」下拉选择（新增回复默认使用主帖作者）。开启「线程线」会在头像下方绘制连接到下一条回复的竖线，关闭则与下一条之间显示分割线。「广告」填域名后显示 Ad from … 并隐藏时间与 Grok 图标；「引用帖子」可为回复附加嵌套卡片，引用作者同样从用户下拉选择',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('媒体 · 最多 2 张')}</code>
            <div className="syntax-note">
              {t(
                '1 张时 16:9 展示，2 张时双列方形；上传图片会压缩为最长边 1280px 的 JPEG。填写「时长」（如 0:17）会显示时长角标与静音按钮，留空则按普通图片展示',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">{t('互动数据 · 浏览 / 回复 / 转发 / 喜欢 / 书签')}</code>
            <div className="syntax-note">
              {t(
                '「浏览」显示为加粗数字 + Views（支持 128.6K 等写法）；回复、转发、喜欢、书签可直接填写数字或 3.2K，留空或 0 不显示',
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('小技巧')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">{t('默认示例 · 5 条回复')}</code>
            <div className="syntax-note">
              {t('包含长文列表、@ 提及、链接、单图海报、双列视频封面、广告回复与引用帖子；可一键清空或填入示例')}
            </div>
          </div>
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
          '所有内容都在浏览器本地生成，不会上传服务器。导出的图片和视频带「memefun·虚构」水印，请勿伪造他人发言或用于其他违法用途。',
        )}
      </div>
    </aside>
  );
}
