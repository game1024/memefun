import i18next, { type TOptions } from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';

import en from './en';

export const LANGUAGE_STORAGE_KEY = 'memefun:app:language:v1';
export type AppLanguage = 'zh-CN' | 'en';

export function normalizeLanguage(value: string | null | undefined): AppLanguage | null {
  if (!value) return null;
  const lower = value.toLowerCase();
  if (lower.startsWith('zh')) return 'zh-CN';
  if (lower.startsWith('en')) return 'en';
  return null;
}

function detectInitialLanguage(): AppLanguage {
  try {
    const stored = normalizeLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));
    if (stored) return stored;
  } catch {
    // Storage unavailable: fall back to the browser language.
  }
  // Prefer the extension UI locale so the app language matches manifest
  // localization; navigator.language is the fallback outside extensions.
  const chromeLocale = (
    globalThis as { chrome?: { i18n?: { getUILanguage?: () => string } } }
  ).chrome?.i18n?.getUILanguage?.();
  return normalizeLanguage(chromeLocale) ?? normalizeLanguage(navigator.language) ?? 'en';
}

export const initialLanguage = detectInitialLanguage();

void i18next.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: initialLanguage,
  fallbackLng: false,
  supportedLngs: ['zh-CN', 'en'],
  load: 'currentOnly',
  // UI copy is used verbatim as translation keys, so dots/colons must not be
  // interpreted as key or namespace separators.
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  returnNull: false,
  react: { useSuspense: false },
});

function applyDocumentLanguage(language: AppLanguage) {
  document.documentElement.lang = language;
}

applyDocumentLanguage(initialLanguage);

/** Translation helper for non-React code (defaults, parsers, exporters, toasts). */
export function tr(key: string, options?: TOptions): string {
  return String(options ? i18next.t(key, options) : i18next.t(key));
}

export function getAppLanguage(language?: string | null): AppLanguage {
  return normalizeLanguage(language ?? i18next.resolvedLanguage ?? i18next.language) ?? 'zh-CN';
}

export async function setAppLanguage(language: AppLanguage): Promise<void> {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore storage failures; the switch still applies for this session.
  }
  await i18next.changeLanguage(language);
  applyDocumentLanguage(language);
}

/** Reactive language state for React components. */
export function useAppLanguage() {
  const { t, i18n } = useTranslation();
  const language = getAppLanguage(i18n.resolvedLanguage ?? i18n.language);

  return {
    t,
    language,
    setLanguage: setAppLanguage,
    toggleLanguage: () => setAppLanguage(language === 'en' ? 'zh-CN' : 'en'),
  };
}
