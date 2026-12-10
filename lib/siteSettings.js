import { unstable_cache } from 'next/cache';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';

const DEFAULT_STORE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'P.E.PALANIAPPA SILKS';
const DEFAULT_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || '919487621526';

// Cached for 1 hour. Call revalidateTag('settings') after saving settings in admin.
const loadSiteSettings = unstable_cache(
  async () => {
    await dbConnect();
    const s = await Settings.findOne({ key: 'global' })
      .select('storeName logo favicon whatsapp phone email instagram address seoTitle seoDescription')
      .lean();
    return s ? JSON.parse(JSON.stringify(s)) : null;
  },
  ['global-site-settings'],
  { revalidate: 3600, tags: ['settings'] }
);

// Errors are handled outside the cache so a failed DB call is never cached.
export async function getSiteSettings() {
  let s = null;
  try {
    s = await loadSiteSettings();
  } catch {
    s = null;
  }

  const rawLogo = s?.logo || '/new-logo.png';
  const rawFavicon = s?.favicon || '/new-favicon.png';
  const legacyLogos = new Set(['/logo.png', '/logo.png?v=2', '/logo.png?v=3']);
  const legacyFavicons = new Set([
    '/favicon.png',
    '/favicon.png?v=2',
    '/logo.png',
    '/logo.png?v=2',
    '/logo.png?v=3',
  ]);

  return {
    storeName: s?.storeName || DEFAULT_STORE_NAME,
    logo: legacyLogos.has(rawLogo) ? '/new-logo.png' : rawLogo,
    favicon: legacyFavicons.has(rawFavicon) ? '/new-favicon.png' : rawFavicon,
    whatsapp: s?.whatsapp || DEFAULT_WHATSAPP,
    phone: s?.phone || '9487621526',
    email: s?.email || 'info@palaniappakolathur.com',
    instagram:
      s?.instagram ||
      'https://www.instagram.com/palaniappa_silks_kolathur?fqnt=MXA1OGpyYW8xeTRvcg==',
    address:
      s?.address ||
      'P.E.PALANIAPPA MUDALIAR & SONS, 39, Mariamman Kovil Street, Kolathur, Tamil Nadu - 636303, India',
    seoTitle: s?.seoTitle || null,
    seoDescription: s?.seoDescription || null,
  };
}
