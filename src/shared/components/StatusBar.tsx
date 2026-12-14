import type { PhoneStatus } from '../types/phone';

import '../styles/phone.css';

const BAR_HEIGHTS = [4, 6, 8, 11, 13];

export default function StatusBar({ status }: { status: PhoneStatus }) {
  return (
    <div className="status-bar">
      <span className="status-time">{status.time || '21:27'}</span>
      <span className="status-right">
        <span className="signal-group">
          <span className="status-network">{status.network}</span>
          <SignalBars level={status.signal} />
        </span>
        <span className="status-battery-text">{status.battery}%</span>
        <BatteryIcon percent={status.battery} />
      </span>
      <span className="dynamic-island">memefun·虚构</span>
    </div>
  );
}

function SignalBars({ level }: { level: number }) {
  return (
    <span className="signal-bars">
      {BAR_HEIGHTS.map((height, index) => (
        <i key={index} className={index < level ? 'on' : ''} style={{ height }} />
      ))}
    </span>
  );
}

function BatteryIcon({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const level = clamped <= 20 ? 'critical' : clamped <= 50 ? 'low' : '';
  return (
    <span className={`battery-icon ${level}`}>
      <span className="battery-shell">
        <i style={{ width: `${clamped}%` }} />
      </span>
      <i className="battery-tip" />
    </span>
  );
}
