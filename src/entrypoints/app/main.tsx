import React from 'react';
import ReactDOM from 'react-dom/client';
import { App as AntdApp, ConfigProvider } from 'antd';
import { MotionConfig } from 'motion/react';
import zhCN from 'antd/locale/zh_CN';
import 'antd/dist/reset.css';

import MainApp from '@/app/MainApp';

import '@/app/app.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#07c160',
          colorLink: '#07c160',
          borderRadius: 8,
        },
      }}
    >
      <MotionConfig reducedMotion="user">
        <AntdApp>
          <MainApp />
        </AntdApp>
      </MotionConfig>
    </ConfigProvider>
  </React.StrictMode>,
);
