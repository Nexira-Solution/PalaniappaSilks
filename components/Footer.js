import Image from 'next/image';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { Fraunces, Inter } from 'next/font/google';
import { dbConnect } from '@/lib/mongodb';
import { getSiteSettings } from '@/lib/siteSettings';
import Category from '@/models/Category';
import FooterLinks from './FooterLinks';

const display = Fraunces({ subsets: ['latin'], weight: ['400'], variable: '--font-display' });
const body = Inter({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-body' });

// Business details
const STORE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'P.E.PALANIAPPA SILKS';
const BRAND_NAME = 'P.E.PALANIAPPA MUDALIAR & SONS';
const PHONES = ['9487621526'];
const EMAIL = 'info@palaniappakolathur.com';
const DEFAULT_WHATSAPP = '919487621526';

// Social links. Only plain data here: the icons are mapped by `key` inside FooterLinks
// (icon components can't be passed from a server component to a client component).
const SOCIALS = [
  {
    key: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/palaniappa_silks_kolathur?fqnt=MXA1OGpyYW8xeTRvcg==',
  },
];

// Palette: #650018 #F7B900 #FFF5E8 #24052F #E8C3CC
// Medium purple footer with ivory text and gold accents.
// Keep BG in sync with CouponMarquee and Navbar. Keep the rest in sync with FooterLinks.
const BG = '#650018';
const ACCENT = '#F7B900';
const TEXT = '#FFF5E8';
const TEXT_SOFT = 'rgba(255,245,232,0.75)';
const LINE = 'rgba(255,245,232,0.2)';

async function getCategories() {
  await dbConnect();
  const categories = await Category.find({}).select('name slug').lean();
  return JSON.parse(JSON.stringify(categories));
}

export default async function Footer() {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(),
  ]);
  const storeName = settings.storeName || STORE_NAME;
  const logo = settings.logo || '/logo.png?v=2';
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP || settings.whatsapp || DEFAULT_WHATSAPP;
  const email = settings.email || EMAIL;
  const phones = settings.phone ? [settings.phone] : PHONES;
  const socials = [
    {
      key: 'instagram',
      label: 'Instagram',
      href: settings.instagram || SOCIALS[0].href,
    },
  ];

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/products' },
    { label: 'Wishlist', href: '/wishlist' },
    // { label: 'Contact', href: '/contact' },
  ];

  return (
    <footer className={`${body.className} mt-16`} style={{ background: BG }}>
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-12 gap-10 sm:gap-8">

        {/* Brand column */}
        <div className="sm:col-span-4">
          <Link
            href="/"
            className="inline-block mb-3 px-3 py-1.5 rounded"
            style={{ background: TEXT }}
          >
            <Image
              src={logo}
              alt={storeName}
              width={150}
              height={50}
              className="h-10 w-auto object-contain"
            />
          </Link>

          <h3 className={`${display.className} text-2xl leading-tight`} style={{ color: TEXT, fontWeight: 400 }}>
            {storeName}
          </h3>
          <p className="text-[11px] font-normal tracking-wide mb-4" style={{ color: ACCENT }}>
            {BRAND_NAME}
          </p>

          <p className="flex items-start gap-1.5 text-xs leading-relaxed" style={{ color: TEXT_SOFT }}>
            <MapPin size={13} className="shrink-0 mt-0.5" style={{ color: ACCENT }} />
            <span>
              39, Mariamman Kovil Street, Kolathur,<br />
              Tamil Nadu - 636303, India
            </span>
          </p>

          <p className="inline-flex items-center gap-1.5 mt-4 text-[11px] font-normal tracking-wide" style={{ color: TEXT_SOFT }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: ACCENT }} />
            Online sales only
          </p>
        </div>

        {/* Shop / Quick Links / Connect: accordion on mobile, columns on desktop */}
        <FooterLinks
          // categories={categories}
          quickLinks={quickLinks}
          whatsapp={whatsapp}
          socials={socials}
          phones={phones}
          email={email}
        />
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: `1px solid ${LINE}` }}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px]" style={{ color: TEXT_SOFT }}>
            © {new Date().getFullYear()} {storeName}. All rights reserved.
          </p>

          <a
            href="https://www.nexirasolution.in"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-[11px] transition-opacity hover:opacity-75"
            style={{ color: TEXT_SOFT }}
          >
            Designed and developed by
            <span className="font-medium text-[11px] tracking-wide" style={{ color: ACCENT }}>
              Nexira Solution
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}