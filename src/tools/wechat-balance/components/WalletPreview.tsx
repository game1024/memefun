import type { Ref } from 'react';

import PhoneFrame from '@/shared/components/PhoneFrame';

import { formatBalance } from '../balance';
import { WALLET_STATUS } from '../defaults';
import type { WalletConfig } from '../types';

import '../styles.css';

interface WalletPreviewProps {
  config: WalletConfig;
  ref?: Ref<HTMLDivElement>;
}

export default function WalletPreview({ config, ref }: WalletPreviewProps) {
  const formatted = formatBalance(config.balance);
  const amountLength = `¥${formatted}`.length;
  const amountClass =
    amountLength <= 10 ? '' : amountLength <= 13 ? ' is-compact' : ' is-tiny';

  return (
    <PhoneFrame ref={ref} status={WALLET_STATUS}>
      <div className="wcb-page">
        <div className="wcb-nav">
          <span className="wcb-back" aria-hidden>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="#191919"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 4 7 12l8 8" />
            </svg>
          </span>
          <span className="wcb-nav-action">零钱明细</span>
        </div>

        <div className="wcb-body">
          <div className="wcb-top">
            <div className="wcb-coin" aria-hidden>
              ¥
            </div>
            <div className="wcb-label">我的零钱</div>
            <div className={`wcb-amount${amountClass}`}>¥{formatted}</div>
            <div className="wcb-promo">
              <span>转入零钱通，能赚又能花</span>
              <svg
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="m9 5 7 7-7 7" />
              </svg>
            </div>
          </div>

          <div className="wcb-actions">
            <div className="wcb-btn wcb-btn-primary">充值</div>
            <div className="wcb-btn wcb-btn-secondary">提现</div>
          </div>

          <div className="wcb-faq">常见问题</div>
        </div>
      </div>
    </PhoneFrame>
  );
}
