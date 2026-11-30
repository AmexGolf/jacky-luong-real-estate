import dynamicImport from "next/dynamic";
import { promises as fs } from "fs";
import path from "path";
import Hero from "@/components/Hero";
import type { Property } from "@/types/property";

/* Lazy-load below-fold sections for faster initial page load */
const TrustBar        = dynamicImport(() => import("@/components/TrustBar"));
const Stats           = dynamicImport(() => import("@/components/Stats"));
const FeaturedProperties = dynamicImport(() => import("@/components/FeaturedProperties"));
const Process         = dynamicImport(() => import("@/components/Process"));
const Neighborhoods   = dynamicImport(() => import("@/components/Neighborhoods"));
const About           = dynamicImport(() => import("@/components/About"));
const Testimonials    = dynamicImport(() => import("@/components/Testimonials"));
const CTABanner       = dynamicImport(() => import("@/components/CTABanner"));
const Blog            = dynamicImport(() => import("@/components/Blog"));
const Contact         = dynamicImport(() => import("@/components/Contact"));

export const dynamic = "force-dynamic";

export default async function Home() {
  const filePath = path.join(process.cwd(), "src", "data", "properties.json");
  const properties: Property[] = JSON.parse(await fs.readFile(filePath, "utf-8"));

  return (
    <main role="main">
      <Hero />
      <TrustBar />
      <Stats />
      <FeaturedProperties properties={properties} />
      <Process />
      <Neighborhoods />
      <About />
      <Testimonials />
      <CTABanner />
      <Blog />
      <Contact />
    </main>
  );
}
