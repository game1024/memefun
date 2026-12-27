import { BilibiliFilled, CloseOutlined, GithubFilled, StarFilled, WechatFilled } from '@ant-design/icons';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import wechatQr from '@/assets/wechat-qr.png';
import { useAppLanguage } from '@/i18n';

interface SocialLink {
  id: 'github' | 'bilibili';
  label: string;
  hint: string;
  href: string;
}

const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    hint: '在 GitHub 查看 memefun 开源仓库',
    href: 'https://github.com/game1024/memefun',
  },
  {
    id: 'bilibili',
    label: 'B 站',
    hint: '在 B 站关注作者',
    href: 'https://space.bilibili.com/426988409',
  },
];

const RATE_URL =
  'https://chromewebstore.google.com/detail/fgjbbbgcmopbajkcpbebghlniicoekcn';

/** Rating prompt bookkeeping, stored per browser profile. */
const RATING_PROMPT_STORAGE_KEY = 'memefun:app:rating-prompt:v1';
const RATING_PROMPT_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;
/** Wait a moment after opening the app so the prompt doesn't collide with page load. */
const RATING_PROMPT_DELAY_MS = 1400;
const RATING_PROMPT_AUTO_HIDE_MS = 12_000;

interface RatingPromptState {
  /** Timestamp of the last time the prompt was shown, or null if never shown. */
  lastShownAt: number | null;
  /** True once the user has opened the store listing from a rating link. */
  rated: boolean;
}

function loadRatingPromptState(): RatingPromptState {
  try {
    const raw = localStorage.getItem(RATING_PROMPT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RatingPromptState>;
      return {
        lastShownAt: typeof parsed.lastShownAt === 'number' ? parsed.lastShownAt : null,
        rated: parsed.rated === true,
      };
    }
  } catch {
    // Ignore malformed or unavailable storage and treat it as a fresh state.
  }
  return { lastShownAt: null, rated: false };
}

function saveRatingPromptState(state: RatingPromptState) {
  try {
    localStorage.setItem(RATING_PROMPT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: the prompt simply follows the default schedule.
  }
}

const linkVariants: Variants = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -3,
    scale: 1.03,
    transition: { type: 'spring', stiffness: 480, damping: 22 },
  },
  tap: { scale: 0.95 },
};

const popVariants: Variants = {
  hidden: { opacity: 0, x: -10, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 420, damping: 28, mass: 0.7 },
  },
  exit: {
    opacity: 0,
    x: -8,
    scale: 0.97,
    transition: { duration: 0.14, ease: 'easeIn' },
  },
};

function iconVariants(id: SocialLink['id'] | 'rate'): Variants {
  return {
    rest: { scale: 1, rotate: 0 },
    hover: {
      scale: 1.16,
      rotate: id === 'github' ? -9 : 9,
      transition: { type: 'spring', stiffness: 520, damping: 12 },
    },
  };
}

/** Floating traffic buttons pinned to the bottom-left of the main app shell. */
export default function FloatingSocialLinks() {
  const { t } = useAppLanguage();
  const [qrPinned, setQrPinned] = useState(false);
  const [qrHovered, setQrHovered] = useState(false);
  const [rateTipOpen, setRateTipOpen] = useState(false);
  const [rateTipHovered, setRateTipHovered] = useState(false);
  const wechatRef = useRef<HTMLDivElement>(null);
  const wechatTriggerRef = useRef<HTMLButtonElement>(null);
  const hoverOpenTimer = useRef<number | null>(null);
  const hoverCloseTimer = useRef<number | null>(null);
  const qrOpen = qrPinned || qrHovered;
  // The WeChat QR card opens into the same space as the rating prompt.
  const rateTipVisible = rateTipOpen && !qrOpen;

  const clearHoverTimers = useCallback(() => {
    if (hoverOpenTimer.current !== null) {
      window.clearTimeout(hoverOpenTimer.current);
      hoverOpenTimer.current = null;
    }
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  }, []);

  const closeQr = useCallback(() => {
    clearHoverTimers();
    setQrPinned(false);
    setQrHovered(false);
  }, [clearHoverTimers]);

  useEffect(() => clearHoverTimers, [clearHoverTimers]);

  useEffect(() => {
    if (!qrOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!wechatRef.current?.contains(event.target as Node)) {
        closeQr();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeQr();
        wechatTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [qrOpen, closeQr]);

  const closeRateTip = useCallback(() => {
    setRateTipOpen(false);
    setRateTipHovered(false);
  }, []);

  // Ask for a store rating at most once every seven days. Showing the prompt
  // records the timestamp immediately, so refreshes and closed tabs don't
  // bring it back early; following a rating link stops it for good.
  useEffect(() => {
    const state = loadRatingPromptState();
    if (state.rated) return;
    const now = Date.now();
    if (state.lastShownAt !== null && now - state.lastShownAt < RATING_PROMPT_INTERVAL_MS) {
      return;
    }

    const timer = window.setTimeout(() => {
      // The rating link may have been clicked while the delay was pending.
      if (loadRatingPromptState().rated) return;
      setRateTipOpen(true);
      saveRatingPromptState({ lastShownAt: Date.now(), rated: false });
    }, RATING_PROMPT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!rateTipVisible || rateTipHovered) return;
    const timer = window.setTimeout(() => setRateTipOpen(false), RATING_PROMPT_AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [rateTipVisible, rateTipHovered]);

  useEffect(() => {
    if (!rateTipVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRateTip();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [rateTipVisible, closeRateTip]);

  const handleRateClick = () => {
    saveRatingPromptState({ lastShownAt: Date.now(), rated: true });
    closeRateTip();
  };

  const handleRateBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setRateTipHovered(false);
    }
  };

  const handleWechatClick = () => {
    clearHoverTimers();
    if (qrPinned) {
      closeQr();
      return;
    }
    // A hover-opened card gets pinned on click instead of closing.
    setQrPinned(true);
  };

  const handleQrCloseClick = () => {
    closeQr();
    wechatTriggerRef.current?.focus();
  };

  const handleWechatPointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || qrPinned) return;
    clearHoverTimers();
    if (qrHovered) return;
    hoverOpenTimer.current = window.setTimeout(() => {
      hoverOpenTimer.current = null;
      setQrHovered(true);
    }, 140);
  };

  const handleWechatPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    if (hoverOpenTimer.current !== null) {
      window.clearTimeout(hoverOpenTimer.current);
      hoverOpenTimer.current = null;
    }
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
    }
    // Small grace period so the pointer can cross the gap into the card.
    hoverCloseTimer.current = window.setTimeout(() => {
      hoverCloseTimer.current = null;
      setQrHovered(false);
    }, 180);
  };

  const handleWechatBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      closeQr();
    }
  };

  return (
    <nav className="floating-social" aria-label={t('关注作者')}>
      {SOCIAL_LINKS.map((link) => (
        <motion.a
          key={link.id}
          className={`floating-social-link is-${link.id}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t(link.hint)}
          variants={linkVariants}
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileTap="tap"
        >
          <motion.span className="floating-social-icon" aria-hidden="true" variants={iconVariants(link.id)}>
            {link.id === 'github' ? <GithubFilled /> : <BilibiliFilled />}
          </motion.span>
          <span className="floating-social-label">{t(link.label)}</span>
        </motion.a>
      ))}

      <div
        ref={wechatRef}
        className={`floating-social-item is-wechat${qrOpen ? ' is-open' : ''}`}
        onPointerEnter={handleWechatPointerEnter}
        onPointerLeave={handleWechatPointerLeave}
        onBlur={handleWechatBlur}
      >
        <button
          ref={wechatTriggerRef}
          type="button"
          className="floating-social-link is-wechat"
          aria-label={t('添加微信好友')}
          aria-haspopup="dialog"
          aria-expanded={qrOpen}
          aria-controls="floating-wechat-qr"
          onClick={handleWechatClick}
        >
          <span className="floating-social-icon" aria-hidden="true">
            <WechatFilled />
          </span>
          <span className="floating-social-label">{t('微信')}</span>
        </button>

        <AnimatePresence>
          {qrOpen && (
            <motion.div
              id="floating-wechat-qr"
              className="floating-qr"
              role="dialog"
              aria-label={t('添加微信好友')}
              variants={popVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <button
                type="button"
                className="floating-qr-close"
                aria-label={t('关闭二维码')}
                onClick={handleQrCloseClick}
              >
                <CloseOutlined />
              </button>
              <div className="floating-qr-head">
                <span className="floating-qr-title">{t('扫码添加微信')}</span>
                <span className="floating-qr-account">game1024</span>
              </div>
              <div className="floating-qr-code">
                <img
                  src={wechatQr}
                  alt={t('game1024 的微信添加好友二维码')}
                  width={712}
                  height={712}
                  draggable={false}
                />
              </div>
              <p className="floating-qr-hint">{t('打开微信扫一扫，加我好友')}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className={`floating-social-item is-rate${rateTipVisible ? ' is-open' : ''}`}
        onPointerEnter={() => setRateTipHovered(true)}
        onPointerLeave={() => setRateTipHovered(false)}
        onFocus={() => setRateTipHovered(true)}
        onBlur={handleRateBlur}
      >
        <motion.a
          className="floating-social-link is-rate"
          href={RATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('在 Chrome 应用商店为 memefun 评分')}
          variants={linkVariants}
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileTap="tap"
          onClick={handleRateClick}
        >
          <motion.span
            className="floating-social-icon"
            aria-hidden="true"
            variants={iconVariants('rate')}
          >
            <StarFilled />
          </motion.span>
          <span className="floating-social-label">{t('评分')}</span>
        </motion.a>

        <AnimatePresence>
          {rateTipVisible && (
            <motion.div
              id="floating-rate-tip"
              className="floating-rate-tip"
              role="dialog"
              aria-label={t('评分提示')}
              variants={popVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <button
                type="button"
                className="floating-rate-tip-close"
                aria-label={t('关闭评分提示')}
                onClick={closeRateTip}
              >
                <CloseOutlined />
              </button>
              <p className="floating-rate-tip-text">
                {t('喜欢 memefun 吗？去 Chrome 应用商店为我们评个分吧')}
              </p>
              <a
                className="floating-rate-tip-cta"
                href={RATE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleRateClick}
              >
                <StarFilled aria-hidden="true" />
                <span>{t('去评分')}</span>
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
