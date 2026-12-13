import type { ReactNode, Ref } from 'react';

import { getPhoneScreenHeight, usePhoneRatio } from '../hooks/usePhoneRatio';
import type { PhoneStatus } from '../types/phone';
import PhoneRatioSwitcher from './PhoneRatioSwitcher';
import StatusBar from './StatusBar';

import '../styles/phone.css';

interface PhoneFrameProps {
  status: PhoneStatus;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
  /** Overlay the home indicator on top of the content instead of reserving space. */
  overlayHomeIndicator?: boolean;
}

/** Generic phone mockup: bezel, screen, status bar and home indicator. */
export default function PhoneFrame({
  status,
  children,
  ref,
  overlayHomeIndicator,
}: PhoneFrameProps) {
  const { ratio, setRatio } = usePhoneRatio();
  const screenHeight = getPhoneScreenHeight(ratio);

  return (
    <div className="phone-stage">
      <div className="phone-frame" ref={ref}>
        <div className="phone-screen" style={{ height: screenHeight }}>
          <StatusBar status={status} />
          {children}
          <div className={`home-indicator${overlayHomeIndicator ? ' is-overlay' : ''}`} />
        </div>
      </div>
      <PhoneRatioSwitcher value={ratio} onChange={setRatio} />
    </div>
  );
}
