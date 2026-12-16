import { ArrowRightOutlined, ExclamationCircleFilled } from '@ant-design/icons';
import { Tag } from 'antd';

import type { ToolDefinition } from './tools';

interface ToolLauncherProps {
  tools: ToolDefinition[];
  onOpen: (path: string) => void;
}

export default function ToolLauncher({ tools, onOpen }: ToolLauncherProps) {
  return (
    <main className="tool-launcher">
      <div className="tool-notice" role="note">
        <ExclamationCircleFilled className="tool-notice-icon" />
        <div className="tool-notice-body">
          <div className="tool-notice-title">注意事项</div>
          <p>
            本工具仅供娱乐、创作与学习使用，生成内容均为虚构。严禁将本工具及导出内容用于诈骗、伪造证据、冒充他人、造谣诽谤等任何违法违规用途；因滥用产生的一切后果及法律责任由使用者自行承担。
          </p>
        </div>
      </div>

      <div className="tool-launcher-head">
        <h1>选择要制作的梗图</h1>
        <p>所有内容都在浏览器本地生成，不上传服务器。支持微信、飞书、B 站、知乎与 X 风格，更多平台的工具会陆续加入。</p>
      </div>

      <div className="tool-grid">
        {tools.map((tool) => {
          const disabled = tool.status === 'coming-soon';
          return (
            <button
              key={tool.id}
              type="button"
              className={`tool-card${disabled ? ' is-disabled' : ''}`}
              disabled={disabled}
              onClick={() => onOpen(tool.path)}
            >
              <span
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
                              : ''
                }`}
              >
                {tool.icon}
              </span>
              <span className="tool-card-body">
                <span className="tool-card-title-row">
                  <span className="tool-card-title">{tool.title}</span>
                  {disabled && <Tag variant="filled">即将上线</Tag>}
                </span>
                <span className="tool-card-desc">{tool.description}</span>
              </span>
              {!disabled && (
                <span className="tool-card-arrow">
                  <ArrowRightOutlined />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </main>
  );
}
