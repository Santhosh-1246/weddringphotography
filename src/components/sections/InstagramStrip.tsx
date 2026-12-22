"use client";

import Image from "next/image";
import Reveal from "@/components/Reveal";
import InstagramIcon from "@/components/InstagramIcon";

const INSTAGRAM_URL =
  "https://www.instagram.com/weddring_photographz?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";

const STRIP_PHOTOS = [
  { src: "/images/optimized/thumbs/ig-ph1.webp", alt: "Poovarasu and Harshini wedding frame on Instagram" },
  { src: "/images/optimized/thumbs/ig-ml4.webp", alt: "Manigandan and Lokeshwari pre-wedding portrait" },
  { src: "/images/optimized/thumbs/ig-ps3.webp", alt: "Pravin and Sneha traditional wedding moment" },
  { src: "/images/optimized/thumbs/portrait-4.webp", alt: "Joyful couple engagement celebration" },
  { src: "/images/optimized/thumbs/ig-ps4.webp", alt: "Candid wedding ritual portrait" },
  { src: "/images/optimized/thumbs/ig-ml3.webp", alt: "Seaside outdoor couple shoot" },
];

export default function InstagramStrip() {
  return (
    <section className="py-16 sm:py-20 bg-white text-[#1a1a1a] border-t border-[#e9e4df]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 text-center sm:text-left">
          <Reveal>
            <span className="eyebrow text-[#d0021b] block mb-1.5">
              On Instagram
            </span>
            <p className="font-serif text-2xl sm:text-3xl text-[#1a1a1a]">
              @weddring_photographz
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <InstagramIcon size={15} strokeWidth={1.5} />
              <span>Follow Our Stories</span>
            </a>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
          {STRIP_PHOTOS.map((photo, idx) => (
            <Reveal key={photo.src} delay={idx * 0.05}>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={photo.alt}
                className="group relative block aspect-[4/5] overflow-hidden bg-white border border-[#e9e4df] hover:border-[#d0021b]/60 transition-colors duration-500"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover object-[50%_22%] transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/32 transition-colors duration-500 flex items-center justify-center">
                  <InstagramIcon
                    size={22}
                    strokeWidth={1.4}
                    className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  />
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
