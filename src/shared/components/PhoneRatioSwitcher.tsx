import { useAppLanguage } from '@/i18n';
import { PHONE_RATIO_OPTIONS, type PhoneRatio } from '../hooks/usePhoneRatio';

import '../styles/phone.css';

const GLYPH_HEIGHT = 22;

interface PhoneRatioSwitcherProps {
  value: PhoneRatio;
  onChange: (ratio: PhoneRatio) => void;
}

/** Floating ratio picker displayed to the right of the phone preview. */
export default function PhoneRatioSwitcher({ value, onChange }: PhoneRatioSwitcherProps) {
  const { t } = useAppLanguage();

  return (
    <div className="phone-ratio-switcher" role="group" aria-label={t('手机屏幕比例')}>
      <span className="phone-ratio-title">{t('比例')}</span>
      {PHONE_RATIO_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`phone-ratio-option${option.value === value ? ' is-active' : ''}`}
          title={t(option.label)}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          <span
            className="phone-ratio-glyph"
            style={{
              height: GLYPH_HEIGHT,
              width: Math.round(GLYPH_HEIGHT * option.aspect),
            }}
          />
          <span className="phone-ratio-label">{option.shortLabel}</span>
        </button>
      ))}
    </div>
  );
}
