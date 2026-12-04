import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://iqueenlifestyle.com';
  const now = new Date();

  const publicRoutes = [
    '',
    '/collections',
    '/catalogue',
    '/about',
    '/manufacturing',
    '/contact',
    '/login',
    '/register',
    '/faq',
    '/how-to-order',
    '/wholesale-moq',
    '/privacy-policy',
    '/terms-and-conditions',
    '/shipping-policy',
    '/refund-policy',
    '/cookie-policy',
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/catalogue' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : route === '/catalogue' || route === '/collections' ? 0.9 : 0.7,
  }));
}
