"use client";

import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";

export default function About() {
  return (
    <section
      id="about"
      className="py-20 sm:py-24 lg:py-32 bg-soft-gradient-glow text-[#1a1a1a] relative overflow-hidden"
    >
      <div className="mx-auto max-w-[1320px] px-6 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Editorial Portrait */}
          <div className="lg:col-span-5 relative">
            <Reveal variant="clip-up">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div
                  className="hidden sm:block absolute -inset-3 translate-x-4 translate-y-4 border border-[#d0021b]/30 pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  data-parallax="20"
                  className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-soft)] shadow-[0_24px_60px_rgba(26,26,26,0.1)]"
                >
                  <Image
                    src="/images/optimized/about-bride.webp"
                    alt="Weddring Photography bridal portrait in deep maroon silk saree and gold jewelry"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-[50%_22%]"
                  />
                </div>

              
              </div>
            </Reveal>
          </div>

          {/* Story Copy Column */}
          <div className="lg:col-span-6 lg:col-start-7 space-y-7 pt-6 lg:pt-0">
            <Reveal>
              <span className="eyebrow text-[#d0021b] block mb-4">
                WHO WE ARE
              </span>
              <h2
                className="font-serif font-light text-[#1a1a1a] leading-[1.1] tracking-[-0.015em]"
                style={{ fontSize: "var(--text-h2)" }}
              >
                More than photography,{" "}
                <span className="italic text-[#d0021b]"> An experience worth remembering.</span>
              </h2>
            </Reveal>

            <Reveal
              delay={0.1}
              className="space-y-5 text-[#6b6b6b] leading-[1.82] font-light max-w-xl"
            >
              <p style={{ fontSize: "var(--text-lead)" }}>
                Every celebration is different. So is the way it deserves to be captured.

At Weddring, we bring together photography, cinematic films, and creative storytelling to document weddings and special occasions. From the first celebration to the final farewell, we take care of every detail that makes your event memorable.With a thoughtful approach, professional team, and passion for our craft, we create an experience that goes beyond simply capturing pictures.
              </p>
              
            </Reveal>

            <Reveal delay={0.2}>
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-[#e9e4df] max-w-md">
                <div>
                  <p className="font-serif text-3xl sm:text-4xl text-[#1a1a1a] tabular-nums">
                    300+
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-[#d0021b]">
                    Events Covered
                  </p>
                </div>
                <div>
                  <p className="font-serif text-3xl sm:text-4xl text-[#1a1a1a] tabular-nums">
                    100%
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-[#d0021b]">
                    Client Satisfaction
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.28}>
              <Link
                href="/weddings"
                className="link-underline text-[11px] uppercase tracking-[0.28em] text-[#1a1a1a] hover:text-[#d0021b] transition-colors inline-flex items-center min-h-[44px]"
              >
                Explore Our Stories &rarr;
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
