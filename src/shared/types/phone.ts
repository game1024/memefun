export type NetworkType = '3G' | '4G' | '5G';

export interface PhoneStatus {
  /** Text shown in the status bar, e.g. "21:27" */
  time: string;
  /** Signal strength, 1–5 bars */
  signal: number;
  /** Cellular network label */
  network: NetworkType;
  /** Battery percentage, 0–100 */
  battery: number;
}
