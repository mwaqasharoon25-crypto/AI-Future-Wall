/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FutureProfile, CAREER_FALLBACK_IMAGES } from '../types';
import { Download, MessageSquare, Award, Compass, Zap, BookOpen, Sparkles, RefreshCw, Star, User, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface FutureProfileCardProps {
  profile: FutureProfile;
  rawPhoto: string | null;
  onStartChat: () => void;
  onReset: () => void;
}

export default function FutureProfileCard({ profile, rawPhoto, onStartChat, onReset }: FutureProfileCardProps) {
  const [useRawPhotoBadge, setUseRawPhotoBadge] = useState<boolean>(!profile.isCustomImage);
  const [costumeScale, setCostumeScale] = useState<number>(1.0);
  const [costumeX, setCostumeX] = useState<number>(0);
  const [costumeY, setCostumeY] = useState<number>(0);

  // Fallback high-resolution Unsplash image for the career
  const getFallbackCareerImage = (): string => {
    return CAREER_FALLBACK_IMAGES[profile.career] || CAREER_FALLBACK_IMAGES["default"];
  };

  // Beautiful Solid-Filled, Full-Width Professional Costume Overlays representing different professions
  const renderDoctorOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_25px_rgba(255,255,255,0.4)]" viewBox="0 0 400 400">
      {/* Solid white doctor coat covering the entire bottom part */}
      <path d="M 0 250 C 0 210, 110 210, 150 210 L 250 210 C 290 210, 400 210, 400 250 L 400 400 L 0 400 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
      
      {/* Shirt collar under coat */}
      <path d="M 150 210 L 200 260 L 250 210 Z" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1.5" />
      <line x1="200" y1="210" x2="200" y2="260" stroke="#94a3b8" strokeWidth="2" />
      
      {/* Dark professional necktie */}
      <path d="M 190 215 L 210 215 L 215 265 L 200 280 L 185 265 Z" fill="#0f172a" />

      {/* Lab coat shadows/folds */}
      <path d="M 0 250 L 150 210 M 400 250 L 250 210" stroke="#cbd5e1" strokeWidth="2.5" />

      {/* White Coat Lapels */}
      <path d="M 150 210 L 120 260 L 180 330 L 120 400" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" strokeLinejoin="round" />
      <path d="M 250 210 L 280 260 L 220 330 L 280 400" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" strokeLinejoin="round" />

      {/* Realistic Stethoscope around neck */}
      <path d="M 158 200 Q 125 250, 165 300" fill="none" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
      <path d="M 158 200 Q 125 250, 165 300" fill="none" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
      
      <path d="M 242 200 Q 275 250, 235 300" fill="none" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
      <path d="M 242 200 Q 275 250, 235 300" fill="none" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
      
      <path d="M 235 300 Q 220 325, 200 330" fill="none" stroke="#1e293b" strokeWidth="6" />
      <path d="M 235 300 Q 220 325, 200 330" fill="none" stroke="#06b6d4" strokeWidth="2.5" />
      
      <circle cx="200" cy="336" r="15" fill="#475569" stroke="#1e293b" strokeWidth="3" />
      <circle cx="200" cy="336" r="11" fill="#f1f5f9" stroke="#06b6d4" strokeWidth="2" />
      <circle cx="200" cy="336" r="4" fill="#06b6d4" />

      {/* Left Pocket with medical emblem */}
      <path d="M 35 310 L 95 310 L 95 385 L 35 385 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="52" y="330" width="26" height="26" rx="4" fill="#ef4444" />
      <path d="M 65 335 L 65 351 M 57 343 L 73 343" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />

      {/* Right Pocket with pens */}
      <path d="M 305 310 L 365 310 L 365 385 L 305 385 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="320" y="295" width="8" height="24" rx="2" fill="#0f172a" />
      <circle cx="324" cy="292" r="5" fill="#2563eb" />
      <rect x="335" y="300" width="6" height="20" rx="1.5" fill="#475569" />
    </svg>
  );

  const renderTechOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_0_25px_rgba(59,130,246,0.5)]" viewBox="0 0 400 400">
      {/* Cyber Visor target glasses */}
      <path d="M 90 130 L 310 130 L 295 175 L 105 175 Z" fill="rgba(37, 99, 235, 0.35)" stroke="#3b82f6" strokeWidth="4" strokeLinejoin="round" />
      <line x1="120" y1="152" x2="280" y2="152" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="6 4" />
      <circle cx="200" cy="152" r="16" fill="none" stroke="#10b981" strokeWidth="3.5" className="animate-pulse" />
      <circle cx="200" cy="152" r="6" fill="#10b981" />

      {/* Solid Tech Developer Jacket spanning full width */}
      <path d="M 0 260 C 0 215, 110 215, 150 215 L 250 215 C 290 215, 400 260, 400 260 L 400 400 L 0 400 Z" fill="#0f172a" stroke="#3b82f6" strokeWidth="2.5" />
      
      {/* High-tech inner futuristic collars */}
      <path d="M 130 215 L 200 275 L 270 215" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" />
      <path d="M 155 215 L 200 250 L 245 215" fill="#020617" />

      {/* Cybernetic glowing lines and power nodes */}
      <path d="M 40 290 L 100 310 L 100 380" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <path d="M 360 290 L 300 310 L 300 380" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="380" r="6" fill="#10b981" />
      <circle cx="300" cy="380" r="6" fill="#10b981" />

      {/* Headset Arc and Ear Cups */}
      <path d="M 85 152 C 85 40, 315 40, 315 152" fill="none" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
      <rect x="68" y="125" width="24" height="54" rx="7" fill="#1e293b" stroke="#3b82f6" strokeWidth="3" />
      <rect x="308" y="125" width="24" height="54" rx="7" fill="#1e293b" stroke="#3b82f6" strokeWidth="3" />
      
      {/* Headset Mic */}
      <path d="M 85 165 L 120 195 L 145 195" fill="none" stroke="#3b82f6" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="150" cy="195" r="6" fill="#ef4444" />
    </svg>
  );

  const renderChefOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_15px_rgba(255,255,255,0.3)]" viewBox="0 0 400 400">
      {/* Tall chef hat */}
      <path d="M 130 100 C 100 90, 95 35, 130 25 C 140 5, 260 5, 270 25 C 305 35, 300 90, 270 100 L 262 130 L 138 130 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" strokeLinejoin="round" />
      <rect x="138" y="110" width="124" height="24" rx="3.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="3.5" />
      <line x1="165" y1="110" x2="165" y2="134" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="200" y1="110" x2="200" y2="134" stroke="#cbd5e1" strokeWidth="2" />
      <line x1="235" y1="110" x2="235" y2="134" stroke="#cbd5e1" strokeWidth="2" />

      {/* Solid Chef double-breasted jacket covering full width */}
      <path d="M 0 260 C 0 215, 110 215, 150 215 L 250 215 C 290 215, 400 260, 400 260 L 400 400 L 0 400 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
      
      {/* Red kitchen scarf / collar */}
      <path d="M 130 215 L 200 270 L 270 215" fill="#dc2626" />
      <path d="M 145 215 L 200 255 L 255 215" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />

      {/* Black jacket buttons */}
      <circle cx="150" cy="310" r="7" fill="#1e293b" />
      <circle cx="150" cy="350" r="7" fill="#1e293b" />
      <circle cx="150" cy="385" r="7" fill="#1e293b" />
      
      <circle cx="250" cy="310" r="7" fill="#1e293b" />
      <circle cx="250" cy="350" r="7" fill="#1e293b" />
      <circle cx="250" cy="385" r="7" fill="#1e293b" />
    </svg>
  );

  const renderPilotOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_25px_rgba(251,191,36,0.35)]" viewBox="0 0 400 400">
      {/* Pilot Cap crown */}
      <path d="M 115 110 C 115 70, 145 40, 200 40 C 255 40, 285 70, 285 110 C 265 122, 135 122, 115 110 Z" fill="#0f172a" stroke="#d97706" strokeWidth="2" />
      {/* Shiny peak/visor */}
      <path d="M 130 115 C 145 135, 255 135, 270 115 C 280 132, 245 145, 200 145 C 155 145, 120 132, 130 115 Z" fill="#020617" />
      {/* Gold brand cable rope */}
      <path d="M 132 116 C 155 124, 245 124, 268 116" fill="none" stroke="#fbbf24" strokeWidth="4" />
      {/* Gold badge emblem */}
      <path d="M 200 75 L 180 83 L 185 87 L 200 81 L 215 87 L 220 83 Z" fill="#fbbf24" />
      <circle cx="200" cy="90" r="5" fill="#fbbf24" />

      {/* Solid Pilot Uniform Shoulders spanning full width */}
      <path d="M 0 260 C 0 215, 110 215, 150 215 L 250 215 C 290 215, 400 260, 400 260 L 400 400 L 0 400 Z" fill="#0f172a" stroke="#1e293b" strokeWidth="3" />
      
      {/* Inner white pilot shirt and black tie */}
      <path d="M 155 215 L 200 265 L 245 215 Z" fill="#ffffff" />
      <path d="M 190 230 L 210 230 L 214 285 L 200 300 L 186 285 Z" fill="#020617" />

      {/* Epaulets on shoulders */}
      <path d="M 0 230 L 105 232 L 100 255 L 0 252 Z" fill="#020617" stroke="#fbbf24" strokeWidth="1.5" />
      <path d="M 400 230 L 295 232 L 300 255 L 400 252 Z" fill="#020617" stroke="#fbbf24" strokeWidth="1.5" />
      
      {/* Four gold captain stripes */}
      <line x1="15" y1="233" x2="13" y2="251" stroke="#fbbf24" strokeWidth="3.5" />
      <line x1="28" y1="233" x2="26" y2="251" stroke="#fbbf24" strokeWidth="3.5" />
      <line x1="41" y1="234" x2="39" y2="252" stroke="#fbbf24" strokeWidth="3.5" />
      <line x1="54" y1="234" x2="52" y2="252" stroke="#fbbf24" strokeWidth="3.5" />

      <line x1="385" y1="233" x2="387" y2="251" stroke="#fbbf24" strokeWidth="3.5" />
      <line x1="372" y1="233" x2="374" y2="251" stroke="#fbbf24" strokeWidth="3.5" />
      <line x1="359" y1="234" x2="361" y2="252" stroke="#fbbf24" strokeWidth="3.5" />
      <line x1="346" y1="234" x2="348" y2="252" stroke="#fbbf24" strokeWidth="3.5" />

      {/* Gold Aviator Wings on Chest */}
      <path d="M 280 280 L 315 273 L 300 285 L 280 280 Z" fill="#fbbf24" />
      <circle cx="295" cy="280" r="4.5" fill="#fbbf24" />
    </svg>
  );

  const renderBusinessOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_25px_rgba(30,41,59,0.45)]" viewBox="0 0 400 400">
      {/* Elegant Solid Business Suit Shoulders spanning full width */}
      <path d="M 0 255 C 0 210, 110 210, 150 210 L 250 210 C 290 210, 400 255, 400 255 L 400 400 L 0 400 Z" fill="#1e293b" stroke="#334155" strokeWidth="3.5" />

      {/* Crisp White Shirt Collar */}
      <path d="M 150 210 L 200 260 L 250 210" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2.5" strokeLinejoin="round" />
      
      {/* Vibrant Crimson Red Corporate Tie */}
      <path d="M 186 230 L 214 230 L 220 330 L 200 348 L 180 330 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
      
      {/* Suit Lapels */}
      <path d="M 90 210 L 160 300 L 120 400" fill="none" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 310 210 L 240 300 L 280 400" fill="none" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* Gold Star Pin on lapel */}
      <path d="M 105 260 L 107 265 L 112 265 L 108 268 L 110 273 L 105 270 L 100 273 L 102 268 L 98 265 L 103 265 Z" fill="#fbbf24" />
    </svg>
  );

  const renderCreativeOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_20px_rgba(236,72,153,0.35)]" viewBox="0 0 400 400">
      {/* Trendy Artist/Designer Beret */}
      <path d="M 115 90 C 95 60, 185 20, 280 50 C 300 60, 290 100, 270 105 L 130 105 Z" fill="#db2777" stroke="#9d174d" strokeWidth="3.5" />
      <path d="M 198 30 C 198 20, 202 20, 202 30" fill="none" stroke="#db2777" strokeWidth="4" />
      
      {/* Round thick designer glasses */}
      <circle cx="150" cy="150" r="26" fill="none" stroke="#db2777" strokeWidth="5.5" />
      <circle cx="250" cy="150" r="26" fill="none" stroke="#db2777" strokeWidth="5.5" />
      <line x1="176" y1="150" x2="224" y2="150" stroke="#db2777" strokeWidth="5.5" />

      {/* Solid painter overall / Indigo designer jacket spanning full width */}
      <path d="M 0 260 C 0 215, 110 215, 150 215 L 250 215 C 290 215, 400 260, 400 260 L 400 400 L 0 400 Z" fill="#312e81" stroke="#ec4899" strokeWidth="2.5" />
      
      {/* Artist black turtleneck inner shirt */}
      <path d="M 148 215 C 148 250, 252 250, 252 215 Z" fill="#111827" />

      {/* Colorful paint splatters on designer outfit */}
      <circle cx="85" cy="295" r="9" fill="#facc15" />
      <circle cx="295" cy="315" r="12" fill="#10b981" />
      <circle cx="105" cy="350" r="7" fill="#3b82f6" />
      <circle cx="280" cy="360" r="8" fill="#f43f5e" />
      
      {/* Retro camera view lines */}
      <path d="M 25 25 L 65 25 M 25 25 L 25 65" fill="none" stroke="#db2777" strokeWidth="2.5" />
      <path d="M 375 25 L 335 25 M 375 25 L 375 65" fill="none" stroke="#db2777" strokeWidth="2.5" />
      <text x="35" y="50" fill="#db2777" fontSize="11" fontFamily="monospace" fontWeight="bold">PREVIEW 4K</text>
    </svg>
  );

  const renderIntellectualOverlay = () => (
    <svg className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_4px_20px_rgba(168,85,247,0.35)]" viewBox="0 0 400 400">
      {/* Intellectual spectacles */}
      <path d="M 120 145 Q 160 140 200 147 Q 240 140 280 145 L 273 170 Q 240 177 200 172 Q 160 177 127 170 Z" fill="none" stroke="#a855f7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="105" y1="150" x2="120" y2="150" stroke="#a855f7" strokeWidth="4" />
      <line x1="280" y1="150" x2="295" y2="150" stroke="#a855f7" strokeWidth="4" />

      {/* Solid professor tweed blazer with high-collar spanning full width */}
      <path d="M 0 260 C 0 215, 110 215, 150 215 L 250 215 C 290 215, 400 260, 400 260 L 400 400 L 0 400 Z" fill="#78350f" stroke="#a855f7" strokeWidth="3" />
      
      {/* Smart white academic shirt collar and bowtie */}
      <path d="M 155 215 L 200 260 L 245 215 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
      <path d="M 175 225 L 185 235 L 175 245 Z" fill="#9d174d" />
      <path d="M 225 225 L 215 235 L 225 245 Z" fill="#9d174d" />
      <circle cx="200" cy="235" r="5.5" fill="#be185d" />

      {/* Dark tweed blazer lapels */}
      <line x1="90" y1="215" x2="155" y2="300" stroke="#451a03" strokeWidth="6.5" strokeLinecap="round" />
      <line x1="310" y1="215" x2="245" y2="300" stroke="#451a03" strokeWidth="6.5" strokeLinecap="round" />
    </svg>
  );

  // Dynamic selector for career uniform overlay
  const getCostumeOverlay = () => {
    const careerLower = profile.career.toLowerCase();
    
    if (
      careerLower.includes("doctor") || 
      careerLower.includes("nurse") || 
      careerLower.includes("medic") || 
      careerLower.includes("physio") || 
      careerLower.includes("hospital") ||
      careerLower.includes("pharmacist") ||
      careerLower.includes("scientist") ||
      careerLower.includes("therapist") ||
      careerLower.includes("nutritionist") ||
      careerLower.includes("radiographer")
    ) {
      return renderDoctorOverlay();
    }
    
    if (
      careerLower.includes("pilot") || 
      careerLower.includes("aviation") || 
      careerLower.includes("captain") || 
      careerLower.includes("flight")
    ) {
      return renderPilotOverlay();
    }

    if (
      careerLower.includes("engineer") || 
      careerLower.includes("developer") || 
      careerLower.includes("coder") || 
      careerLower.includes("cyber") || 
      careerLower.includes("cloud") || 
      careerLower.includes("robot") || 
      careerLower.includes("data") || 
      careerLower.includes("programmer")
    ) {
      return renderTechOverlay();
    }

    if (careerLower.includes("chef") || careerLower.includes("cook") || careerLower.includes("baker") || careerLower.includes("restaurant")) {
      return renderChefOverlay();
    }

    if (
      careerLower.includes("designer") || 
      careerLower.includes("artist") || 
      careerLower.includes("creator") || 
      careerLower.includes("filmmaker") || 
      careerLower.includes("writer") || 
      careerLower.includes("architect")
    ) {
      return renderCreativeOverlay();
    }

    if (
      careerLower.includes("entrepreneur") || 
      careerLower.includes("executive") || 
      careerLower.includes("business") || 
      careerLower.includes("analyst") || 
      careerLower.includes("accountant") || 
      careerLower.includes("marketing") || 
      careerLower.includes("manager") ||
      careerLower.includes("lawyer") ||
      careerLower.includes("judge")
    ) {
      return renderBusinessOverlay();
    }

    return renderIntellectualOverlay();
  };

  // Trigger download of profile portrait
  const triggerDownload = () => {
    try {
      const imageToDownload = useRawPhotoBadge ? (rawPhoto || getFallbackCareerImage()) : (profile.imageUrl || getFallbackCareerImage());
      const link = document.createElement('a');
      link.href = imageToDownload;
      link.download = `${profile.name.replace(/\s+/g, '_')}_FutureSelf_Portrait.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      alert("Downloading is supported directly in full browser windows. Please open in a new tab if downloading is restricted in this frame.");
    }
  };

  return (
    <div id="future-profile-root" className="w-full max-w-5xl mx-auto px-1 select-none">
      
      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 auto-rows-auto">
        
        {/* Box 1: Main Portrait Frame (col-span-7) */}
        <div className="md:col-span-7 bg-gradient-to-br from-slate-900 to-slate-950 rounded-3xl overflow-hidden relative border border-white/10 shadow-2xl p-4 flex flex-col justify-between min-h-[420px]">
          
          {/* Ambient Background Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-transparent to-indigo-500/10 pointer-events-none"></div>

          <div className="relative w-full flex-1 rounded-2xl overflow-hidden bg-black/40 flex items-center justify-center group border border-white/5">
            
            {/* Display either the transformed A.I. portrait or the highly realistic interactive Face-Suit Fusion */}
            {useRawPhotoBadge && rawPhoto ? (
              <div className="relative w-full h-full flex items-center justify-center bg-[#020408] overflow-hidden" id="hud-badge-container">
                
                {/* 1. Deep Background Layer: Blurred Futuristic Environment */}
                <img
                  src={getFallbackCareerImage()}
                  alt="Career Background Blur"
                  className="absolute inset-0 w-full h-full object-cover blur-md opacity-35 scale-110 pointer-events-none"
                  referrerPolicy="no-referrer"
                />

                {/* 2. Middle Layer: User's Face (Webcam Photo) with user adjustments */}
                <div 
                  className="w-full h-full flex items-center justify-center transition-transform duration-75 ease-out"
                  style={{
                    transform: `translate(${costumeX}px, ${costumeY}px) scale(${costumeScale})`,
                    transformOrigin: 'center center'
                  }}
                >
                  <img
                    src={rawPhoto}
                    alt="User Photo Portrait"
                    className="w-full h-full object-cover scale-x-[-1]"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* 3. Foreground Layer: Solid Realistic Professional Career Attire */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {getCostumeOverlay()}
                </div>

                {/* Holographic Glowing Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#020408]/90 via-transparent to-[#020408]/20 pointer-events-none"></div>
                
                {/* Neon Target corner decorations */}
                <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-blue-400"></div>
                <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-blue-400"></div>
                <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-blue-400"></div>
                <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-blue-400"></div>

                {/* Tech HUD Telemetry Labels */}
                <div className="absolute top-4 left-10 text-[8px] font-mono text-blue-400/80 uppercase tracking-widest bg-black/85 px-2.5 py-1 rounded border border-blue-500/20 shadow-md">
                  SYS_FUSION: ACTIVE
                </div>
                <div className="absolute top-4 right-10 text-[8px] font-mono text-blue-400/80 uppercase tracking-widest bg-black/85 px-2.5 py-1 rounded border border-blue-500/20 shadow-md">
                  TARGET_Y: {profile.year}
                </div>

                <div className="absolute bottom-4 left-4 right-4 bg-black/85 backdrop-blur-md p-3 rounded-xl border border-blue-500/30 text-center shadow-lg">
                  <span className="text-[9px] font-bold text-blue-400 font-mono tracking-widest uppercase mb-0.5 block animate-pulse">
                    ★ FACE-SUIT FUSION PORTRAIT ★
                  </span>
                  <p className="text-sm font-bold text-slate-100 uppercase tracking-wide">
                    {profile.name}
                  </p>
                  <p className="text-[10px] text-blue-300 font-medium mt-0.5 font-mono">
                    FUTURE {profile.career.toUpperCase()} UNIFORM
                  </p>
                </div>

                {/* Moving scanning line */}
                <div className="absolute inset-x-0 h-[2px] bg-blue-400/40 shadow-[0_0_12px_rgba(59,130,246,0.6)] top-0 animate-[scan_3s_linear_infinite] pointer-events-none"></div>
              </div>
            ) : (
              <div className="relative w-full h-full" id="professional-photo-container">
                <img
                  src={profile.imageUrl || getFallbackCareerImage()}
                  alt="AI Transformed Professional Portrait"
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                
                {/* Subtle Gradient Cover */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#020408]/90 via-transparent to-transparent pointer-events-none"></div>
                
                <div className="absolute bottom-4 left-4 right-4 bg-black/75 backdrop-blur-md py-2.5 px-3.5 rounded-xl border border-white/10 text-left">
                  <span className="text-[9px] font-mono text-blue-400 block tracking-wider uppercase font-semibold">
                    VERIFIED_FUTURE_PORTRAIT
                  </span>
                  <span className="text-xs font-bold text-slate-200 block">
                    {profile.name} • Year {profile.year}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Hologram Outfit Sizer control board */}
          {useRawPhotoBadge && rawPhoto && (
            <div className="mt-3 bg-black/55 backdrop-blur-md p-3.5 rounded-2xl border border-white/5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={11} className="text-blue-400 animate-pulse" />
                  Align Your Real Face
                </span>
                <button 
                  onClick={() => {
                    setCostumeScale(1.0);
                    setCostumeX(0);
                    setCostumeY(0);
                  }}
                  className="text-[9px] font-mono text-slate-500 hover:text-blue-400 uppercase tracking-widest transition"
                >
                  Reset Alignment
                </button>
              </div>

              <p className="text-[10px] text-slate-300 leading-normal">
                If your face doesn't line up, use the <strong className="text-white">Face Scale</strong> and <strong className="text-white">Vertical (Y) / Horizontal (X)</strong> sliders below to resize and move your photo until your face is perfectly centered in the suit cutout!
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-mono text-slate-400">
                    <span>Face Scale</span>
                    <span>{costumeScale.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="2.5" 
                    step="0.02"
                    value={costumeScale}
                    onChange={(e) => setCostumeScale(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-mono text-slate-400">
                    <span>Horizontal (X)</span>
                    <span>{costumeX > 0 ? `+${costumeX}` : costumeX}px</span>
                  </div>
                  <input 
                    type="range" 
                    min="-150" 
                    max="150" 
                    step="1"
                    value={costumeX}
                    onChange={(e) => setCostumeX(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[8px] font-mono text-slate-400">
                    <span>Vertical (Y)</span>
                    <span>{costumeY > 0 ? `+${costumeY}` : costumeY}px</span>
                  </div>
                  <input 
                    type="range" 
                    min="-150" 
                    max="150" 
                    step="1"
                    value={costumeY}
                    onChange={(e) => setCostumeY(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* AI Portrait Setup Advice Banner when not a custom image */}
          {useRawPhotoBadge && rawPhoto && !profile.isCustomImage && (
            <div className="mt-3 bg-blue-950/30 border border-blue-500/20 rounded-2xl p-3 text-left">
              <div className="flex gap-2.5 items-start">
                <div className="w-5 h-5 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mt-0.5 shrink-0">
                  <Info size={12} />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-mono text-blue-400 font-bold uppercase tracking-wider">
                    AI Portrait Synthesis Setup
                  </p>
                  <p className="text-[10px] text-slate-300 leading-relaxed">
                    AI Face Transformation requires a paid/unlocked API key. To generate the fully merged photo, activate the <strong className="text-white">"Paid Model Flow"</strong> from the AI Studio controls, or align your posture with the interactive <strong className="text-white">Hologram Suit Simulator</strong> above!
                  </p>
                  {profile.imageError && (
                    <div className="mt-2 text-[9px] font-mono bg-red-950/40 border border-red-500/30 text-red-300 p-2 rounded-lg leading-normal">
                      <span className="font-bold text-red-400 block mb-0.5">TECHNICAL DIAGNOSIS:</span>
                      {profile.imageError}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Toggle Portrait View Option & Status info */}
          <div className="mt-3 flex flex-wrap gap-2 items-center justify-between">
            {profile.imageUrl && rawPhoto ? (
              <button
                onClick={() => setUseRawPhotoBadge(!useRawPhotoBadge)}
                className="flex items-center gap-1.5 text-[10px] text-blue-400 hover:text-blue-300 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 transition font-mono uppercase tracking-wider"
              >
                <RefreshCw size={10} className="animate-spin-slow" />
                {useRawPhotoBadge 
                  ? (profile.isCustomImage ? 'VIEW AI FUTURE PORTRAIT' : 'VIEW FUTURE PATH PREVIEW') 
                  : 'VIEW HOLOGRAM SUIT HUD'
                }
              </button>
            ) : (
              <div className="text-[9px] font-mono text-blue-400/80 bg-blue-500/5 border border-blue-500/10 px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_8px_rgba(59,130,246,0.1)]">
                <span className="w-1 h-1 rounded-full bg-blue-400 animate-ping"></span>
                ACTIVE HOLOGRAM HUD MODE
              </div>
            )}
            
            <p className="text-[9px] text-slate-500 font-mono text-right uppercase tracking-wider">
              Identity Matrix Verified
            </p>
          </div>
        </div>

        {/* Box 2: Timeline Target specs (col-span-5) */}
        <div className="md:col-span-5 bg-white/[0.03] backdrop-blur-xl rounded-3xl p-6 border border-white/10 flex flex-col justify-between min-h-[200px] bento-card">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold block mb-1">Timeline Target</span>
              <span className="text-[10px] text-blue-400 font-mono font-bold tracking-widest uppercase">QUANTUM_TIME_ANCHOR</span>
            </div>
            <span className="text-3xl font-black text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]">{profile.year}</span>
          </div>
          
          <div className="my-3">
            <p className="text-[9px] uppercase tracking-widest text-slate-500 mb-1 font-mono">Designated Future Career</p>
            <p className="text-xl font-bold leading-tight text-white">{profile.career}</p>
            <p className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-blue-500/80"></span>
              @{profile.workplace}
            </p>
          </div>
          
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full w-3/4 bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)]"></div>
          </div>
        </div>

        {/* Box 3: Mission & Impact Statement Card (col-span-5) */}
        <div className="md:col-span-5 bg-white/[0.03] backdrop-blur-xl rounded-3xl p-6 border border-white/10 flex flex-col justify-between min-h-[200px] bento-card">
          <div>
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-3 italic underline decoration-blue-500/50 underline-offset-8">
              Mission & Impact
            </h3>
            <p className="text-sm font-light leading-relaxed text-slate-300 italic">
              "{profile.mission}"
            </p>
          </div>
          
          <div className="pt-4 flex items-center justify-between border-t border-white/5 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Zap size={14} />
              </div>
              <div>
                <span className="text-[8px] uppercase tracking-widest text-slate-500 block">Superpower</span>
                <span className="text-[10px] text-slate-300 font-medium truncate max-w-[160px] block">{profile.superpower}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 bg-blue-950/40 px-2 py-1 rounded border border-blue-900/30">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
              <span className="text-[8px] text-blue-400 font-mono font-bold tracking-tighter">GLOBAL_CORE_ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Box 4: Words of Wisdom Advice (col-span-12 on mobile, md:col-span-12 or md:col-span-4 etc) */}
        {/* We can make advice take col-span-5 to align perfectly beside portrait and actions */}
        <div className="md:col-span-5 bg-[#0a0c14] rounded-3xl p-6 border border-white/5 relative overflow-hidden group flex flex-col justify-between min-h-[260px]">
          <div className="absolute top-0 right-0 p-4 opacity-[0.03] text-blue-400 group-hover:opacity-[0.08] transition-opacity">
            <BookOpen size={120} />
          </div>
          
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              <h3 className="text-xs uppercase tracking-[0.2em] text-blue-400 font-bold font-mono">Words of Wisdom</h3>
            </div>
            
            <ul className="space-y-3.5">
              {profile.advice.slice(0, 4).map((item, idx) => (
                <li key={idx} className="text-xs flex gap-3 items-start leading-relaxed text-slate-300">
                  <span className="text-blue-500 font-bold font-mono mt-0.5">{idx + 1}.</span> 
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="text-[8px] font-mono text-slate-600 mt-4 uppercase">
            SOURCE_LINK // TIME_COORD_2032_WISDOM
          </div>
        </div>

        {/* Box 5: Interactive Chat Console / Core Action Panel (col-span-7) */}
        <div className="md:col-span-7 bg-gradient-to-r from-blue-950/20 to-indigo-950/20 backdrop-blur-xl rounded-3xl p-6 border border-blue-500/20 relative overflow-hidden flex flex-col justify-between min-h-[260px]">
          
          <div className="flex-grow flex flex-col gap-2.5 mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                </span>
                <p className="text-xs font-bold text-blue-200 uppercase tracking-widest font-mono">Future Self is online</p>
              </div>
              
              <span className="text-[9px] text-slate-500 font-mono uppercase bg-slate-950/80 border border-white/5 px-2 py-0.5 rounded">
                SECURE_QUANTUM_CONSOLE
              </span>
            </div>

            <p className="text-sm text-slate-300 italic font-sans leading-relaxed mt-1">
              "Ask me anything about the path to {profile.year}. What skills should you focus on? What college experiences mattered most? Let's connect!"
            </p>
          </div>

          {/* Action Buttons styled as high-end interactive console */}
          <div className="space-y-3 pt-2">
            
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={onStartChat}
                id="start-chat-button"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl py-3.5 px-6 text-xs font-bold uppercase tracking-widest transition-all shadow-lg shadow-blue-600/10 active:scale-95"
              >
                <MessageSquare size={14} />
                Open Inquire Console
              </button>

              <button
                onClick={triggerDownload}
                id="download-portrait-button"
                className="inline-flex items-center justify-center gap-2 bg-slate-950 hover:bg-white/5 text-slate-300 border border-white/10 rounded-2xl py-3.5 px-5 text-xs font-bold uppercase tracking-wider transition-all"
              >
                <Download size={14} />
                Download Report
              </button>
            </div>

            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
              <button
                onClick={onReset}
                id="try-another-button"
                className="hover:text-blue-400 transition flex items-center gap-1 uppercase tracking-wider"
              >
                <RefreshCw size={10} />
                Start over with new profile
              </button>
              <span>Ref: FW-8842-X</span>
            </div>

          </div>

          {/* Glowing bottom line decoration */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-40"></div>
        </div>

      </div>
    </div>
  );
}

