/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, Upload, Eye, User, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraCaptureProps {
  onPhotoCaptured: (photoBase64: string) => void;
  savedPhoto: string | null;
  onClear: () => void;
}

export default function CameraCapture({ onPhotoCaptured, savedPhoto, onClear }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string>('');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Start camera stream
  const startCamera = async (deviceId?: string) => {
    try {
      stopCamera();
      setCameraError('');
      
      const constraints: MediaStreamConstraints = {
        video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      setCameraActive(true);
      setHasPermission(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setHasPermission(false);
      setCameraError(err.message || 'Could not access the camera. Please upload an image instead.');
    }
  };

  // Load available camera devices
  const loadDevices = async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = allDevices.filter(device => device.kind === 'videoinput');
      setDevices(videoDevices);
      if (videoDevices.length > 0 && !activeDeviceId) {
        setActiveDeviceId(videoDevices[0].deviceId);
      }
    } catch (err) {
      console.warn("Could not list video devices:", err);
    }
  };

  useEffect(() => {
    if (!savedPhoto) {
      startCamera(activeDeviceId);
      loadDevices();
    }
    return () => {
      stopCamera();
    };
  }, [savedPhoto, activeDeviceId]);

  // Capture snapshot from video stream
  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      
      // Calculate best crop/size for portrait image
      const size = Math.min(video.videoWidth, video.videoHeight);
      canvas.width = size;
      canvas.height = size;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw centered square crop from video
        const sx = (video.videoWidth - size) / 2;
        const sy = (video.videoHeight - size) / 2;
        ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
        
        const base64Image = canvas.toDataURL('image/jpeg', 0.9);
        onPhotoCaptured(base64Image);
        stopCamera();
      }
    }
  };

  // Switch camera source
  const switchCamera = () => {
    if (devices.length > 1) {
      const currentIndex = devices.findIndex(d => d.deviceId === activeDeviceId);
      const nextIndex = (currentIndex + 1) % devices.length;
      setActiveDeviceId(devices[nextIndex].deviceId);
    }
  };

  // Handle uploaded file
  const processFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          onPhotoCaptured(e.target.result as string);
          stopCamera();
        }
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please upload a valid image file (PNG, JPG, or WEBP).");
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div id="camera-capture-root" className="w-full">
      <AnimatePresence mode="wait">
        {!savedPhoto ? (
          <motion.div
            key="capture-controls"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center"
          >
            {hasPermission !== false && !cameraError ? (
              <div className="relative w-full max-w-md aspect-square bg-[#020408] border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
                {/* Video Stream */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                  id="camera-video-stream"
                />
                
                {/* High Tech Face Target Overlay */}
                <div className="absolute inset-0 border-[2px] border-blue-500/10 pointer-events-none flex items-center justify-center">
                  <div className="w-72 h-72 rounded-full border-2 border-dashed border-blue-500/40 flex items-center justify-center animate-pulse">
                    <div className="w-12 h-12 border-t-2 border-l-2 border-blue-400 absolute top-0 left-0"></div>
                    <div className="w-12 h-12 border-t-2 border-r-2 border-blue-400 absolute top-0 right-0"></div>
                    <div className="w-12 h-12 border-b-2 border-l-2 border-blue-400 absolute bottom-0 left-0"></div>
                    <div className="w-12 h-12 border-b-2 border-r-2 border-blue-400 absolute bottom-0 right-0"></div>
                    
                    {/* Tiny Target Cross */}
                    <div className="w-2 h-2 rounded-full bg-blue-400/60"></div>
                  </div>
                </div>

                {/* Grid Scanning Lines Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none"></div>

                {/* Top Overlay Bar */}
                <div className="absolute top-3 left-3 right-3 flex justify-between items-center bg-[#020408]/80 backdrop-blur-md py-1.5 px-3 rounded-lg border border-white/10 pointer-events-auto">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping"></span>
                    <span className="text-xs font-medium text-slate-300 font-mono">KIOSK_CAM_FEED_ONLINE</span>
                  </div>
                  {devices.length > 1 && (
                    <button
                      onClick={switchCamera}
                      id="camera-switch-button"
                      className="p-1 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded transition"
                      title="Switch Camera"
                    >
                      <RefreshCw size={15} />
                    </button>
                  )}
                </div>

                {/* Capture Action Overlay Button */}
                <div className="absolute bottom-4 inset-x-0 flex justify-center">
                  <button
                    onClick={capturePhoto}
                    id="camera-snap-button"
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-full font-semibold shadow-lg hover:shadow-blue-500/20 active:scale-95 transition pointer-events-auto font-sans cursor-pointer"
                  >
                    <Camera size={18} />
                    Capture Photo
                  </button>
                </div>
              </div>
            ) : (
              /* Fallback Drag & Drop Image Uploader when Camera denied */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative w-full max-w-md aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-all ${
                  isDragOver 
                    ? 'border-blue-400 bg-blue-950/20' 
                    : 'border-white/10 bg-[#0a0c14] hover:bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <input
                  type="file"
                  id="camera-file-uploader-fallback"
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={handleFileInput}
                />
                
                {cameraError && (
                  <div className="absolute top-4 left-4 right-4 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2 flex items-start gap-2 text-left">
                    <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={14} />
                    <span className="text-[10px] text-amber-300 font-mono leading-tight">
                      CAMERA_INACTIVE: {cameraError.substring(0, 100)}...
                    </span>
                  </div>
                )}

                <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center text-slate-400 mb-4 border border-white/5">
                  <Upload size={24} />
                </div>
                
                {/* Text prompt */}
                <h4 className="text-sm font-semibold text-slate-200 mb-1">
                  Drag and Drop your Photo
                </h4>
                <p className="text-xs text-slate-400 max-w-xs mb-4 px-2">
                  Camera permission disabled or unavailable. Drag your file here, or click to browse.
                </p>
                
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 px-3 py-1.5 rounded-lg bg-blue-950/30 border border-blue-900/40 pointer-events-none">
                  <ImageIcon size={14} />
                  Choose Image File
                </span>
              </div>
            )}
            
            {/* Quick Toggle for direct Upload option */}
            {hasPermission !== false && !cameraError && (
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="text-[11px] text-slate-500 font-mono">OR</span>
                <label className="text-[11px] font-semibold text-slate-400 hover:text-blue-400 cursor-pointer flex items-center gap-1 transition">
                  <Upload size={12} />
                  Upload a photo instead
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileInput}
                  />
                </label>
              </div>
            )}
          </motion.div>
        ) : (
          /* Preview Mode */
          <motion.div
            key="capture-preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center"
          >
            <div className="relative w-full max-w-xs aspect-square rounded-2xl overflow-hidden border border-blue-500/30 shadow-2xl">
              <img
                src={savedPhoto}
                alt="Captured Snapshot"
                className="w-full h-full object-cover scale-x-[-1]"
                referrerPolicy="no-referrer"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-[#020408] via-transparent to-[#020408]/20 pointer-events-none"></div>
              
              {/* Bottom Badge */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 bg-[#020408]/85 backdrop-blur-md py-1.5 px-3 rounded-lg border border-white/10">
                <div className="w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                  <User size={10} className="text-blue-400" />
                </div>
                <span className="text-[10px] text-slate-300 font-semibold font-mono">IDENTITY_LOCKED</span>
              </div>
            </div>

            <button
              onClick={onClear}
              id="camera-retake-button"
              className="mt-4 flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 px-3 py-1.5 rounded-lg border border-white/10 hover:border-blue-500/20 bg-white/5 hover:bg-white/10 transition"
            >
              <RefreshCw size={12} />
              Retake / Upload Different Photo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
