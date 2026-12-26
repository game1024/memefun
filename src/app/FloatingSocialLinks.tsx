import { BilibiliFilled, GithubFilled } from '@ant-design/icons';
import { motion, type Variants } from 'motion/react';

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

const linkVariants: Variants = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -3,
    scale: 1.03,
    transition: { type: 'spring', stiffness: 480, damping: 22 },
  },
  tap: { scale: 0.95 },
};

function iconVariants(id: SocialLink['id']): Variants {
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
  return (
    <nav className="floating-social" aria-label="关注作者">
      {SOCIAL_LINKS.map((link) => (
        <motion.a
          key={link.id}
          className={`floating-social-link is-${link.id}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.hint}
          variants={linkVariants}
          initial="rest"
          animate="rest"
          whileHover="hover"
          whileTap="tap"
        >
          <motion.span className="floating-social-icon" aria-hidden="true" variants={iconVariants(link.id)}>
            {link.id === 'github' ? <GithubFilled /> : <BilibiliFilled />}
          </motion.span>
          <span className="floating-social-label">{link.label}</span>
        </motion.a>
      ))}
    </nav>
  );
}
