import { Input, Segmented, Slider } from 'antd';

import { useAppLanguage } from '@/i18n';
import type { NetworkType, PhoneStatus } from '../types/phone';

interface PhoneStatusFieldsProps {
  status: PhoneStatus;
  onChange: (patch: Partial<PhoneStatus>) => void;
}

/** Phone status bar form section shared by chat-style tools. */
export default function PhoneStatusFields({ status, onChange }: PhoneStatusFieldsProps) {
  const { t } = useAppLanguage();

  return (
    <section className="panel-section">
      <div className="panel-section-head">
        <span className="panel-section-title">{t('手机信息')}</span>
      </div>
      <div className="field-row-2">
        <div className="field">
          <label className="field-label">{t('顶部时间')}</label>
          <Input
            value={status.time}
            placeholder="21:27"
            maxLength={12}
            onChange={(event) => onChange({ time: event.target.value })}
          />
        </div>
        <div className="field">
          <label className="field-label">{t('手机网络')}</label>
          <Segmented
            block
            options={['3G', '4G', '5G']}
            value={status.network}
            onChange={(value) => onChange({ network: value as NetworkType })}
          />
        </div>
      </div>
      <div className="field">
        <label className="field-label">
          <span>{t('信号强度')}</span>
          <span className="field-value">
            {t('{{signal}} / 5 格', { signal: status.signal })}
          </span>
        </label>
        <Slider
          min={1}
          max={5}
          step={1}
          value={status.signal}
          onChange={(value) => onChange({ signal: value })}
        />
      </div>
      <div className="field">
        <label className="field-label">
          <span>{t('剩余电量')}</span>
          <span className="field-value">{status.battery}%</span>
        </label>
        <Slider
          min={0}
          max={100}
          value={status.battery}
          onChange={(value) => onChange({ battery: value })}
        />
      </div>
    </section>
  );
}
