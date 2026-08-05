/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, GraduationCap, Calculator, Award, DollarSign, Building2, Search, CheckCircle2, ChevronRight, BookOpen } from 'lucide-react';
import { RIPHAH_FACULTIES, SALAM_SCHOLARSHIPS, RiphahProgram } from '../data/riphahData';
import { motion, AnimatePresence } from 'motion/react';

interface RiphahGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCareer?: (career: string) => void;
}

export default function RiphahGuideModal({ isOpen, onClose, onSelectCareer }: RiphahGuideModalProps) {
  const [activeTab, setActiveTab] = useState<'programs' | 'fees' | 'scholarships'>('programs');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('rsci');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Scholarship Calculator state
  const [userMarks, setUserMarks] = useState<string>('82');
  const [userCgpa, setUserCgpa] = useState<string>('3.8');

  if (!isOpen) return null;

  const currentFaculty = RIPHAH_FACULTIES.find(f => f.id === selectedFacultyId) || RIPHAH_FACULTIES[0];

  // Calculate scholarship percentage
  const marksNum = parseFloat(userMarks) || 0;
  const cgpaNum = parseFloat(userCgpa) || 0;

  let scholarshipPercent = 0;
  let scholarshipTier = 'No Merit Scholarship Tier';

  if (marksNum >= 80 || cgpaNum >= 3.90) {
    scholarshipPercent = 100;
    scholarshipTier = 'Tier 1 - 100% Tuition Fee Waiver';
  } else if (marksNum >= 75 || cgpaNum >= 3.75) {
    scholarshipPercent = 50;
    scholarshipTier = 'Tier 2 - 50% Tuition Fee Waiver';
  } else if (marksNum >= 70 || cgpaNum >= 3.50) {
    scholarshipPercent = 25;
    scholarshipTier = 'Tier 3 - 25% Tuition Fee Waiver';
  }

  // Filter programs if search term exists
  const allPrograms = RIPHAH_FACULTIES.flatMap(f => f.programs);
  const filteredPrograms = searchTerm.trim() 
    ? allPrograms.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.professions.some(pr => pr.toLowerCase().includes(searchTerm.toLowerCase())))
    : currentFaculty.programs;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-[#0a0c14] border border-white/10 rounded-3xl w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        {/* Top Header */}
        <div className="bg-[#020408] border-b border-white/10 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <GraduationCap size={22} />
            </div>
            <div>
              <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest block">
                RIPHAH INTERNATIONAL UNIVERSITY // LAHORE CAMPUS
              </span>
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                Programs, Fee Structure & Salam Scholarships
              </h2>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Bar */}
        <div className="bg-[#020408]/60 border-b border-white/5 px-6 py-2.5 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('programs')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'programs'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 bg-white/5'
              }`}
            >
              <BookOpen size={14} />
              Offered Programs
            </button>
            <button
              onClick={() => setActiveTab('fees')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'fees'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 bg-white/5'
              }`}
            >
              <DollarSign size={14} />
              Fee Structure
            </button>
            <button
              onClick={() => setActiveTab('scholarships')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeTab === 'scholarships'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 bg-white/5'
              }`}
            >
              <Award size={14} />
              Salam Scholarship
            </button>
          </div>

          <div className="relative hidden sm:block w-64">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search program or degree..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0a0c14] border border-white/10 text-xs py-2 pl-9 pr-3 rounded-xl text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0a0c14]">
          
          {/* TAB 1: PROGRAMS OFFERED */}
          {activeTab === 'programs' && (
            <div className="space-y-6">
              
              {/* Faculty Pills */}
              {!searchTerm && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {RIPHAH_FACULTIES.map(fac => (
                    <button
                      key={fac.id}
                      onClick={() => setSelectedFacultyId(fac.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition cursor-pointer border ${
                        selectedFacultyId === fac.id
                          ? 'bg-blue-950/40 border-blue-500 text-blue-300 font-bold'
                          : 'bg-[#020408] border-white/5 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {fac.shortName}
                    </button>
                  ))}
                </div>
              )}

              {/* Faculty Info Banner */}
              {!searchTerm && (
                <div className="p-4 rounded-2xl bg-[#020408] border border-white/5 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white">{currentFaculty.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{currentFaculty.campus}</p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-900/50 px-2.5 py-1 rounded-full">
                    ADMISSIONS OPEN 2026
                  </span>
                </div>
              )}

              {/* Program Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPrograms.map((prog) => (
                  <div key={prog.id} className="p-4 rounded-2xl bg-[#020408] border border-white/5 hover:border-blue-500/30 transition flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex justify-between items-start mb-1.5">
                        <span className="text-[10px] font-mono font-bold text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded border border-blue-900/50">
                          {prog.duration} • {prog.degree}
                        </span>
                        <span className="text-xs font-bold text-slate-300">
                          Rs. {prog.firstSemFee.toLocaleString()} / sem
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white leading-tight mb-1">{prog.name}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed mb-3">{prog.description}</p>
                      
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Career Pathways:</span>
                        <div className="flex flex-wrap gap-1">
                          {prog.professions.map((prof, i) => (
                            <span
                              key={i}
                              onClick={() => {
                                if (onSelectCareer) {
                                  onSelectCareer(prof);
                                  onClose();
                                }
                              }}
                              className="text-[10px] bg-white/5 hover:bg-blue-600/20 text-slate-300 hover:text-blue-300 border border-white/5 px-2 py-0.5 rounded transition cursor-pointer"
                            >
                              {prof}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-400">
                      <span>Total Degree Approx: <strong className="text-slate-200">Rs. {prog.totalApproxFee.toLocaleString()}</strong></span>
                      {onSelectCareer && (
                        <button
                          onClick={() => {
                            onSelectCareer(prog.professions[0]);
                            onClose();
                          }}
                          className="text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                        >
                          Select Career <ChevronRight size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 2: FEE STRUCTURE */}
          {activeTab === 'fees' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/20 text-xs text-slate-300 leading-relaxed">
                <strong className="text-blue-400 font-bold block mb-1">Fee Structure Notes (Session 2026-2027)</strong>
                Fees include one-time Admission Fee (Rs. 10,000) and Student Card Fee (Rs. 100). The first semester fee can be paid according to university installment policies. Scholarships are applicable on tuition fees.
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/5 bg-[#020408]">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/80 text-[11px] font-mono text-slate-400 uppercase tracking-wider border-b border-white/10">
                    <tr>
                      <th className="p-3">Program / Degree</th>
                      <th className="p-3">Duration</th>
                      <th className="p-3">1st Sem Total Fee</th>
                      <th className="p-3">Approx Total Degree</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-sans">
                    {RIPHAH_FACULTIES.flatMap(f => f.programs).map((prog) => (
                      <tr key={prog.id} className="hover:bg-white/[0.02] transition">
                        <td className="p-3 font-semibold text-white">{prog.name}</td>
                        <td className="p-3 text-slate-400">{prog.duration}</td>
                        <td className="p-3 font-mono text-emerald-400 font-bold">Rs. {prog.firstSemFee.toLocaleString()}</td>
                        <td className="p-3 font-mono text-slate-300">Rs. {prog.totalApproxFee.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: SALAM SCHOLARSHIPS */}
          {activeTab === 'scholarships' && (
            <div className="space-y-6">
              
              {/* Scholarship Calculator Card */}
              <div className="p-6 rounded-3xl bg-gradient-to-br from-blue-950/30 to-[#020408] border border-blue-500/20 space-y-4">
                <div className="flex items-center gap-2">
                  <Calculator size={18} className="text-blue-400" />
                  <h3 className="text-base font-bold text-white">Salam Merit Scholarship Estimator</h3>
                </div>
                
                <p className="text-xs text-slate-400">
                  Enter your Intermediate (FSc / A-Level / DAE) percentage or previous CGPA to calculate your tuition fee waiver discount.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">FSc / Intermediate %</label>
                    <input
                      type="number"
                      placeholder="e.g. 82"
                      value={userMarks}
                      onChange={(e) => setUserMarks(e.target.value)}
                      className="w-full bg-[#0a0c14] border border-white/10 rounded-xl p-3 text-sm text-white font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-slate-400 uppercase">CGPA (for Masters/PhD)</label>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="e.g. 3.85"
                      value={userCgpa}
                      onChange={(e) => setUserCgpa(e.target.value)}
                      className="w-full bg-[#0a0c14] border border-white/10 rounded-xl p-3 text-sm text-white font-mono"
                    />
                  </div>
                </div>

                {/* Calculation Result */}
                <div className="p-4 rounded-2xl bg-blue-900/20 border border-blue-500/30 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest block">QUALIFIED SCHOLARSHIP</span>
                    <h4 className="text-lg font-extrabold text-emerald-400">{scholarshipTier}</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-white font-mono">{scholarshipPercent}%</span>
                    <span className="block text-[10px] text-slate-400">Tuition Waiver</span>
                  </div>
                </div>
              </div>

              {/* Salam Scholarship Tiers Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">Official Salam Scholarship Criteria</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {SALAM_SCHOLARSHIPS.map((tier, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-[#020408] border border-white/5 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-blue-400 font-mono">{tier.tier}</span>
                        <span className="text-sm font-extrabold text-emerald-400 font-mono">{tier.discount}</span>
                      </div>
                      <p className="text-xs text-slate-300"><strong>Marks:</strong> {tier.marksPercentage}</p>
                      <p className="text-xs text-slate-400"><strong>CGPA:</strong> {tier.cgpa}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </motion.div>
    </div>
  );
}
