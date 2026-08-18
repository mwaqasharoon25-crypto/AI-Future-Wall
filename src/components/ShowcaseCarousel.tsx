/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Edit3, Upload, Image as ImageIcon, RotateCcw, Check, X, Camera, RefreshCw, Link as LinkIcon, Loader2, Maximize2, Download, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { compressImageFile } from '../utils/imageCompressor';
import { getPersistentItem, setPersistentItem, removePersistentItem } from '../utils/persistentStorage';

export interface ShowcaseItem {
  id: string;
  name: string;
  career: string;
  year: number;
  workplace: string;
  superpower: string;
  imageUrl: string;
  defaultImageUrl: string;
}

const DEFAULT_SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "showcase-1",
    name: "Ayesha",
    career: "Lead AI & Data Engineer",
    year: 2032,
    workplace: "Riphah AI Innovation Center",
    superpower: "Deconstructing complex neural telemetry.",
    imageUrl: "/images/ayesha.jpg",
    defaultImageUrl: "/images/ayesha.jpg"
  },
  {
    id: "showcase-2",
    name: "Doctor Ali",
    career: "Senior Physical Therapist (DPT)",
    year: 2031,
    workplace: "Riphah Rehab Medical Complex",
    superpower: "Precision neuromuscular rehabilitation.",
    imageUrl: "/images/doctor_ali.jpg",
    defaultImageUrl: "/images/doctor_ali.jpg"
  },
  {
    id: "showcase-3",
    name: "Ahmad",
    career: "Financial Executive & Analyst",
    year: 2033,
    workplace: "RSBM Corporate Leadership Hub",
    superpower: "Structuring venture capital growth.",
    imageUrl: "/images/ahmad.jpg",
    defaultImageUrl: "/images/ahmad.jpg"
  },
  {
    id: "showcase-4",
    name: "Arsalan",
    career: "Cyber Security Lead & Specialist",
    year: 2032,
    workplace: "Riphah Cyber Threat Lab",
    superpower: "Real-time zero-day exploit neutralization.",
    imageUrl: "/images/arsalan.jpg",
    defaultImageUrl: "/images/arsalan.jpg"
  }
];

const PRESET_IMAGES = [
  { label: "Ayesha (AI Engineer)", url: "/images/ayesha.jpg" },
  { label: "Doctor Ali (Physical Therapist)", url: "/images/doctor_ali.jpg" },
  { label: "Ahmad (Financial Executive)", url: "/images/ahmad.jpg" },
  { label: "Arsalan (Cyber Security)", url: "/images/arsalan.jpg" },
  { label: "Sir Hamza (Admissions Counselor)", url: "/images/sir_hamza.jpg" },
];

const LOCAL_STORAGE_KEY = 'riphah_showcase_items_v3';

export interface ShowcaseCarouselProps {
  isAdmin?: boolean;
}

export default function ShowcaseCarousel({ isAdmin = false }: ShowcaseCarouselProps) {
  const [items, setItems] = useState<ShowcaseItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 4) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to parse saved showcase items", e);
    }
    return DEFAULT_SHOWCASE_ITEMS;
  });

  const [editingItem, setEditingItem] = useState<ShowcaseItem | null>(null);
  const [viewingFullItem, setViewingFullItem] = useState<ShowcaseItem | null>(null);
  const [previewImage, setPreviewImage] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'upload' | 'preset' | 'url'>('upload');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Form states for editing item
  const [formName, setFormName] = useState<string>('');
  const [formCareer, setFormCareer] = useState<string>('');
  const [formYear, setFormYear] = useState<number>(2032);
  const [formWorkplace, setFormWorkplace] = useState<string>('');
  const [formSuperpower, setFormSuperpower] = useState<string>('');

  const [isCompressing, setIsCompressing] = useState<boolean>(false);

  // Load saved items from IndexedDB or localStorage
  useEffect(() => {
    let isMounted = true;
    getPersistentItem<ShowcaseItem[]>(LOCAL_STORAGE_KEY).then((saved) => {
      if (isMounted && saved && Array.isArray(saved) && saved.length === 4) {
        setItems(saved);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync state to persistent storage (IndexedDB + localStorage) whenever items change
  useEffect(() => {
    setPersistentItem(LOCAL_STORAGE_KEY, items).catch((e) => {
      console.warn("Error saving showcase items to persistent storage:", e);
    });
  }, [items]);

  const handleOpenEdit = (item: ShowcaseItem) => {
    setEditingItem(item);
    setPreviewImage(item.imageUrl);
    setImageUrlInput(item.imageUrl.startsWith('data:') ? '' : item.imageUrl);
    setFormName(item.name);
    setFormCareer(item.career);
    setFormYear(item.year);
    setFormWorkplace(item.workplace);
    setFormSuperpower(item.superpower);
    setActiveTab('upload');
  };

  const handleCloseEdit = () => {
    setEditingItem(null);
  };

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Please upload a valid image file (PNG, JPG, WEBP, etc.).");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      alert("File size is too large. Please select an image under 12MB.");
      return;
    }

    setIsCompressing(true);
    try {
      const compressedDataUrl = await compressImageFile(file, 600, 0.82);
      setPreviewImage(compressedDataUrl);
    } catch (err) {
      console.error("Failed to compress image, using fallback", err);
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          setPreviewImage(result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleApplyUrl = () => {
    if (imageUrlInput.trim()) {
      setPreviewImage(imageUrlInput.trim());
    }
  };

  const handleSave = () => {
    if (!editingItem) return;

    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === editingItem.id) {
          return {
            ...item,
            name: formName.trim() || item.name,
            career: formCareer.trim() || item.career,
            year: formYear || item.year,
            workplace: formWorkplace.trim() || item.workplace,
            superpower: formSuperpower.trim() || item.superpower,
            imageUrl: previewImage || item.imageUrl
          };
        }
        return item;
      })
    );

    handleCloseEdit();
  };

  const handleResetItemToDefault = () => {
    if (!editingItem) return;
    setPreviewImage(editingItem.defaultImageUrl);
    setImageUrlInput(editingItem.defaultImageUrl);
  };

  const handleResetAllShowcases = () => {
    if (confirm("Reset all Inspirational Showcases back to the original PDF built-in images?")) {
      setItems(DEFAULT_SHOWCASE_ITEMS);
      removePersistentItem(LOCAL_STORAGE_KEY).catch(console.warn);
    }
  };

  return (
    <div id="showcase-carousel-root" className="w-full">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-2">
        <div className="text-center sm:text-left">
          <h3 className="text-xs font-bold text-blue-400 font-mono tracking-wider uppercase flex items-center justify-center sm:justify-start gap-1.5">
            <Sparkles size={13} className="text-blue-400 animate-pulse" />
            Inspirational Showcases
          </h3>
          <p className="text-slate-400 text-xs mt-1">
            Explore future alumni coordinates from Riphah programs.
            {isAdmin && <span className="text-blue-300 font-medium ml-1">Hover card &amp; click Edit Image to customize.</span>}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleResetAllShowcases}
            title="Reset all showcases to default PDF images"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400 hover:text-slate-200 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/10 transition cursor-pointer"
          >
            <RefreshCw size={12} />
            Reset All
          </button>
        )}
      </div>

      {/* 4 Cards Showcase Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="group relative bg-[#0a0c14] border border-white/10 rounded-2xl overflow-hidden p-3 hover:border-blue-500/40 transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-xl hover:shadow-blue-500/10"
          >
            {/* Image Container - Aspect 3:4 Vertical Portrait */}
            <div 
              onClick={() => setViewingFullItem(item)}
              className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-900 border border-white/10 group cursor-pointer"
              title="Click to view full uncropped photo"
            >
              <img
                src={item.imageUrl}
                alt={item.career}
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  // Fallback to default PDF image if custom image fails
                  const target = e.currentTarget;
                  if (target.src !== item.defaultImageUrl) {
                    target.src = item.defaultImageUrl;
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020408] via-transparent to-transparent pointer-events-none"></div>

              {/* Year Floating Badge */}
              <div className="absolute top-2.5 left-2.5 bg-[#020408]/85 backdrop-blur-md px-2 py-0.5 rounded text-[9px] font-mono text-blue-400 font-bold border border-blue-900/40 shadow-sm">
                YEAR {item.year}
              </div>

              {/* Expand Full Photo Badge (Hover) */}
              <div className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg text-[9px] font-mono text-slate-300 opacity-80 group-hover:opacity-100 transition flex items-center gap-1 border border-white/10">
                <Maximize2 size={10} className="text-blue-400" />
                <span>FULL VIEW</span>
              </div>

              {/* Edit Image Action Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEdit(item);
                }}
                id={`edit-showcase-btn-${item.id}`}
                className="absolute top-2.5 right-2.5 bg-blue-600/95 hover:bg-blue-500 text-white p-1.5 rounded-lg shadow-lg border border-blue-400/40 backdrop-blur-md opacity-90 group-hover:opacity-100 group-hover:scale-110 transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold px-2.5 z-10"
                title="Edit or Replace Photo"
              >
                <Edit3 size={12} />
                <span>Edit Photo</span>
              </button>
            </div>

            {/* Item Info details */}
            <div className="mt-3 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h4 
                    onClick={() => setViewingFullItem(item)}
                    className="text-xs font-bold text-slate-100 truncate cursor-pointer hover:text-blue-400 transition"
                  >
                    {item.name}
                  </h4>
                  <button
                    onClick={() => handleOpenEdit(item)}
                    className="text-slate-400 hover:text-blue-400 p-1 rounded transition"
                    title="Edit card details"
                  >
                    <Edit3 size={12} />
                  </button>
                </div>
                <p className="text-[11px] text-blue-400 font-semibold truncate mt-0.5 leading-snug">
                  {item.career}
                </p>
                <p className="text-[9px] text-slate-400 font-mono truncate mt-0.5">
                  @{item.workplace}
                </p>
              </div>

              {/* Unique Superpower */}
              <div className="mt-2.5 pt-2 border-t border-white/10 text-left">
                <span className="text-[8px] font-bold text-slate-400 font-mono uppercase tracking-wider block">
                  ★ SUPERPOWER
                </span>
                <p className="text-[10px] text-slate-300 leading-snug italic truncate">
                  "{item.superpower}"
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* EDIT SHOWCASE MODAL */}
      <AnimatePresence>
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg bg-[#0d111c] border border-white/15 rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#070a12]">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400">
                    <Camera size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Edit Showcase Image ({editingItem.name})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Upload a new photo, select a preset, or specify an Image URL
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCloseEdit}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5">
                {/* Image Preview & Current Selection */}
                <div className="flex items-center gap-4 bg-slate-900/80 p-3 rounded-xl border border-white/10">
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-blue-500/40 shrink-0 bg-slate-950">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = editingItem.defaultImageUrl;
                      }}
                    />
                  </div>

                  <div className="flex-1 space-y-1.5 text-xs">
                    <div className="font-bold text-slate-200">Current Preview</div>
                    <div className="text-[11px] text-slate-400 line-clamp-2 break-all font-mono bg-black/40 p-1.5 rounded border border-white/5">
                      {previewImage.startsWith('data:') ? 'Custom Uploaded Data Image' : previewImage}
                    </div>

                    <div className="pt-1 flex gap-2">
                      <button
                        type="button"
                        onClick={handleResetItemToDefault}
                        className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 font-medium"
                      >
                        <RotateCcw size={12} />
                        Reset to PDF Photo
                      </button>
                    </div>
                  </div>
                </div>

                {/* Source Selection Tabs */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Image Source:
                  </label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 rounded-xl border border-white/10">
                    <button
                      type="button"
                      onClick={() => setActiveTab('upload')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                        activeTab === 'upload'
                          ? 'bg-blue-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <Upload size={14} />
                      Upload File
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('preset')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                        activeTab === 'preset'
                          ? 'bg-blue-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <ImageIcon size={14} />
                      Presets
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('url')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                        activeTab === 'url'
                          ? 'bg-blue-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <LinkIcon size={14} />
                      Image URL
                    </button>
                  </div>
                </div>

                {/* Tab Content: Upload File */}
                {activeTab === 'upload' && (
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                        dragActive
                          ? 'border-blue-400 bg-blue-500/10'
                          : 'border-white/20 hover:border-blue-400/60 bg-white/5 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="p-3 bg-blue-600/20 rounded-full text-blue-400">
                        <Upload size={24} />
                      </div>
                      <div className="text-xs font-bold text-slate-200">
                        Click to select an image file or drag &amp; drop here
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Supports PNG, JPG, WEBP, GIF (Max 8MB)
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab Content: Presets */}
                {activeTab === 'preset' && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">Select one of the built-in PDF high-resolution portraits:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {PRESET_IMAGES.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPreviewImage(preset.url)}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border transition text-left ${
                            previewImage === preset.url
                              ? 'border-blue-500 bg-blue-500/20 text-white'
                              : 'border-white/10 hover:border-white/30 bg-white/5 text-slate-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-10 h-10 rounded-lg object-cover border border-white/10"
                          />
                          <span className="text-xs font-semibold leading-tight">
                            {preset.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab Content: Image URL */}
                {activeTab === 'url' && (
                  <div className="space-y-2">
                    <label className="block text-xs text-slate-400">Enter direct image URL:</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-1 bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleApplyUrl}
                        className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
                      >
                        Apply URL
                      </button>
                    </div>
                  </div>
                )}

                {/* Card Details Optional Editor */}
                <div className="pt-3 border-t border-white/10 space-y-3">
                  <div className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                    Showcase Details
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Name</label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Graduation Year</label>
                      <input
                        type="number"
                        value={formYear}
                        onChange={(e) => setFormYear(Number(e.target.value))}
                        className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Career Title</label>
                      <input
                        type="text"
                        value={formCareer}
                        onChange={(e) => setFormCareer(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Workplace / Institution</label>
                      <input
                        type="text"
                        value={formWorkplace}
                        onChange={(e) => setFormWorkplace(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Superpower Quote</label>
                      <input
                        type="text"
                        value={formSuperpower}
                        onChange={(e) => setFormSuperpower(e.target.value)}
                        className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-slate-200 focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-[#070a12]">
                <button
                  type="button"
                  onClick={handleCloseEdit}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-blue-600/20 transition cursor-pointer"
                >
                  <Check size={14} />
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FULL UNCROPPED IMAGE LIGHTBOX MODAL */}
      <AnimatePresence>
        {viewingFullItem && (
          <div 
            onClick={() => setViewingFullItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full bg-[#0a0c14] border border-blue-500/30 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#070a12]">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/50 border border-blue-800/40 px-2.5 py-1 rounded-full uppercase tracking-widest">
                    VERIFIED PORTRAIT • YEAR {viewingFullItem.year}
                  </span>
                </div>
                <button
                  onClick={() => setViewingFullItem(null)}
                  className="p-1.5 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition cursor-pointer"
                  title="Close Full Image Viewer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Full Image Display Container (Uncropped, aspect-auto / object-contain) */}
              <div className="relative w-full bg-[#020408] flex items-center justify-center p-4 min-h-[350px] max-h-[65vh]">
                <img
                  src={viewingFullItem.imageUrl}
                  alt={viewingFullItem.name}
                  className="max-h-[60vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl border border-white/10"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Info Footer */}
              <div className="p-6 bg-[#070a12] border-t border-white/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                      <span>{viewingFullItem.name}</span>
                      <span className="text-xs font-mono font-normal text-blue-400 border border-blue-900/50 px-2 py-0.5 rounded bg-blue-950/30">
                        Class of {viewingFullItem.year}
                      </span>
                    </h3>
                    <p className="text-xs font-semibold text-blue-400 mt-0.5">
                      {viewingFullItem.career} <span className="text-slate-400 font-normal">@{viewingFullItem.workplace}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const itemToEdit = viewingFullItem;
                        setViewingFullItem(null);
                        handleOpenEdit(itemToEdit);
                      }}
                      className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/30 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer"
                    >
                      <Edit3 size={13} />
                      <span>Edit Photo</span>
                    </button>

                    <a
                      href={viewingFullItem.imageUrl}
                      download={`${viewingFullItem.name.toLowerCase()}_riphah_future_portrait.jpg`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer"
                    >
                      <Download size={13} />
                      <span>Download</span>
                    </a>
                  </div>
                </div>

                <div className="bg-black/40 p-3 rounded-xl border border-white/5 text-xs text-slate-300 italic">
                  <span className="text-[9px] font-mono font-bold text-slate-400 block not-italic uppercase tracking-wider mb-0.5">
                    ★ SUPERPOWER STATEMENT
                  </span>
                  "{viewingFullItem.superpower}"
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
