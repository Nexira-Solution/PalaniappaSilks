import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';
import { getSiteSettings } from '@/lib/siteSettings';

export default async function ShopLayout({ children }) {
  // Cached on the server, so the navbar needs no /api/categories call per visitor
  const [categories, settings] = await Promise.all([
    getNavCategories(),
    getSiteSettings(),
  ]);

  return (
    <>
      <Navbar
        categories={categories}
        logo={settings.logo}
        storeName={settings.storeName}
        whatsappNumber={settings.whatsapp}
      />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <WhatsAppButton phone={settings.whatsapp} />
    </>
  );
}