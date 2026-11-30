"use client";

import { useRef, useState, useCallback } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useInView } from "framer-motion";
import type { Property } from "@/types/property";

const PropertyMapClient = dynamic(() => import("./PropertyMapClient"), { ssr: false });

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

export default function FeaturedProperties({ properties: allProperties }: { properties: Property[] }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [activeId, setActiveId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const featured = [...allProperties]
    .sort((a, b) => parsePrice(b.price) - parsePrice(a.price))
    .slice(0, 3);

  const handleMarkerClick = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const handleCardClick = useCallback((id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  }, []);

  return (
    <section id="properties" aria-label="Featured properties" className="bg-[#FFFCF8] py-24 px-6">
      <div className="max-w-6xl mx-auto">

        {/* ── Section Header ── */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={inView ? { opacity: 1, scaleX: 1 } : {}}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-8 h-px bg-[#B8956A] mx-auto mb-5 origin-center"
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-[family-name:var(--font-body)] text-[10px] tracking-[0.35em] uppercase text-[#B8956A] mb-4 font-light"
          >
            Curated Collection
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl font-light mb-4"
            style={{ color: "#2C2825" }}
          >
            Featured Properties
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="font-[family-name:var(--font-body)] text-[#6B6560] text-sm font-light max-w-md mx-auto"
          >
            Hand-selected homes in the Bay Area&apos;s most prestigious neighborhoods
          </motion.p>
        </div>

        {/* ── Map ── */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full h-[420px] md:h-[480px] border border-[#E8E0D8] overflow-hidden mb-10"
          style={{ background: "#EDE8E2" }}
        >
          <PropertyMapClient
            properties={allProperties}
            activeId={activeId}
            onMarkerClick={handleMarkerClick}
          />
          {/* Map hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
            <span className="font-[family-name:var(--font-body)] text-[9px] tracking-[0.2em] uppercase bg-[#2C2825]/80 text-[#F5F0EB] px-3 py-1.5 backdrop-blur-sm">
              Click a pin or card to explore
            </span>
          </div>
        </motion.div>

        {/* ── Cards (top 3 by price) ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {featured.map((property, i) => {
            const isActive = activeId === property.id;
            return (
              <motion.div
                key={property.id}
                ref={(el) => { cardRefs.current[property.id] = el; }}
                initial={{ opacity: 0, y: 32 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.1 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="group cursor-pointer"
                onClick={() => handleCardClick(property.id)}
              >
                <div
                  className="bg-[#FAF7F3] border overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_40px_rgba(44,40,37,0.12)]"
                  style={{
                    borderColor: isActive ? "#B8956A" : "#E8E0D8",
                    boxShadow: isActive ? "0 0 0 1px #B8956A, 0 8px 32px rgba(184,149,106,0.18)" : undefined,
                  }}
                >
                  {/* Property photo */}
                  <div className="relative overflow-hidden h-56 bg-[#EDE8E2]">
                    <Image
                      src={property.image}
                      alt={property.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 400px"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      quality={80}
                      style={{ borderRadius: 0 }}
                    />
                    <span
                      className="absolute top-4 left-4 z-10 font-[family-name:var(--font-body)] text-[9px] tracking-[0.18em] uppercase font-medium px-3 py-1.5"
                      style={{
                        background: (STATUS_STYLES[property.status] || STATUS_STYLES["sold"]).bg,
                        color: (STATUS_STYLES[property.status] || STATUS_STYLES["sold"]).color,
                      }}
                    >
                      {property.statusLabel}
                    </span>
                  </div>

                  {/* Card body */}
                  <div className="px-5 pt-5 pb-0">
                    <p className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl font-normal text-[#2C2825] mb-1 leading-none">
                      {property.price}
                    </p>
                    <p className="font-[family-name:var(--font-body)] text-[#6B6560] text-xs tracking-[0.12em] uppercase font-light mb-5">
                      {property.location}
                    </p>
                    <div
                      className="h-px -mx-5 transition-colors duration-300"
                      style={{ background: isActive ? "#B8956A" : "rgba(184,149,106,0.4)" }}
                    />
                  </div>

                  {/* Card footer */}
                  <div className="px-5 py-4">
                    <span
                      className="font-[family-name:var(--font-body)] text-[10px] tracking-[0.2em] uppercase font-light transition-colors duration-300"
                      style={{ color: isActive ? "#8B6F47" : "#B8956A" }}
                    >
                      {isActive ? "Pinned on map ↑" : "View on map →"}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── CTA ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="text-center mt-14"
        >
          <a
            href="/properties"
            className="inline-block font-[family-name:var(--font-body)] text-[11px] tracking-[0.2em] uppercase font-medium px-10 py-4 border border-[#2C2825] text-[#2C2825] hover:bg-[#2C2825] hover:text-[#FFFCF8] transition-all duration-300"
          >
            View All {allProperties.length} Properties
          </a>
        </motion.div>

      </div>
    </section>
  );
}
