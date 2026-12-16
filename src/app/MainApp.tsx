import { lazy, Suspense, useMemo } from 'react';
import { Spin } from 'antd';

import AppHeader from './AppHeader';
import FloatingSocialLinks from './FloatingSocialLinks';
import ToolLauncher from './ToolLauncher';
import { useHashRoute } from './router';
import { TOOLS } from './tools';

export default function MainApp() {
  const { path, navigate } = useHashRoute();
  const tool = TOOLS.find((item) => item.path === path && item.status === 'ready');

  const ToolComponent = useMemo(() => {
    if (!tool?.load) return null;
    return lazy(tool.load);
  }, [tool]);

  return (
    <div className="app-shell">
      <AppHeader currentTool={tool} onNavigate={navigate} />

      {ToolComponent ? (
        <Suspense
          fallback={
            <div className="tool-loading">
              <Spin size="large" />
            </div>
          }
        >
          <ToolComponent />
        </Suspense>
      ) : (
        <ToolLauncher tools={TOOLS} onOpen={navigate} />
      )}

      <FloatingSocialLinks />
    </div>
  );
}
