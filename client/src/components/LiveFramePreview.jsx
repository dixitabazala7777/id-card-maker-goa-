import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';

export default function LiveFramePreview({
  format = 'badge',
  photoPreview = null,
  name = 'ANONYMOUS BUILDER',
  role = 'Fullstack Engineer',
  company = 'Goa Hackathon',
  builderTitle = 'Web3 Nomad & Code Surfer',
  uniqueId = 'HHGOA-2026-88',
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
}) {
  const sampleUrl = `https://frameingoa.com/f/${uniqueId}`;

  return (
    <div className="relative w-full max-w-[420px] mx-auto select-none">
      <AnimatePresence mode="wait">
        
        {/* ==================== FORMAT A: PFP FRAME PREVIEW ==================== */}
        {format === 'pfp' ? (
          <motion.div
            key="format-pfp"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative w-full aspect-square rounded-[32px] overflow-hidden p-6 shadow-2xl flex flex-col justify-between border-2 border-slate-700/80 bg-[#0F172A]"
            style={{
              boxShadow: '0 0 30px rgba(0, 245, 212, 0.15), 0 20px 40px rgba(0, 0, 0, 0.5)',
            }}
          >
            {/* User Photo Area with Pan/Zoom simulation */}
            <div className="absolute inset-0 overflow-hidden -z-10">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="User Avatar"
                  className="w-full h-full object-cover transition-transform duration-75"
                  style={{
                    transform: `scale(${zoom}) translate(${offsetX / 5}px, ${offsetY / 5}px)`,
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#080D1A] via-[#0F172A] to-[#1E293B] flex flex-col items-center justify-center p-6 text-center">
                  <span className="font-fraunces text-lg font-bold text-white tracking-wide">BUILDER AVATAR PHOTO</span>
                  <span className="font-manrope text-xs text-[#00F5D4] mt-1 font-semibold">Upload photo to preview</span>
                </div>
              )}
            </div>

            {/* Dark Vignette Overlay for Readability */}
            <div className="absolute inset-0 pointer-events-none -z-5" 
                 style={{ background: 'radial-gradient(circle at center, transparent 35%, rgba(8, 13, 26, 0.88) 90%)' }} />

            {/* Top Wrapped Banner Badge */}
            <div className="relative z-10 pt-1 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#080D1A]/90 border border-[#F4D03F]/50 backdrop-blur-md shadow-md">
                <span className="font-manrope text-xs font-black tracking-widest text-[#F4D03F] uppercase">
                  HH GOA 2026
                </span>
              </div>
            </div>

            {/* Bottom Overlay Box */}
            <div className="relative z-10 p-4 rounded-2xl bg-[#0F172A]/90 border border-[#00F5D4]/40 backdrop-blur-xl text-center space-y-1 shadow-xl">
              <h3 className="font-fraunces font-extrabold text-xl sm:text-2xl text-white tracking-tight uppercase line-clamp-1">
                {name || 'GOA BUILDER'}
              </h3>
              <p className="font-manrope text-xs font-bold text-[#FF5E7E]">
                {builderTitle} • #FrameInGoa
              </p>
            </div>
          </motion.div>

        ) : (
          
          /* ==================== FORMAT B: BUILDER ID BADGE PREVIEW ==================== */
          <motion.div
            key="format-badge"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative w-full aspect-[4/5] rounded-[32px] overflow-hidden p-6 text-center shadow-2xl flex flex-col justify-between select-none border-2 border-slate-700/80 bg-gradient-to-b from-[#080D1A] via-[#0F172A] to-[#080D1A]"
            style={{
              boxShadow: '0 0 35px rgba(0, 245, 212, 0.15), 0 25px 50px rgba(0, 0, 0, 0.6)',
            }}
          >
            {/* Decorative Inner Line */}
            <div className="absolute inset-3 rounded-[24px] border border-dashed border-slate-700/60 pointer-events-none -z-0" />

            {/* Header Title */}
            <div className="pt-1 relative z-10">
              <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#080D1A]/90 border border-[#F4D03F]/40 backdrop-blur-md shadow-sm">
                <span className="font-manrope text-[11px] font-extrabold tracking-widest text-[#F4D03F] uppercase">
                  HH GOA 2026 PASS
                </span>
              </div>
            </div>

            {/* Photo Container */}
            <div className="relative my-2 mx-auto w-40 h-40 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border-2 border-[#00F5D4] shadow-xl bg-[#080D1A] flex items-center justify-center z-10">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="ID Photo"
                  className="w-full h-full object-cover transition-transform duration-75"
                  style={{
                    transform: `scale(${zoom}) translate(${offsetX / 5}px, ${offsetY / 5}px)`,
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-4 text-center">
                  <span className="font-fraunces text-sm text-white font-bold">BUILDER PHOTO</span>
                  <span className="font-manrope text-[10px] text-[#00F5D4] mt-0.5 font-semibold">Upload photo</span>
                </div>
              )}

              {/* ID Badge Tag */}
              <div className="absolute bottom-2 inset-x-3">
                <div className="px-2.5 py-1 rounded-full bg-[#080D1A]/95 border border-[#FF5E7E]/50 backdrop-blur-md font-manrope text-[10px] font-extrabold tracking-wider text-[#F4D03F] shadow uppercase">
                  {uniqueId}
                </div>
              </div>
            </div>

            {/* User Info */}
            <div className="space-y-1 relative z-10">
              <h3 className="font-fraunces font-bold text-xl sm:text-2xl text-white tracking-tight uppercase line-clamp-1">
                {name || 'ANONYMOUS BUILDER'}
              </h3>
              <p className="font-manrope text-xs font-semibold text-[#00F5D4] line-clamp-1">
                {role} {company ? `• ${company}` : ''}
              </p>
              <div className="pt-1">
                <span className="inline-block px-3 py-1 rounded-full bg-[#FF5E7E]/10 border border-[#FF5E7E]/30 text-xs font-bold text-[#FF5E7E]">
                  {builderTitle}
                </span>
              </div>
            </div>

            {/* Footer with QR */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3 text-left relative z-10">
              <div>
                <p className="font-manrope text-xs font-bold text-slate-200">Verified Event Pass</p>
                <p className="font-manrope text-[10px] text-slate-400">Scan to verify builder credentials</p>
                <p className="font-manrope text-xs font-extrabold text-[#F4D03F] tracking-wider mt-0.5">
                  #FrameInGoa
                </p>
              </div>

              {/* White background QR Code */}
              <div className="p-1.5 bg-white rounded-lg shadow-md shrink-0 flex flex-col items-center">
                <QRCodeSVG value={sampleUrl} size={50} level="H" fgColor="#080D1A" bgColor="#FFFFFF" />
              </div>
            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}


