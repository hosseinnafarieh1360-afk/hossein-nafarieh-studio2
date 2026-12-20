import { useEffect } from 'react';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  image?: string;
  lang?: string;
  dir?: 'rtl' | 'ltr';
  publishedTime?: string;
  robots?: string;
  schema?: Record<string, unknown> | Record<string, unknown>[];
}

export const SITE_BASE_URL = (
  import.meta.env.VITE_SITE_URL ||
  'https://hosseinnafarieh1360-afk.github.io/hossein-nafarieh-studio2'
).replace(/\/$/, '');

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function resolveAbsoluteSeoUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return `${SITE_BASE_URL}/assets/og-image.png`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const clean = pathOrUrl.startsWith('/') ? pathOrUrl.slice(1) : pathOrUrl;
  return `${SITE_BASE_URL}/${clean}`;
}

export function usePageSeo(config: SeoConfig) {
  useEffect(() => {
    const lang = config.lang || 'fa';
    const dir = config.dir || 'rtl';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = config.title;

    const cleanPath = config.path
      ? config.path === '/'
        ? ''
        : config.path.startsWith('/')
          ? config.path
          : `/${config.path}`
      : '';
    const canonicalUrl = `${SITE_BASE_URL}${cleanPath}`;
    const ogImage = resolveAbsoluteSeoUrl(config.image);
    const ogType = config.type || 'website';

    upsertMeta('meta[name="description"]', 'name', 'description', config.description);
    upsertMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      config.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'استودیو حسین نفریه | HOSSEIN NAFARIEH STUDIO');
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', lang === 'fa' ? 'fa_IR' : 'en_US');
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', config.title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', config.description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', config.title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', config.description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    if (ogType === 'article' && config.publishedTime) {
      upsertMeta('meta[property="article:published_time"]', 'property', 'article:published_time', config.publishedTime);
    }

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
      script.textContent = JSON.stringify(
        Array.isArray(config.schema)
          ? { '@context': 'https://schema.org', '@graph': config.schema }
          : config.schema,
      );
      document.head.appendChild(script);
    }
  }, [
    config.title,
    config.description,
    config.path,
    config.type,
    config.image,
    config.lang,
    config.dir,
    config.publishedTime,
    config.robots,
    config.schema,
  ]);
}
