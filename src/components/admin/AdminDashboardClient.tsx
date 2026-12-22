"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Upload,
  LogOut,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  GripVertical,
  Image as ImageIcon,
  Film,
  Sparkles,
  X,
  Star,
  RotateCcw,
} from "lucide-react";
import { getSizedImageUrl } from "@/lib/imageUtils";
import CoverFocusPicker from "./CoverFocusPicker";
import type { SiteConfig, HeroSlideConfig } from "@/lib/siteConfig";
import type { FilmItem } from "@/components/sections/Films";

export interface AdminAlbum {
  _id: string;
  clientName: string;
  eventName: string;
  slug: string;
  location: string;
  year: string;
  coverImage: string;
  coverFocus: string;
  coverFocusMobile: string;
  status: "published" | "draft";
  description: string;
  createdAt: string;
}

interface AdminPhoto {
  _id: string;
  albumId: string;
  imageUrl: string;
  caption?: string;
  width?: number;
  height?: number;
  sortOrder: number;
}

interface QueueItem {
  id: string;
  file: File;
  progress: number;
  status: "queued" | "uploading" | "done" | "error";
  error?: string;
}

const CATEGORIES = [
  "Wedding",
  "Engagement",
  "Puberty",
  "Pre-Wedding",
  "Outdoor Shoot",
  "Reception",
  "Couple Posing",
  "Maternity",
  "Traditional Events",
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uploadFileWithProgress(
  file: File,
  folder: string,
  onProgress: (pct: number) => void
): Promise<{ imageUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.success) {
          resolve({ imageUrl: data.imageUrl, width: data.width, height: data.height });
        } else {
          reject(new Error(data.error || `Upload failed (${xhr.status})`));
        }
      } catch {
        reject(new Error("Invalid server response"));
      }
    };
    xhr.onerror = () => reject(new Error("Network upload error"));
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    xhr.send(fd);
  });
}

export default function AdminDashboardClient({
  adminEmail,
  initialAlbums,
  initialSiteConfig,
}: {
  adminEmail: string;
  initialAlbums: AdminAlbum[];
  initialSiteConfig: SiteConfig;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"galleries" | "editor" | "hero" | "films">("galleries");
  const [albums, setAlbums] = useState<AdminAlbum[]>(initialAlbums);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminAlbum | null>(null);
  const [saving, setSaving] = useState(false);

  // Gallery editor fields
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [eventName, setEventName] = useState("Wedding");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [location, setLocation] = useState("Chennai, India");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [coverImage, setCoverImage] = useState("");
  const [coverFocus, setCoverFocus] = useState("50% 20%");
  const [coverFocusMobile, setCoverFocusMobile] = useState("50% 18%");
  const [coverUploading, setCoverUploading] = useState(false);

  // Gallery photos & upload queue (50+ drag & drop with progress + retry)
  const [photos, setPhotos] = useState<AdminPhoto[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const dragPhotoIdx = useRef<number | null>(null);

  // Site Config tabs
  const [heroSlides, setHeroSlides] = useState<HeroSlideConfig[]>(
    initialSiteConfig.heroSlides || []
  );
  const [films, setFilms] = useState<FilmItem[]>(initialSiteConfig.films || []);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 5000);
  }, []);

  const handleLogout = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }, [router]);

  // 30-minute inactivity auto-logout
  useEffect(() => {
    let timeoutId = window.setTimeout(() => {
      handleLogout();
    }, 30 * 60 * 1000);

    const reset = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        handleLogout();
      }, 30 * 60 * 1000);
    };

    const events = ["mousemove", "keydown", "touchstart", "scroll"];
    events.forEach((ev) => window.addEventListener(ev, reset, { passive: true }));
    return () => {
      window.clearTimeout(timeoutId);
      events.forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [handleLogout]);

  const refreshAlbums = async () => {
    const res = await fetch("/api/albums");
    const data = await res.json();
    if (data.success && Array.isArray(data.albums)) {
      setAlbums(
        data.albums.map((a: any) => ({
          ...a,
          status: a.status === "draft" ? "draft" : "published",
          coverFocus: a.coverFocus || "50% 20%",
          coverFocusMobile: a.coverFocusMobile || "50% 18%",
          location: a.location || "Chennai, India",
          year: a.year || (a.createdAt ? new Date(a.createdAt).getFullYear().toString() : "2026"),
        }))
      );
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setClientName("");
    setSlug("");
    setSlugEdited(false);
    setEventName("Wedding");
    setYear(String(new Date().getFullYear()));
    setLocation("Chennai, India");
    setDescription("");
    setStatus("published");
    setCoverImage("");
    setCoverFocus("50% 20%");
    setCoverFocusMobile("50% 18%");
    setPhotos([]);
    setQueue([]);
    setTab("editor");
  };

  const openEdit = async (album: AdminAlbum) => {
    setEditingId(album._id);
    setClientName(album.clientName);
    setSlug(album.slug || slugify(album.clientName));
    setSlugEdited(true);
    setEventName(album.eventName);
    setYear(album.year || "2026");
    setLocation(album.location || "Chennai, India");
    setDescription(album.description || "");
    setStatus(album.status === "draft" ? "draft" : "published");
    setCoverImage(album.coverImage);
    setCoverFocus(album.coverFocus || "50% 20%");
    setCoverFocusMobile(album.coverFocusMobile || "50% 18%");
    setQueue([]);
    setTab("editor");

    try {
      const res = await fetch(`/api/albums/${album._id}`);
      const data = await res.json();
      if (data.success) setPhotos(data.photos || []);
    } catch {
      showToast("error", "Failed to load album photos");
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverUploading(true);
    try {
      const uploaded = await uploadFileWithProgress(file, "photography/covers", () => {});
      setCoverImage(uploaded.imageUrl);
      showToast("success", "Cover image uploaded & optimized");
    } catch (err: any) {
      showToast("error", err?.message || "Cover upload failed");
    } finally {
      setCoverUploading(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) {
      showToast("error", "Couple name is required");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        clientName: clientName.trim(),
        slug: slugify(slug || clientName),
        eventName,
        year,
        location,
        description,
        status,
        coverImage,
        coverFocus,
        coverFocusMobile,
      };

      const res = await fetch(editingId ? `/api/albums/${editingId}` : "/api/albums", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast("error", data.error || "Failed to save gallery");
        return;
      }

      await refreshAlbums();
      if (!editingId && data.albumId) {
        setEditingId(data.albumId);
        showToast("success", "Gallery created! You can now drag & drop photos below.");
      } else {
        showToast("success", "Gallery saved & published live");
      }
    } catch {
      showToast("error", "Network error saving gallery");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAlbum = async (album: AdminAlbum) => {
    try {
      const res = await fetch(`/api/albums/${album._id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showToast("error", data.error || "Delete failed");
        return;
      }
      setConfirmDelete(null);
      await refreshAlbums();
      if (editingId === album._id) setTab("galleries");
      showToast("success", `Deleted "${album.clientName}"`);
    } catch {
      showToast("error", "Network error deleting gallery");
    }
  };

  // Multi-file upload queue processor (supports 50+ files cleanly)
  const processSingleQueueItem = async (item: QueueItem, albumId: string) => {
    setQueue((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, status: "uploading", progress: 4, error: undefined } : q))
    );
    try {
      const uploaded = await uploadFileWithProgress(
        item.file,
        `photography/albums/${albumId}`,
        (pct) => {
          setQueue((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, progress: pct } : q))
          );
        }
      );

      const res = await fetch(`/api/albums/${albumId}/photos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photos: [uploaded] }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to attach photo");

      setPhotos((prev) => [...prev, ...(data.photos || [])]);
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: "done", progress: 100 } : q))
      );
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id
            ? { ...q, status: "error", error: err?.message || "Upload failed" }
            : q
        )
      );
    }
  };

  const enqueueFiles = async (fileList: FileList | File[]) => {
    if (!editingId) {
      showToast("error", "Save gallery details first before uploading photos");
      return;
    }

    const validFiles = Array.from(fileList).filter(
      (f) => ["image/jpeg", "image/png", "image/webp"].includes(f.type) && f.size <= 15 * 1024 * 1024
    );
    if (validFiles.length === 0) {
      showToast("error", "Only JPG, PNG, or WebP images under 15MB are accepted");
      return;
    }

    const newItems: QueueItem[] = validFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      progress: 0,
      status: "queued",
    }));

    setQueue((prev) => [...prev, ...newItems]);

    // Controlled concurrency (3 uploads at a time)
    const concurrency = 3;
    let cursor = 0;
    const workers = Array.from({ length: Math.min(concurrency, newItems.length) }, async () => {
      while (cursor < newItems.length) {
        const current = newItems[cursor++];
        await processSingleQueueItem(current, editingId);
      }
    });
    await Promise.all(workers);
    showToast("success", `Finished processing ${newItems.length} photo(s)`);
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!editingId) return;
    const res = await fetch(`/api/albums/${editingId}/photos?photoId=${photoId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (data.success) {
      setPhotos((prev) => prev.filter((p) => p._id !== photoId));
    } else {
      showToast("error", data.error || "Failed to delete photo");
    }
  };

  const handlePhotoDropReorder = async (targetIdx: number) => {
    if (dragPhotoIdx.current === null || dragPhotoIdx.current === targetIdx || !editingId) return;
    const updated = [...photos];
    const [moved] = updated.splice(dragPhotoIdx.current, 1);
    updated.splice(targetIdx, 0, moved);
    dragPhotoIdx.current = null;
    setPhotos(updated);

    await fetch(`/api/albums/${editingId}/photos`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedPhotoIds: updated.map((p) => p._id) }),
    });
  };

  const handleSaveSiteConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heroSlides, films }),
      });
      const data = await res.json();
      if (data.success) showToast("success", "Homepage settings saved live");
      else showToast("error", data.error || "Failed to save settings");
    } catch {
      showToast("error", "Network error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full bg-[#120000]/70 border border-white/15 focus:border-[#ff2a3d] text-white px-4 py-3 outline-none transition-colors text-sm placeholder:text-white/30 min-h-[44px]";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.24em] text-[#e8a98a] font-medium mb-1.5";

  return (
    <div className="min-h-screen bg-[#120000] text-white">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-[#1a0303]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-4">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Image
              src="/brand/icon-w.webp"
              alt="Weddring"
              width={40}
              height={40}
              className="w-9 h-9 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-serif text-lg sm:text-xl text-white truncate">
                Studio Admin
              </h1>
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/45 truncate">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-white/70 hover:text-white min-h-[44px] px-2"
            >
              <ExternalLink size={14} /> View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 border border-white/20 hover:border-[#ff2a3d] text-[10px] uppercase tracking-[0.22em] text-white/85 hover:text-white min-h-[44px] cursor-pointer"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-4 z-50 px-4 py-3 border shadow-2xl text-xs flex items-center gap-2.5 max-w-sm ${
            toast.type === "success"
              ? "bg-[#1a0404] border-emerald-500/50 text-emerald-100"
              : "bg-[#5a0008] border-[#ff2a3d] text-white"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle size={16} className="text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-[#ff2a3d] shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-8 py-8">
        {/* Tabs */}
        <div className="flex items-center gap-5 sm:gap-8 overflow-x-auto border-b border-white/12 mb-8 pb-0.5 [scrollbar-width:none]">
          {[
            { id: "galleries", label: `Galleries (${albums.length})`, icon: ImageIcon },
            { id: "editor", label: editingId ? "Edit Gallery" : "New Gallery", icon: Plus },
            { id: "hero", label: "Hero Slides", icon: Sparkles },
            { id: "films", label: "Wedding Films", icon: Film },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => (t.id === "editor" && !editingId ? openCreate() : setTab(t.id as any))}
                className={`relative shrink-0 inline-flex items-center gap-2 py-3 text-[11px] uppercase tracking-[0.24em] whitespace-nowrap min-h-[44px] cursor-pointer ${
                  active ? "text-white font-medium" : "text-white/50 hover:text-white"
                }`}
              >
                <Icon size={14} strokeWidth={1.4} />
                <span>{t.label}</span>
                {active && (
                  <span
                    className="absolute left-0 right-0 bottom-0 h-[2px]"
                    style={{ background: "linear-gradient(90deg, #E3001B, #FF2A3D)" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: GALLERIES LIST */}
        {tab === "galleries" && (
          <div>
            <div className="flex justify-end mb-6">
              <button type="button" onClick={openCreate} className="btn-luxury-solid cursor-pointer">
                <Plus size={15} />
                <span>Create Gallery</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {albums.map((album) => (
                <div
                  key={album._id}
                  className="bg-[#1a0404] border border-white/10 hover:border-[#e3001b]/50 transition-colors flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-[#120000]">
                      {album.coverImage && (
                        <Image
                          src={getSizedImageUrl(album.coverImage, 900)}
                          alt={album.clientName}
                          fill
                          style={{ objectPosition: album.coverFocus || "50% 20%" }}
                          className="object-cover"
                        />
                      )}
                      <span
                        className={`absolute top-3 left-3 text-[9px] uppercase tracking-[0.24em] px-2.5 py-1 border ${
                          album.status === "draft"
                            ? "bg-black/75 text-amber-300 border-amber-400/40"
                            : "bg-black/75 text-emerald-300 border-emerald-400/40"
                        }`}
                      >
                        {album.status === "draft" ? "Draft" : "Published"}
                      </span>
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] uppercase tracking-[0.24em] text-[#e8a98a] mb-1 tabular-nums">
                        {album.year} &bull; {album.eventName}
                      </p>
                      <h2 className="font-serif text-2xl text-white mb-1">{album.clientName}</h2>
                      <p className="text-[11px] text-white/40 font-mono truncate">
                        /weddings/{album.slug || album._id}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-white/10 flex items-center justify-between gap-2 bg-[#140202]">
                    <Link
                      href={`/weddings/${encodeURIComponent(album.slug || album._id)}`}
                      target="_blank"
                      className="text-[10px] uppercase tracking-[0.22em] text-white/70 hover:text-white inline-flex items-center gap-1.5 min-h-[40px]"
                    >
                      <ExternalLink size={13} /> View Live
                    </Link>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(album)}
                        aria-label={`Edit ${album.clientName}`}
                        className="w-10 h-10 flex items-center justify-center border border-white/15 text-white/80 hover:border-[#ff2a3d] hover:text-white cursor-pointer"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(album)}
                        aria-label={`Delete ${album.clientName}`}
                        className="w-10 h-10 flex items-center justify-center border border-white/15 text-[#ff2a3d] hover:bg-[#5a0008] cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: CREATE / EDIT GALLERY */}
        {tab === "editor" && (
          <div className="space-y-8 max-w-5xl">
            <form
              onSubmit={handleSaveGallery}
              className="bg-[#1a0404] border border-white/12 p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                <h2 className="font-serif text-2xl sm:text-3xl text-white">
                  {editingId ? `Edit: ${clientName}` : "Create New Gallery"}
                </h2>
                <button
                  type="button"
                  onClick={() => setStatus((s) => (s === "published" ? "draft" : "published"))}
                  className={`px-4 py-2 border text-[10px] uppercase tracking-[0.24em] min-h-[40px] cursor-pointer ${
                    status === "published"
                      ? "border-emerald-400/50 text-emerald-300 bg-emerald-500/10"
                      : "border-amber-400/50 text-amber-300 bg-amber-500/10"
                  }`}
                >
                  Status: {status === "published" ? "Published" : "Draft"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>Couple / Client Name *</label>
                  <input
                    required
                    value={clientName}
                    onChange={(e) => {
                      setClientName(e.target.value);
                      if (!slugEdited) setSlug(slugify(e.target.value));
                    }}
                    placeholder="e.g. Poovarasu & Harshini"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>URL Slug</label>
                  <input
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="poovarasu-harshini"
                    className={`${inputClass} font-mono text-xs`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    className={inputClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-[#1a0404]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Year</label>
                  <input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2026"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Chennai, India"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Short Story / Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a brief editorial note about this celebration..."
                  className={inputClass}
                />
              </div>

              {/* Cover Upload & Interactive Focal-Point Crop Picker */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className={labelClass}>Cover / Thumbnail Image</label>
                  <label className="btn-luxury cursor-pointer text-[10px]">
                    {coverUploading ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload size={14} />
                        <span>Upload Cover</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <CoverFocusPicker
                  imageUrl={coverImage}
                  desktopFocus={coverFocus}
                  mobileFocus={coverFocusMobile}
                  onChangeDesktop={setCoverFocus}
                  onChangeMobile={setCoverFocusMobile}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-luxury-solid cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Gallery"}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("galleries")}
                  className="text-[11px] uppercase tracking-[0.22em] text-white/55 hover:text-white min-h-[44px] px-4 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Gallery Photos Upload Queue & Reorder */}
            {editingId && (
              <div className="bg-[#1a0404] border border-white/12 p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-2xl text-white">
                    Gallery Photos ({photos.length})
                  </h3>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-white/45">
                    JPG / PNG / WebP &bull; Max 15MB each
                  </span>
                </div>

                {/* Drag-and-Drop Zone */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files?.length) enqueueFiles(e.dataTransfer.files);
                  }}
                  className={`flex flex-col items-center justify-center gap-3 p-10 border border-dashed transition-colors cursor-pointer text-center ${
                    dragActive
                      ? "border-[#ff2a3d] bg-[#5a0008]/25"
                      : "border-white/25 hover:border-[#e3001b] bg-[#120000]/45"
                  }`}
                >
                  <Upload size={26} strokeWidth={1.3} className="text-[#ff2a3d]" />
                  <p className="text-sm text-white/85">
                    Drag &amp; drop up to 50+ photos here, or click to browse
                  </p>
                  <p className="text-[11px] text-white/45">
                    Auto-oriented, EXIF GPS stripped, WebP optimized &amp; measured server-side
                  </p>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      if (e.target.files?.length) enqueueFiles(e.target.files);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>

                {/* Active Queue */}
                {queue.length > 0 && (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {queue.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-4 bg-[#120000]/70 border border-white/10 px-4 py-2.5 text-xs"
                      >
                        <span className="truncate flex-1 text-white/80">{q.file.name}</span>
                        <div className="w-28 h-1.5 bg-white/10 overflow-hidden shrink-0">
                          <div
                            className={`h-full transition-all ${
                              q.status === "error"
                                ? "bg-[#ff2a3d]"
                                : q.status === "done"
                                ? "bg-emerald-400"
                                : "bg-[#e3001b]"
                            }`}
                            style={{ width: `${q.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] uppercase tracking-wider w-14 text-right tabular-nums text-white/60">
                          {q.status === "error" ? (
                            <button
                              type="button"
                              onClick={() => processSingleQueueItem(q, editingId)}
                              className="text-[#ff2a3d] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw size={12} /> Retry
                            </button>
                          ) : (
                            `${q.progress}%`
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Existing Photos (drag to reorder, set as cover, delete) */}
                {photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {photos.map((p, idx) => (
                      <div
                        key={p._id}
                        draggable
                        onDragStart={() => {
                          dragPhotoIdx.current = idx;
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handlePhotoDropReorder(idx)}
                        className="group relative bg-[#120000] border border-white/10 overflow-hidden cursor-grab active:cursor-grabbing"
                      >
                        <div className="relative aspect-[4/5]">
                          <Image
                            src={getSizedImageUrl(p.imageUrl, 900)}
                            alt={`Gallery photo ${idx + 1}`}
                            fill
                            className="object-cover"
                          />
                          <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 text-[10px] text-white/80 inline-flex items-center gap-1">
                            <GripVertical size={12} /> #{idx + 1}
                          </div>
                        </div>
                        <div className="p-2 flex items-center justify-between gap-2 bg-[#160202]">
                          <button
                            type="button"
                            onClick={() => {
                              setCoverImage(p.imageUrl);
                              showToast("success", "Cover updated — click Save Changes to apply");
                            }}
                            className="text-[9px] uppercase tracking-[0.18em] text-[#e8a98a] hover:text-white inline-flex items-center gap-1 min-h-[36px] cursor-pointer"
                          >
                            <Star size={12} /> Set Cover
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(p._id)}
                            aria-label={`Delete photo ${idx + 1}`}
                            className="w-8 h-8 flex items-center justify-center text-[#ff2a3d] hover:bg-[#5a0008] cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: HERO SLIDES */}
        {tab === "hero" && (
          <div className="bg-[#1a0404] border border-white/12 p-6 sm:p-8 max-w-4xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-white">Homepage Hero Slides</h2>
              <button
                type="button"
                onClick={() =>
                  setHeroSlides((prev) => [
                    ...prev,
                    { src: "", alt: "", caption: "", objectPosition: "50% 22%" },
                  ])
                }
                className="btn-luxury cursor-pointer text-[10px]"
              >
                <Plus size={14} /> Add Slide
              </button>
            </div>
            <p className="text-xs text-white/55">
              Leave empty to use the studio&apos;s default optimized hero images.
            </p>
            <div className="space-y-4">
              {heroSlides.map((s, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 bg-[#120000]/60 border border-white/10">
                  <input
                    className={`${inputClass} sm:col-span-5`}
                    placeholder="Image URL (/images/... or Cloudinary)"
                    value={s.src}
                    onChange={(e) =>
                      setHeroSlides((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, src: e.target.value } : x))
                      )
                    }
                  />
                  <input
                    className={`${inputClass} sm:col-span-3`}
                    placeholder="Alt text"
                    value={s.alt}
                    onChange={(e) =>
                      setHeroSlides((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, alt: e.target.value } : x))
                      )
                    }
                  />
                  <input
                    className={`${inputClass} sm:col-span-2`}
                    placeholder="50% 22%"
                    value={s.objectPosition}
                    onChange={(e) =>
                      setHeroSlides((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, objectPosition: e.target.value } : x
                        )
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setHeroSlides((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-2 border border-white/15 text-[#ff2a3d] hover:bg-[#5a0008] min-h-[44px] cursor-pointer text-xs uppercase tracking-wider"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveSiteConfig}
              disabled={saving}
              className="btn-luxury-solid cursor-pointer"
            >
              {saving ? "Saving..." : "Save Hero Slides"}
            </button>
          </div>
        )}

        {/* TAB 4: WEDDING FILMS */}
        {tab === "films" && (
          <div className="bg-[#1a0404] border border-white/12 p-6 sm:p-8 max-w-4xl space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-white">Wedding Films</h2>
              <button
                type="button"
                onClick={() =>
                  setFilms((prev) => [
                    ...prev,
                    {
                      id: `film-${Date.now()}`,
                      label: "Wedding Film",
                      title: "",
                      videoUrl: "",
                      poster: "/images/optimized/hero-ceremony.webp",
                      posterAlt: "Wedding film preview",
                    },
                  ])
                }
                className="btn-luxury cursor-pointer text-[10px]"
              >
                <Plus size={14} /> Add Film
              </button>
            </div>
            <p className="text-xs text-white/55">
              Supports YouTube, Vimeo, or direct Cloudinary MP4 links. Leave empty to use defaults.
            </p>
            <div className="space-y-4">
              {films.map((f, idx) => (
                <div key={f.id} className="space-y-3 p-4 bg-[#120000]/60 border border-white/10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputClass}
                      placeholder="Film Title"
                      value={f.title}
                      onChange={(e) =>
                        setFilms((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                        )
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Label (e.g. Outdoor Shoot)"
                      value={f.label}
                      onChange={(e) =>
                        setFilms((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x))
                        )
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputClass}
                      placeholder="YouTube / Vimeo / MP4 URL"
                      value={f.videoUrl}
                      onChange={(e) =>
                        setFilms((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, videoUrl: e.target.value } : x))
                        )
                      }
                    />
                    <input
                      className={inputClass}
                      placeholder="Poster Image URL"
                      value={f.poster}
                      onChange={(e) =>
                        setFilms((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, poster: e.target.value } : x))
                        )
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setFilms((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[10px] uppercase tracking-[0.22em] text-[#ff2a3d] hover:text-white cursor-pointer"
                  >
                    Remove Film
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSaveSiteConfig}
              disabled={saving}
              className="btn-luxury-solid cursor-pointer"
            >
              {saving ? "Saving..." : "Save Films"}
            </button>
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a0404] border border-white/15 p-8 max-w-md w-full space-y-5 text-center">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              aria-label="Cancel delete"
              className="absolute top-3 right-3 text-white/50 hover:text-white cursor-pointer"
            >
              <X size={18} />
            </button>
            <h3 className="font-serif text-2xl text-white">Delete Gallery?</h3>
            <p className="text-sm text-white/65">
              This will permanently remove <strong>{confirmDelete.clientName}</strong> and all its linked photos.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="btn-luxury flex-1 cursor-pointer"
              >
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteAlbum(confirmDelete)}
                className="btn-luxury-solid flex-1 cursor-pointer"
              >
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
