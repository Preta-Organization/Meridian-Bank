import {
  Car, Coins, CreditCard, GraduationCap, House, Landmark, MapPin, PiggyBank, Plane, Receipt, ShieldCheck, TrendingUp, Wallet,
} from "lucide-react";
import Link from "next/link";
import type { QuickIcon, QuickLink } from "@meridian/content";

const ICONS: Record<QuickIcon, typeof Car> = {
  account: Wallet, card: CreditCard, home: House, loan: Coins, deposit: PiggyBank, bill: Receipt, car: Car,
  education: GraduationCap, invest: TrendingUp, insurance: ShieldCheck, forex: Plane, branch: MapPin,
};

const GRID = "grid grid-cols-4 lg:grid-cols-8 gap-y-2 p-4";
/** Fewer than a full row (a short set for one audience): centred, each as wide as in the grid. */
const SHORT = "flex flex-wrap justify-center gap-y-2 p-4 *:w-1/4 lg:*:w-1/8";

/** Card that overlaps the bottom of the hero, like large bank home pages. */
export function QuickActions({ items }: { items: QuickLink[] }) {
  return (
    <section aria-label="Quick actions" className="relative z-10 -mt-16 md:-mt-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="rounded-2xl bg-white shadow-pop ring-1 ring-line">
          <div className="flex items-center justify-between px-6 pt-5">
            <h2 className="text-lg font-bold text-navy-900">What would you like to do today?</h2>
            <Landmark className="size-5 text-teal-600 hidden sm:block" aria-hidden="true" />
          </div>
          <ul className={items.length < 8 ? SHORT : GRID}>
            {items.map(({ label, href, icon }) => {
              const Icon = ICONS[icon] ?? Wallet;
              return (
                <li key={href}>
                  <Link href={href} className="group flex flex-col items-center gap-2 rounded-xl px-2 py-3 text-center text-ink hover:bg-teal-50">
                    <span className="size-12 grid place-items-center rounded-full bg-teal-50 text-teal-700 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                      <Icon className="size-6" />
                    </span>
                    <span className="text-[13px] font-semibold leading-tight text-ink">{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
