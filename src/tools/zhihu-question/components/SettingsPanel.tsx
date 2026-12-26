import { useRef, type ChangeEvent } from 'react';
import { App as AntdApp, Button, Input, InputNumber, Popconfirm, Progress } from 'antd';
import { CloseOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';

import { useAppLanguage } from '@/i18n';
import AvatarPresetPopover from '@/shared/components/AvatarPresetPopover';
import ExportSettings from '@/shared/components/ExportSettings';
import ImageEstimate from '@/shared/components/ImageEstimate';
import PhoneStatusFields from '@/shared/components/PhoneStatusFields';
import VideoEstimate from '@/shared/components/VideoEstimate';
import { readAvatarFile } from '@/shared/lib/image';
import type { ExportFormat, ExportMode, ExportResolution } from '@/shared/types/export';

import { isPresetAvatar } from '../avatar';
import {
  MAX_ANSWERS,
  MAX_COMMENTS,
  MAX_COUNT,
  isSampleAnswers,
  makeNewAnswer,
  makeNewComment,
} from '../defaults';
import type { ZhihuAnswer, ZhihuAuthorBadge, ZhihuComment, ZhihuConfig } from '../types';
import { AUTHOR_BADGE_OPTIONS, AuthorBadgeIcon } from './ZhihuBadges';

interface SettingsPanelProps {
  config: ZhihuConfig;
  onChange: (patch: Partial<ZhihuConfig>) => void;
  onExport: () => void;
  exporting: boolean;
  exportProgress: number | null;
  onFillSample: () => void;
  onClearAnswers: () => void;
  exportMode: ExportMode;
  exportFormat: ExportFormat;
  exportResolution: ExportResolution;
  scrollRange: number;
  onExportModeChange: (mode: ExportMode) => void;
  onExportFormatChange: (format: ExportFormat) => void;
  onExportResolutionChange: (resolution: ExportResolution) => void;
}

export default function SettingsPanel({
  config,
  onChange,
  onExport,
  exporting,
  exportProgress,
  onFillSample,
  onClearAnswers,
  exportMode,
  exportFormat,
  exportResolution,
  scrollRange,
  onExportModeChange,
  onExportFormatChange,
  onExportResolutionChange,
}: SettingsPanelProps) {
  const { t } = useAppLanguage();

  const updateAnswer = (id: string, patch: Partial<ZhihuAnswer>) => {
    onChange({
      answers: config.answers.map((answer) =>
        answer.id === id ? { ...answer, ...patch } : answer,
      ),
    });
  };

  const removeAnswer = (id: string) => {
    onChange({ answers: config.answers.filter((answer) => answer.id !== id) });
  };

  const addAnswer = () => {
    if (config.answers.length >= MAX_ANSWERS) return;
    onChange({ answers: [...config.answers, makeNewAnswer(config.answers)] });
  };

  const updateComment = (
    answerId: string,
    commentId: string,
    patch: Partial<ZhihuComment>,
  ) => {
    const target = config.answers.find((answer) => answer.id === answerId);
    if (!target) return;
    updateAnswer(answerId, {
      comments: target.comments.map((comment) =>
        comment.id === commentId ? { ...comment, ...patch } : comment,
      ),
    });
  };

  const addComment = (answerId: string) => {
    const target = config.answers.find((answer) => answer.id === answerId);
    if (!target || target.comments.length >= MAX_COMMENTS) return;
    updateAnswer(answerId, {
      comments: [...target.comments, makeNewComment(target.comments)],
    });
  };

  const removeComment = (answerId: string, commentId: string) => {
    const target = config.answers.find((answer) => answer.id === answerId);
    if (!target) return;
    updateAnswer(answerId, {
      comments: target.comments.filter((comment) => comment.id !== commentId),
    });
  };

  return (
    <aside className="form-panel">
      <div className="form-scroll">
        <PhoneStatusFields
          status={config.status}
          onChange={(patch) => onChange({ status: { ...config.status, ...patch } })}
        />

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('问题')}</span>
          </div>
          <div className="field">
            <label className="field-label">{t('问题标题')}</label>
            <Input
              value={config.title}
              maxLength={60}
              placeholder="例如：国家会不会强制取消彩礼？"
              onChange={(event) => onChange({ title: event.target.value })}
            />
          </div>
          <div className="field-row-2">
            <div className="field">
              <label className="field-label">{t('回答数')}</label>
              <Input
                value={config.answerCount}
                maxLength={12}
                placeholder="1,610"
                onChange={(event) => onChange({ answerCount: event.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">{t('关注数')}</label>
              <Input
                value={config.followCount}
                maxLength={12}
                placeholder="2070"
                onChange={(event) => onChange({ followCount: event.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('评论输入框')}</span>
          </div>
          <div className="zh-input-avatar-row">
            <AvatarButton
              src={config.commentAvatar}
              size={36}
              label={t('写评论头像')}
              onChange={(commentAvatar) => onChange({ commentAvatar })}
            />
            <div className="zh-inline-note">
              {t('显示在评论区「写评论」输入框左侧的头像，点击可更换或上传。')}
            </div>
          </div>
          <div className="field">
            <label className="field-label">{t('占位文案')}</label>
            <Input
              value={config.commentPlaceholder}
              maxLength={20}
              placeholder="写评论"
              onChange={(event) => onChange({ commentPlaceholder: event.target.value })}
            />
          </div>
        </section>
        <section className="panel-section">
          <div className="panel-section-head">
            <span className="panel-section-title">{t('回答')}</span>
            <span className="editor-actions">
              <Popconfirm
                title={t('用示例回答替换当前全部回答？')}
                okText={t('替换')}
                cancelText={t('取消')}
                onConfirm={onFillSample}
                disabled={isSampleAnswers(config.answers)}
              >
                <Button type="link" size="small">
                  {t('填入示例')}
                </Button>
              </Popconfirm>
              <Popconfirm
                title={t('清空全部回答与评论？')}
                okText={t('清空')}
                cancelText={t('取消')}
                onConfirm={onClearAnswers}
                disabled={config.answers.length === 0}
              >
                <Button type="link" size="small" danger>
                  {t('清空')}
                </Button>
              </Popconfirm>
            </span>
          </div>

          <div className="zh-answer-list">
            {config.answers.map((answer, index) => (
              <AnswerEditor
                key={answer.id}
                index={index}
                answer={answer}
                onChange={(patch) => updateAnswer(answer.id, patch)}
                onRemove={() => removeAnswer(answer.id)}
                onAddComment={() => addComment(answer.id)}
                onRemoveComment={(commentId) => removeComment(answer.id, commentId)}
                onChangeComment={(commentId, patch) =>
                  updateComment(answer.id, commentId, patch)
                }
              />
            ))}
            {config.answers.length === 0 && (
              <div className="zh-empty-hint">{t('还没有回答，点击下方「添加回答」开始编辑。')}</div>
            )}
          </div>

          <Button
            className="zh-add-answer"
            type="dashed"
            block
            icon={<PlusOutlined />}
            disabled={config.answers.length >= MAX_ANSWERS}
            onClick={addAnswer}
          >
            {t('添加回答')}
          </Button>
          <div className="editor-note">
            {t(
              '每行正文会显示为一段，用',
            )}{' '}
            <b>[[文字]]</b>{' '}
            {t(
              '包裹可生成虚线下划线与右侧讨论气泡。底部操作栏固定显示第一位回答的作者头像、昵称、赞同数、收藏数与评论数；相关圈子与广告卡片不生成。',
            )}
          </div>
        </section>

      </div>

      <div className="form-footer">
        <ExportSettings
          mode={exportMode}
          format={exportFormat}
          resolution={exportResolution}
          onModeChange={onExportModeChange}
          onFormatChange={onExportFormatChange}
          onResolutionChange={onExportResolutionChange}
        />
        <Button
          type="primary"
          size="large"
          block
          loading={exporting}
          icon={<DownloadOutlined />}
          onClick={onExport}
        >
          {exportFormat === 'gif'
            ? t('导出 GIF')
            : exportMode === 'video'
              ? t('导出视频')
              : t('导出图片')}
        </Button>
        {exportMode === 'video' ? (
          exporting && exportProgress !== null ? (
            <div className="export-progress">
              <Progress
                percent={exportProgress}
                size="small"
                status="active"
                strokeColor="#1772f6"
              />
              <span className="export-progress-hint">
                {exportFormat === 'gif'
                  ? t('正在生成 GIF，请保持页面在前台')
                  : t('正在生成视频，请保持页面在前台')}
              </span>
            </div>
          ) : (
            <VideoEstimate
              format={exportFormat}
              resolution={exportResolution}
              scrollRange={scrollRange}
            />
          )
        ) : (
          <ImageEstimate format={exportFormat} resolution={exportResolution} />
        )}
      </div>
    </aside>
  );
}

function AnswerEditor({
  index,
  answer,
  onChange,
  onRemove,
  onAddComment,
  onRemoveComment,
  onChangeComment,
}: {
  index: number;
  answer: ZhihuAnswer;
  onChange: (patch: Partial<ZhihuAnswer>) => void;
  onRemove: () => void;
  onAddComment: () => void;
  onRemoveComment: (commentId: string) => void;
  onChangeComment: (commentId: string, patch: Partial<ZhihuComment>) => void;
}) {
  const { t } = useAppLanguage();
  const toggleBadge = (badge: ZhihuAuthorBadge) => {
    const active = answer.badges.includes(badge);
    onChange({
      badges: active
        ? answer.badges.filter((item) => item !== badge)
        : [...answer.badges, badge],
    });
  };

  return (
    <div className="zh-answer-card">
      <div className="zh-card-head">
        <span className="zh-card-title">{t('回答 {{index}}', { index: index + 1 })}</span>
        <Button
          type="text"
          size="small"
          danger
          icon={<CloseOutlined />}
          aria-label={t('移除回答 {{index}}', { index: index + 1 })}
          onClick={onRemove}
        />
      </div>

      <div className="zh-card-author-row">
        <AvatarButton
          src={answer.avatar}
          size={36}
          label={t('作者头像')}
          onChange={(avatar) => onChange({ avatar })}
        />
        <Input
          size="small"
          value={answer.name}
          maxLength={24}
          placeholder={t('作者昵称')}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </div>

      <Input
        size="small"
        value={answer.headline}
        maxLength={30}
        placeholder={t('一句话介绍（显示在昵称下方，可留空）')}
        onChange={(event) => onChange({ headline: event.target.value })}
      />

      <div className="zh-badge-toggles">
        {AUTHOR_BADGE_OPTIONS.map((badge) => {
          const active = answer.badges.includes(badge.id);
          return (
            <button
              key={badge.id}
              type="button"
              className={`zh-badge-toggle${active ? ' is-active' : ''}`}
              aria-pressed={active}
              title={t(badge.label)}
              onClick={() => toggleBadge(badge.id)}
            >
              <AuthorBadgeIcon type={badge.id} />
              {t(badge.label)}
            </button>
          );
        })}
      </div>

      <div className="zh-card-fields">
        <NumberField
          label={t('赞同')}
          value={answer.likes}
          onChange={(likes) => onChange({ likes })}
        />
        <NumberField
          label={t('听过')}
          value={answer.listened}
          onChange={(listened) => onChange({ listened })}
        />
        <NumberField
          label={t('收藏')}
          value={answer.collects}
          onChange={(collects) => onChange({ collects })}
        />
        <NumberField
          label={t('评论')}
          value={answer.commentCount}
          onChange={(commentCount) => onChange({ commentCount })}
        />
      </div>

      <Input
        size="small"
        prefix={<span className="zh-field-prefix">{t('编辑')}</span>}
        value={answer.editInfo}
        maxLength={60}
        placeholder={t('编辑于 2026-11-22 11:32 · 广东（留空不显示）')}
        onChange={(event) => onChange({ editInfo: event.target.value })}
      />

      <div className="zh-mini-field">
        <span className="zh-mini-label">{t('回答正文')}</span>
        <Input.TextArea
          className="chat-editor"
          value={answer.content}
          placeholder={t('每行一段，空行会自动忽略…\n用 [[文字]] 显示虚线下划线与讨论气泡')}
          autoSize={{ minRows: 6, maxRows: 16 }}
          spellCheck={false}
          onChange={(event) => onChange({ content: event.target.value })}
        />
      </div>

      <div className="zh-mini-field">
        <span className="zh-mini-label">{t('相关搜索（每行一个，最多 6 个）')}</span>
        <Input.TextArea
          className="chat-editor"
          value={answer.searches}
          placeholder={'取消彩礼更难娶媳妇\n彩礼会取消吗'}
          autoSize={{ minRows: 2, maxRows: 6 }}
          spellCheck={false}
          onChange={(event) => onChange({ searches: event.target.value })}
        />
      </div>

      <div className="zh-card-comments">
        <div className="zh-comments-head">
          <span className="zh-card-subtitle">{t('评论 · {{count}} 条', { count: answer.comments.length })}</span>
          <Button
            type="dashed"
            size="small"
            icon={<PlusOutlined />}
            disabled={answer.comments.length >= MAX_COMMENTS}
            onClick={onAddComment}
          >
            {t('添加评论')}
          </Button>
        </div>
        {answer.comments.map((comment, commentIndex) => (
          <CommentEditor
            key={comment.id}
            index={commentIndex}
            comment={comment}
            onChange={(patch) => onChangeComment(comment.id, patch)}
            onRemove={() => onRemoveComment(comment.id)}
          />
        ))}
        {answer.comments.length === 0 && (
          <div className="zh-comments-empty">
            {t('暂无评论。评论数大于 0 时预览会显示评论区，可点击「添加评论」补充示例评论。')}
          </div>
        )}
      </div>
    </div>
  );
}

function CommentEditor({
  index,
  comment,
  onChange,
  onRemove,
}: {
  index: number;
  comment: ZhihuComment;
  onChange: (patch: Partial<ZhihuComment>) => void;
  onRemove: () => void;
}) {
  const { t } = useAppLanguage();

  return (
    <div className="zh-comment-card">
      <div className="zh-comment-card-head">
        <AvatarButton
          src={comment.avatar}
          size={26}
          label={t('评论 {{index}} 头像', { index: index + 1 })}
          onChange={(avatar) => onChange({ avatar })}
        />
        <Input
          size="small"
          value={comment.name}
          maxLength={20}
          placeholder={t('昵称')}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <button
          type="button"
          className={`zh-comment-flag is-red${comment.badge ? ' is-active' : ''}`}
          aria-pressed={comment.badge}
          title={t('红色评论徽标')}
          onClick={() => onChange({ badge: !comment.badge })}
        >
          {t('红标')}
        </button>
        <button
          type="button"
          className={`zh-comment-flag is-hot${comment.hot ? ' is-active' : ''}`}
          aria-pressed={comment.hot}
          title={t('热评标识')}
          onClick={() => onChange({ hot: !comment.hot })}
        >
          {t('热评')}
        </button>
        <Button
          type="text"
          size="small"
          danger
          icon={<CloseOutlined />}
          aria-label={t('移除评论 {{index}}', { index: index + 1 })}
          onClick={onRemove}
        />
      </div>
      <Input
        size="small"
        value={comment.content}
        maxLength={200}
        placeholder={t('评论内容')}
        onChange={(event) => onChange({ content: event.target.value })}
      />
      <div className="zh-comment-card-fields">
        <Input
          size="small"
          prefix={<span className="zh-field-prefix">{t('日期')}</span>}
          value={comment.time}
          maxLength={12}
          placeholder="11-21"
          onChange={(event) => onChange({ time: event.target.value })}
        />
        <Input
          size="small"
          prefix={<span className="zh-field-prefix">{t('地区')}</span>}
          value={comment.region}
          maxLength={12}
          placeholder="安徽"
          onChange={(event) => onChange({ region: event.target.value })}
        />
        <NumberField
          label={t('赞')}
          value={comment.likes}
          onChange={(likes) => onChange({ likes })}
        />
      </div>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <InputNumber
      size="small"
      prefix={<span className="zh-field-prefix">{label}</span>}
      value={value}
      min={0}
      max={MAX_COUNT}
      step={1}
      precision={0}
      style={{ width: '100%' }}
      onChange={(next) => {
        const num =
          typeof next === 'number' && Number.isFinite(next)
            ? Math.min(MAX_COUNT, Math.max(0, Math.round(next)))
            : 0;
        onChange(num);
      }}
    />
  );
}

function AvatarButton({
  src,
  onChange,
  label,
  size = 32,
}: {
  src: string;
  onChange: (src: string) => void;
  label: string;
  size?: number;
}) {
  const { t } = useAppLanguage();
  const { message } = AntdApp.useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      message.error(t('请选择图片文件'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      message.error(t('图片不能超过 10MB'));
      return;
    }

    readAvatarFile(file)
      .then((avatar) => onChange(avatar))
      .catch(() => message.error(t('读取图片失败，请换一张试试')));
  };

  return (
    <>
      <AvatarPresetPopover onSelect={onChange} onUpload={() => fileInputRef.current?.click()}>
        <button
          type="button"
          className="zh-avatar-btn"
          style={{ width: size, height: size }}
          title={t('更换{{label}}', { label })}
          aria-label={t('更换{{label}}', { label })}
        >
          <img
            className={isPresetAvatar(src) ? 'is-preset' : undefined}
            src={src}
            alt={label}
            draggable={false}
          />
          <span className="zh-avatar-btn-mask">{t('换')}</span>
        </button>
      </AvatarPresetPopover>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
    </>
  );
}
