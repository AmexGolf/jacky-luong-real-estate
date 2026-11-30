import { promises as fs } from "fs";
import path from "path";
import Image from "next/image";
import type { Metadata } from "next";
import type { Property } from "@/types/property";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Properties | Jacky Luong Real Estate",
  description: "Browse all properties bought and sold by Jacky Luong across the San Francisco Bay Area.",
};

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  "sold":        { bg: "#2C2825", color: "#B8956A" },
  "sold-over":   { bg: "#B8956A", color: "#2C2825" },
  "in-contract": { bg: "#8B6F47", color: "#F5F0EB" },
  "active":      { bg: "#15803D", color: "#FFFFFF" },
  "pending":     { bg: "#6B7280", color: "#FFFFFF" },
};

function parsePrice(price: string) {
  return parseInt(price.replace(/[$,]/g, ""), 10) || 0;
}

export default async function PropertiesPage() {
  const filePath = path.join(process.cwd(), "src", "data", "properties.json");
  const properties: Property[] = JSON.parse(await fs.readFile(filePath, "utf-8"));
  const sorted = [...properties].sort((a, b) => parsePrice(b.price) - parsePrice(a.price));

  return (
    <main role="main" className="bg-[#FFFCF8] min-h-screen pt-32 pb-24 px-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-16">
          <div className="w-8 h-px bg-[#B8956A] mx-auto mb-5" />
          <p className="font-[family-name:var(--font-body)] text-[10px] tracking-[0.35em] uppercase text-[#B8956A] mb-4 font-light">
            Transaction History
          </p>
          <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl font-light text-[#2C2825] mb-4">
            All Properties
          </h1>
          <p className="font-[family-name:var(--font-body)] text-[#6B6560] text-sm font-light max-w-md mx-auto">
            {sorted.length} transactions across the San Francisco Bay Area
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {sorted.map((property) => {
            const style = STATUS_STYLES[property.status] || STATUS_STYLES["sold"];
            return (
              <div key={property.id} className="group">
                <div className="bg-[#FAF7F3] border border-[#E8E0D8] overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_40px_rgba(44,40,37,0.12)]">
                  <div className="relative overflow-hidden h-56 bg-[#EDE8E2]">
                    <Image
                      src={property.image}
                      alt={property.imageAlt || property.location}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      quality={80}
                      style={{ borderRadius: 0 }}
                    />
                    <span
                      className="absolute top-4 left-4 z-10 font-[family-name:var(--font-body)] text-[9px] tracking-[0.18em] uppercase font-medium px-3 py-1.5"
                      style={{ background: style.bg, color: style.color }}
                    >
                      {property.statusLabel}
                    </span>
                  </div>
                  <div className="px-5 pt-5 pb-0">
                    <p className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl font-normal text-[#2C2825] mb-1 leading-none">
                      {property.price}
                    </p>
                    <p className="font-[family-name:var(--font-body)] text-[#6B6560] text-xs tracking-[0.12em] uppercase font-light mb-5">
                      {property.location}
                    </p>
                    <div className="h-px -mx-5" style={{ background: "rgba(184,149,106,0.4)" }} />
                  </div>
                  <div className="px-5 py-4">
                    <span className="font-[family-name:var(--font-body)] text-[10px] tracking-[0.2em] uppercase font-light text-[#B8956A]">
                      {property.location}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Back link */}
        <div className="text-center mt-14">
          <a
            href="/#properties"
            className="inline-block font-[family-name:var(--font-body)] text-[11px] tracking-[0.2em] uppercase font-medium px-10 py-4 border border-[#2C2825] text-[#2C2825] hover:bg-[#2C2825] hover:text-[#FFFCF8] transition-all duration-300"
          >
            ← Back to Home
          </a>
        </div>

      </div>
    </main>
  );
}
