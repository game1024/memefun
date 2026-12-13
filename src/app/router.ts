import { useCallback, useEffect, useState } from 'react';

function readPath(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || '/';
}

/** Minimal hash router for the extension page: "/" home, "/tool-id" tools. */
export function useHashRoute() {
  const [path, setPath] = useState(readPath);

  useEffect(() => {
    const handleChange = () => setPath(readPath());
    window.addEventListener('hashchange', handleChange);
    return () => window.removeEventListener('hashchange', handleChange);
  }, []);

  const navigate = useCallback((next: string) => {
    if (readPath() === next) return;
    window.location.hash = next;
  }, []);

  return { path, navigate };
}
