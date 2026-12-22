"use client";

import { useEffect, useState, useRef, useCallback, TouchEvent } from "react";
import Image from "next/image";
import { X, ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getSafeImageUrl } from "@/lib/imageUtils";

export interface LightboxOriginRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface LightboxMetaItem {
  src: string;
  alt?: string;
  caption?: string;
}

interface LightboxProps {
  images: string[];
  meta?: LightboxMetaItem[];
  originRect?: LightboxOriginRect | null;
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

export default function Lightbox({
  images,
  meta,
  originRect,
  currentIndex,
  isOpen,
  onClose,
  onNavigate,
}: LightboxProps) {
  const [zoomScale, setZoomScale] = useState(1);
  const [dragY, setDragY] = useState(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchEndRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);
  const lastTapRef = useRef<number>(0);
  const isFirstOpenRef = useRef(true);
  const modalRef = useRef<HTMLDivElement>(null);

  const handlePrev = useCallback(() => {
    setZoomScale(1);
    setDragY(0);
    onNavigate((currentIndex - 1 + images.length) % images.length);
  }, [currentIndex, images.length, onNavigate]);

  const handleNext = useCallback(() => {
    setZoomScale(1);
    setDragY(0);
    onNavigate((currentIndex + 1) % images.length);
  }, [currentIndex, images.length, onNavigate]);

  const handleClose = useCallback(() => {
    setZoomScale(1);
    setDragY(0);
    onClose();
  }, [onClose]);

  // Reset zoom & track initial open for origin-zoom animation
  useEffect(() => {
    if (isOpen) {
      isFirstOpenRef.current = true;
      setZoomScale(1);
      setDragY(0);
      const t = window.setTimeout(() => {
        isFirstOpenRef.current = false;
      }, 450);
      return () => window.clearTimeout(t);
    }
  }, [isOpen]);

  // Preload adjacent images for instant navigation
  useEffect(() => {
    if (!isOpen || images.length <= 1) return;
    const prevIdx = (currentIndex - 1 + images.length) % images.length;
    const nextIdx = (currentIndex + 1) % images.length;
    [prevIdx, nextIdx].forEach((i) => {
      const preload = new window.Image();
      preload.src = getSafeImageUrl(images[i]);
    });
  }, [isOpen, currentIndex, images]);

  // Keyboard navigation + body scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose, handlePrev, handleNext]);

  // Compute initial offset from clicked thumbnail for zoom-in transition
  const computeOriginInitial = () => {
    if (!isFirstOpenRef.current || !originRect || typeof window === "undefined") {
      return { opacity: 0, scale: 0.96, x: 0, y: 0 };
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const centerX = originRect.left + originRect.width / 2 - vw / 2;
    const centerY = originRect.top + originRect.height / 2 - vh / 2;
    const scaleEstimate = Math.max(0.28, Math.min(0.85, originRect.width / (vw * 0.72)));
    return { opacity: 0.35, scale: scaleEstimate, x: centerX, y: centerY };
  };

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        dist: getTouchDistance(e.touches[0], e.touches[1]),
        scale: zoomScale,
      };
      return;
    }

    if (e.touches.length === 1) {
      // Double-tap to zoom toggle
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        setZoomScale((prev) => (prev > 1.2 ? 1 : 2));
        setDragY(0);
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      touchEndRef.current = null;
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const nextScale = Math.max(
        1,
        Math.min(3, pinchStartRef.current.scale * (dist / pinchStartRef.current.dist))
      );
      setZoomScale(nextScale);
      return;
    }

    if (e.touches.length === 1 && touchStartRef.current) {
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      touchEndRef.current = { x: currentX, y: currentY };

      if (zoomScale <= 1.05) {
        const deltaY = currentY - touchStartRef.current.y;
        const deltaX = Math.abs(currentX - touchStartRef.current.x);
        if (deltaY > 12 && deltaY > deltaX) {
          setDragY(deltaY);
        }
      }
    }
  };

  const onTouchEnd = () => {
    if (pinchStartRef.current) {
      pinchStartRef.current = null;
      if (zoomScale < 1.08) setZoomScale(1);
      return;
    }

    if (!touchStartRef.current || !touchEndRef.current || zoomScale > 1.05) {
      setDragY(0);
      touchStartRef.current = null;
      touchEndRef.current = null;
      return;
    }

    const dx = touchStartRef.current.x - touchEndRef.current.x;
    const dy = touchEndRef.current.y - touchStartRef.current.y;

    // Swipe down to close
    if (dy > 110 && dy > Math.abs(dx)) {
      handleClose();
      return;
    }

    // Swipe left/right to navigate
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) handleNext();
      else handlePrev();
    }

    setDragY(0);
    touchStartRef.current = null;
    touchEndRef.current = null;
  };

  const currentMeta = meta?.[currentIndex];
  const currentAlt =
    currentMeta?.alt || `Wedding gallery photograph ${currentIndex + 1} of ${images.length}`;
  const backdropOpacity = Math.max(0.35, 1 - dragY / 420);

  return (
    <AnimatePresence>
      {isOpen && images.length > 0 && (
        <motion.div
          key="editorial-lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: backdropOpacity }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[130] bg-[#0b0000]/96 backdrop-blur-md flex flex-col justify-between items-center select-none touch-none"
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery lightbox"
          onClick={(e) => {
            if (e.target === modalRef.current) handleClose();
          }}
          ref={modalRef}
        >
          {/* Top Bar */}
          <div className="w-full px-4 sm:px-8 py-4 flex items-center justify-between z-20">
            <span className="text-[11px] uppercase tracking-[0.28em] text-[#f7f3ec]/72 tabular-nums">
              {String(currentIndex + 1).padStart(2, "0")} /{" "}
              {String(images.length).padStart(2, "0")}
            </span>

            {currentMeta?.caption && (
              <span className="hidden sm:inline-block text-[10px] uppercase tracking-[0.26em] text-[#f7f3ec]/55 truncate max-w-md">
                {currentMeta.caption}
              </span>
            )}

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close lightbox"
              className="w-11 h-11 rounded-full border border-white/20 text-white/85 hover:text-white hover:border-[#ff2a3d] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={20} strokeWidth={1.35} />
            </button>
          </div>

          {/* Main Image Stage */}
          <div
            className="relative flex-1 w-full max-w-6xl px-3 sm:px-16 py-2 flex items-center justify-center overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Previous image"
                className="hidden sm:flex absolute left-4 z-20 w-11 h-11 rounded-full border border-white/20 bg-black/35 hover:border-[#ff2a3d] text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft size={19} strokeWidth={1.2} />
              </button>
            )}

            <div
              className="relative w-full h-full max-h-[80svh] flex items-center justify-center"
              style={{
                transform: `translate3d(0, ${dragY}px, 0) scale(${zoomScale})`,
                transition: dragY > 0 || pinchStartRef.current ? "none" : "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={computeOriginInitial()}
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  <Image
                    src={getSafeImageUrl(images[currentIndex] || images[0])}
                    alt={currentAlt}
                    fill
                    priority
                    sizes="100vw"
                    className="object-contain max-h-[80svh]"
                    draggable={false}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Next image"
                className="hidden sm:flex absolute right-4 z-20 w-11 h-11 rounded-full border border-white/20 bg-black/35 hover:border-[#ff2a3d] text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight size={19} strokeWidth={1.2} />
              </button>
            )}
          </div>

          {/* Mobile Nav Bar + Desktop Helper */}
          <div className="w-full px-6 py-4 flex items-center justify-center gap-6 z-20">
            {images.length > 1 && (
              <div className="flex sm:hidden items-center gap-5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="w-11 h-11 rounded-full border border-white/20 text-[#f7f3ec] flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft size={18} strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="w-11 h-11 rounded-full border border-white/20 text-[#f7f3ec] flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight size={18} strokeWidth={1.25} />
                </button>
              </div>
            )}
            <span className="hidden sm:inline text-[10px] uppercase tracking-[0.26em] text-[#f7f3ec]/45">
              Use arrow keys &bull; ESC to close
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
