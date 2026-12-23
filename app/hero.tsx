"use client";
import Image from 'next/image';
import { useState } from "react";
import { usePublicBusiness } from "@/lib/use-public-business";


export function LuxuryHero({
  onExplore,
  onList,
}: {
  onExplore: () => void;
  onList: () => void;
}) {
  const business = usePublicBusiness();
  const [scene, setScene] = useState<"Exterior" | "Interiors">("Exterior");
  return (
    <section
       aria-label="Welcome to GD Homes"
      className="signature-hero relative isolate mx-3 mt-3 overflow-hidden rounded-[20px] bg-[#102b3d] text-white sm:mx-5 sm:mt-5 sm:rounded-[28px] lg:mx-7"
    >
      <Image
        key={scene}
        src={scene === "Exterior" ? business.heroImage : business.heroInteriorImage}
        alt={
          scene === "Exterior"
            ? "Architect-designed contemporary villa beside a private swimming pool"
            : "Refined living room with warm natural materials and generous daylight"
        }
        width={2200}
        height={1400}
        unoptimized={/^https?:/.test(scene === "Exterior" ? business.heroImage : business.heroInteriorImage)}
        sizes="100vw"
        preload={scene === "Exterior"}
        loading="eager"
        fetchPriority="high"
        className="scene-image absolute inset-0 -z-20 h-full w-full object-cover object-[65%_56%]"
      />
      <div className="hero-color-wash absolute inset-0 -z-10" />
      <div className="hero-depth-wash absolute inset-0 -z-10" />
      <div className="relative mx-auto max-w-7xl px-6 pb-36 pt-12 sm:px-10 sm:pb-36 sm:pt-16 lg:px-8 lg:pb-36 lg:pt-[72px]">
        <div className="enter max-w-[680px]">
          <p className="mb-6 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[.24em] text-[#c7d9eb] sm:text-xs">
            <span className="h-px w-8 bg-[#efd19b]" /> {business.heroEyebrow}
          </p>
          <h1 className="editorial text-[clamp(2.8rem,5.1vw,4.8rem)] leading-[1.08] tracking-[-.045em]">
            {business.heroTitle==='Find your place.'&&business.heroAccent==='In Jaipur.'?'Buy, Sell & Rent':business.heroTitle}
            {' '}<br />
            <span className="italic text-[#c7d9eb]">{business.heroTitle==='Find your place.'&&business.heroAccent==='In Jaipur.'?'Property in Jaipur.':business.heroAccent}</span>
          </h1>
          <p className="mt-6 max-w-[410px] text-[15px] leading-7 text-white/75 sm:text-base">
            {business.heroDescription}
          </p>
          <div className="hero-primary-actions mt-8 flex flex-wrap gap-3">
            <button
              onClick={onExplore}
              className="luxury-button inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-[#efd19b] px-6 py-3.5 text-sm font-semibold text-[#102b3d] hover:bg-[#eaf3ff]"
            >
              <svg
                aria-hidden="true"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <circle cx="10" cy="10" r="6.5" />
                <path d="m15 15 6 6" />
              </svg>
              Explore homes
            </button>
            <button
              onClick={onList}
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/35 bg-white/5 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/15"
            >
              List your property
            </button>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-white/70">
            <span className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#c7d9eb"
                strokeWidth="1.5"
              >
                <path d="m12 3 8 4v5c0 5-8 9-8 9s-8-4-8-9V7Z" />
                <path d="m8 12 3 3 5-6" />
              </svg>
              Homes for every chapter
            </span>
            <span className="hidden h-3 w-px bg-white/25 sm:block" />
            <span>Buy · Sell · Rent</span>
          </div>
        </div>
        <div
          className="absolute right-8 top-8 hidden items-center gap-2 rounded-full border border-white/20 bg-[#102b3d]/30 p-1.5 backdrop-blur-md lg:flex"
          aria-label="Hero image selection"
        >
          {(["Exterior", "Interiors"] as const).map((value) => (
            <button
              key={value}
              aria-pressed={scene === value}
              onClick={() => setScene(value)}
              className={`rounded-full px-4 py-2 text-xs font-medium ${scene === value ? "bg-white text-navy" : "text-white/80 hover:bg-white/10"}`}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="absolute bottom-36 right-8 hidden w-[265px] rounded-2xl border border-white/25 bg-white/10 p-4 backdrop-blur-xl lg:block">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dce7f5]/50 text-[#c7d9eb]">
              <svg
                aria-hidden="true"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
              >
                <path d="m3 10 9-7 9 7v11H3Z" />
                <path d="M9 21v-8h6v8" />
              </svg>
            </span>
            <p className="text-[10px] uppercase leading-5 tracking-[.2em] text-[#c7d9eb]">
              The signature
              <br />
              way of living
            </p>
          </div>
          <p className="editorial text-[28px] leading-tight">
            More space.
            <br />
            More possibility.
            <br />
            <span className="italic text-[#c7d9eb]">More you.</span>
          </p>
          <div className="mt-4 flex items-center gap-2 border-t border-white/20 pt-3 text-xs text-white/75">
            <svg
              aria-hidden="true"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2" />
            </svg>
            Distinctive addresses across Jaipur
          </div>
        </div>
      </div>
    </section>
  );
}
