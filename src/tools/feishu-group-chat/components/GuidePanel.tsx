import { useAppLanguage } from '@/i18n';

export default function GuidePanel() {
  const { t } = useAppLanguage();

  return (
    <aside className="guide-panel">
      <h2 className="guide-title">{t('飞书群聊快速上手')}</h2>
      <p className="guide-desc">
        {t(
          '在右侧填写手机状态、群名称、群成员与群置顶消息，在表单底部编辑群聊脚本，中间实时预览飞书风格群聊页面。支持图片导出，也可切换到视频导出滚动对话。',
        )}
      </p>

      <div className="guide-section">
        <div className="guide-section-title">{t('对话语法')}</div>
        <div className="syntax-list">
          <div className="syntax-item">
            <code className="syntax-code">A说：@B 周末加练吗</code>
            <div className="syntax-note">
              {t(
                'A–Z 对应群成员，A 为我（蓝色气泡 + 已读勾选）；@A / @我的昵称 显示为蓝底胶囊，@其他人 或 @所有人 显示为蓝色文字',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">[引用：A：原消息] 正文</code>
            <div className="syntax-note">
              {t('写在消息开头，生成气泡内顶部的引用回复块（左侧竖线 + 灰色引用内容）')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">加急：B</code>
            <div className="syntax-note">
              {t(
                '跟在某条消息后面，给上一条气泡左上角加红色闪电加急角标，并在气泡下方显示「加急给 昵称」',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">回复数：2</code>
            <div className="syntax-note">
              {t('跟在消息后面，在气泡下方显示蓝色「N 条回复」入口')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">已读：7 / 已读：7/10</code>
            <div className="syntax-note">
              {t(
                '设置我发出的消息的已读人数：达到总人数（分母省略时取群成员数）显示绿色对勾，部分人已读显示圆形进度条（0 人已读显示空心进度环）；不写默认全部已读',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">表情回复：OK</code>
            <div className="syntax-note">
              {t('给上一条气泡底部添加表情回复；可写')} <b>C表情回复：赞</b> {t('或')}{' '}
              <b>表情回复[D]：DONE</b>{' '}
              {t('指定回复人，不写时默认由另一位成员回复。支持飞书表情 key 或中文名')}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">邀请：D 青峰</code>
            <div className="syntax-note">
              {t(
                '居中的入群系统提示：D 邀请 青峰 加入此群，新成员入群可查看所有历史消息（两个名字显示为蓝色）',
              )}
            </div>
          </div>
          <div className="syntax-item">
            <code className="syntax-code">日期：今天 / 时间：15:29</code>
            <div className="syntax-note">
              {t('日期为带两侧横线的日期分隔，时间为居中灰色时间')}
            </div>
          </div>
        </div>
      </div>

      <div className="guide-section">
        <div className="guide-section-title">{t('群成员与置顶')}</div>
        <div className="syntax-note">
          {t(
            '右侧可设置 A、B、C、D… 每位成员的昵称、头像与个性签名（签名显示在昵称后，网址与手机号自动变蓝），还能继续添加成员。群置顶消息显示在标签栏下方，置顶内容留空即隐藏。',
          )}
        </div>
        <pre className="guide-sample">{`日期：今天
时间：15:29
A说：@B 周末的练习赛可以开始报名了吗
加急：B
回复数：2
已读：7
B说：[引用：A：@B 周末的练习赛可以开始报名了吗] @A 可以
邀请：D 青峰
D说：@所有人 周六下午两点集合`}</pre>
      </div>

      <div className="guide-tip">
        {t(
          '所有内容都在浏览器本地生成，头像、签名与对话不会上传到任何服务器。导出的手机截图带透明圆角背景与「memefun·虚构」水印，内容均为虚构，仅供娱乐。',
        )}
      </div>
    </aside>
  );
}
