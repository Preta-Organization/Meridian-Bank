import type { Metadata } from "next";
import { BranchFinder } from "@/components/branches/BranchFinder";
import { Breadcrumbs } from "@/components/product/ProductParts";
import { getBranches } from "@/lib/content";

export const metadata: Metadata = { title: "Branch and ATM locator" };

export default async function BranchLocatorPage() {
  const branches = await getBranches();
  return (
    <>
      <section className="bg-gradient-to-br from-navy-900 to-navy-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <Breadcrumbs items={[{ label: "Personal", href: "/" }, { label: "Help centre", href: "/support" }, { label: "Branch / ATM locator" }]} />
          <h1 className="mt-5 text-3xl font-extrabold md:text-4xl">Find a branch or ATM</h1>
          <p className="mt-3 max-w-2xl text-lg text-navy-100">All locations are fictional. Addresses and IFSC codes are for this demo only.</p>
        </div>
      </section>
      <div className="bg-page">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <BranchFinder branches={branches} />
        </div>
      </div>
    </>
  );
}
