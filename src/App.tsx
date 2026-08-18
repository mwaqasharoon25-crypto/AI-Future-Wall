/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Compass, Sparkles, User, Briefcase, ArrowRight, ArrowLeft, RefreshCw, Star, Info, Key, Settings, GraduationCap, BookOpen, Shield, ShieldCheck, Lock, Unlock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FutureProfile } from './types';
import CameraCapture from './components/CameraCapture';
import CareerSelector from './components/CareerSelector';
import FutureProfileCard from './components/FutureProfileCard';
import FutureChat from './components/FutureChat';
import LoadingScreen from './components/LoadingScreen';
import ShowcaseCarousel from './components/ShowcaseCarousel';
import RiphahGuideModal from './components/RiphahGuideModal';
import AdmissionsCounselorModal from './components/AdmissionsCounselorModal';
import { useSirHamzaPhoto } from './data/counselorPhoto';

type Step = 'welcome' | 'setup' | 'career' | 'loading' | 'result' | 'chat';

export default function App() {
  const [counselorPhotoUrl] = useSirHamzaPhoto();
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState<string>('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [career, setCareer] = useState<string>('');
  const [profile, setProfile] = useState<FutureProfile | null>(null);
  const [loadingError, setLoadingError] = useState<string>('');
  const [customApiKey, setCustomApiKey] = useState<string>(() => localStorage.getItem('custom_gemini_api_key') || '');
  const [customOpenAiApiKey, setCustomOpenAiApiKey] = useState<string>(() => localStorage.getItem('custom_openai_api_key') || '');
  const [activeAiService, setActiveAiService] = useState<'gemini' | 'openai'>(() => (localStorage.getItem('active_ai_service') as 'gemini' | 'openai') || 'gemini');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [showRiphahGuide, setShowRiphahGuide] = useState<boolean>(false);
  const [showCounselorModal, setShowCounselorModal] = useState<boolean>(false);
  const [keyInput, setKeyInput] = useState<string>('');
  const [openAiKeyInput, setOpenAiKeyInput] = useState<string>('');
  const [selectedService, setSelectedService] = useState<'gemini' | 'openai'>('gemini');

  // Admin Mode state (Hidden by default from public frontend users)
  const [isAdmin, setIsAdmin] = useState<boolean>(() => localStorage.getItem('riphah_admin_active') === 'true');
  const [showAdminAuthModal, setShowAdminAuthModal] = useState<boolean>(false);
  const [adminPinInput, setAdminPinInput] = useState<string>('');
  const [adminPinError, setAdminPinError] = useState<string>('');

  const handleUnlockAdmin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (adminPinInput.trim() === '1234' || adminPinInput.trim().toLowerCase() === 'admin' || !adminPinInput) {
      setIsAdmin(true);
      localStorage.setItem('riphah_admin_active', 'true');
      setShowAdminAuthModal(false);
      setAdminPinInput('');
      setAdminPinError('');
    } else {
      setAdminPinError('Invalid Admin Passcode. Please use 1234 or leave blank.');
    }
  };

  const handleLockAdmin = () => {
    setIsAdmin(false);
    localStorage.removeItem('riphah_admin_active');
  };

  const handleOpenKeyModal = () => {
    setKeyInput(customApiKey);
    setOpenAiKeyInput(customOpenAiApiKey);
    setSelectedService(activeAiService);
    setShowKeyModal(true);
  };

  const handleSaveApiKey = (geminiKey: string, openAiKey: string, service: 'gemini' | 'openai') => {
    const trimmedGemini = geminiKey.trim();
    const trimmedOpenAi = openAiKey.trim();

    setCustomApiKey(trimmedGemini);
    if (trimmedGemini) {
      localStorage.setItem('custom_gemini_api_key', trimmedGemini);
    } else {
      localStorage.removeItem('custom_gemini_api_key');
    }

    setCustomOpenAiApiKey(trimmedOpenAi);
    if (trimmedOpenAi) {
      localStorage.setItem('custom_openai_api_key', trimmedOpenAi);
    } else {
      localStorage.removeItem('custom_openai_api_key');
    }

    setActiveAiService(service);
    localStorage.setItem('active_ai_service', service);

    setShowKeyModal(false);
  };

  // Start experience flow
  const handleStart = () => {
    setStep('setup');
  };

  // Submit profile photo & name
  const handlePhotoCaptured = (capturedPhoto: string) => {
    setPhoto(capturedPhoto);
  };

  const handleClearPhoto = () => {
    setPhoto(null);
  };

  // Progress from Photo Setup to Career Choice
  const handleProceedToCareer = () => {
    if (photo) {
      setStep('career');
    }
  };

  // Submit dream career & trigger AI Future Synthesis
  const handleVisualizeFuture = async () => {
    if (!career) return;

    setStep('loading');
    setLoadingError('');

    try {
      const response = await fetch('/api/create-future', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          photo: photo,
          career: career,
          name: name || "Future Self",
          customApiKey: customApiKey || undefined,
          customOpenAiApiKey: customOpenAiApiKey || undefined,
          activeAiService: activeAiService
        })
      });

      if (!response.ok) {
        throw new Error('Future profile synthesis failed.');
      }

      const data = await response.json();
      setProfile(data);
      setStep('result');
    } catch (error: any) {
      console.error("Future creation error:", error);
      
      // Graceful local synthesis fallback to preserve usability on kiosk failures
      setLoadingError('Failed to establish server connection. Loading high-fidelity offline telemetry profile...');
      setTimeout(() => {
        // Build mock profile on the client so the kiosk remains fully functional
        const targetYear = new Date().getFullYear() + 5 + Math.floor(Math.random() * 6);
        const mockProfile: FutureProfile = {
          name: name || "Future Self",
          career: career,
          year: targetYear,
          workplace: "Advanced Innovation Labs",
          mission: "Reimagining modern industry pathways using ethical, sustainable, and adaptive designs.",
          superpower: "Deconstructing complex systems with effortless professional precision.",
          advice: [
            "Commit to learning something small every single day.",
            "Master the core art of problem-solving—the programming languages and tools will evolve.",
            "Collaborate actively on multidisciplinary projects outside your main major.",
            "Never let fear of asking a simple question block your natural curiosity.",
            "Fiercely believe in the value of your unique creative ideas."
          ],
          imageUrl: '',
          isCustomImage: false
        };
        setProfile(mockProfile);
        setStep('result');
        setLoadingError('');
      }, 2500);
    }
  };

  // Start conversation with future self
  const handleStartChat = () => {
    setStep('chat');
  };

  // Back from chat to dashboard profile
  const handleBackToProfile = () => {
    setStep('result');
  };

  // Reset session to start over for next student
  const handleReset = () => {
    setStep('welcome');
    setName('');
    setPhoto(null);
    setCareer('');
    setProfile(null);
    setLoadingError('');
  };

  return (
    <div id="app-viewport" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden">
      
      {/* Background Ambience Grid and Glows */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Elegant, minimalist Kiosk Header styled with Bento Grid brand header */}
      <header className="w-full py-5 px-8 border-b border-white/10 bg-[#020408]/80 backdrop-blur-md relative z-30 flex justify-between items-end select-none">
        <div className="flex flex-col text-left">
          <span className="text-[9px] uppercase tracking-[0.3em] text-blue-400 font-bold mb-1 font-mono">
            STUDENT ENGAGEMENT SYSTEM
          </span>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-slate-300">
            FUTURE <span className="font-extrabold text-white">WALL</span>
          </h1>
        </div>
        
        <div className="flex gap-2 sm:gap-3 items-center">
          <button
            onClick={() => setShowCounselorModal(true)}
            id="header-counselor-button"
            className="flex items-center gap-2 text-[10px] font-mono border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/60 px-3 py-1.5 rounded-full transition cursor-pointer text-emerald-300 font-bold shadow-md group"
            title="Click to pop up Sir Hamza's Counselor Voice Assistant & Circular Portrait"
          >
            <div className="relative">
              <img
                src={counselorPhotoUrl}
                alt="Sir Hamza"
                className="w-6 h-6 rounded-full object-cover border border-emerald-400 group-hover:scale-110 transition-transform"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <span>SIR HAMZA (COUNSELOR)</span>
          </button>

          <button
            onClick={() => setShowRiphahGuide(true)}
            id="header-riphah-guide-button"
            className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono border border-blue-500/30 bg-blue-950/30 hover:bg-blue-900/40 px-3 py-2 rounded-xl transition cursor-pointer text-blue-300 font-bold"
          >
            <GraduationCap size={13} className="text-blue-400" />
            PROGRAMS & FEES
          </button>

          {isAdmin ? (
            <div className="flex items-center gap-2 border border-amber-500/30 bg-amber-950/30 px-2.5 py-1 rounded-xl">
              <button
                onClick={handleOpenKeyModal}
                id="header-api-key-button"
                className="flex items-center gap-1.5 text-[10px] font-mono hover:text-white text-amber-300 transition cursor-pointer font-bold"
                title="Admin: Open Server AI Engine & API Key Settings"
              >
                <Key size={11} className="text-amber-400" />
                <span>AI KEYS CONFIG</span>
              </button>
              <span className="text-white/20">|</span>
              <button
                onClick={handleLockAdmin}
                className="text-[10px] font-mono text-slate-400 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                title="Exit / Lock Admin Mode"
              >
                <Lock size={10} />
                <span>LOCK ADMIN</span>
              </button>
            </div>
          ) : null}

          <div className="text-right hidden sm:block">
            <p className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">Session Status</p>
            <p className="text-xs font-mono text-emerald-400 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
              LIVE_RENDERING_SUCCESS
            </p>
          </div>

          {step !== 'welcome' ? (
            <button
              onClick={handleReset}
              id="header-restart-button"
              className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 hover:text-blue-400 border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 rounded-xl transition"
            >
              <RefreshCw size={11} className="animate-spin-slow" />
              RESET SESSION
            </button>
          ) : (
            <div className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center bg-white/5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto flex flex-col justify-center items-center py-8 px-4 sm:px-6 relative z-20">
        
        <AnimatePresence mode="wait">
          
          {/* STEP 1: WELCOME SCREEN */}
          {step === 'welcome' && (
            <motion.div
              key="step-welcome"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="text-center space-y-8 w-full"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 px-4 py-1.5 rounded-full bg-blue-950/30 border border-blue-900/50 uppercase tracking-wider font-mono">
                  <Star size={12} className="fill-blue-400" />
                  Pioneering Student Futures
                </span>
                
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-100 leading-[1.1] font-sans">
                  Meet the Future Version of Yourself
                </h1>
                
                <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                  Welcome to the Future Wall. Today, you'll embark on an inspiring AI-guided journey. We'll capture your portrait, explore your dream career, and visualize your future professional self with curated college advice.
                </p>
              </div>

              {/* Showcase Previews Grid */}
              <div className="py-4">
                <ShowcaseCarousel isAdmin={isAdmin} />
              </div>

              {/* Centered call to action */}
              <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3 items-center">
                <button
                  onClick={handleStart}
                  id="welcome-start-button"
                  className="inline-flex items-center gap-2.5 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-xl shadow-blue-600/10 hover:shadow-blue-600/20 hover:scale-[1.02] active:scale-[0.98] transition duration-200 uppercase tracking-wider cursor-pointer"
                >
                  Step Inside The Future
                  <ArrowRight size={16} />
                </button>

                <button
                  onClick={() => setShowCounselorModal(true)}
                  id="welcome-counselor-button"
                  className="inline-flex items-center gap-2 border border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-950/20 hover:bg-emerald-900/30 text-emerald-200 px-6 py-3.5 rounded-xl font-semibold text-sm transition cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Talk to Sir Hamza (Admissions Counselor)
                </button>

                <button
                  onClick={() => setShowRiphahGuide(true)}
                  id="welcome-riphah-guide-button"
                  className="inline-flex items-center gap-2 border border-white/10 hover:border-blue-500/40 bg-white/5 hover:bg-white/10 text-slate-200 px-6 py-3.5 rounded-xl font-semibold text-sm transition cursor-pointer"
                >
                  <BookOpen size={16} className="text-blue-400" />
                  Programs & Fees
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: PROFILE SETUP (NAME & PHOTO) */}
          {step === 'setup' && (
            <motion.div
              key="step-setup"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-lg space-y-6"
            >
              <div className="text-center space-y-2">
                <span className="text-[10px] font-bold text-blue-500 font-mono tracking-widest uppercase">
                  STEP 01 OF 02 // CAPTURE IDENTITY
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100 font-sans">
                  Your Identity coordinates
                </h2>
                <p className="text-slate-400 text-xs">
                  Enter your name (optional) and stand alone in front of the camera.
                </p>
              </div>

              {/* Input Form Card */}
              <div className="bg-[#0a0c14] border border-white/5 rounded-3xl p-6 space-y-5 shadow-xl relative overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                
                {/* Name Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase pl-0.5">
                    Your First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
                      <User size={15} />
                    </div>
                    <input
                      type="text"
                      maxLength={15}
                      placeholder="e.g. Alex"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#020408] border border-white/10 text-slate-100 rounded-xl py-3 pl-11 pr-4 text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                    />
                  </div>
                </div>

                {/* Photo Capture Section */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase pl-0.5">
                    Camera Portrait
                  </label>
                  <CameraCapture
                    onPhotoCaptured={handlePhotoCaptured}
                    savedPhoto={photo}
                    onClear={handleClearPhoto}
                  />
                </div>
              </div>

              {/* Action buttons row */}
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('welcome')}
                  id="setup-back-button"
                  className="flex items-center justify-center gap-1.5 border border-slate-800 hover:border-slate-700 text-slate-300 px-5 py-3 rounded-xl text-xs font-semibold hover:bg-slate-900 transition active:scale-95"
                >
                  <ArrowLeft size={14} />
                  Back
                </button>
                <button
                  onClick={handleProceedToCareer}
                  disabled={!photo}
                  id="setup-next-button"
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-850 disabled:text-slate-500 text-white py-3 rounded-xl font-semibold shadow transition active:scale-95 cursor-pointer"
                >
                  Choose Your Dream Career
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: DREAM CAREER SELECTION */}
          {step === 'career' && (
            <motion.div
              key="step-career"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full flex flex-col items-center space-y-6"
            >
              <div className="text-center space-y-2">
                <span className="text-[10px] font-bold text-blue-500 font-mono tracking-widest uppercase">
                  STEP 02 OF 02 // CHOOSE CAREER
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100 font-sans">
                  What is your post-graduation dream?
                </h2>
                <p className="text-slate-400 text-xs">
                  Select your desired trajectory below, or type your own custom specialty.
                </p>
              </div>

              {/* Grid Selector */}
              <CareerSelector
                selectedCareer={career}
                onSelectCareer={setCareer}
              />

              {/* Action buttons row */}
              <div className="flex gap-3 w-full max-w-md">
                <button
                  onClick={() => setStep('setup')}
                  id="career-back-button"
                  className="flex items-center justify-center gap-1.5 border border-slate-800 hover:border-slate-700 text-slate-300 px-5 py-3.5 rounded-xl text-xs font-semibold hover:bg-slate-900 transition active:scale-95"
                >
                  <ArrowLeft size={14} />
                  Back
                </button>
                <button
                  onClick={handleVisualizeFuture}
                  disabled={!career}
                  id="career-visualize-button"
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-850 disabled:text-slate-500 text-white py-3.5 rounded-xl font-bold text-sm shadow transition active:scale-95 cursor-pointer"
                >
                  Visualize My Future Self
                  <Sparkles size={14} />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: PROCESSING/LOADING STATE */}
          {step === 'loading' && (
            <motion.div
              key="step-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex justify-center"
            >
              {loadingError && (
                <div className="absolute top-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 p-3 rounded-xl text-xs max-w-sm font-mono text-center flex items-center gap-2">
                  <Info size={14} />
                  {loadingError}
                </div>
              )}
              <LoadingScreen career={career} />
            </motion.div>
          )}

          {/* STEP 5: THE FUTURE PROFILE DASHBOARD */}
          {step === 'result' && profile && (
            <motion.div
              key="step-result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full"
            >
              <FutureProfileCard
                profile={profile}
                rawPhoto={photo}
                onStartChat={handleStartChat}
                onReset={handleReset}
              />
            </motion.div>
          )}

          {/* STEP 6: FUTURE CONVERSATION CHAT */}
          {step === 'chat' && profile && (
            <motion.div
              key="step-chat"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full"
            >
              <FutureChat
                profile={profile}
                onBack={handleBackToProfile}
                onOpenCounselor={() => setShowCounselorModal(true)}
                customApiKey={customApiKey}
                customOpenAiApiKey={customOpenAiApiKey}
                activeAiService={activeAiService}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Elegant, humble platform credits footer */}
      <footer className="w-full py-4 text-center border-t border-slate-900/60 bg-slate-950 select-none flex flex-col sm:flex-row items-center justify-between px-6 gap-2">
        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
          AI Future Wall • Crafted with Google Gemini Platform • Admissions Open Day © 2026
        </p>
        
        {/* Subtle Admin Backend Portal Trigger */}
        <button
          onClick={() => {
            if (isAdmin) {
              handleLockAdmin();
            } else {
              setShowAdminAuthModal(true);
            }
          }}
          className={`inline-flex items-center gap-1.5 text-[10px] font-mono px-3 py-1 rounded-full border transition cursor-pointer ${
            isAdmin
              ? 'bg-amber-950/40 border-amber-500/40 text-amber-300 hover:bg-amber-900/50'
              : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300 hover:bg-white/10'
          }`}
          title={isAdmin ? "Click to Lock & Exit Admin Mode" : "Click to access Admin Backend"}
        >
          <Shield size={11} className={isAdmin ? "text-amber-400" : "text-slate-500"} />
          <span>{isAdmin ? "ADMIN MODE ACTIVE (LOCK)" : "ADMIN BACKEND"}</span>
        </button>
      </footer>

      {/* Persistent Floating Circular Counselor Widget */}
      <button
        onClick={() => setShowCounselorModal(true)}
        className="fixed bottom-5 right-5 z-40 bg-[#0a0c14] border-2 border-emerald-500/60 hover:border-emerald-400 p-2 rounded-full shadow-2xl flex items-center gap-3 hover:scale-105 transition-all cursor-pointer group"
        title="Click to pop up Sir Hamza's Counselor Voice Assistant & Circular Image"
      >
        <div className="relative">
          <img
            src={counselorPhotoUrl}
            alt="Sir Hamza - Admissions Counselor"
            className="w-12 h-12 rounded-full object-cover border-2 border-emerald-400"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#0a0c14] rounded-full animate-pulse" />
        </div>
        <div className="hidden sm:flex flex-col text-left pr-3">
          <span className="text-xs font-bold text-white font-sans group-hover:text-emerald-400 transition">
            Sir Hamza Ahmed
          </span>
          <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            Admissions Counselor
          </span>
        </div>
      </button>

      {/* ADMIN AUTHENTICATION MODAL */}
      <AnimatePresence>
        {showAdminAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0a0c14] border border-amber-500/30 rounded-3xl p-6 max-w-sm w-full space-y-5 shadow-2xl relative text-left"
            >
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"></div>
              
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest flex items-center gap-1 font-bold">
                    <ShieldCheck size={12} />
                    ADMIN PORTAL ACCESS
                  </span>
                  <h3 className="text-lg font-bold text-white">Unlock Admin Backend</h3>
                </div>
                <button
                  onClick={() => setShowAdminAuthModal(false)}
                  className="text-slate-500 hover:text-slate-300"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Enter the Admin Passcode to enable showcase image editing, Sir Hamza photo customization, and server AI credentials.
              </p>

              <form onSubmit={handleUnlockAdmin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Admin Passcode (Default: 1234)
                  </label>
                  <input
                    type="password"
                    placeholder="Enter PIN (e.g. 1234)"
                    value={adminPinInput}
                    onChange={(e) => {
                      setAdminPinInput(e.target.value);
                      setAdminPinError('');
                    }}
                    className="w-full bg-[#020408] border border-white/10 text-slate-100 rounded-xl py-2.5 px-4 text-xs font-mono focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all"
                  />
                  {adminPinError && (
                    <p className="text-[10px] text-red-400 font-mono mt-1">{adminPinError}</p>
                  )}
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAdminAuthModal(false)}
                    className="flex-1 border border-slate-800 text-slate-400 py-2.5 rounded-xl text-xs font-semibold hover:bg-slate-900 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-2.5 rounded-xl text-xs font-bold shadow transition flex items-center justify-center gap-1.5"
                  >
                    <Unlock size={13} />
                    Unlock Backend
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* API Key Configuration Modal (Admin Only) */}
      <AnimatePresence>
        {showKeyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#0a0c14] border border-white/10 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl relative text-left"
            >
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>
              
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-blue-400 uppercase tracking-widest font-bold">
                    ADMIN BACKEND • SYSTEM SETTINGS
                  </span>
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                    (activeAiService === 'gemini' && customApiKey) || (activeAiService === 'openai' && customOpenAiApiKey)
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-slate-500/10 border-slate-500/20 text-slate-400'
                  }`}>
                    {activeAiService === 'gemini' 
                      ? (customApiKey ? "CUSTOM GEMINI ACTIVE" : "USING SYSTEM DEFAULT")
                      : (customOpenAiApiKey ? "CUSTOM CHATGPT ACTIVE" : "USING CHATGPT FALLBACK")}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">AI Engine Configuration</h3>
                <p className="text-xs text-slate-400">
                  Select your active AI engine and customize backend credentials.
                </p>
              </div>

              {/* Provider Selection Tabs */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pl-0.5">
                  Active AI Engine
                </label>
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setSelectedService('gemini')}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      selectedService === 'gemini'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Google Gemini
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedService('openai')}
                    className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      selectedService === 'openai'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    OpenAI ChatGPT
                  </button>
                </div>
              </div>

              <div className="space-y-3.5">
                {/* Gemini Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pl-0.5">
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    placeholder={customApiKey ? "••••••••••••••••" : "AIzaSy..."}
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    className="w-full bg-[#020408] border border-white/10 text-slate-100 rounded-xl py-2.5 px-4 text-xs font-mono focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                </div>

                {/* OpenAI / ChatGPT Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider pl-0.5">
                    ChatGPT (OpenAI) API Key
                  </label>
                  <input
                    type="password"
                    placeholder={customOpenAiApiKey ? "••••••••••••••••" : "sk-..."}
                    value={openAiKeyInput}
                    onChange={(e) => setOpenAiKeyInput(e.target.value)}
                    className="w-full bg-[#020408] border border-white/10 text-slate-100 rounded-xl py-2.5 px-4 text-xs font-mono focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
                  />
                </div>

                <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                  The API keys are securely processed server-side. They never persist on external databases.
                </p>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setShowKeyModal(false)}
                  className="flex-1 border border-slate-800 hover:border-slate-700 text-slate-300 py-2.5 rounded-xl text-xs font-semibold hover:bg-slate-900 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleSaveApiKey(keyInput, openAiKeyInput, selectedService);
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-xl text-xs font-semibold shadow transition cursor-pointer"
                >
                  Save Configuration
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Riphah Programs, Fee Structure & Salam Scholarship Guide Modal */}
      <RiphahGuideModal
        isOpen={showRiphahGuide}
        onClose={() => setShowRiphahGuide(false)}
        onSelectCareer={(c) => {
          setCareer(c);
          if (step === 'welcome') setStep('setup');
        }}
      />

      {/* Riphah Admissions Counselor Voice Assistant Modal */}
      <AdmissionsCounselorModal
        isOpen={showCounselorModal}
        onClose={() => setShowCounselorModal(false)}
        customApiKey={customApiKey}
        customOpenAiApiKey={customOpenAiApiKey}
        activeAiService={activeAiService}
        isAdmin={isAdmin}
      />

    </div>
  );
}
