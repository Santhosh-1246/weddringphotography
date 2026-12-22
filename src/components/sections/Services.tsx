"use client";

import { Camera, Video, Image as ImageIcon, Heart, Plane, Baby, Users, Film } from "lucide-react";
import Reveal from "@/components/Reveal";

const services = [
  { title: "Destination Weddings", description: "Celebrate your love in breathtaking destinations. From beautiful beaches to royal palaces, we capture every moment of your dream wedding.", icon: Camera },
  { title: "Traditional Weddings", description: "Celebrate timeless traditions, beautiful rituals, and heartfelt emotions. We capture every precious moment of your wedding story", icon: Video },
  { title: "Candid Storytelling", description: "Real emotions, genuine smiles, and unforgettable moments. We capture your love story naturally, just as it unfolds.", icon: ImageIcon },
  { title: "Pre-Post Wedding", description: "From romantic pre-wedding moments to joyful post-wedding celebrations, we capture every chapter of your love story.", icon: Heart },
  { title: "Concept Shoots", description: "Creative themes, stunning visuals, and unique ideas brought to life. We turn your imagination into beautiful photographs", icon: Plane },
  { title: "Milestone photography", description: "From your baby's first smile to life's most precious celebrations, we capture every little milestone and turn them into lasting memories.", icon: Baby },
  { title: "Modeling", description: "Showcase your style, confidence, and personality through stunning portraits and creative compositions. We bring your best looks to life.", icon: Users },
  { title: "Dronography", description: "Capture breathtaking aerial perspectives and stunning cinematic views. We bring a whole new dimension to your special moments.", icon: Film },
];

export default function Services() {
  return (
    <section
      id="services"
      className="py-20 sm:py-24 lg:py-32 bg-soft-gradient text-[#1a1a1a] border-t border-[#e9e4df]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-14">
        <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-20">
          <Reveal>
            <span className="eyebrow text-[#d0021b] block mb-3">
              What We Do
            </span>
            <h2
              className="font-serif font-light text-[#1a1a1a] leading-[1.1]"
              style={{ fontSize: "var(--text-h2)" }}
            >
              Our <span className="italic text-[#d0021b]">Services</span>
            </h2>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Reveal
                key={service.title}
                delay={(index % 4) * 0.06}
                className="group pt-7 border-t border-[#e9e4df] hover:border-[#d0021b] transition-colors duration-500"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="text-[11px] font-sans tracking-[0.24em] text-[#d0021b] tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    size={20}
                    strokeWidth={1.3}
                    className="text-[#6b6b6b] group-hover:text-[#d0021b] transition-colors duration-500"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-serif text-2xl text-[#1a1a1a] mb-3 font-normal">
                  {service.title}
                </h3>
                <p className="text-sm text-[#6b6b6b] leading-[1.78] font-light">
                  {service.description}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
