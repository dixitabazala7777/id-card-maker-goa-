import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, X, CheckCircle2, Sparkles, Image as ImageIcon, AlertCircle,
  Download, Share2, Camera, RefreshCw, Dices, ZoomIn, Move, Sparkle
} from 'lucide-react';
import heic2any from 'heic2any';
import FormatToggle from './FormatToggle';
import LiveFramePreview from './LiveFramePreview';
import { renderFormatAPFP, renderFormatBBadge } from '../utils/canvasRenderer';

// Pre-defined fun Builder Titles for HH Goa 2026
const BUILDER_TITLES = [
  'Fullstack Nomad',
  'AI Architect',
  'Goa Code Surfer',
  'Solana Craftsman',
  'Cypherpunk Sailor',
  'DeFi Alchemist',
  'Rust Wrangler',
  'Frontend Artisan',
  'Smart Contract Wizard',
  'Jungle Hacker',
];

const generateFreshBadgeId = () => {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `HHGOA-2026-${randomNum}`;
};

export default function StepWizard() {
  const [format, setFormat] = useState('badge'); // 'pfp' or 'badge'
  const [step, setStep] = useState(1);
  const [uniqueId, setUniqueId] = useState(generateFreshBadgeId());
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [builderTitle, setBuilderTitle] = useState('Goa Code Surfer');

  // Photo Crop/Fit Controls
  const [photoFile, setPhotoFile] = useState(null);
  const [photoImgElement, setPhotoImgElement] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  // Live Webcam State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);
  const hiddenCanvasRef = useRef(null);

  // Processing & Export State
  const [isProcessingHEIC, setIsProcessingHEIC] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportDataUrl, setExportDataUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);

  // Randomize Title
  const handleRandomizeTitle = () => {
    const random = BUILDER_TITLES[Math.floor(Math.random() * BUILDER_TITLES.length)];
    setBuilderTitle(random);
  };

  // Process File Selection (including HEIC parsing)
  const handleFileSelect = async (file) => {
    setErrorMessage(null);
    if (!file) return;

    let targetFile = file;

    // HEIC / HEIF handling for iPhone photos
    const isHEIC = file.name.match(/\.(heic|heif)$/i) || file.type.includes('heic') || file.type.includes('heif');
    if (isHEIC) {
      setIsProcessingHEIC(true);
      try {
        const convertedBlob = await heic2any({
          blob: file,
          toType: 'image/jpeg',
          quality: 0.9,
        });
        const blobResult = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
        targetFile = new File([blobResult], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
          type: 'image/jpeg',
        });
      } catch (err) {
        console.error('HEIC conversion failed:', err);
        setErrorMessage('Could not process HEIC file. Please select a JPG or PNG image.');
        setIsProcessingHEIC(false);
        return;
      }
      setIsProcessingHEIC(false);
    }

    setPhotoFile(targetFile);
    const objectUrl = URL.createObjectURL(targetFile);
    setPhotoPreview(objectUrl);

    // Load HTML Image Element for Canvas rendering
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setPhotoImgElement(img);
    };
    img.src = objectUrl;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  // Webcam Handlers
  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 720 }, height: { ideal: 720 }, facingMode: 'user' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera Error:', err);
      setCameraError('Unable to access webcam. Please allow permission or upload a photo.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !hiddenCanvasRef.current) return;
    const video = videoRef.current;
    const canvas = hiddenCanvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 640;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `webcam-${Date.now()}.png`, { type: 'image/png' });
        handleFileSelect(file);
        stopCamera();
      }
    }, 'image/png');
  };

  // Instant Canvas Generation & Render at 2x Resolution
  const generateCanvasExport = async () => {
    setIsExporting(true);
    setErrorMessage(null);

    const canvas = document.createElement('canvas');
    let dataUrl = null;

    try {
      if (format === 'pfp') {
        dataUrl = await renderFormatAPFP(canvas, {
          photoImg: photoImgElement,
          zoom,
          offsetX,
          offsetY,
          name: name || 'Goa Builder',
          builderTitle,
        });
      } else {
        dataUrl = await renderFormatBBadge(canvas, {
          photoImg: photoImgElement,
          zoom,
          offsetX,
          offsetY,
          uniqueId,
          name: name || 'Anonymous Builder',
          role: role || 'Fullstack Engineer',
          company,
          builderTitle,
        });
      }

      setExportDataUrl(dataUrl);
      setIsExporting(false);
      setShowShareModal(true);
    } catch (err) {
      console.error('Render error:', err);
      setErrorMessage('Export failed. Please try re-uploading your image.');
      setIsExporting(false);
    }
  };

  // Download High-Res PNG
  const handleDownload = () => {
    if (!exportDataUrl) return;
    const link = document.createElement('a');
    link.download = `HH-Goa-2026-${format === 'pfp' ? 'PFP' : 'Pass'}-${uniqueId}.png`;
    link.href = exportDataUrl;
    link.click();
  };

  // Open X (Twitter) Share Intent
  const handleShareToX = () => {
    const text = encodeURIComponent(
      `Excited to be building at HH Goa 2026! 🌴 Check out my official pass:`
    );
    const hashtags = 'FrameInGoa,HHGoa2026';
    const xUrl = `https://x.com/intent/tweet?text=${text}&hashtags=${hashtags}`;
    window.open(xUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 sm:py-10">
      
      {/* Hidden Canvas for Webcam Capture */}
      <canvas ref={hiddenCanvasRef} className="hidden" />

      {/* Main Grid: Left Column Controls, Right Column Real-time Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ==================== LEFT COLUMN: WIZARD CONTROLS (7 Cols) ==================== */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Format Switcher Pill */}
          <FormatToggle format={format} setFormat={setFormat} />

          {/* Glass Card Container with Glowing Gradient Border */}
          <motion.div
            layout
            className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden border border-white/10 shadow-2xl"
          >
            {/* Step Navigation Tabs */}
            <div className="flex items-center justify-between border-b border-[#00F5D4]/25 pb-4 overflow-x-auto gap-2">
              {[
                { id: 1, label: 'Upload Photo' },
                { id: 2, label: 'Crop & Fit' },
                { id: 3, label: 'Builder Info' },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-2 font-manrope font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition-all shrink-0 ${
                    step === s.id
                      ? 'bg-gradient-to-r from-[#FF5E7E] via-[#FF9966] to-[#00F5D4] text-[#0B132B] shadow-lg font-black'
                      : step > s.id
                      ? 'text-[#00F5D4] hover:bg-[#00F5D4]/10'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                      step === s.id
                        ? 'bg-[#0B132B] text-[#F4D03F]'
                        : step > s.id
                        ? 'bg-[#00F5D4] text-[#0B132B]'
                        : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {s.id}
                  </div>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="p-4 rounded-2xl bg-red-950/80 border border-red-500/50 text-red-200 flex items-center gap-3 text-sm">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <p>{errorMessage}</p>
              </div>
            )}

            {/* STEP 1: PHOTO UPLOAD */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-5"
              >
                <div>
                  <h3 className="font-fraunces font-bold text-2xl text-white">Upload Your Photo</h3>
                  <p className="font-manrope text-xs text-[#00F5D4] mt-1 font-semibold">
                    Supports JPG, PNG, WEBP, and iPhone HEIC photos. Instant client-side crop.
                  </p>
                </div>

                {isProcessingHEIC ? (
                  <div className="p-12 text-center border-2 border-dashed border-[#F4D03F]/50 rounded-2xl bg-[#0F172A]/70">
                    <RefreshCw className="w-10 h-10 text-[#F4D03F] animate-spin mx-auto mb-3" />
                    <p className="font-manrope font-bold text-sm text-[#F8FAFC]">Converting iPhone HEIC image...</p>
                  </div>
                ) : isCameraActive ? (
                  /* Live Webcam Stream */
                  <div className="relative rounded-2xl overflow-hidden bg-[#0F172A] border-2 border-[#00F5D4]">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-64 object-cover" />
                    <div className="p-4 flex items-center justify-between bg-black/70 backdrop-blur-md">
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-bold hover:bg-white/20"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={captureSnapshot}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5E7E] to-[#F4D03F] text-[#0B132B] text-xs font-black flex items-center gap-2 shadow-lg"
                      >
                        <Camera className="w-4 h-4" />
                        Snap Photo
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Drag & Drop Upload Zone */
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-[#00F5D4]/40 hover:border-[#FF5E7E] rounded-2xl p-8 text-center transition-all bg-[#0F172A]/50 hover:bg-[#0F172A]/80 group cursor-pointer"
                  >
                    <input
                      type="file"
                      id="photo-upload"
                      accept="image/*,.heic,.heif"
                      className="hidden"
                      onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                    />

                    {photoPreview ? (
                      <div className="flex flex-col items-center gap-4">
                        <img
                          src={photoPreview}
                          alt="Uploaded Preview"
                          className="w-32 h-32 rounded-2xl object-cover border-2 border-[#F4D03F] shadow-xl"
                        />
                        <div className="flex items-center gap-3">
                          <label
                            htmlFor="photo-upload"
                            className="px-4 py-2 rounded-xl bg-[#00F5D4] text-[#0B132B] text-xs font-black cursor-pointer hover:bg-[#38BDF8]"
                          >
                            Change Photo
                          </label>
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF5E7E] to-[#F4D03F] text-[#0B132B] text-xs font-black hover:opacity-95"
                          >
                            Crop &amp; Fit →
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label htmlFor="photo-upload" className="block cursor-pointer space-y-3">
                        <div className="w-16 h-16 rounded-full bg-[#00F5D4]/15 border border-[#00F5D4]/50 flex items-center justify-center mx-auto text-[#00F5D4] group-hover:scale-110 transition-transform">
                          <Upload className="w-8 h-8" />
                        </div>
                        <div>
                          <p className="font-fraunces font-bold text-lg text-white">Click or Drop Photo Here</p>
                          <p className="font-manrope text-xs text-slate-400 mt-1">
                            PNG, JPG, WEBP, HEIC up to 15MB
                          </p>
                        </div>
                        <div className="pt-2 flex items-center justify-center gap-3">
                          <span className="px-4 py-2 rounded-xl bg-[#FF5E7E]/20 text-[#FF5E7E] border border-[#FF5E7E]/40 text-xs font-bold">
                            Select File
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              startCamera();
                            }}
                            className="px-4 py-2 rounded-xl bg-[#00F5D4]/20 text-[#00F5D4] border border-[#00F5D4]/40 text-xs font-bold flex items-center gap-1.5 hover:bg-[#00F5D4]/30"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            Use Webcam
                          </button>
                        </div>
                      </label>
                    )}
                  </div>
                )}

                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF5E7E] via-[#FF9966] to-[#00F5D4] text-[#0B132B] font-black text-sm shadow-xl hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Crop &amp; Fit →</span>
                  </button>
                )}
              </motion.div>
            )}

            {/* STEP 2: CROP & FIT ADJUSTMENTS */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="font-fraunces font-bold text-2xl text-white">Crop &amp; Adjust Position</h3>
                  <p className="font-manrope text-xs text-[#00F5D4] mt-1 font-semibold">
                    Fine-tune zoom level and position for perfect placement.
                  </p>
                </div>

                <div className="space-y-4 bg-[#0F172A]/70 p-5 rounded-2xl border border-white/10">
                  {/* Zoom Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-[#F4D03F]">
                        <ZoomIn className="w-4 h-4" /> Zoom Level
                      </span>
                      <span className="text-white/80">{Math.round(zoom * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.05"
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="w-full accent-[#FF5E7E] bg-white/10 h-2 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Horizontal Offset Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-[#00F5D4]">
                        <Move className="w-4 h-4" /> Horizontal Pan
                      </span>
                      <span className="text-white/80">{offsetX}px</span>
                    </div>
                    <input
                      type="range"
                      min="-200"
                      max="200"
                      step="5"
                      value={offsetX}
                      onChange={(e) => setOffsetX(parseInt(e.target.value))}
                      className="w-full accent-[#00F5D4] bg-white/10 h-2 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Vertical Offset Slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-[#FF5E7E]">
                        <Move className="w-4 h-4 rotate-90" /> Vertical Pan
                      </span>
                      <span className="text-white/80">{offsetY}px</span>
                    </div>
                    <input
                      type="range"
                      min="-200"
                      max="200"
                      step="5"
                      value={offsetY}
                      onChange={(e) => setOffsetY(parseInt(e.target.value))}
                      className="w-full accent-[#FF5E7E] bg-white/10 h-2 rounded-lg cursor-pointer"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setOffsetX(0);
                      setOffsetY(0);
                    }}
                    className="text-xs text-slate-400 hover:text-white underline font-semibold pt-1"
                  >
                    Reset Zoom &amp; Pan
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-5 py-3 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#FF5E7E] to-[#F4D03F] text-[#0B132B] font-black text-sm shadow-xl hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                  >
                    <span>Next: Builder Details</span>
                    <span>→</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: BUILDER DETAILS */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-5"
              >
                <div>
                  <h3 className="font-fraunces font-bold text-2xl text-white">Enter Builder Details</h3>
                  <p className="font-manrope text-xs text-[#00F5D4] mt-1 font-semibold">
                    Customize badge name, stack, and title for HH Goa 2026.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Name Input */}
                  <div>
                    <label className="block font-manrope text-xs font-bold text-[#F4D03F] mb-1.5 uppercase">
                      YOUR NAME / ALIAS *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Satoshi Nakamoto"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl glass-input text-sm font-semibold"
                    />
                  </div>

                  {/* Stack / Role */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-manrope text-xs font-bold text-[#00F5D4] mb-1.5 uppercase">
                        ROLE / STACK
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Fullstack Engineer"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-manrope text-xs font-bold text-[#FF5E7E] mb-1.5 uppercase">
                        TEAM / PROJECT
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Solana Hackers"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl glass-input text-sm font-semibold"
                      />
                    </div>
                  </div>

                  {/* Builder Title with Generator Button */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-manrope text-xs font-bold text-[#FF5E7E] uppercase">
                        GENERATED BUILDER TITLE
                      </label>
                      <button
                        type="button"
                        onClick={handleRandomizeTitle}
                        className="text-xs font-black text-[#F4D03F] hover:text-white flex items-center gap-1 bg-[#F4D03F]/15 hover:bg-[#F4D03F]/30 px-2.5 py-1 rounded-lg transition-colors border border-[#F4D03F]/30"
                      >
                        <Dices className="w-3.5 h-3.5" /> Randomize Title
                      </button>
                    </div>
                    <input
                      type="text"
                      value={builderTitle}
                      onChange={(e) => setBuilderTitle(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl glass-input text-sm font-bold text-[#F4D03F]"
                    />
                  </div>
                </div>

                {/* Submit & Generate Button */}
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-3.5 rounded-2xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 transition-colors"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={generateCanvasExport}
                    className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF5E7E] via-[#F4D03F] to-[#00F5D4] text-[#0B132B] font-black text-sm sm:text-base shadow-2xl hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                  >
                    {isExporting ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin text-[#0B132B]" />
                        <span>Rendering 2x High-Res Canvas...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5 text-[#0B132B]" />
                        <span>Generate &amp; Export Pass</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* ==================== RIGHT COLUMN: REAL-TIME PREVIEW (5 Cols) ==================== */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-center sm:text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-[#00F5D4]/20 border border-[#00F5D4]/40 text-xs font-black text-[#00F5D4] uppercase tracking-wider mb-1">
              Live Real-Time Preview
            </span>
            <h3 className="font-fraunces font-bold text-xl text-white">
              {format === 'pfp' ? 'Format A: PFP Overlay' : 'Format B: Builder ID Pass'}
            </h3>
          </div>

          <LiveFramePreview
            format={format}
            photoPreview={photoPreview}
            name={name}
            role={role}
            company={company}
            builderTitle={builderTitle}
            uniqueId={uniqueId}
            zoom={zoom}
            offsetX={offsetX}
            offsetY={offsetY}
          />
        </div>
      </div>

      {/* ==================== EXPORT & SHARE MODAL ==================== */}
      <AnimatePresence>
        {showShareModal && exportDataUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-card-glow rounded-3xl p-6 sm:p-8 space-y-6 text-center shadow-2xl border-2 border-[#00F5D4]"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <span className="text-4xl animate-bounce inline-block mb-2">🎉</span>
                <h3 className="font-fraunces font-extrabold text-2xl text-white">
                  Your Pass is Ready!
                </h3>
                <p className="font-manrope text-xs text-[#00F5D4] mt-1 font-semibold">
                  High-Resolution PNG exported at 2x pixel density.
                </p>
              </div>

              {/* Rendered Canvas Result Image */}
              <div className="relative max-h-[320px] rounded-2xl overflow-hidden border-2 border-[#F4D03F] shadow-xl mx-auto bg-[#0F172A]">
                <img
                  src={exportDataUrl}
                  alt="Generated Result"
                  className="w-full h-full object-contain max-h-[320px]"
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF5E7E] to-[#F4D03F] text-[#0B132B] font-black text-sm shadow-xl hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download High-Res PNG</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareToX}
                  className="w-full py-3.5 rounded-2xl bg-[#00F5D4] text-[#0B132B] font-black text-sm hover:bg-[#38BDF8] transition-colors flex items-center justify-center gap-2 shadow-lg"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on X (#FrameInGoa)</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

