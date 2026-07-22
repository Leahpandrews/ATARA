import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Only the marketing/legal pages should be indexed. Everything else
// (app pages, login, register, onboarding, 404) gets noindex,nofollow so
// internal routes don't appear in search results.
const INDEXABLE = new Set(['/', '/privacy', '/terms', '/about', '/help']);

export default function RouteMeta() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.toLowerCase();
    const content = INDEXABLE.has(path) ? 'index, follow' : 'noindex, nofollow';

    let tag = document.querySelector('meta[name="robots"]');
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'robots');
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  }, [location.pathname]);

  return null;
}