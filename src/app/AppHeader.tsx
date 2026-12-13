import { AppstoreOutlined } from '@ant-design/icons';
import { Button } from 'antd';

import logo from '@/assets/logo-256.png';

import type { ToolDefinition } from './tools';

interface AppHeaderProps {
  currentTool?: ToolDefinition;
  onNavigate: (path: string) => void;
}

export default function AppHeader({ currentTool, onNavigate }: AppHeaderProps) {
  return (
    <header className="app-header">
      <button type="button" className="brand" onClick={() => onNavigate('/')}>
        <span className="brand-logo">
          <img src={logo} alt="memefun" />
        </span>
        <span className="brand-titles">
          <span className="brand-title">memefun</span>
          <span className="brand-subtitle">向世界分享有趣的梗</span>
        </span>
      </button>

      {currentTool && <span className="header-tool-name">{currentTool.title}</span>}

      <div className="header-actions">
        {currentTool && (
          <Button icon={<AppstoreOutlined />} onClick={() => onNavigate('/')}>
            工具中心
          </Button>
        )}
        <span className="header-hint">
          <span className="dot" />
          内容自动保存在本地
        </span>
      </div>
    </header>
  );
}
