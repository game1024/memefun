import React from 'react';
import ReactDOM from 'react-dom/client';
import { App as AntdApp, ConfigProvider } from 'antd';
import { MotionConfig } from 'motion/react';
import enUS from 'antd/locale/en_US';
import zhCN from 'antd/locale/zh_CN';
import 'antd/dist/reset.css';

import MainApp from '@/app/MainApp';
import { useAppLanguage } from '@/i18n';

import '@/app/app.css';

const THEME = {
  token: {
    colorPrimary: '#07c160',
    colorLink: '#07c160',
    borderRadius: 8,
  },
};

function AppProviders() {
  const { language } = useAppLanguage();

  return (
    <ConfigProvider locale={language === 'en' ? enUS : zhCN} theme={THEME}>
      <MotionConfig reducedMotion="user">
        <AntdApp>
          <MainApp />
        </AntdApp>
      </MotionConfig>
    </ConfigProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProviders />
  </React.StrictMode>,
);
