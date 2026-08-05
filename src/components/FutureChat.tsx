/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, FutureProfile } from '../types';
import { Send, ArrowLeft, Loader2, AlertCircle, Compass, Mic, MicOff, Volume2, VolumeX, Globe, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSirHamzaPhoto } from '../data/counselorPhoto';

interface FutureChatProps {
  profile: FutureProfile;
  onBack: () => void;
  onOpenCounselor?: () => void;
  customApiKey?: string;
  customOpenAiApiKey?: string;
  activeAiService?: 'gemini' | 'openai';
}

export default function FutureChat({ profile, onBack, onOpenCounselor, customApiKey, customOpenAiApiKey, activeAiService }: FutureChatProps) {
  const [counselorPhotoUrl] = useSirHamzaPhoto();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [voiceLang, setVoiceLang] = useState<'ur-PK' | 'en-PK'>('ur-PK');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Suggested quick-questions (Bilingual English & Roman Urdu)
  const suggestedQuestions = [
    `Riphah mein CS aur AI ki fee kitni hai?`,
    `Salam scholarship ke liye kitne marks chahiye?`,
    `What skills should I focus on during college?`,
    `Riphah mein admission eligibility kya hai?`,
    `What does a typical day look like for you?`
  ];

  // Initialize Speech Synthesis & Welcome message
  useEffect(() => {
    const welcomeText = `Salam ${profile.name}! I am your future self in ${profile.year}, working as a ${profile.career} at ${profile.workplace}. Riphah International University se parh kar mera career bohot achha set hua. Ask me anything in Urdu or English!`;
    
    const welcomeMsg: ChatMessage = {
      id: 'welcome',
      sender: 'future-self',
      text: welcomeText,
      timestamp: new Date()
    };
    setMessages([welcomeMsg]);

    if (autoSpeak) {
      speakText(welcomeText);
    }
  }, [profile]);

  // Scroll to bottom of message list whenever messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Text-To-Speech function using Web Speech API
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop any active speech

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Attempt to pick an Urdu or Pakistani/South Asian English voice if available in browser
    const voices = window.speechSynthesis.getVoices();
    const urduVoice = voices.find(v => v.lang.includes('ur') || v.lang.includes('PK') || v.name.toLowerCase().includes('pakistan') || v.name.toLowerCase().includes('hindi'));
    
    if (urduVoice && voiceLang === 'ur-PK') {
      utterance.voice = urduVoice;
      utterance.lang = 'ur-PK';
    } else {
      utterance.lang = voiceLang === 'ur-PK' ? 'ur-PK' : 'en-PK';
    }

    utterance.pitch = 1.0;
    utterance.rate = 0.95; // Clear natural pace

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Stop Speech Synthesis
  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Speech Recognition (Microphone Voice Input)
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorText('Voice input is not supported in this browser. Please type your message.');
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

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInputMessage(transcript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e: any) {
      console.error("Speech recognition error:", e);
      setIsListening(false);
    }
  };

  // Submit message to Express backend API
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    stopSpeech();
    setErrorText('');
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const historyPayload = messages.map(msg => ({
        sender: msg.sender,
        text: msg.text
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          profile: profile,
          customApiKey: customApiKey || undefined,
          customOpenAiApiKey: customOpenAiApiKey || undefined,
          activeAiService: activeAiService
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      
      const replyMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'future-self',
        text: data.reply,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, replyMsg]);

      // Auto-speak response if voice assistant is enabled
      if (autoSpeak) {
        speakText(data.reply);
      }
    } catch (err: any) {
      console.error("Chat API failure:", err);
      setErrorText('Could not sync with future self. Re-establishing telemetry link...');
      
      setTimeout(() => {
        const fallbackReplies = [
          `Riphah International University Lahore Campus mein hands-on practical labs aur faculty support bohot zabardast hai! Keep studying hard!`,
          `Don't worry about initial programming or engineering challenges. Focus on building real projects and applying for Salam scholarships.`,
          `Networking and collaborating in Riphah student design hubs will accelerate your career growth tremendously.`
        ];
        const replyText = fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
        const recoveredMsg: ChatMessage = {
          id: Math.random().toString(),
          sender: 'future-self',
          text: replyText,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, recoveredMsg]);
        setErrorText('');
        if (autoSpeak) speakText(replyText);
      }, 1500);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div id="future-chat-root" className="w-full max-w-4xl mx-auto bg-[#0a0c14] border border-white/5 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[650px]">
      
      {/* Top Banner */}
      <div className="bg-[#020408] border-b border-white/5 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              stopSpeech();
              onBack();
            }}
            id="chat-back-button"
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 py-1.5 px-3 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 transition cursor-pointer"
          >
            <ArrowLeft size={13} />
            View Profile
          </button>

          {onOpenCounselor && (
            <button
              onClick={onOpenCounselor}
              className="flex items-center gap-2 text-xs text-emerald-300 hover:text-emerald-100 py-1 px-3 rounded-full border border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-900/60 transition cursor-pointer font-medium shadow-sm group"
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
              <span>Sir Hamza (Counselor)</span>
            </button>
          )}
        </div>

        <div className="text-center">
          <p className="text-sm font-bold text-slate-100 flex items-center justify-center gap-1.5 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Chatting with {profile.name} (Year {profile.year})
          </p>
          <p className="text-[10px] text-blue-400 font-mono uppercase tracking-wider mt-0.5 flex items-center justify-center gap-1">
            <Sparkles size={10} />
            PAKISTANI BILINGUAL VOICE ASSISTANT ENABLED
          </p>
        </div>

        {/* Voice Assistant Toggles */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <button
            onClick={() => setVoiceLang(prev => prev === 'ur-PK' ? 'en-PK' : 'ur-PK')}
            className="flex items-center gap-1 text-[10px] font-mono border border-blue-500/20 bg-blue-950/30 text-blue-300 px-2.5 py-1.5 rounded-lg hover:bg-blue-900/40 transition cursor-pointer"
            title="Switch Voice Language"
          >
            <Globe size={11} />
            {voiceLang === 'ur-PK' ? 'URDU / ROMAN' : 'ENGLISH'}
          </button>

          {/* Auto-Read Voice Toggle */}
          <button
            onClick={() => {
              if (isSpeaking) stopSpeech();
              setAutoSpeak(!autoSpeak);
            }}
            className={`p-1.5 rounded-lg border text-xs transition cursor-pointer ${
              autoSpeak 
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-400' 
                : 'bg-white/5 border-white/10 text-slate-500'
            }`}
            title={autoSpeak ? 'Auto Voice Response ON' : 'Auto Voice Response OFF'}
          >
            {autoSpeak ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      {/* Messages Scroll Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0a0c14]">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isSelf = msg.sender === 'future-self';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${isSelf ? 'justify-start' : 'justify-end'}`}
              >
                <div className={`max-w-xl rounded-2xl p-4 text-sm leading-relaxed relative group ${
                  isSelf
                    ? 'bg-[#020408] text-slate-200 border border-white/5 rounded-tl-none'
                    : 'bg-blue-600 text-white font-medium rounded-tr-none shadow-md'
                }`}>
                  <p className="whitespace-pre-line font-sans">
                    {msg.text}
                  </p>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    {isSelf && (
                      <button
                        onClick={() => speakText(msg.text)}
                        className="text-slate-500 hover:text-blue-400 text-[10px] font-mono flex items-center gap-1 cursor-pointer transition"
                        title="Read message aloud"
                      >
                        <Volume2 size={12} /> Read Aloud
                      </button>
                    )}

                    <span className={`text-[9px] font-mono ${
                      isSelf ? 'text-slate-500' : 'text-blue-200 ml-auto'
                    }`}>
                      {isSelf ? `${profile.career.toUpperCase()} (${profile.year})` : 'STUDENT (2026)'}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* AI Typing Indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-[#020408] border border-white/5 text-slate-400 rounded-2xl rounded-tl-none p-4 flex items-center gap-2 text-xs">
              <Loader2 size={14} className="animate-spin text-blue-400" />
              <span className="font-mono tracking-wider">FUTURE_SELF_TRANSMITTING...</span>
            </div>
          </motion.div>
        )}

        {/* Listening Pulsing Banner */}
        {isListening && (
          <div className="flex items-center justify-center gap-2 bg-blue-600/20 border border-blue-500/40 text-blue-300 p-3 rounded-2xl text-xs font-mono max-w-sm mx-auto animate-pulse">
            <Mic size={16} className="text-blue-400 animate-bounce" />
            <span>Listening in {voiceLang === 'ur-PK' ? 'Urdu / Roman Urdu' : 'English'}... Speak now!</span>
          </div>
        )}

        {/* Error warning bar */}
        {errorText && (
          <div className="flex items-center justify-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-300 p-2.5 rounded-xl text-xs font-mono max-w-md mx-auto">
            <AlertCircle size={14} />
            {errorText}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Questions */}
      {messages.length < 6 && (
        <div className="bg-[#020408] px-4 py-2 border-t border-white/5 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-blue-400 bg-[#0a0c14] hover:bg-white/5 border border-white/5 hover:border-blue-500/20 px-3.5 py-1.5 rounded-full transition shrink-0 font-sans cursor-pointer"
            >
              <Compass size={11} className="text-blue-400" />
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Messaging Input Area with Voice Mic */}
      <div className="bg-[#020408] p-4 border-t border-white/5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputMessage);
          }}
          className="flex gap-2.5"
        >
          {/* Microphone Voice Button */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-3 rounded-xl border transition cursor-pointer shrink-0 ${
              isListening 
                ? 'bg-rose-600 text-white border-rose-500 animate-pulse' 
                : 'bg-[#0a0c14] border-white/10 text-slate-400 hover:text-blue-400 hover:border-blue-500/30'
            }`}
            title={isListening ? 'Stop Listening' : 'Speak into Microphone (Voice Assistant)'}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={isListening ? "Listening... Speak in Urdu or English" : `Ask your future self about Riphah, fees, or your career in Urdu/English...`}
            className="flex-1 bg-[#0a0c14] border border-white/10 rounded-xl py-3 px-4 text-sm text-slate-100 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all placeholder:text-slate-500"
          />
          
          <button
            type="submit"
            id="chat-send-submit"
            disabled={!inputMessage.trim() || isTyping}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-850 disabled:text-slate-500 text-white p-3 rounded-xl shadow-lg transition active:scale-95 shrink-0 cursor-pointer"
          >
            <Send size={16} />
          </button>
        </form>
      </div>

    </div>
  );
}
