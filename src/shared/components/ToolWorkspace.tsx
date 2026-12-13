import type { ReactNode } from 'react';

import '../styles/workspace.css';

interface ToolWorkspaceProps {
  guide: ReactNode;
  preview: ReactNode;
  settings: ReactNode;
}

/** Standard three-column tool layout: guide | phone preview | settings form. */
export default function ToolWorkspace({ guide, preview, settings }: ToolWorkspaceProps) {
  return (
    <main className="app-main">
      {guide}
      <section className="preview-area">{preview}</section>
      {settings}
    </main>
  );
}
