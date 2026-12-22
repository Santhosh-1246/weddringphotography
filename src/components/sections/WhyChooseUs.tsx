"use client";

import { Star, Clock, Shield, Sparkles } from "lucide-react";
import Reveal from "@/components/Reveal";

const reasons = [
  {
    icon: Sparkles,
    title: "Emotion-Driven Storytelling",
    description: "We focus on capturing genuine moments and authentic emotions rather than posed, artificial smiles.",
  },
  {
    icon: Star,
    title: "Premium Experience",
    description: "From the first consultation to the final album delivery, we provide a luxurious, stress-free experience.",
  },
  {
    icon: Shield,
    title: "High-End Equipment",
    description: "We use state-of-the-art cameras, lenses, and lighting to ensure your photos look cinematic and pristine.",
  },
  {
    icon: Clock,
    title: "Timely Delivery",
    description: "Your fully edited, high-resolution galleries and films are delivered on time, every time.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-20 sm:py-24 lg:py-28 bg-soft-gradient border-t border-[#e9e4df] text-[#1a1a1a]">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
            <Reveal>
              <span className="eyebrow text-[#d0021b] block mb-3">
                The Weddring Difference
              </span>
              <h2
                className="font-serif font-light text-[#1a1a1a] leading-[1.12]"
                style={{ fontSize: "var(--text-h2)" }}
              >
                Why couples trust us with their{" "}
                <span className="italic text-[#d0021b]">biggest day</span>
              </h2>
              <p className="mt-5 text-[#6b6b6b] text-base leading-[1.8] font-light">
                Choosing a wedding photographer is about trusting someone to document a day that can never be repeated. We honor that trust with unparalleled dedication to our craft.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
            {reasons.map((reason, index) => {
              const Icon = reason.icon;
              return (
                <Reveal
                  key={reason.title}
                  delay={(index % 2) * 0.08}
                  className="bg-white p-7 sm:p-8 border border-[#e9e4df] hover:border-[#d0021b]/60 shadow-[0_8px_28px_rgba(26,26,26,0.04)] transition-all duration-500"
                >
                  <div className="w-11 h-11 rounded-full bg-[#fbeaec] flex items-center justify-center mb-5 text-[#d0021b]">
                    <Icon size={18} strokeWidth={1.4} aria-hidden="true" />
                  </div>
                  <h3 className="font-serif text-2xl text-[#1a1a1a] font-normal mb-2.5">
                    {reason.title}
                  </h3>
                  <p className="text-sm text-[#6b6b6b] leading-[1.78] font-light">
                    {reason.description}
                  </p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
