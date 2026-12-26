import { AppstoreOutlined, GlobalOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { motion } from 'motion/react';

import logo from '@/assets/logo-256.png';
import { useAppLanguage } from '@/i18n';

import type { ToolDefinition } from './tools';

interface AppHeaderProps {
  currentTool?: ToolDefinition;
  onNavigate: (path: string) => void;
}

export default function AppHeader({ currentTool, onNavigate }: AppHeaderProps) {
  const { t, language, toggleLanguage } = useAppLanguage();
  const nextLanguageName = language === 'en' ? t('中文') : 'EN';
  const switchLabel = language === 'en' ? t('切换到中文') : t('切换到英文');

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
          <span className="brand-subtitle">{t('向世界分享有趣的梗')}</span>
        </span>
      </button>

      <span className="header-tool-name">
        {currentTool && (
          <span className="header-tool-name-text">{t(currentTool.title)}</span>
        )}
      </span>

      <div className="header-actions">
        <button
          type="button"
          className="language-toggle"
          aria-label={switchLabel}
          title={switchLabel}
          onClick={() => void toggleLanguage()}
        >
          <GlobalOutlined aria-hidden="true" />
          <span>{nextLanguageName}</span>
        </button>
        {currentTool && (
          <Button icon={<AppstoreOutlined />} onClick={() => onNavigate('/')}>
            {t('工具中心')}
          </Button>
        )}
        <span className="header-hint">
          <span className="dot" />
          {t('内容自动保存在本地')}
        </span>
      </div>
    </header>
  );
}
