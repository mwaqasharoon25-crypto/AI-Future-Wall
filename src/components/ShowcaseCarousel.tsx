/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Maximize2, Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface ShowcaseItem {
  id: string;
  name: string;
  career: string;
  year: number;
  workplace: string;
  superpower: string;
  imageUrl: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "showcase-1",
    name: "Ayesha",
    career: "Lead AI & Data Engineer",
    year: 2032,
    workplace: "Riphah AI Innovation Center",
    superpower: "Deconstructing complex neural telemetry.",
    imageUrl: "/images/ayesha.svg"
  },
  {
    id: "showcase-2",
    name: "Doctor Ali",
    career: "Senior Physical Therapist (DPT)",
    year: 2031,
    workplace: "Riphah Rehab Medical Complex",
    superpower: "Precision neuromuscular rehabilitation.",
    imageUrl: "/images/doctor_ali.svg"
  },
  {
    id: "showcase-3",
    name: "Ahmad",
    career: "Financial Executive & Analyst",
    year: 2033,
    workplace: "RSBM Corporate Leadership Hub",
    superpower: "Structuring venture capital growth.",
    imageUrl: "/images/ahmad.svg"
  },
  {
    id: "showcase-4",
    name: "Arsalan",
    career: "Cyber Security Lead & Specialist",
    year: 2032,
    workplace: "Riphah Cyber Threat Lab",
    superpower: "Real-time zero-day exploit neutralization.",
    imageUrl: "/images/arsalan.svg"
  }
];

export default function ShowcaseCarousel() {
  const [viewingFullItem, setViewingFullItem] = useState<ShowcaseItem | null>(null);

  return (
    <div id="showcase-carousel-root" className="w-full">
      <div className="text-center sm:text-left mb-6">
        <h3 className="text-xs font-bold text-blue-400 font-mono tracking-wider uppercase flex items-center justify-center sm:justify-start gap-1.5">
          <Sparkles size={13} className="text-blue-400 animate-pulse" />
          Inspirational Showcases
        </h3>
        <p className="text-slate-400 text-xs mt-1">
          Explore future alumni coordinates from Riphah programs.
        </p>
      </div>

      {/* 4 Cards Showcase Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {SHOWCASE_ITEMS.map((item) => (
          <div
            key={item.id}
            className="group relative bg-[#0a0c14] border border-white/10 rounded-2xl overflow-hidden p-3 hover:border-blue-500/40 transition-all duration-300 flex flex-col hover:-translate-y-1 shadow-xl hover:shadow-blue-500/10"
          >
            {/* Image Container - Aspect 3:4 Vertical Portrait */}
            <div
              onClick={() => setViewingFullItem(item)}
              className="relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-900 border border-white/10 group cursor-pointer"
              title="Click to view full photo"
            >
              <img
                src={item.imageUrl}
                alt={item.career}
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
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
            </div>

            {/* Item Info details */}
            <div className="mt-3 flex-1 flex flex-col justify-between">
              <div>
                <h4
                  onClick={() => setViewingFullItem(item)}
                  className="text-xs font-bold text-slate-100 truncate cursor-pointer hover:text-blue-400 transition"
                >
                  {item.name}
                </h4>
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

                  <a
                    href={viewingFullItem.imageUrl}
                    download={`${viewingFullItem.name.toLowerCase()}_riphah_future_portrait.svg`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 px-3 py-2 rounded-xl text-xs font-mono transition cursor-pointer"
                  >
                    <Download size={13} />
                    <span>Download</span>
                  </a>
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
