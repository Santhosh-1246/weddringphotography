"use client";

import Reveal from "@/components/Reveal";

const testimonials = [
  {
    name: "Pravin & Sneha",
    role: "Chennai",
    quote:
      "Weddring Photography didn't just take pictures; they captured the very soul of our wedding. Looking at our album brings back every tear, every laugh. Truly an investment in memories.",
  },
  {
    name: "Poovarasu & Harshini",
    role: "Destination Wedding, Goa",
    quote:
      "The team was invisible yet everywhere. The cinematic film they delivered is nothing short of a movie. We cannot recommend them enough for anyone who wants elegant, timeless memories.",
  },
  {
    name: "Rajkumar & Bargavi",
    role: "Bangalore",
    quote:
      "From our pre-wedding shoot to the final reception, they made us feel so comfortable. The candid shots are our absolute favorites. True artists at work!",
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 sm:py-24 lg:py-32 bg-soft-gradient-glow text-[#1a1a1a] border-t border-[#e9e4df]">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14">
        <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-20">
          <Reveal>
            <span className="eyebrow text-[#d0021b] block mb-3">
              Kind Words
            </span>
            <h2
              className="font-serif font-light text-[#1a1a1a] leading-[1.1]"
              style={{ fontSize: "var(--text-h2)" }}
            >
              Love <span className="italic text-[#d0021b]">Stories</span>
            </h2>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          {testimonials.map((t, index) => (
            <Reveal
              key={t.name}
              delay={index * 0.1}
              className="flex flex-col justify-between pt-8 border-t border-[#e9e4df] hover:border-[#d0021b] transition-colors duration-500"
            >
              <blockquote className="font-serif italic text-lg sm:text-[19px] text-[#1a1a1a]/90 leading-[1.72] mb-8">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <div>
                <p className="font-serif text-xl text-[#1a1a1a]">{t.name}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.26em] text-[#d0021b]">
                  {t.role}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
