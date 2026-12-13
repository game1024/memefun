import { ArrowRightOutlined } from '@ant-design/icons';
import { Tag } from 'antd';

import type { ToolDefinition } from './tools';

interface ToolLauncherProps {
  tools: ToolDefinition[];
  onOpen: (path: string) => void;
}

export default function ToolLauncher({ tools, onOpen }: ToolLauncherProps) {
  return (
    <main className="tool-launcher">
      <div className="tool-launcher-head">
        <h1>选择要制作的梗图</h1>
        <p>所有内容都在浏览器本地生成，不上传服务器。微信、B站、知乎、推特等平台的工具会陆续加入。</p>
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
                className={`tool-card-icon${tool.id === 'moments' ? ' is-wechat' : ''}`}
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
