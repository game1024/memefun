import type { ReactNode, Ref } from 'react';

import type { PhoneStatus } from '../types/phone';
import StatusBar from './StatusBar';

import '../styles/phone.css';

interface PhoneFrameProps {
  status: PhoneStatus;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Generic phone mockup: bezel, screen, status bar and home indicator. */
export default function PhoneFrame({ status, children, ref }: PhoneFrameProps) {
  return (
    <div className="phone-frame" ref={ref}>
      <div className="phone-screen">
        <StatusBar status={status} />
        {children}
        <div className="home-indicator" />
      </div>
    </div>
  );
}
