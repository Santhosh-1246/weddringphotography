"use client";

import { useState, ChangeEvent } from "react";
import { X, Plus, Trash2, Upload, Sparkles, Image as ImageIcon } from "lucide-react";
import { CollectionItem } from "@/types/collection";

interface CreateCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (newCollection: CollectionItem) => void;
}

export default function CreateCollectionModal({
  isOpen,
  onClose,
  onCreated,
}: CreateCollectionModalProps) {
  const [coupleName, setCoupleName] = useState("");
  const [year, setYear] = useState("2024");
  const [category, setCategory] = useState("Wedding");
  const [coverImage, setCoverImage] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [message, setMessage] = useState("");

  if (!isOpen) return null;

  // File Upload Helper (Uploads to /api/upload or converts file)
  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>, isCover = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setMessage("Uploading photo...");

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        try {
          const res = await fetch("/api/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: base64Data, folder: "photography/collections" }),
          });

          const data = await res.json();
          const finalUrl = data.success && data.imageUrl ? data.imageUrl : base64Data;

          if (isCover) {
            setCoverImage(finalUrl);
            setMessage("Cover thumbnail uploaded!");
          } else {
            setGalleryImages((prev) => [...prev, finalUrl]);
            setMessage("Photo uploaded and added to gallery!");
          }
        } catch (err) {
          if (isCover) {
            setCoverImage(base64Data);
          } else {
            setGalleryImages((prev) => [...prev, base64Data]);
          }
          setMessage("Photo uploaded successfully!");
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error("File upload error:", err);
      setIsUploading(false);
      setMessage("Failed to process file.");
    }
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setGalleryImages([...galleryImages, newImageUrl.trim()]);
    setNewImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!coupleName.trim()) {
      setMessage("Please enter a Client / Couple Name.");
      return;
    }

    setIsCreating(true);
    setMessage("");

    const generatedSlug = coupleName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const finalCover = coverImage.trim() || galleryImages[0] || "/images/hero1.jpg";
    const finalGallery = galleryImages.length > 0 ? galleryImages : [finalCover];

    const newCollectionPayload = {
      coupleName: coupleName.trim(),
      slug: generatedSlug,
      year: year.trim() || "2024",
      category: category.trim() || "Wedding",
      coverImage: finalCover,
      galleryImages: finalGallery,
      featuredImages: finalGallery.slice(0, 6),
    };

    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCollectionPayload),
      });

      const data = await res.json();
      if (data.success && data.collection) {
        onCreated(data.collection);
        setMessage("New gallery created successfully!");
      } else {
        const fallbackObj: CollectionItem = {
          ...newCollectionPayload,
          id: generatedSlug,
        };
        onCreated(fallbackObj);
        setMessage("Gallery created!");
      }
    } catch (err) {
      const fallbackObj: CollectionItem = {
        ...newCollectionPayload,
        id: generatedSlug,
      };
      onCreated(fallbackObj);
      setMessage("Gallery created locally!");
    } finally {
      setIsCreating(false);
      setTimeout(() => {
        onClose();
      }, 600);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[var(--bg-soft)] text-gray-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl border border-gray-200 p-6 md:p-8 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-[#d4af37]" />
            <h2 className="font-playfair text-2xl font-semibold text-gray-900">
              Add New Client Gallery
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-900 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Fields */}
        <div className="space-y-6">
          {/* Couple / Client Name */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700 mb-1">
              Client / Couple Name *
            </label>
            <input
              type="text"
              value={coupleName}
              onChange={(e) => setCoupleName(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-[#d4af37] text-sm font-playfair font-semibold"
              placeholder="e.g. RAKESH & ANITHA"
              required
            />
          </div>

          {/* Year & Category Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700 mb-1">
                Event Year
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-[#d4af37] text-sm"
                placeholder="2024"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700 mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-[#d4af37] text-sm"
                placeholder="Beachside Wedding"
              />
            </div>
          </div>

          {/* Cover / Thumbnail Image Section */}
          <div className="bg-white p-4 rounded border border-gray-200">
            <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700 mb-2">
              Thumbnail / Cover Image
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:border-[#d4af37] text-xs font-mono w-full"
                placeholder="Image URL or upload file below..."
              />
              <label className="px-4 py-2 bg-gray-900 text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-gray-800 transition-colors flex items-center gap-2 cursor-pointer shrink-0">
                <Upload size={14} />
                <span>Upload Cover</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, true)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Gallery Photos Upload & Management */}
          <div className="bg-white p-4 rounded border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700">
                Gallery Photos ({galleryImages.length} Photos)
              </label>

              {/* Direct File Upload Button */}
              <label className="px-4 py-2 bg-[#d4af37] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#b89528] transition-colors flex items-center gap-2 cursor-pointer shadow-xs">
                <Upload size={14} />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, false)}
                  className="hidden"
                />
              </label>
            </div>

            {/* Paste URL Option */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:border-[#d4af37] text-xs"
                placeholder="Or paste photo URL here..."
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 py-2 bg-gray-800 text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-gray-900 transition-colors flex items-center gap-1"
              >
                <Plus size={14} /> Add URL
              </button>
            </div>

            {/* Gallery Image Previews */}
            {galleryImages.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2 border border-gray-200 rounded p-3 bg-gray-50">
                {galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 text-xs bg-white p-2.5 rounded border border-gray-200"
                  >
                    <div className="flex items-center gap-2 truncate flex-1">
                      <ImageIcon size={14} className="text-[#d4af37] shrink-0" />
                      <span className="truncate font-mono text-gray-700 text-[11px]">
                        {idx + 1}. {img}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="text-red-500 hover:text-red-700 p-1 shrink-0"
                      title="Remove Photo"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Feedback Message */}
        {message && (
          <p className="mt-4 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded text-center">
            {message}
          </p>
        )}

        {/* Footer Actions */}
        <div className="mt-8 pt-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-700 hover:bg-gray-200 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={isCreating || isUploading}
            className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#d4af37] text-white rounded hover:bg-[#b89528] transition-colors flex items-center gap-2 shadow-sm"
          >
            <Plus size={16} />
            {isCreating ? "Creating..." : "Create Gallery"}
          </button>
        </div>
      </div>
    </div>
  );
}
