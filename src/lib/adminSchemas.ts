import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(200),
});

export const requestOtpSchema = z.object({
  email: z.string().trim().email().max(180),
});

export const verifyPasswordSchema = z.object({
  password: z.string().min(1).max(200),
});

export const verifyOtpSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const gallerySaveSchema = z.object({
  clientName: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(160).optional(),
  eventName: z.string().trim().min(1).max(100),
  location: z.string().trim().max(160).optional(),
  year: z.string().trim().max(10).optional(),
  description: z.string().trim().max(2000).optional(),
  coverImage: z.string().trim().max(1000).optional(),
  coverFocus: z.string().trim().max(40).optional(),
  coverFocusMobile: z.string().trim().max(40).optional(),
  status: z.enum(["published", "draft"]).optional(),
});

export const siteConfigSchema = z.object({
  heroSlides: z
    .array(
      z.object({
        src: z.string().trim().min(1),
        alt: z.string().trim().min(1).max(240),
        objectPosition: z.string().trim().min(1).max(40),
        caption: z.string().trim().max(120),
      })
    )
    .max(12)
    .optional(),
  selectedWorks: z
    .array(
      z.object({
        thumbSrc: z.string().trim().min(1),
        fullSrc: z.string().trim().min(1),
        alt: z.string().trim().min(1).max(240),
        caption: z.string().trim().max(120),
        category: z.enum(["Wedding", "Candid", "Reception", "Outdoor"]),
        width: z.number().positive(),
        height: z.number().positive(),
        aspectRatio: z.string().trim().min(1),
        heightFactor: z.number().positive(),
        objectPosition: z.string().trim().min(1).max(40),
      })
    )
    .max(30)
    .optional(),
  films: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        label: z.string().trim().min(1).max(80),
        title: z.string().trim().min(1).max(160),
        videoUrl: z.string().trim().url().max(1000),
        poster: z.string().trim().min(1).max(1000),
        posterAlt: z.string().trim().min(1).max(240),
        featured: z.boolean().optional(),
      })
    )
    .max(12)
    .optional(),
});
