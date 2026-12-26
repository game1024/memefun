import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { motion } from 'motion/react';

import { useAppLanguage } from '@/i18n';

import AppHeader from './AppHeader';
import FloatingSocialLinks from './FloatingSocialLinks';
import ToolLauncher from './ToolLauncher';
import { useHashRoute } from './router';
import { TOOLS, type ToolDefinition } from './tools';

/** Loaded tool components, kept so re-entering a tool renders synchronously. */
const componentCache = new Map<string, ComponentType>();
const loadPromises = new Map<string, Promise<ComponentType>>();

function loadToolComponent(tool: ToolDefinition): Promise<ComponentType> {
  const cached = componentCache.get(tool.id);
  if (cached) return Promise.resolve(cached);

  const pending = loadPromises.get(tool.id);
  if (pending) return pending;

  if (!tool.load) return Promise.reject(new Error(`Tool "${tool.id}" has no loader`));

  const promise = tool
    .load()
    .then((module) => {
      componentCache.set(tool.id, module.default);
      return module.default;
    })
    .catch((error) => {
      loadPromises.delete(tool.id);
      throw error;
    })
    .finally(() => {
      loadPromises.delete(tool.id);
    });

  loadPromises.set(tool.id, promise);
  return promise;
}

function useDelayedFlag(active: boolean, delay: number): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), delay);
    return () => window.clearTimeout(timer);
  }, [active, delay]);

  return visible;
}

function ToolLoading() {
  const { t } = useAppLanguage();

  return (
    <div className="tool-loading" role="status" aria-label={t('正在加载工具')}>
      <div className="tool-loading-dots" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className="tool-loading-dot"
            animate={{ y: [0, -7, 0], opacity: [0.45, 1, 0.45] }}
            transition={{
              duration: 0.72,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.12,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function MainApp() {
  const { t, language } = useAppLanguage();
  const { path, navigate } = useHashRoute();
  const tool = TOOLS.find((item) => item.path === path && item.status === 'ready');
  const [loaded, setLoaded] = useState<{ id: string; Component: ComponentType } | null>(null);

  useEffect(() => {
    document.title = tool ? `${t(tool.title)} · memefun` : 'memefun';
  }, [tool, t, language]);

  // Load the requested tool chunk directly (no Suspense) so React's 300ms
  // fallback throttle never holds back an already-available tool page.
  useEffect(() => {
    if (!tool?.load || componentCache.has(tool.id)) return;

    let cancelled = false;
    loadToolComponent(tool)
      .then((Component) => {
        if (!cancelled) setLoaded({ id: tool.id, Component });
      })
      .catch((error) => {
        console.error(`Failed to load tool "${tool.id}"`, error);
      });

    return () => {
      cancelled = true;
    };
  }, [tool]);

  // Warm every tool chunk once the page is idle so the first click is instant.
  useEffect(() => {
    const warmAll = () => {
      for (const item of TOOLS) {
        if (item.status === 'ready' && item.load) {
          void loadToolComponent(item).catch(() => {});
        }
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warmAll, { timeout: 800 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warmAll, 400);
    return () => window.clearTimeout(id);
  }, []);

  const prefetchTool = useCallback((item: ToolDefinition) => {
    if (item.status === 'ready' && item.load) {
      void loadToolComponent(item).catch(() => {});
    }
  }, []);

  const ToolComponent = tool
    ? (componentCache.get(tool.id) ??
      (loaded?.id === tool.id ? loaded.Component : null))
    : null;
  const showToolLoading = useDelayedFlag(Boolean(tool) && !ToolComponent, 120);

  return (
    <div className="app-shell">
      <AppHeader currentTool={tool} onNavigate={navigate} />

      <div className="app-page">
        {!tool ? (
          <ToolLauncher tools={TOOLS} onOpen={navigate} onPrefetch={prefetchTool} />
        ) : ToolComponent ? (
          <ToolComponent />
        ) : showToolLoading ? (
          <ToolLoading />
        ) : null}
      </div>

      <FloatingSocialLinks />
    </div>
  );
}
