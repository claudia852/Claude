import Link from 'next/link';
import { requireCompanyAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const nav = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/team', label: 'Team' },
  { href: '/register', label: 'AI-register' },
  { href: '/documenten', label: 'Documenten' },
  { href: '/updates', label: 'Updates' },
];

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { company, admin } = await requireCompanyAdmin();

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
              AI Compliant
            </span>
            <nav className="flex gap-6">
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="text-sm text-ink/70 hover:text-ink transition-colors"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="text-xs text-ink/50">
            {company.naam} · {admin.naam}
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
