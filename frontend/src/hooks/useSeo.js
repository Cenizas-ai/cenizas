import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) { el?.remove(); return; }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', content);
}
function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) { el = document.createElement('link'); el.setAttribute('rel', rel); document.head.appendChild(el); }
  el.setAttribute('href', href);
}

/** Per-page SEO: title, description, Open Graph, Twitter, canonical and optional JSON-LD. */
export function useSeo({ title, description, image, type = 'website', jsonLd, noindex } = {}) {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const seo = settings?.seo || {};
  const siteName = settings?.siteName || 'CENIZAS';
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title ? `${title} | ${siteName}` : seo.defaultTitle || `${siteName} — AI Technology & Software Development Company`;
    const desc = (description || seo.defaultDescription || '').slice(0, 300);
    const base = (seo.siteUrl || window.location.origin).replace(/\/$/, '');
    const url = `${base}${pathname}`;
    const img = image || seo.ogImage || `${base}/og-image.jpg`;
    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', img);
    setMeta('name', 'twitter:site', seo.twitterHandle);
    setLink('canonical', url);

    let script = document.getElementById('page-jsonld');
    if (ld) {
      if (!script) { script = document.createElement('script'); script.type = 'application/ld+json'; script.id = 'page-jsonld'; document.head.appendChild(script); }
      script.textContent = ld;
    } else script?.remove();
  }, [title, description, image, type, ld, noindex, pathname, siteName, seo.defaultTitle, seo.defaultDescription, seo.siteUrl, seo.ogImage, seo.twitterHandle]);
}
