import { Mail } from 'lucide-react';
import { siteProfile } from '../config/siteProfile';

function GitHubSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function InstagramSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069Zm0-2.163C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
    </svg>
  );
}

const SOCIAL_ITEMS = [
  { key: 'github', ...siteProfile.socials.github, icon: GitHubSvg, external: true },
  { key: 'email', ...siteProfile.socials.email, icon: Mail, external: false },
  { key: 'instagram', ...siteProfile.socials.instagram, icon: InstagramSvg, external: true },
];

export function SocialLinksBar({ variant }: { variant: 'hero' | 'cards' | 'footer' }) {
  const cards = variant === 'cards';
  const layout = {
    hero: 'flex flex-wrap items-center justify-center gap-2.5',
    cards: 'grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8',
    footer: 'flex items-center gap-2',
  }[variant];
  return (
    <div className={layout}>
      {SOCIAL_ITEMS.map(({ key, label, handle, url, icon: Icon, external }) => {
        const link = {
          href: url,
          target: external ? '_blank' : undefined,
          rel: external ? 'noopener noreferrer' : undefined,
        };
        if (variant === 'hero') {
          return (
            <a
              key={key}
              {...link}
              title={`${label}: ${handle}`}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm font-bold text-pixel-ink transition-colors hover:bg-pixel-yellow focus-visible:outline-3 focus-visible:outline-pixel-blue"
            >
              <Icon className="w-4 h-4" />
              {label}
            </a>
          );
        }
        return cards ? (
          <a
            key={key}
            {...link}
            className="group flex items-center gap-3 p-3 bg-white transition-colors hover:bg-pixel-yellow focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-pixel-yellow"
          >
            <span className="w-11 h-11 bg-pixel-blue text-white grid place-items-center shrink-0 transition-colors group-hover:bg-pixel-ink">
              <Icon className="w-5 h-5" />
            </span>
            <span className="min-w-0 text-left leading-snug">
              <span className="block text-sm text-neutral-700 group-hover:text-pixel-ink">{label}</span>
              <span className="block text-sm font-bold text-pixel-ink truncate">{handle}</span>
            </span>
          </a>
        ) : (
          <a
            key={key}
            {...link}
            title={`${label}: ${handle}`}
            aria-label={label}
            className="w-9 h-9 bg-white text-pixel-ink grid place-items-center transition-colors hover:bg-pixel-yellow focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-pixel-yellow"
          >
            <Icon className="w-4 h-4" />
          </a>
        );
      })}
    </div>
  );
}
