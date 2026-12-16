import { BilibiliFilled, GithubFilled } from '@ant-design/icons';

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

/** Floating traffic buttons pinned to the bottom-left of the main app shell. */
export default function FloatingSocialLinks() {
  return (
    <nav className="floating-social" aria-label="关注作者">
      {SOCIAL_LINKS.map((link) => (
        <a
          key={link.id}
          className={`floating-social-link is-${link.id}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={link.hint}
        >
          <span className="floating-social-icon" aria-hidden="true">
            {link.id === 'github' ? <GithubFilled /> : <BilibiliFilled />}
          </span>
          <span className="floating-social-label">{link.label}</span>
        </a>
      ))}
    </nav>
  );
}
