'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, ListTree, ShoppingCart, Boxes, Image as ImageIcon, Sparkles, BellRing,
  Clapperboard, Star, Ticket, Layers, FileBarChart, Settings as SettingsIcon, Menu, X, LogOut, Percent,
  Receipt
} from 'lucide-react';

// Design tokens: same royal purple / gold / ivory system as the rest of the site.
// Palette: #4B087A #F7B900 #FFF5E8 #24052F #D9B4E8
const INK = '#24052F';        // deep purple for text
const INK_SOFT = '#6E5A7C';   // muted purple-grey for secondary text
const PURPLE = '#4B087A';     // royal purple: brand name, active nav item
const GOLD = '#F7B900';       // active item accent
const WASH = '#F6EAF9';       // hover fill (light lavender tint)
const LINE = '#D9B4E8';       // soft lavender borders
const PAPER = '#FFF5E8';      // ivory background

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/discounts', label: 'Discounts', icon: Percent },
  { href: '/admin/categories', label: 'Categories', icon: ListTree },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/invoices', label: 'Invoices', icon: Receipt },
  { href: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { href: '/admin/notify', label: 'Notify Requests', icon: BellRing },
  { href: '/admin/combos', label: 'Combo Offers', icon: Layers },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { href: '/admin/reels', label: 'Shop by Reels', icon: Clapperboard },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/reports', label: 'Sales Reports', icon: FileBarChart },
  { href: '/admin/cofounder', label: 'AI Cofounder', icon: Sparkles },
  { href: '/admin/settings', label: 'Settings', icon: SettingsIcon },
];

const DEFAULT_STORE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'P.E.PALANIAPPA SILKS';

export default function AdminShell({
  admin,
  logo = '/logo.png?v=3',
  storeName = DEFAULT_STORE_NAME,
  children,
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen flex" style={{ background: PAPER }}>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(36,5,47,0.45)' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen z-50 inset-y-0 left-0 w-64 flex flex-col transform transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'
          }`}
        style={{
          background: PAPER,
          borderRight: `1px solid ${LINE}`,
        }}
      >
        {/* Sidebar header */}
        <div
          className="relative flex flex-col items-center justify-center px-5 py-4 text-center shrink-0"
          style={{ borderBottom: `1px solid ${LINE}` }}
        >
          <Link href="/admin" className="inline-flex items-center justify-center">
            <Image
              src={logo || '/logo.png?v=3'}
              alt={storeName}
              width={180}
              height={60}
              className="h-12 w-auto object-contain"
              priority
            />
          </Link>
          <span
            className="text-[10px] tracking-[0.2em] uppercase mt-1"
            style={{ color: INK_SOFT }}
          >
            Admin Panel
          </span>
          <button
            className="lg:hidden absolute right-4 top-4 p-1"
            onClick={() => setOpen(false)}
            style={{ color: INK_SOFT }}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 min-h-0 p-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors"
                style={{
                  borderRadius: '4px',
                  background: active ? PURPLE : 'transparent',
                  color: active ? PAPER : INK_SOFT,
                  // thin gold bar on the active item
                  boxShadow: active ? `inset 3px 0 0 ${GOLD}` : 'none',
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = WASH;
                    e.currentTarget.style.color = INK;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = INK_SOFT;
                  }
                }}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}

          {/* Divider */}
          <div className="my-3" style={{ height: '1px', background: LINE }} />

          {/* Logout */}
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium w-full transition-colors"
            style={{ borderRadius: '4px', color: INK_SOFT }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = WASH;
              e.currentTarget.style.color = INK;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = INK_SOFT;
            }}
          >
            <LogOut size={17} /> Logout
          </button>
        </nav>
      </aside>

      {/* Main content area */}
      <div className="flex-1 min-w-0">
        {/* Mobile topbar */}
        <header
          className="lg:hidden sticky top-0 z-30 flex items-center gap-3 px-4 py-3"
          style={{
            background: PAPER,
            borderBottom: `1px solid ${LINE}`,
          }}
        >
          <button onClick={() => setOpen(true)} style={{ color: INK }} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <Image
              src={logo || '/logo.png?v=3'}
              alt={storeName}
              width={120}
              height={40}
              className="h-8 w-auto object-contain"
              priority
            />
            <span className="text-[11px] uppercase tracking-wider font-medium" style={{ color: INK_SOFT }}>
              Admin
            </span>
          </Link>
        </header>

        <main className="p-4 sm:p-6 max-w-6xl" style={{ color: INK }}>{children}</main>
      </div>
    </div>
  );
}