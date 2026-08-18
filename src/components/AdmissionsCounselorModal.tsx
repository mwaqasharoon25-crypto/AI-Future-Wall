/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, MicOff, Volume2, VolumeX, Sparkles, Building2, Award, PhoneCall, CheckCircle2, Loader2, Compass, Globe, UserCheck, MessageSquare, Maximize2, Headphones, Camera, Edit3, Upload, RotateCcw, Image as ImageIcon, Link as LinkIcon, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSirHamzaPhoto, DEFAULT_SIR_HAMZA_PHOTO } from '../data/counselorPhoto';
import { compressImageFile } from '../utils/imageCompressor';

interface AdmissionsCounselorModalProps {
  isOpen: boolean;
  onClose: () => void;
  customApiKey?: string;
  customOpenAiApiKey?: string;
  activeAiService?: 'gemini' | 'openai';
  isAdmin?: boolean;
}

interface CounselorMessage {
  id: string;
  sender: 'counselor' | 'student';
  text: string;
  timestamp: Date;
}

// Strip Markdown and format text for fluent natural audio speech
export function cleanTextForAudio(rawText: string): string {
  if (!rawText) return '';
  return rawText
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/#/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    .replace(/BSCS/gi, 'B S C S')
    .replace(/BSAI/gi, 'B S A I')
    .replace(/BSSE/gi, 'B S S E')
    .replace(/DPT/gi, 'D P T')
    .replace(/Pharm-D/gi, 'Pharm D')
    .replace(/Rs\./gi, 'Rupees')
    .replace(/%/g, ' percent ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\n+/g, ' ')
    .trim();
}

export default function AdmissionsCounselorModal({
  isOpen,
  onClose,
  customApiKey,
  customOpenAiApiKey,
  activeAiService,
  isAdmin = false
}: AdmissionsCounselorModalProps) {
  const [messages, setMessages] = useState<CounselorMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [autoVoice, setAutoVoice] = useState<boolean>(true);
  const [voiceLang, setVoiceLang] = useState<'ur-PK' | 'hi-IN' | 'en-PK'>('ur-PK');
  const [errorText, setErrorText] = useState<string>('');
  const [showEnlargedPhoto, setShowEnlargedPhoto] = useState<boolean>(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Counselor Photo URL (Sir Hamza - Admissions Counselor)
  const [counselorPhotoUrl, setCounselorPhotoUrl, resetCounselorPhoto] = useSirHamzaPhoto();

  // Photo Editing States
  const [showEditPhotoModal, setShowEditPhotoModal] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [editTab, setEditTab] = useState<'upload' | 'preset' | 'url'>('upload');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleOpenEditPhoto = () => {
    setPreviewImage(counselorPhotoUrl);
    setImageUrlInput(counselorPhotoUrl.startsWith('data:') ? '' : counselorPhotoUrl);
    setEditTab('upload');
    setShowEditPhotoModal(true);
  };

  const handleCloseEditPhoto = () => {
    setShowEditPhotoModal(false);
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
    try {
      const compressedDataUrl = await compressImageFile(file, 600, 0.82);
      setPreviewImage(compressedDataUrl);
    } catch (err) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          setPreviewImage(result);
        }
      };
      reader.readAsDataURL(file);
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

  const handleSavePhoto = () => {
    setCounselorPhotoUrl(previewImage || DEFAULT_SIR_HAMZA_PHOTO);
    setShowEditPhotoModal(false);
  };

  const handleResetToDefaultPhoto = () => {
    setPreviewImage(DEFAULT_SIR_HAMZA_PHOTO);
    setImageUrlInput(DEFAULT_SIR_HAMZA_PHOTO);
  };

  // Load available system voices for optimal natural Urdu/Hindi voice pairing
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Initial Welcome
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeText = `Assalam-o-Alaikum! Main Sir Hamza Ahmed hoon, Senior Admissions Counselor at Riphah International University Lahore Campus. Main aap ko degrees, 1st semester fees, aur Salam Merit Scholarships (up to 100% waiver) ke baray mein completely guide karoon ga. Aap Urdu, Roman Urdu ya English mein jo chahein poochain!`;
      
      const initialMsg: CounselorMessage = {
        id: 'counselor-welcome',
        sender: 'counselor',
        text: welcomeText,
        timestamp: new Date()
      };
      setMessages([initialMsg]);

      if (autoVoice) {
        speakCounselorText(welcomeText);
      }
    }
  }, [isOpen]);

  // Scroll chat feed
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // High-Quality Voice Synthesis (Server-side Gemini TTS with Web Speech Fallback)
  const speakCounselorText = async (text: string) => {
    if (!text) return;

    // Stop previous audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setIsSpeaking(true);

    const spokenText = cleanTextForAudio(text);

    try {
      // Try high-quality Gemini TTS API
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, customApiKey })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.audioBase64) {
          const audioSrc = `data:${data.mimeType || 'audio/mp3'};base64,${data.audioBase64}`;
          const audio = new Audio(audioSrc);
          audioRef.current = audio;

          audio.onended = () => setIsSpeaking(false);
          audio.onerror = () => fallbackWebSpeech(spokenText);

          await audio.play();
          return;
        }
      }
    } catch (e) {
      console.warn("Server TTS fallback to browser WebSpeech:", e);
    }

    // Fallback WebSpeech API with optimized South Asian (Urdu/Hindi) Voice Selection
    fallbackWebSpeech(spokenText);
  };

  const fallbackWebSpeech = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();

    // Filter out female voices to guarantee a male counselor voice
    const femaleKeywords = ['female', 'zira', 'samantha', 'heera', 'swara', 'victoria', 'karen', 'hazel', 'siri', 'cortana', 'veena', 'kalpana', 'girl', 'woman'];
    const maleVoices = voices.filter(v => {
      const name = v.name.toLowerCase();
      return !femaleKeywords.some(f => name.includes(f));
    });

    const candidateVoices = maleVoices.length > 0 ? maleVoices : voices;

    // Smart male voice selection matching Pakistani / South Asian male phonetics
    let selectedVoice = candidateVoices.find(v => {
      const n = v.name.toLowerCase();
      const l = v.lang.toLowerCase();
      return (l.includes('ur') || l.includes('hi') || l.includes('pk') || l.includes('in')) && 
             (n.includes('male') || n.includes('hemant') || n.includes('rishi') || n.includes('ravi') || n.includes('man'));
    }) || candidateVoices.find(v => {
      const n = v.name.toLowerCase();
      return n.includes('male') || n.includes('david') || n.includes('mark') || n.includes('george') || n.includes('uk english male') || n.includes('us english male');
    }) || candidateVoices.find(v => {
      const l = v.lang.toLowerCase();
      return l.includes('ur') || l.includes('hi') || l.includes('pk') || l.includes('in');
    }) || candidateVoices[0];

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    } else {
      utterance.lang = voiceLang === 'hi-IN' ? 'hi-IN' : 'ur-PK';
    }

    // Set pitch to 0.85 for a warm, respectful, deep adult male counselor voice
    utterance.pitch = 0.85;
    utterance.rate = 0.90;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Voice Input Speech Recognition
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorText('Browser does not support mic input. Please type your query.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = voiceLang === 'ur-PK' ? 'ur-PK' : 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setErrorText('');
      };

      recognition.onresult = (e: any) => {
        let transcript = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          transcript += e.results[i][0].transcript;
        }
        setInputMessage(transcript);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (err) {
      console.error('Speech recognition error:', err);
      setIsListening(false);
    }
  };

  // Send message to Admissions Counselor API
  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    stopSpeaking();
    setErrorText('');

    const studentMsg: CounselorMessage = {
      id: Math.random().toString(),
      sender: 'student',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, studentMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const historyPayload = messages.map(m => ({
        sender: m.sender === 'student' ? 'user' : 'model',
        text: m.text
      }));

      const res = await fetch('/api/counselor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          customApiKey,
          customOpenAiApiKey,
          activeAiService
        })
      });

      if (!res.ok) throw new Error('API failed');

      const data = await res.json();
      const counselorReply = data.reply;

      const replyMsg: CounselorMessage = {
        id: Math.random().toString(),
        sender: 'counselor',
        text: counselorReply,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, replyMsg]);

      if (autoVoice) {
        speakCounselorText(counselorReply);
      }
    } catch (e: any) {
      console.error("Counselor API failure:", e);
      setErrorText("Connecting with Sir Hamza...");

      setTimeout(() => {
        const fallbackMsg: CounselorMessage = {
          id: Math.random().toString(),
          sender: 'counselor',
          text: `Riphah International University Lahore Campus mein CS, AI, DPT, Pharm-D aur BBA ke admissions open hain. Aap Raiwind Road ya Ferozepur Road campus visit kar saktay hain!`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, fallbackMsg]);
        setErrorText('');
        if (autoVoice) speakCounselorText(fallbackMsg.text);
      }, 1200);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  const quickTopics = [
    `Riphah mein Salam Merit Scholarship ka kia criteria hai?`,
    `BS Computer Science aur BSAI ki 1st semester fee kitni hai?`,
    `DPT (Doctor of Physical Therapy) ki fee aur eligibility kia hai?`,
    `Riphah Lahore Campuses kahan kahan hain?`,
    `FSc 78% marks par kitni scholarship milay gi?`
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-[#0a0c14] border border-blue-500/20 rounded-3xl w-full max-w-4xl h-[90vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        
        {/* Top Header Banner with Clickable Circular Counselor Avatar */}
        <div className="bg-[#020408] border-b border-white/10 p-4 sm:p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {/* Clickable Counselor Photo Avatar with Pulse Ring */}
            <button
              onClick={() => setShowEnlargedPhoto(true)}
              className="relative group cursor-pointer focus:outline-none shrink-0"
              title="Click to pop up full circular counselor image"
            >
              <img
                src={counselorPhotoUrl}
                alt="Sir Hamza Ahmed"
                className="w-13 h-13 rounded-full object-cover border-2 border-emerald-500 shadow-lg group-hover:scale-105 transition-transform"
                onError={(e) => { e.currentTarget.src = '/images/sir_hamza.jpg'; }}
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-[#020408] rounded-full animate-pulse" />
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Maximize2 size={14} />
              </div>
            </button>

            <div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowEnlargedPhoto(true)}
                  className="text-base font-extrabold text-white tracking-tight font-sans hover:text-emerald-400 transition cursor-pointer text-left"
                >
                  Sir Hamza Ahmed
                </button>
                <span className="text-[10px] font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md uppercase font-bold">
                  RIPHAH ADMISSIONS COUNSELOR
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                <span>Riphah International University (Lahore)</span>
                <span className="text-emerald-400 font-medium">• Online & Voice Assistant</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Edit Counselor Photo Button (Admin only) */}
            {isAdmin && (
              <button
                onClick={handleOpenEditPhoto}
                id="edit-counselor-photo-btn"
                className="flex items-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer shadow-sm"
                title="Edit or Replace Counselor Photo"
              >
                <Camera size={14} />
                <span className="hidden sm:inline">Edit Photo</span>
              </button>
            )}

            {/* Voice Accent & Language Switcher */}
            <select
              value={voiceLang}
              onChange={(e) => setVoiceLang(e.target.value as any)}
              className="text-xs bg-blue-950/40 border border-blue-500/30 text-blue-300 px-2.5 py-1.5 rounded-xl font-mono cursor-pointer focus:outline-none"
              title="Switch voice language & accent"
            >
              <option value="ur-PK">Urdu Voice (Roman Urdu)</option>
              <option value="hi-IN">Hindi/Urdu Natural Accent</option>
              <option value="en-PK">English Voice (Pakistan)</option>
            </select>

            {/* Auto Voice Toggle */}
            <button
              onClick={() => {
                if (isSpeaking) stopSpeaking();
                setAutoVoice(!autoVoice);
              }}
              className={`p-2 rounded-xl border text-xs transition cursor-pointer ${
                autoVoice 
                  ? 'bg-blue-600/20 border-blue-500/40 text-blue-400' 
                  : 'bg-white/5 border-white/10 text-slate-500'
              }`}
              title={autoVoice ? 'Voice Response ON' : 'Voice Response OFF'}
            >
              {autoVoice ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            {/* Close Modal */}
            <button
              onClick={() => {
                stopSpeaking();
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Live Speaking Indicator Bar */}
        {isSpeaking && (
          <div className="bg-emerald-950/40 border-b border-emerald-500/30 px-5 py-2 flex items-center justify-between text-xs text-emerald-300 font-mono">
            <div className="flex items-center gap-2">
              <div className="flex gap-1 items-end h-4">
                <span className="w-1 bg-emerald-400 animate-[bounce_0.6s_infinite_100ms] h-3 rounded-full" />
                <span className="w-1 bg-emerald-400 animate-[bounce_0.6s_infinite_200ms] h-4 rounded-full" />
                <span className="w-1 bg-emerald-400 animate-[bounce_0.6s_infinite_300ms] h-2 rounded-full" />
                <span className="w-1 bg-emerald-400 animate-[bounce_0.6s_infinite_400ms] h-3.5 rounded-full" />
              </div>
              <span>Sir Hamza is speaking (Native South Asian Voice Assistant)...</span>
            </div>
            <button
              onClick={stopSpeaking}
              className="text-[10px] bg-emerald-900/40 hover:bg-emerald-800/60 border border-emerald-500/30 text-white px-2.5 py-1 rounded-lg cursor-pointer"
            >
              Mute Voice
            </button>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#0a0c14]">
          <AnimatePresence initial={false}>
            {messages.map((m) => {
              const isCounselor = m.sender === 'counselor';
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${isCounselor ? 'justify-start' : 'justify-end'}`}
                >
                  <div className="flex gap-3 max-w-2xl">
                    {isCounselor && (
                      <button
                        onClick={() => setShowEnlargedPhoto(true)}
                        className="shrink-0 focus:outline-none group cursor-pointer"
                        title="Click to view full counselor portrait in circle"
                      >
                        <img
                          src={counselorPhotoUrl}
                          alt="Sir Hamza"
                          className="w-9 h-9 rounded-full object-cover border border-emerald-500/40 group-hover:scale-110 transition-transform mt-1"
                        />
                      </button>
                    )}

                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      isCounselor
                        ? 'bg-[#020408] text-slate-200 border border-white/10 rounded-tl-none shadow-md'
                        : 'bg-blue-600 text-white font-medium rounded-tr-none shadow-lg'
                    }`}>
                      <p className="whitespace-pre-line font-sans">{m.text}</p>
                      
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-white/5 text-[10px]">
                        {isCounselor && (
                          <button
                            onClick={() => speakCounselorText(m.text)}
                            className="text-slate-400 hover:text-emerald-300 flex items-center gap-1 font-mono cursor-pointer"
                          >
                            <Volume2 size={12} /> Play Natural Voice
                          </button>
                        )}
                        <span className={`font-mono ${isCounselor ? 'text-slate-500 ml-auto' : 'text-blue-200 ml-auto'}`}>
                          {isCounselor ? 'SIR HAMZA (RIPHAH COUNSELOR)' : 'PROSPECTIVE STUDENT'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {isTyping && (
            <div className="flex items-center gap-2 text-slate-400 text-xs bg-[#020408] border border-white/5 p-3 rounded-2xl w-fit font-mono">
              <Loader2 size={14} className="animate-spin text-emerald-400" />
              <span>Sir Hamza is formulating admission advice...</span>
            </div>
          )}

          {isListening && (
            <div className="flex items-center justify-center gap-2 bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 p-3 rounded-2xl text-xs font-mono max-w-sm mx-auto animate-pulse">
              <Mic size={16} className="text-emerald-400 animate-bounce" />
              <span>Listening in {voiceLang === 'ur-PK' ? 'Urdu / Roman Urdu' : 'English'}... Speak now!</span>
            </div>
          )}

          {errorText && (
            <p className="text-center text-xs text-amber-400 bg-amber-950/20 p-2 rounded-xl border border-amber-500/20">
              {errorText}
            </p>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Question Chips */}
        {messages.length < 5 && (
          <div className="bg-[#020408] px-4 py-2.5 border-t border-white/5 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
            {quickTopics.map((topic, i) => (
              <button
                key={i}
                onClick={() => handleSend(topic)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-emerald-300 bg-[#0a0c14] hover:bg-emerald-950/40 border border-white/10 hover:border-emerald-500/30 px-3.5 py-1.5 rounded-full transition shrink-0 cursor-pointer"
              >
                <Sparkles size={11} className="text-emerald-400" />
                {topic}
              </button>
            ))}
          </div>
        )}

        {/* Bottom Input Area */}
        <div className="bg-[#020408] p-4 border-t border-white/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputMessage);
            }}
            className="flex gap-2.5"
          >
            {/* Voice Mic Button */}
            <button
              type="button"
              onClick={toggleListening}
              className={`p-3 rounded-xl border transition cursor-pointer shrink-0 ${
                isListening
                  ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                  : 'bg-[#0a0c14] border-white/10 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/30'
              }`}
              title="Speak into Microphone"
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask Sir Hamza about Riphah degrees, fee structure, Salam scholarships..."
              className="flex-1 bg-[#0a0c14] border border-white/10 rounded-xl py-3 px-4 text-sm text-slate-100 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-slate-500"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-850 disabled:text-slate-500 text-white p-3 rounded-xl shadow-lg transition active:scale-95 shrink-0 cursor-pointer"
            >
              <Send size={16} />
            </button>
          </form>
        </div>

      </motion.div>

      {/* POP-UP CIRCULAR COUNSELOR PORTRAIT MODAL */}
      <AnimatePresence>
        {showEnlargedPhoto && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-[#0a0c14] border border-emerald-500/30 p-6 sm:p-8 rounded-3xl max-w-md w-full text-center relative shadow-2xl flex flex-col items-center"
            >
              <button
                onClick={() => setShowEnlargedPhoto(false)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* High-Res Large Circular Photo of Sir Hamza */}
              <div className="relative mb-5">
                <div className="w-48 h-48 rounded-full p-1.5 bg-gradient-to-tr from-emerald-500 via-teal-400 to-blue-500 shadow-2xl shadow-emerald-500/30">
                  <img
                    src={counselorPhotoUrl}
                    alt="Sir Hamza Ahmed - Riphah Admissions Counselor"
                    className="w-full h-full object-cover rounded-full border-4 border-[#0a0c14]"
                  />
                </div>
                <span className="absolute bottom-2 right-4 bg-emerald-500 border-4 border-[#0a0c14] text-white text-[10px] font-mono uppercase px-3 py-1 rounded-full flex items-center gap-1 font-bold shadow-md">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  ONLINE COUNSELOR
                </span>
              </div>

              <h3 className="text-xl font-bold text-white font-sans">
                Sir Hamza Ahmed
              </h3>
              <p className="text-xs text-emerald-400 font-mono font-semibold uppercase tracking-wider mt-1">
                Senior Admissions Counselor
              </p>
              <p className="text-xs text-slate-400 mt-1 font-sans">
                Riphah International University (Lahore Campus)
              </p>

              <div className="bg-[#020408] border border-white/10 rounded-2xl p-4 my-5 w-full text-left space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span>Personalized Academic & Career Guidance</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span>Salam Merit Scholarships (up to 100% Waiver)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                  <span>Official Admissions & Fee Structure Counselor</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 w-full">
                <button
                  onClick={() => {
                    setShowEnlargedPhoto(false);
                    handleOpenEditPhoto();
                  }}
                  className="w-full bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 font-semibold py-2.5 px-4 rounded-xl text-xs font-sans transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
                >
                  <Camera size={15} />
                  Edit / Replace Counselor Image
                </button>

                <button
                  onClick={() => {
                    setShowEnlargedPhoto(false);
                    speakCounselorText("Assalam-o-Alaikum! Main Sir Hamza Ahmed, Riphah Lahore Admissions Counselor. Main aap ki kya madad kar sakta hoon?");
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl text-xs font-sans transition flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Headphones size={15} />
                  Listen to Voice Greeting
                </button>

                <button
                  onClick={() => setShowEnlargedPhoto(false)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-medium py-2.5 px-4 rounded-xl text-xs transition cursor-pointer"
                >
                  Continue Chatting
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT SIR HAMZA COUNSELOR PHOTO MODAL */}
      <AnimatePresence>
        {showEditPhotoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg bg-[#0d111c] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#070a12]">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                    <Camera size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Edit Sir Hamza Ahmed's Photo
                    </h3>
                    <p className="text-xs text-slate-400">
                      Upload a custom photo, pick a preset, or specify an image URL
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCloseEditPhoto}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5">
                {/* Image Preview */}
                <div className="flex items-center gap-4 bg-slate-900/80 p-3.5 rounded-xl border border-white/10">
                  <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-emerald-500 shrink-0 bg-slate-950">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_SIR_HAMZA_PHOTO;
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
                        onClick={handleResetToDefaultPhoto}
                        className="inline-flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 font-medium cursor-pointer"
                      >
                        <RotateCcw size={12} />
                        Reset to Original Sir Hamza Photo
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
                      onClick={() => setEditTab('upload')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        editTab === 'upload'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <Upload size={14} />
                      Upload File
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditTab('preset')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        editTab === 'preset'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <ImageIcon size={14} />
                      Presets
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditTab('url')}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        editTab === 'url'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <LinkIcon size={14} />
                      Image URL
                    </button>
                  </div>
                </div>

                {/* Upload File Tab */}
                {editTab === 'upload' && (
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
                          ? 'border-emerald-400 bg-emerald-500/10'
                          : 'border-white/20 hover:border-emerald-400/60 bg-white/5 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="p-3 bg-emerald-600/20 rounded-full text-emerald-400">
                        <Upload size={24} />
                      </div>
                      <div className="text-xs font-bold text-slate-200">
                        Click to choose an image file or drag &amp; drop here
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Supports PNG, JPG, WEBP, GIF (Max 8MB)
                      </div>
                    </div>
                  </div>
                )}

                {/* Presets Tab */}
                {editTab === 'preset' && (
                  <div className="space-y-2">
                    <p className="text-xs text-slate-400">Select one of the built-in portrait photos:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: "Sir Hamza (Admissions Counselor)", url: "/images/sir_hamza.jpg" },
                        { label: "Ahmad (Financial Executive)", url: "/images/ahmad.jpg" },
                        { label: "Doctor Ali (Physical Therapist)", url: "/images/doctor_ali.jpg" },
                        { label: "Arsalan (Cyber Security)", url: "/images/arsalan.jpg" },
                        { label: "Ayesha (AI Engineer)", url: "/images/ayesha.jpg" },
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPreviewImage(preset.url)}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border transition text-left cursor-pointer ${
                            previewImage === preset.url
                              ? 'border-emerald-500 bg-emerald-500/20 text-white'
                              : 'border-white/10 hover:border-white/30 bg-white/5 text-slate-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-10 h-10 rounded-full object-cover border border-white/10"
                          />
                          <span className="text-xs font-semibold leading-tight">
                            {preset.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Image URL Tab */}
                {editTab === 'url' && (
                  <div className="space-y-2">
                    <label className="block text-xs text-slate-400">Enter direct image URL:</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-1 bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={handleApplyUrl}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
                      >
                        Apply URL
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-[#070a12]">
                <button
                  type="button"
                  onClick={handleCloseEditPhoto}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSavePhoto}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/20 transition cursor-pointer"
                >
                  <Check size={14} />
                  Save Photo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

