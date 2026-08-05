/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Loader2, ShieldCheck, Cpu, Database, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoadingScreenProps {
  career: string;
}

const RUNTIME_LOGS = [
  "Infecting kiosk session coordinates...",
  "Calibrating neural focal vectors...",
  "Running facial symmetry contour scans...",
  "Preserving original identity bounds...",
  "Synthesizing corporate posture templates...",
  "Rendering professional attire textures...",
  "Deploying career-relevant environment backing...",
  "Connecting quantum future time-anchors (Year 2032)...",
  "Constructing personalized career advice profiles...",
  "Telemetry integration: COMPLETED"
];

export default function LoadingScreen({ career }: LoadingScreenProps) {
  const [logIndex, setLogIndex] = useState<number>(0);

  useEffect(() => {
    // Cycle through logs progressively to show system activity
    const interval = setInterval(() => {
      setLogIndex((prev) => {
        if (prev < RUNTIME_LOGS.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div id="loading-screen-root" className="w-full max-w-md mx-auto text-center py-10 px-4">
      
      {/* Immersive Pulsing Scanner Graphics */}
      <div className="relative w-48 h-48 mx-auto mb-8 flex items-center justify-center">
        
        {/* Pulsing Outer Rings */}
        <div className="absolute inset-0 rounded-full border border-dashed border-blue-500/20 animate-[spin_20s_linear_infinite]"></div>
        <div className="absolute inset-4 rounded-full border border-blue-500/10 animate-ping"></div>
        <div className="absolute inset-8 rounded-full border-2 border-blue-500/30 border-t-blue-500/0 animate-[spin_3s_linear_infinite]"></div>
        
        {/* Tech Icon Centerpiece */}
        <div className="relative w-24 h-24 rounded-full bg-slate-950 border border-white/5 flex items-center justify-center text-blue-400 shadow-2xl">
          <Cpu size={32} className="animate-pulse text-blue-400" />
        </div>

        {/* Matrix Scanning Laser Line */}
        <div className="absolute inset-x-0 h-[2px] bg-blue-400/50 shadow-[0_0_12px_rgba(59,130,246,0.6)] top-0 animate-[scan_2s_linear_infinite] pointer-events-none"></div>
      </div>

      {/* Primary Loading Message */}
      <div className="space-y-2 mb-6">
        <h3 className="text-lg font-bold text-slate-100 tracking-tight font-sans">
          Simulating Your Future Self
        </h3>
        <p className="text-xs text-blue-400 font-semibold font-mono tracking-wider uppercase">
          Synthesizing: {career} Path
        </p>
      </div>

      {/* Cyber logs terminal readout */}
      <div className="bg-[#020408] border border-white/5 rounded-xl p-4 text-left font-mono text-[10px] text-slate-400 h-24 overflow-hidden flex flex-col justify-end gap-1 shadow-inner relative">
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping"></span>
          <span className="text-[8px] text-blue-400/80 font-bold">CORE_AI_ONLINE</span>
        </div>

        <AnimatePresence mode="popLayout">
          {RUNTIME_LOGS.slice(Math.max(0, logIndex - 2), logIndex + 1).map((log, idx) => (
            <motion.div
              key={log}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: idx === 2 || logIndex < 2 ? 1 : 0.4, x: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="flex items-center gap-1.5 text-slate-300"
            >
              <span className="text-blue-500 font-bold">&gt;&gt;</span>
              <span>{log}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Loading subtext warning */}
      <p className="text-[10px] text-slate-500 font-mono mt-4 max-w-xs mx-auto leading-relaxed">
        We are keeping your facial features fully intact while modeling professional attire and environments using strict geometry matrices.
      </p>

    </div>
  );
}
