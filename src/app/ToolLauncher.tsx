import { ArrowRightOutlined, ExclamationCircleFilled } from '@ant-design/icons';
import { Tag } from 'antd';
import { motion, type Variants } from 'motion/react';

import { useAppLanguage } from '@/i18n';

import type { ToolDefinition } from './tools';
import { TOOL_CATEGORIES } from './tools';

interface ToolLauncherProps {
  tools: ToolDefinition[];
  onOpen: (path: string) => void;
  onPrefetch?: (tool: ToolDefinition) => void;
}

const gridVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.045, delayChildren: 0.04 },
  },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 360, damping: 26, mass: 0.7 },
  },
  hover: { y: -4, transition: { type: 'spring', stiffness: 520, damping: 24 } },
  tap: { scale: 0.985, y: -1, transition: { type: 'spring', stiffness: 600, damping: 26 } },
};

const arrowVariants: Variants = {
  hover: { x: 4, transition: { type: 'spring', stiffness: 520, damping: 18 } },
};

/** Each tool's icon gets a slightly different playful spring on card hover. */
const ICON_HOVER: Record<string, { rotate: number; scale: number; y: number }> = {
  'private-chat': { rotate: -7, scale: 1.09, y: -1 },
  'group-chat': { rotate: -7, scale: 1.12, y: -1 },
  moments: { rotate: -10, scale: 1.12, y: 0 },
  'wechat-balance': { rotate: 0, scale: 1.13, y: -2 },
  'wechat-chat-list': { rotate: -5, scale: 1.09, y: -1 },
  'wechat-friends': { rotate: 5, scale: 1.09, y: -1 },
  'feishu-chat': { rotate: 9, scale: 1.09, y: -1 },
  'feishu-group-chat': { rotate: -9, scale: 1.09, y: -1 },
  'bilibili-comment': { rotate: -11, scale: 1.12, y: 0 },
  'zhihu-question': { rotate: 9, scale: 1.09, y: -2 },
  'x-post': { rotate: 10, scale: 1.1, y: -1 },
  meme: { rotate: 9, scale: 1.16, y: -1 },
  'image-editor': { rotate: -9, scale: 1.12, y: -1 },
  collage: { rotate: 9, scale: 1.12, y: -1 },
};

function iconHoverVariants(toolId: string): Variants {
  const target = ICON_HOVER[toolId] ?? { rotate: 0, scale: 1.08, y: -1 };
  return {
    hover: {
      ...target,
      transition: { type: 'spring', stiffness: 520, damping: 12 },
    },
  };
}

export default function ToolLauncher({ tools, onOpen, onPrefetch }: ToolLauncherProps) {
  const { t } = useAppLanguage();

  return (
    <main className="tool-launcher">
      <div className="tool-launcher-head">
        <h1>{t('选择要制作的梗图')}</h1>
        <p>{t('所有内容都在浏览器本地生成，不上传服务器。支持微信、飞书、B 站、知乎与 X 风格，按平台分类展示，更多工具会陆续加入。')}</p>
      </div>

      <div className="tool-categories">
        {TOOL_CATEGORIES.map((category, categoryIndex) => {
          const categoryTools = tools.filter((tool) => tool.category === category.id);
          if (categoryTools.length === 0) return null;

          return (
            <motion.section
              key={category.id}
              className={`tool-category is-${category.id}`}
              aria-labelledby={`tool-category-${category.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: 'spring',
                stiffness: 260,
                damping: 28,
                delay: 0.03 + categoryIndex * 0.07,
              }}
            >
              <div className="tool-category-head">
                <h2 className="tool-category-title" id={`tool-category-${category.id}`}>
                  {t(category.label)}
                </h2>
                <span className="tool-category-count">{t('{{count}} 个工具', { count: categoryTools.length })}</span>
                <span className="tool-category-desc">{t(category.description)}</span>
              </div>

              <motion.div
                className="tool-grid"
                variants={gridVariants}
                initial="hidden"
                animate="show"
              >
                {categoryTools.map((tool) => {
                  const disabled = tool.status === 'coming-soon';
                  return (
                    <motion.button
                      key={tool.id}
                      type="button"
                      className={`tool-card${disabled ? ' is-disabled' : ''}`}
                      disabled={disabled}
                      variants={cardVariants}
                      whileHover={disabled ? undefined : 'hover'}
                      whileTap={disabled ? undefined : 'tap'}
                      onPointerEnter={disabled ? undefined : () => onPrefetch?.(tool)}
                      onFocus={disabled ? undefined : () => onPrefetch?.(tool)}
                      onClick={() => onOpen(tool.path)}
                    >
                      <motion.span
                        className={`tool-card-icon${
                          tool.id === 'moments'
                            ? ' is-wechat'
                            : tool.id === 'wechat-balance'
                              ? ' is-wechat-balance'
                              : tool.id === 'feishu-chat' || tool.id === 'feishu-group-chat'
                                ? ' is-feishu'
                                : tool.id === 'bilibili-comment'
                                  ? ' is-bilibili'
                                  : tool.id === 'zhihu-question'
                                    ? ' is-zhihu'
                                    : tool.id === 'x-post'
                                      ? ' is-x'
                                      : tool.id === 'image-editor'
                                        ? ' is-image'
                                        : tool.id === 'collage'
                                          ? ' is-collage'
                                          : ''
                        }`}
                        variants={iconHoverVariants(tool.id)}
                      >
                        {tool.icon}
                      </motion.span>
                      <span className="tool-card-body">
                        <span className="tool-card-title-row">
                          <span className="tool-card-title">{t(tool.title)}</span>
                          {disabled && <Tag variant="filled">{t('即将上线')}</Tag>}
                        </span>
                        <span className="tool-card-desc">{t(tool.description)}</span>
                      </span>
                      {!disabled && (
                        <motion.span className="tool-card-arrow" variants={arrowVariants}>
                          <ArrowRightOutlined />
                        </motion.span>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            </motion.section>
          );
        })}
      </div>

      <div className="tool-notice" role="note">
        <ExclamationCircleFilled className="tool-notice-icon" />
        <div className="tool-notice-body">
          <div className="tool-notice-title">{t('注意事项')}</div>
          <p>
            {t('本工具仅供娱乐、创作与学习使用，生成内容均为虚构。严禁将本工具及导出内容用于诈骗、伪造证据、冒充他人、造谣诽谤等任何违法违规用途；因滥用产生的一切后果及法律责任由使用者自行承担。')}
          </p>
        </div>
      </div>
    </main>
  );
}
