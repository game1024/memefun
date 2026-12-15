import type { PhoneStatus } from '@/shared/types/phone';

import type { WalletConfig } from './types';

export const STORAGE_KEY = 'memefun:tool:wechat-balance:v1';

export const DEFAULT_CONFIG: WalletConfig = {
  balance: '100.00',
};

/** Fixed status bar for the balance page; the tool only exposes the balance. */
export const WALLET_STATUS: PhoneStatus = {
  time: '21:53',
  signal: 5,
  network: '5G',
  battery: 86,
};
