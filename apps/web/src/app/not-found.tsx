import Link from "next/link";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export default function NotFound() {
  return (
    <>
    <DemoBanner />
    <Header />
    <main className="flex-1">
    <section className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-wider text-teal-600">Coming soon</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy-900">This page is being built</h1>
      <p className="mt-3 text-muted">The Meridian demo site is growing. This page will be added in a later phase.</p>
      <Link href="/" className="mt-8 inline-flex rounded-md bg-navy-900 px-6 py-3 font-bold text-white">
        Back to home
      </Link>
    </section>
    </main>
    <Footer />
    </>
  );
}
