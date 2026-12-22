"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Phone } from "lucide-react";

export default function FloatingContact() {
  const pathname = usePathname();
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const [footerVisible, setFooterVisible] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const idleTimerRef = useRef<number | null>(null);

  const isAdminRoute = pathname.startsWith("/admin");

  const whatsappNumber = "+917448845078";
  const callNumber = "+917448845078";

  const waMessage = encodeURIComponent(
    "Hello, I'm interested in your photography services. I'd like to know more details."
  );
  const waUrl = `https://wa.me/${whatsappNumber.replace("+", "")}?text=${waMessage}`;
  const callUrl = `tel:${callNumber}`;

  useEffect(() => {
    if (isAdminRoute) return;
    const footer = document.querySelector("footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setFooterVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.08 }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, [isAdminRoute, pathname]);

  useEffect(() => {
    if (isAdminRoute) return;
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          if (currentY <= 80) {
            setHiddenOnScroll(false);
          } else if (currentY > lastY + 8) {
            setHiddenOnScroll(true);
          } else if (currentY < lastY - 8) {
            setHiddenOnScroll(false);
          }
          lastY = currentY;
          ticking = false;
        });
        ticking = true;
      }

      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setHiddenOnScroll(false);
      }, 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [isAdminRoute]);

  if (isAdminRoute) return null;

  const isHidden = footerVisible || hiddenOnScroll;

  const buttons = [
    {
      id: "call",
      label: "Call us",
      url: callUrl,
      btnClass: "floating-contact-btn floating-btn-call",
      icon: (
        <Phone
          className="floating-contact-icon"
          size={20}
          strokeWidth={2}
          aria-hidden="true"
        />
      ),
    },
    {
      id: "whatsapp",
      label: "Chat on WhatsApp",
      url: waUrl,
      btnClass: "floating-contact-btn floating-btn-whatsapp",
      icon: (
        <svg
          className="floating-contact-icon"
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className={`floating-contact-wrap fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isHidden
          ? "opacity-0 translate-y-4 pointer-events-none"
          : "opacity-100 translate-y-0"
      }`}
    >
      {buttons.map((btn) => (
        <div key={btn.id} className="relative flex items-center">
          <AnimatePresence>
            {hoveredButton === btn.id && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.2 }}
                className="absolute right-full mr-3 whitespace-nowrap bg-white text-[#1a1a1a] text-[10px] tracking-[0.22em] uppercase px-3 py-1.5 border border-[#e9e4df] shadow-[0_8px_24px_rgba(26,26,26,0.1)] pointer-events-none hidden md:block"
              >
                {btn.label}
              </motion.span>
            )}
          </AnimatePresence>

          <a
            href={btn.url}
            target={btn.id === "whatsapp" ? "_blank" : undefined}
            rel={btn.id === "whatsapp" ? "noopener noreferrer" : undefined}
            aria-label={btn.label}
            onMouseEnter={() => setHoveredButton(btn.id)}
            onMouseLeave={() => setHoveredButton(null)}
            className={`${btn.btnClass} relative flex items-center justify-center w-12 h-12 rounded-full text-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95`}
          >
            {btn.id === "whatsapp" && (
              <span className="wa-pulse-ring" aria-hidden="true" />
            )}
            <span className="relative z-10 flex items-center justify-center">
              {btn.icon}
            </span>
          </a>
        </div>
      ))}
    </div>
  );
}
