import { useRef, useState } from 'react';
import { Checkbox, Modal } from 'antd';
import { useMemoizedFn } from 'ahooks';

import { useAppLanguage } from '@/i18n';

import '../styles/export.css';

const AGREEMENT_STORAGE_KEY = 'memefun:app:export-agreement:v1';

function hasAgreed(): boolean {
  try {
    return localStorage.getItem(AGREEMENT_STORAGE_KEY) === 'accepted';
  } catch {
    return false;
  }
}

function markAgreed() {
  try {
    localStorage.setItem(AGREEMENT_STORAGE_KEY, 'accepted');
  } catch {
    // Storage unavailable: the agreement will simply be shown again next time.
  }
}

function ExportAgreementContent({
  checked,
  onCheckedChange,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const { t } = useAppLanguage();

  return (
    <div className="export-agreement">
      <p className="export-agreement-lead">
        {t(
          'memefun 导出的内容均为虚构创作，仅供娱乐、学习与创作使用。开始导出前，请阅读并同意以下约定：',
        )}
      </p>
      <ol>
        <li>
          <strong>{t('合法使用：')}</strong>{' '}
          {t(
            '不得将导出的图片、视频、GIF 等内容用于任何违反法律法规或公序良俗的用途，包括但不限于伪造聊天记录、转账或红包凭证用于诈骗、敲诈勒索、虚假诉讼、伪造证据，或用于冒充他人、造谣传谣、侮辱诽谤、侵犯他人名誉权、隐私权、肖像权、知识产权等合法权益。',
          )}
        </li>
        <li>
          <strong>{t('虚构标注：')}</strong>{' '}
          {t(
            '导出内容并非真实发生，对外发布或传播时请自行注明「虚构」或「仅供娱乐」，不得故意误导他人。',
          )}
        </li>
        <li>
          <strong>{t('素材权利：')}</strong>{' '}
          {t(
            '你上传或使用的头像、图片等素材应确保拥有合法使用权，不得侵犯第三方权益。',
          )}
        </li>
        <li>
          <strong>{t('责任承担：')}</strong>{' '}
          {t(
            '因违反上述约定或不当使用本工具产生的一切后果及法律责任，由使用者自行承担，开发者不承担任何责任。',
          )}
        </li>
      </ol>
      <div className="export-agreement-checkbox">
        <Checkbox
          checked={checked}
          onChange={(event) => onCheckedChange(event.target.checked)}
        >
          {t('我已阅读并同意上述协议，承诺不将导出内容用于任何违法用途')}
        </Checkbox>
      </div>
    </div>
  );
}

/**
 * Shows the usage agreement before the first export. The user must tick the
 * checkbox before confirming; once accepted, the decision is remembered
 * globally in localStorage and the prompt is skipped.
 */
export function useExportAgreement() {
  const { t } = useAppLanguage();
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const resolverRef = useRef<((agreed: boolean) => void) | null>(null);

  const finish = useMemoizedFn((agreed: boolean) => {
    if (agreed) markAgreed();
    setOpen(false);
    setChecked(false);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(agreed);
  });

  const ensureExportAgreed = useMemoizedFn((): Promise<boolean> => {
    if (hasAgreed()) return Promise.resolve(true);

    return new Promise<boolean>((resolve) => {
      const previous = resolverRef.current;
      if (previous) {
        // A prompt is already open; resolve both callers with the same answer.
        resolverRef.current = (agreed) => {
          previous(agreed);
          resolve(agreed);
        };
        return;
      }
      resolverRef.current = resolve;
      setChecked(false);
      setOpen(true);
    });
  });

  const agreementModal = (
    <Modal
      open={open}
      title={t('导出前请阅读并同意')}
      width={560}
      centered
      closable={false}
      mask={{ closable: false }}
      okText={t('同意并导出')}
      cancelText={t('不同意')}
      okButtonProps={{ disabled: !checked }}
      onOk={() => finish(true)}
      onCancel={() => finish(false)}
    >
      <ExportAgreementContent
        checked={checked}
        onCheckedChange={setChecked}
      />
    </Modal>
  );

  return { ensureExportAgreed, agreementModal };
}
