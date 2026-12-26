import { AppstoreOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { motion } from 'motion/react';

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
        <motion.span
          className="brand-logo"
          whileHover={{ rotate: -9, scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
          transition={{ type: 'spring', stiffness: 520, damping: 14 }}
        >
          <img src={logo} alt="memefun" />
        </motion.span>
        <span className="brand-titles">
          <span className="brand-title">memefun</span>
          <span className="brand-subtitle">向世界分享有趣的梗</span>
        </span>
      </button>

      <span className="header-tool-name">
        {currentTool && <span className="header-tool-name-text">{currentTool.title}</span>}
      </span>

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
