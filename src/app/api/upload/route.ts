import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireAdminApi } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_FORMATS = new Set(["jpeg", "jpg", "png", "webp"]);

export async function POST(req: Request) {
  const authError = await requireAdminApi(req);
  if (authError) return authError;

  try {
    const contentType = req.headers.get("content-type") || "";
    let inputBuffer: Buffer | null = null;
    let folder = "photography/uploads";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const rawFolder = formData.get("folder");
      if (typeof rawFolder === "string" && rawFolder.trim()) {
        folder = rawFolder.trim().replace(/[^a-zA-Z0-9/_-]/g, "");
      }
      if (!(file instanceof File)) {
        return NextResponse.json(
          { success: false, error: "Image file is required" },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { success: false, error: "File exceeds 15MB limit" },
          { status: 400 }
        );
      }
      const allowedMime = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedMime.includes(file.type)) {
        return NextResponse.json(
          { success: false, error: "Only JPG, PNG, and WebP images are allowed" },
          { status: 400 }
        );
      }
      inputBuffer = Buffer.from(await file.arrayBuffer());
    } else {
      const body = await req.json();
      const { image, folder: jsonFolder } = body;
      if (typeof jsonFolder === "string" && jsonFolder.trim()) {
        folder = jsonFolder.trim().replace(/[^a-zA-Z0-9/_-]/g, "");
      }
      if (typeof image !== "string" || !image.startsWith("data:image/")) {
        return NextResponse.json(
          { success: false, error: "Valid image data is required" },
          { status: 400 }
        );
      }
      const base64Part = image.split(",")[1] || "";
      inputBuffer = Buffer.from(base64Part, "base64");
      if (inputBuffer.length > MAX_FILE_BYTES) {
        return NextResponse.json(
          { success: false, error: "File exceeds 15MB limit" },
          { status: 400 }
        );
      }
    }

    // Validate real decoded format via Sharp (prevents spoofed file extensions)
    const metadata = await sharp(inputBuffer).metadata();
    if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format.toLowerCase())) {
      return NextResponse.json(
        { success: false, error: "Unsupported image format. Use JPG, PNG, or WebP." },
        { status: 400 }
      );
    }

    // Auto-orient + strip EXIF/GPS metadata (Sharp strips metadata by default) + crisp WebP
    const processedBuffer = await sharp(inputBuffer)
      .rotate()
      .webp({ quality: 88, effort: 4 })
      .toBuffer();

    const processedMeta = await sharp(processedBuffer).metadata();
    const width = processedMeta.width || 0;
    const height = processedMeta.height || 0;

    // Upload processed WebP to Cloudinary (served as 900w/1600w/original via URL transforms)
    const imageUrl = await uploadToCloudinary(processedBuffer, folder);

    return NextResponse.json({
      success: true,
      imageUrl,
      width,
      height,
    });
  } catch (error: any) {
    console.error("[Upload API] Error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to upload image" },
      { status: 500 }
    );
  }
}
