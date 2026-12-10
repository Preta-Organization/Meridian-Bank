"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** A pop-up as marketing configures it in Sanity Studio (document type `popup`). */
export type PopupView = {
  id: string;
  version: string;
  title: string;
  body?: string | null;
  image?: string | null;
  cta?: { label?: string | null; href?: string | null } | null;
  trigger?: "load" | "delay" | "scroll" | "exit" | null;
  delaySeconds?: number | null;
  pages?: string[] | null;
  startAt?: string | null;
  endAt?: string | null;
};

const SCROLL_SHARE = 0.25; // "scroll" opens once a quarter of the page has been scrolled
const DISMISSED_KEY = "meridian_popups_closed";

/**
 * "/" matches only the home page, "/personal/cards/*" matches that page and everything under it,
 * any other entry matches that exact path. No paths at all means every page.
 */
export function matchesPath(pages: string[] | null | undefined, pathname: string): boolean {
  const list = (pages ?? []).map((p) => p.trim()).filter(Boolean);
  if (list.length === 0) return true;
  const path = normalise(pathname);
  return list.some((p) => {
    if (p.endsWith("*")) {
      const base = normalise(p.slice(0, -1));
      return base === "/" || path === base || path.startsWith(`${base}/`);
    }
    return normalise(p) === path;
  });
}

function normalise(p: string): string {
  const withSlash = p.startsWith("/") ? p : `/${p}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : withSlash;
}

/** Start/End are checked in the browser: the page itself is cached, the clock is not. */
export function isLive(p: Pick<PopupView, "startAt" | "endAt">, now = Date.now()): boolean {
  if (p.startAt && Date.parse(p.startAt) > now) return false;
  if (p.endAt && Date.parse(p.endAt) <= now) return false;
  return true;
}

function closedIds(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(DISMISSED_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function remember(key: string) {
  try {
    sessionStorage.setItem(DISMISSED_KEY, JSON.stringify([...new Set([...closedIds(), key])]));
  } catch {
    // private mode: the pop-up may show again, which is fine
  }
}

/** Shows at most one pop-up per page: the first one (newest edit first) that matches this page and is live. */
export function PopupHost({ popups }: { popups: PopupView[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<PopupView | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setOpen(null);
    const closed = closedIds();
    const popup = popups.find((p) => !closed.includes(`${p.id}@${p.version}`) && isLive(p) && matchesPath(p.pages, pathname));
    if (!popup) return;

    const show = () => {
      if (isLive(popup)) setOpen(popup);
      cleanup();
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (room <= 0 || window.scrollY / room >= SCROLL_SHARE) show();
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) show();
    };
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onLeave);
    };

    switch (popup.trigger) {
      case "load":
        timer = setTimeout(show, 300);
        break;
      case "scroll":
        window.addEventListener("scroll", onScroll, { passive: true });
        break;
      case "exit":
        document.addEventListener("mouseout", onLeave);
        break;
      default: // "delay", and the Studio default
        timer = setTimeout(show, Math.max(0, popup.delaySeconds ?? 8) * 1000);
    }
    return cleanup;
  }, [pathname, popups]);

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  if (!open) return null;

  const close = () => {
    remember(`${open.id}@${open.version}`);
    dialog.current?.close();
    setOpen(null);
  };
  const cta = open.cta?.label && open.cta?.href ? { label: open.cta.label, href: open.cta.href } : null;
  const external = cta ? /^https?:\/\//.test(cta.href) : false;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="site-popup-title"
      data-popup-id={open.id}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close(); // click on the dimmed backdrop
      }}
      className="m-auto w-[min(92vw,28rem)] overflow-hidden rounded-2xl bg-white p-0 text-ink shadow-pop backdrop:bg-navy-950/60"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-navy-900 shadow-card hover:bg-white hover:text-teal-700"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
          <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open.image && (
        <div className="relative h-44 bg-navy-900">
          <Image src={open.image} alt="" fill sizes="28rem" className="object-cover" />
        </div>
      )}
      <div className="p-6">
        <h2 id="site-popup-title" className="pr-8 text-xl font-bold text-navy-900">{open.title}</h2>
        {open.body && <p className="mt-2 whitespace-pre-line text-muted">{open.body}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {cta &&
            (external ? (
              <a href={cta.href} target="_blank" rel="noopener noreferrer" onClick={close}
                 className="rounded-md bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-600 hover:text-white">
                {cta.label}
              </a>
            ) : (
              <Link href={cta.href} onClick={close}
                    className="rounded-md bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-600 hover:text-white">
                {cta.label}
              </Link>
            ))}
          <button type="button" onClick={close} className="px-2 py-2.5 text-sm font-semibold text-navy-900 hover:text-teal-700">
            {cta ? "Not now" : "Close"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
