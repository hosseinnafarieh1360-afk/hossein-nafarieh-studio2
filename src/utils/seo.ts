import { useEffect } from 'react';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  image?: string;
  schema?: Record<string, unknown>;
}

const SITE_BASE_URL =
  import.meta.env.VITE_SITE_URL ||
  'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2';

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageSeo(config: SeoConfig) {
  useEffect(() => {
    document.title = config.title;

    const cleanPath = config.path ? (config.path.startsWith('/') ? config.path : `/${config.path}`) : '';
    const canonicalUrl = `${SITE_BASE_URL.replace(/\/$/, '')}${cleanPath}`;
    const ogImage =
      config.image ||
      `${SITE_BASE_URL.replace(/\/$/, '')}/assets/og-image.png`;

    upsertMeta('meta[name="description"]', 'name', 'description', config.description);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', config.title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', config.description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', config.type || 'website');
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', config.title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', config.description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const existingScript = document.getElementById('hns-route-schema');
    if (existingScript) {
      existingScript.remove();
    }

    if (config.schema) {
      const script = document.createElement('script');
      script.id = 'hns-route-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(config.schema);
      document.head.appendChild(script);
    }
  }, [config.title, config.description, config.path, config.type, config.image, config.schema]);
}
