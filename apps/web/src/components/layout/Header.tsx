"use client";

import { ArrowRight, ChevronDown, Headphones, Languages, LogIn, LogOut, MapPin, Menu, Search, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { loginOptions, navigation as builtInNavigation, SEGMENTS, type MenuTab, type Segment } from "@meridian/content";
import { Logo } from "./Logo";
import { useBankSession } from "./useBankSession";

function segmentOf(path: string): Segment {
  const first = path.split("/")[1];
  return first === "nri" || first === "business" || first === "corporate" ? first : "personal";
}

export function Header({ navigation = builtInNavigation }: { navigation?: Record<Segment, MenuTab[]> }) {
  const pathname = usePathname();
  const segment = segmentOf(pathname);
  const tabs = navigation[segment];
  const [open, setOpen] = useState<number | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { session, logout } = useBankSession();

  // Close every menu when the route changes (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
    setLoginOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setLoginOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openTab = (i: number) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(i);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 150);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_var(--color-line)]">
      {/* Utility bar: segments + help links */}
      <div className="bg-navy-900 text-white text-[13px]">
        <div className="mx-auto max-w-7xl px-4 flex items-center justify-between h-9">
          <nav aria-label="Customer segments" className="flex h-full">
            {SEGMENTS.map((s) => (
              <Link
                key={s.value}
                href={s.href}
                className={`px-3 sm:px-4 flex items-center h-full font-medium transition-colors ${
                  s.value === segment ? "bg-white text-navy-900" : "text-navy-100 hover:text-white"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </nav>
          <div className="hidden md:flex items-center gap-5 text-navy-100">
            <Link href="/branch-locator" className="flex items-center gap-1.5 text-navy-100 hover:text-white">
              <MapPin className="size-3.5" /> Branch / ATM
            </Link>
            <Link href="/support/contact" className="flex items-center gap-1.5 text-navy-100 hover:text-white">
              <Headphones className="size-3.5" /> Customer care
            </Link>
            <button type="button" className="flex items-center gap-1.5 text-navy-100 hover:text-white" aria-label="Change language">
              <Languages className="size-3.5" /> EN | हिंदी
            </button>
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div className="mx-auto max-w-7xl px-4 h-[72px] flex items-center gap-4 xl:gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden lg:flex items-center h-full flex-1" onMouseLeave={scheduleClose}>
          {tabs.map((tab, i) => (
            <div key={tab.label} className="h-full flex items-center" onMouseEnter={() => openTab(i)}>
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? null : i)}
                className={`h-full px-2.5 xl:px-3.5 flex items-center gap-1 whitespace-nowrap text-[14px] xl:text-[15px] font-semibold border-b-[3px] transition-colors ${
                  open === i ? "border-teal-500 text-navy-900" : "border-transparent text-ink hover:text-navy-900"
                }`}
              >
                {tab.label}
                <ChevronDown className={`size-4 transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
            </div>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="size-10 grid place-items-center rounded-full text-navy-900 hover:bg-navy-50"
            aria-label="Search"
          >
            <Search className="size-5" />
          </button>
          <Link
            href="/open-account"
            className="hidden xl:inline-flex h-10 items-center whitespace-nowrap rounded-md border-2 border-teal-600 px-4 text-sm font-bold text-teal-700 hover:bg-teal-50"
          >
            Open account
          </Link>
          <div className="relative">
            <button
              type="button"
              onClick={() => setLoginOpen((v) => !v)}
              aria-expanded={loginOpen}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md bg-navy-900 px-4 text-sm font-bold text-white hover:bg-navy-800"
            >
              {session ? (
                <>
                  <UserRound className="size-4" /> Hi, {session.firstName} <ChevronDown className="size-4" />
                </>
              ) : (
                <>
                  <LogIn className="size-4" /> Login <ChevronDown className="size-4" />
                </>
              )}
            </button>
            {loginOpen && session && (
              <div className="absolute right-0 top-12 w-60 rounded-lg bg-white shadow-pop ring-1 ring-line py-2">
                <Link href="/netbanking" prefetch={false} className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-ink hover:bg-navy-50">
                  Go to NetBanking <ArrowRight className="size-4 text-teal-600" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setLoginOpen(false);
                    void logout();
                  }}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-sm font-medium text-ink hover:bg-navy-50"
                >
                  Log out <LogOut className="size-4 text-teal-600" />
                </button>
              </div>
            )}
            {loginOpen && !session && (
              <div className="absolute right-0 top-12 w-60 rounded-lg bg-white shadow-pop ring-1 ring-line py-2">
                {loginOptions.map((o) => (
                  <Link key={o.href} href={o.href} className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-ink hover:bg-navy-50">
                    {o.label} <ArrowRight className="size-4 text-teal-600" />
                  </Link>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="lg:hidden size-10 grid place-items-center rounded-md text-navy-900 hover:bg-navy-50"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-6" />
          </button>
        </div>
      </div>

      {/* Search panel */}
      {searchOpen && (
        <div className="border-t border-line bg-white">
          <form action="/search" className="mx-auto max-w-3xl px-4 py-4 flex gap-2">
            <input
              name="q"
              autoFocus
              placeholder="Search for products, rates, forms, FAQs…"
              className="flex-1 h-12 rounded-md border border-line px-4 text-[15px] focus:border-teal-500 focus:outline-none"
            />
            <button className="h-12 px-6 rounded-md bg-teal-600 text-white font-bold hover:bg-teal-700">Search</button>
          </form>
        </div>
      )}

      {/* Mega menu panel */}
      {open !== null && tabs[open] && (
        <div
          className="hidden lg:block absolute inset-x-0 top-full bg-white shadow-pop border-t border-line"
          onMouseEnter={() => openTab(open)}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto max-w-7xl px-4 py-8 grid grid-cols-12 gap-8">
            <div className={`grid gap-8 ${tabs[open].promo ? "col-span-9" : "col-span-12"}`} style={{ gridTemplateColumns: `repeat(${Math.max(tabs[open].groups.length, 3)}, minmax(0, 1fr))` }}>
              {tabs[open].groups.map((g) => (
                <div key={g.title}>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted mb-3">{g.title}</p>
                  <ul className="space-y-1">
                    {g.items.map((it) => (
                      <li key={it.href}>
                        <Link href={it.href} className="group flex items-center gap-2 py-1.5 text-[15px] text-ink hover:text-teal-700">
                          {it.label}
                          {it.badge && <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-bold text-navy-900">{it.badge}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {tabs[open].promo && (
              <div className="col-span-3 rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 p-6 text-white">
                <p className="text-lg font-bold leading-snug">{tabs[open].promo!.title}</p>
                <p className="mt-2 text-sm text-navy-100">{tabs[open].promo!.text}</p>
                <Link href={tabs[open].promo!.cta.href} className="mt-5 inline-flex items-center gap-2 rounded-md bg-teal-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-600 hover:text-white">
                  {tabs[open].promo!.cta.label} <ArrowRight className="size-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-[88%] max-w-sm bg-white overflow-y-auto">
            <div className="flex items-center justify-between px-4 h-16 border-b border-line">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="size-10 grid place-items-center text-ink">
                <X className="size-6" />
              </button>
            </div>
            {tabs.map((tab) => (
              <details key={tab.label} className="border-b border-line group">
                <summary className="flex items-center justify-between px-4 py-4 font-semibold text-ink cursor-pointer list-none">
                  {tab.label} <ChevronDown className="size-4 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-4 pb-4 space-y-4">
                  {tab.groups.map((g) => (
                    <div key={g.title}>
                      <p className="text-xs font-bold uppercase tracking-wider text-muted mb-1">{g.title}</p>
                      {g.items.map((it) => (
                        <Link key={it.href} href={it.href} className="block py-1.5 text-[15px] text-ink">
                          {it.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            ))}
            <div className="p-4">
              <Link href="/open-account" className="flex h-11 items-center justify-center rounded-md bg-teal-600 font-bold text-white">
                Open account
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
