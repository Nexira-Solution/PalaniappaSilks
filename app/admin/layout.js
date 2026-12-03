import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAdminToken } from '@/lib/auth';
import { getSiteSettings } from '@/lib/siteSettings';
import AdminShell from '@/components/admin/AdminShell';
import NewOrderListener from '@/components/admin/NewOrderListener'; // 👈 add this

export default async function AdminLayout({ children }) {
  const token = cookies().get('lb_admin_token')?.value;
  const admin = token ? verifyAdminToken(token) : null;

  if (!admin) return <>{children}</>;

  const settings = await getSiteSettings();

  return (
    <AdminShell admin={admin} logo={settings.logo} storeName={settings.storeName}>
      <NewOrderListener /> {/* 👈 add this */}
      {children}
    </AdminShell>
  );
}