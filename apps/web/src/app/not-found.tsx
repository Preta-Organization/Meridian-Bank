import { ComingSoon } from "@/components/layout/ComingSoon";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

// Only for URLs outside the site layout, so it brings its own header and footer.
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <ComingSoon />
      </main>
      <Footer />
    </>
  );
}
