import type { PhoneStatus } from '@/shared/types/phone';

export interface MomentMember {
  /** A-Z, used as the post key in the script */
  letter: string;
  name: string;
  avatar: string;
}

export interface MomentImage {
  /** Compressed data URL */
  src: string;
  width: number;
  height: number;
}

export interface MomentsConfig {
  members: MomentMember[];
  status: PhoneStatus;
  /** Raw Moments script */
  text: string;
  /** Images referenced by [1]…[9] in the script */
  images: MomentImage[];
}
