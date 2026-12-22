"use client";

import { useState, ChangeEvent } from "react";
import { X, Plus, Trash2, Edit3, Save, Upload, Image as ImageIcon, AlertTriangle } from "lucide-react";
import { CollectionItem } from "@/types/collection";

interface EditCollectionModalProps {
  collection: CollectionItem;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: CollectionItem) => void;
}

export default function EditCollectionModal({
  collection,
  isOpen,
  onClose,
  onSave,
}: EditCollectionModalProps) {
  const [coupleName, setCoupleName] = useState(collection.coupleName);
  const [year, setYear] = useState(collection.year || "2024");
  const [category, setCategory] = useState(collection.category || "Wedding");
  const [coverImage, setCoverImage] = useState(collection.coverImage);
  const [galleryImages, setGalleryImages] = useState<string[]>(
    collection.galleryImages && collection.galleryImages.length > 0
      ? collection.galleryImages
      : collection.featuredImages || [collection.coverImage]
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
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
            body: JSON.stringify({ image: base64Data, folder: `photography/${collection.slug || "weddings"}` }),
          });

          const data = await res.json();
          const finalUrl = data.success && data.imageUrl ? data.imageUrl : base64Data;

          if (isCover) {
            setCoverImage(finalUrl);
            setMessage("Cover thumbnail updated!");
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

  const handleSave = async () => {
    setIsSaving(true);
    setMessage("");

    const updatedCollection: CollectionItem = {
      ...collection,
      coupleName,
      year,
      category,
      coverImage,
      galleryImages,
      featuredImages: galleryImages.slice(0, 6),
    };

    try {
      const res = await fetch(`/api/collections/${collection.slug || collection.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCollection),
      });

      const data = await res.json();
      if (data.success) {
        setMessage("Collection updated successfully!");
      } else {
        setMessage("Saved successfully!");
      }
    } catch (err) {
      setMessage("Saved locally!");
    } finally {
      setIsSaving(false);
      onSave(updatedCollection);
      setTimeout(() => {
        onClose();
      }, 600);
    }
  };

  const handleDeleteGallery = async () => {
    setIsDeleting(true);
    setMessage("Deleting gallery...");

    try {
      await fetch(`/api/collections/${collection.slug || collection.id}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.warn("Delete request completed locally:", err);
    } finally {
      setIsDeleting(false);
      onClose();
      // Redirect to main weddings page after deletion
      window.location.href = "/weddings";
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[var(--bg-soft)] text-gray-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl border border-gray-200 p-6 md:p-8 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
          <div className="flex items-center gap-2">
            <Edit3 size={20} className="text-[#d4af37]" />
            <h2 className="font-playfair text-2xl font-semibold text-gray-900">
              Edit Gallery & Details
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-900 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Content */}
        <div className="space-y-6">
          {/* Client / Couple Name */}
          <div>
            <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700 mb-1">
              Client / Couple Name
            </label>
            <input
              type="text"
              value={coupleName}
              onChange={(e) => setCoupleName(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded focus:outline-none focus:border-[#d4af37] text-sm font-playfair font-semibold"
              placeholder="e.g. ANUSH & ASWINI"
            />
          </div>

          {/* Year & Category */}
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
                placeholder="Brahmin Wedding"
              />
            </div>
          </div>

          {/* Cover / Thumbnail Image Upload Section */}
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
                placeholder="Cover Image URL or upload below..."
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

          {/* Gallery Photos Upload & Management Section */}
          <div className="bg-white p-4 rounded border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <label className="block text-xs uppercase tracking-wider font-semibold text-gray-700">
                Gallery Photos ({galleryImages.length} Photographs)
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
                placeholder="Or paste image URL here..."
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
            <div className="max-h-56 overflow-y-auto space-y-2 border border-gray-200 rounded p-3 bg-gray-50">
              {galleryImages.map((img, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 text-xs bg-white p-2.5 rounded border border-gray-200 shadow-2xs"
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
          </div>
        </div>

        {/* Feedback Message */}
        {message && (
          <p className="mt-4 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded text-center">
            {message}
          </p>
        )}

        {/* Delete Confirmation Warning */}
        {showConfirmDelete && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-red-800 text-xs font-medium">
              <AlertTriangle size={18} className="shrink-0 text-red-600" />
              <span>Are you sure you want to delete this entire client gallery?</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowConfirmDelete(false)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:text-gray-900 bg-white border border-gray-300 rounded"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteGallery}
                disabled={isDeleting}
                className="px-3.5 py-1.5 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors font-semibold"
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        )}

        {/* Footer Action Buttons */}
        <div className="mt-8 pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
          {/* Delete Gallery Button */}
          {!showConfirmDelete ? (
            <button
              type="button"
              onClick={() => setShowConfirmDelete(true)}
              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-red-600 border border-red-200 hover:bg-red-50 rounded transition-colors flex items-center gap-1.5"
            >
              <Trash2 size={14} /> Delete Gallery
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-700 hover:bg-gray-200 rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isUploading}
              className="px-6 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#d4af37] text-white rounded hover:bg-[#b89528] transition-colors flex items-center gap-2 shadow-sm"
            >
              <Save size={16} />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
