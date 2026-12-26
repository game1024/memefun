import type { ReactNode } from 'react';

import '../styles/workspace.css';

interface ToolWorkspaceProps {
  /** Optional left-hand guide column; omit for WYSIWYG tools. */
  guide?: ReactNode;
  preview: ReactNode;
  settings: ReactNode;
}

/** Standard tool layout: optional guide | preview | settings form. */
export default function ToolWorkspace({ guide, preview, settings }: ToolWorkspaceProps) {
  return (
    <main className="app-main">
      {guide}
      <section className="preview-area">{preview}</section>
      {settings}
    </main>
  );
}
