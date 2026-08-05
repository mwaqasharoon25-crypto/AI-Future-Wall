/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Sparkles, ChevronRight, Briefcase } from 'lucide-react';
import { CAREER_CATEGORIES } from '../types';
import { motion } from 'motion/react';

interface CareerSelectorProps {
  selectedCareer: string;
  onSelectCareer: (career: string) => void;
}

export default function CareerSelector({ selectedCareer, onSelectCareer }: CareerSelectorProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [customCareer, setCustomCareer] = useState<string>('');

  // Handle custom career submission
  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customCareer.trim()) {
      onSelectCareer(customCareer.trim());
    }
  };

  // Filter career lists based on search term
  const filteredCategories = CAREER_CATEGORIES.map(cat => {
    const matched = cat.careers.filter(c => 
      c.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return {
      ...cat,
      careers: matched
    };
  }).filter(cat => cat.careers.length > 0);

  const isCustomInputActive = searchTerm && filteredCategories.length === 0;

  return (
    <div id="career-selector-root" className="w-full max-w-4xl">
      {/* Search Input */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
          <Search size={18} />
        </div>
        <input
          type="text"
          placeholder="Search professional paths, or type your own custom vision..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            // If they are typing a unique career, let's treat it as selectable
            if (e.target.value.trim() && filteredCategories.length === 0) {
              onSelectCareer(e.target.value.trim());
            }
          }}
          className="w-full bg-[#020408] border border-white/10 text-slate-100 rounded-2xl py-3.5 pl-12 pr-4 text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all shadow-lg placeholder:text-slate-500"
        />
        
        {searchTerm && (
          <button
            onClick={() => { setSearchTerm(''); onSelectCareer(''); }}
            className="absolute inset-y-0 right-4 text-xs font-mono text-slate-500 hover:text-blue-400 transition"
          >
            CLEAR
          </button>
        )}
      </div>

      {/* Selected Career Badge (Floating / Prominent) */}
      {selectedCareer && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mb-6 p-4 rounded-xl bg-blue-950/20 border border-blue-500/20 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Briefcase size={16} />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-blue-500 font-mono tracking-wider uppercase">
                TARGET_FUTURE_PATH
              </p>
              <h4 className="text-sm font-bold text-slate-100">
                {selectedCareer}
              </h4>
            </div>
          </div>
          <span className="text-[11px] font-mono text-blue-400/80 bg-blue-950/40 border border-blue-900/50 px-2.5 py-1 rounded">
            CONFIRMED
          </span>
        </motion.div>
      )}

      {/* Grid Content */}
      {filteredCategories.length > 0 ? (
        <div className="space-y-6">
          {filteredCategories.map((categoryInfo, catIdx) => (
            <div key={categoryInfo.category} className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-400 font-mono tracking-wider uppercase pl-1">
                {categoryInfo.category}
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                {categoryInfo.careers.map((career) => {
                  const isSelected = selectedCareer === career;
                  return (
                    <button
                      key={career}
                      onClick={() => onSelectCareer(career)}
                      className={`text-left p-3.5 rounded-xl border transition-all relative overflow-hidden group ${
                        isSelected
                          ? 'border-blue-500 bg-blue-950/20 shadow-[0_0_15px_rgba(59,130,246,0.05)]'
                          : 'border-white/5 bg-[#0a0c14] hover:border-slate-700 hover:bg-slate-900/60'
                      }`}
                    >
                      {/* Gradient Hover Glow */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/0 via-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="flex justify-between items-start gap-2 relative z-10">
                        <span className={`text-[12px] font-semibold leading-snug transition-colors ${
                          isSelected ? 'text-blue-400' : 'text-slate-300 group-hover:text-slate-100'
                        }`}>
                          {career}
                        </span>
                        <ChevronRight 
                          size={12} 
                          className={`mt-0.5 shrink-0 transition-all ${
                            isSelected 
                              ? 'text-blue-400 transform translate-x-0.5' 
                              : 'text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5'
                          }`} 
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Custom Career input feedback */
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-8 border border-white/5 rounded-2xl bg-white/[0.03] backdrop-blur-md"
        >
          <div className="w-12 h-12 rounded-full bg-blue-950/20 border border-blue-500/20 flex items-center justify-center text-blue-400 mx-auto mb-3 animate-pulse">
            <Sparkles size={20} />
          </div>
          <h4 className="text-sm font-bold text-slate-200 mb-1">
            " {searchTerm} "
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4 leading-relaxed">
            That sounds like an amazing, unique professional path! Our AI Future model will intelligently interpret your specialty.
          </p>
          <button
            onClick={() => onSelectCareer(searchTerm.trim())}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow transition"
          >
            Confirm Custom Vision
          </button>
        </motion.div>
      )}
    </div>
  );
}
