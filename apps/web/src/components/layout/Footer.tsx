import { Headphones, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";
import { footerColumns as builtInColumns, siteSettings as builtInSettings, type MenuItem } from "@meridian/content";
import { Logo } from "./Logo";

export function Footer({
  columns = builtInColumns,
  settings = builtInSettings,
}: {
  columns?: { title: string; links: MenuItem[] }[];
  settings?: typeof builtInSettings;
}) {
  return (
    <footer className="mt-auto bg-navy-950 text-navy-100">
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 grid gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Headphones className="size-8 text-teal-500" />
            <div>
              <p className="text-xs uppercase tracking-wider text-navy-100/70">Customer care</p>
              <p className="font-bold text-white">{settings.customerCare}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-8 text-gold-500" />
            <div>
              <p className="text-xs uppercase tracking-wider text-navy-100/70">Report fraud, 24x7</p>
              <p className="font-bold text-white">{settings.fraudHelpline}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Smartphone className="size-8 text-teal-500" />
            <div>
              <p className="text-xs uppercase tracking-wider text-navy-100/70">Meridian Mobile</p>
              <p className="font-bold text-white">Banking in your pocket</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-10 md:grid-cols-6">
        <div className="md:col-span-1">
          <Logo light />
          <p className="mt-4 text-sm text-navy-100/70">A demo bank built to test enterprise website tooling.</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="font-bold text-white mb-3">{col.title}</p>
            <ul className="space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-navy-100 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-6 text-xs text-navy-100/60 space-y-2">
          <p>
            <strong className="text-gold-500">Demo website.</strong> Meridian Demo Bank is fictional. It is not a bank, is not
            regulated, and does not accept deposits or offer loans. Names, numbers, rates and offers on this site are made up.
          </p>
          <p>© 2026 Meridian Demo Bank (demo). *Rates and offers are illustrative only.</p>
        </div>
      </div>
    </footer>
  );
}
