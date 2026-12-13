import { useLocalStorageState, useMemoizedFn } from 'ahooks';

export const PHONE_RATIO_OPTIONS = [
  {
    value: '9:19.5',
    label: '全面屏 9:19.5',
    shortLabel: '9:19.5',
    height: 812,
    aspect: 9 / 19.5,
  },
  {
    value: '9:16',
    label: '经典 9:16',
    shortLabel: '9:16',
    height: 667,
    aspect: 9 / 16,
  },
  {
    value: '9.5:16',
    label: '9.5:16',
    shortLabel: '9.5:16',
    height: 632,
    aspect: 9.5 / 16,
  },
] as const;

export type PhoneRatio = (typeof PHONE_RATIO_OPTIONS)[number]['value'];

export const DEFAULT_PHONE_RATIO: PhoneRatio = '9:19.5';

const STORAGE_KEY = 'memefun:app:phone-ratio:v1';

function isPhoneRatio(value: unknown): value is PhoneRatio {
  return PHONE_RATIO_OPTIONS.some((option) => option.value === value);
}

export function getPhoneScreenHeight(ratio: PhoneRatio): number {
  return PHONE_RATIO_OPTIONS.find((option) => option.value === ratio)?.height ?? 812;
}

/** The phone screen ratio is a global preview preference shared by all tools. */
export function usePhoneRatio() {
  const [storedRatio, setStoredRatio] = useLocalStorageState<string>(STORAGE_KEY, {
    defaultValue: DEFAULT_PHONE_RATIO,
  });
  const ratio = isPhoneRatio(storedRatio) ? storedRatio : DEFAULT_PHONE_RATIO;

  const setRatio = useMemoizedFn((next: PhoneRatio) => {
    setStoredRatio(next);
  });

  return { ratio, setRatio };
}
