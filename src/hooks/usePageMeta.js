import { useEffect } from 'react';
import { seo } from '../data/siteConfig.js';

const setMeta = (attr, key, value) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', value);
};

/** Unique title, description, canonical and Open Graph tags per page. */
export default function usePageMeta(title, description, path = '/') {
  useEffect(() => {
    const full = title ? `${title} | Aruvi Cottages, Coonoor` : seo.title;
    const desc = description || seo.description;
    document.title = full;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', `${seo.siteUrl}${path}`);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = `${seo.siteUrl}${path}`;
  }, [title, description, path]);
}
