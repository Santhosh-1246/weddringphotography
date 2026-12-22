"use client";

import { motion } from "framer-motion";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  variant?: "fade-up" | "clip-up";
}

export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 26,
  variant = "fade-up",
}: RevealProps) {
  if (variant === "clip-up") {
    return (
      <motion.div
        initial={{ opacity: 0.01, clipPath: "inset(10% 0% 0% 0%)", scale: 1.03 }}
        whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
