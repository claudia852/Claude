import Link from 'next/link';
import { requirePlatformAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const nav = [
  { href: '/admin', label: 'Bedrijven' },
  { href: '/admin/trainingen', label: 'Trainingen' },
  { href: '/admin/updates', label: 'Wetsupdates' },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requirePlatformAdmin();
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink bg-ink text-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-white">
              AI Compliant · Admin
            </span>
            <nav className="flex gap-6">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="text-sm text-white/70 hover:text-white">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <span className="text-xs text-white/50">{email}</span>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
