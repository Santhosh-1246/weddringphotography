"use client";

import Image from "next/image";
import { Crosshair } from "lucide-react";
import { getSizedImageUrl } from "@/lib/imageUtils";

interface CoverFocusPickerProps {
  imageUrl: string;
  desktopFocus: string;
  mobileFocus: string;
  onChangeDesktop: (pos: string) => void;
  onChangeMobile: (pos: string) => void;
}

function parsePos(pos: string): { x: number; y: number } {
  const parts = (pos || "50% 20%").split(/\s+/);
  const x = parseFloat(parts[0]) || 50;
  const y = parseFloat(parts[1]) || 20;
  return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
}

export default function CoverFocusPicker({
  imageUrl,
  desktopFocus,
  mobileFocus,
  onChangeDesktop,
  onChangeMobile,
}: CoverFocusPickerProps) {
  if (!imageUrl) return null;

  const dCoords = parsePos(desktopFocus);
  const mCoords = parsePos(mobileFocus);

  const handleClick = (
    e: React.MouseEvent<HTMLDivElement>,
    cb: (pos: string) => void
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    cb(`${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`);
  };

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-[#e8a98a]">
        <Crosshair size={13} className="text-[#ff2a3d]" />
        <span>Click the face area to lock crop focal point</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Desktop Card Focal Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/60">
            <span>Desktop Card Focus</span>
            <span className="tabular-nums text-[#e8a98a]">{desktopFocus}</span>
          </div>
          <div
            onClick={(e) => handleClick(e, onChangeDesktop)}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#120000] border border-white/15 cursor-crosshair select-none"
          >
            <Image
              src={getSizedImageUrl(imageUrl, 900)}
              alt="Desktop focus selector"
              fill
              className="object-contain pointer-events-none"
              draggable={false}
            />
            <span
              className="absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#ff2a3d] bg-[#e3001b]/25 shadow-[0_0_16px_rgba(255,42,61,0.8)] pointer-events-none"
              style={{ left: `${dCoords.x}%`, top: `${dCoords.y}%` }}
            />
          </div>
          <div className="space-y-1">
            <span className="text-[9px] uppercase tracking-[0.22em] text-white/40 block">
              Live 4:5 Card Preview
            </span>
            <div className="relative w-32 aspect-[4/5] overflow-hidden border border-white/15 bg-[#120000]">
              <Image
                src={getSizedImageUrl(imageUrl, 900)}
                alt="4:5 card crop preview"
                fill
                style={{ objectPosition: desktopFocus }}
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Mobile Hero Focal Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/60">
            <span>Mobile Hero Focus</span>
            <span className="tabular-nums text-[#e8a98a]">{mobileFocus}</span>
          </div>
          <div
            onClick={(e) => handleClick(e, onChangeMobile)}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#120000] border border-white/15 cursor-crosshair select-none"
          >
            <Image
              src={getSizedImageUrl(imageUrl, 900)}
              alt="Mobile hero focus selector"
              fill
              className="object-contain pointer-events-none"
              draggable={false}
            />
            <span
              className="absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#e8a98a] bg-[#e8a98a]/25 shadow-[0_0_16px_rgba(232,169,138,0.8)] pointer-events-none"
              style={{ left: `${mCoords.x}%`, top: `${mCoords.y}%` }}
            />
          </div>
          <div className="space-y-1">
            <span className="text-[9px] uppercase tracking-[0.22em] text-white/40 block">
              Live Hero Crop Preview
            </span>
            <div className="relative w-full max-w-[240px] aspect-[16/9] overflow-hidden border border-white/15 bg-[#120000]">
              <Image
                src={getSizedImageUrl(imageUrl, 900)}
                alt="Hero crop preview"
                fill
                style={{ objectPosition: mobileFocus }}
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
