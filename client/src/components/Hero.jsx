import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      
      {/* Central Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-radial from-[#00F5D4]/15 via-[#FF5E7E]/10 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="relative max-w-4xl mx-auto text-center z-10 space-y-8">
        
        {/* Goa Event Badge Tagline */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F172A]/90 border border-slate-700/80 shadow-lg backdrop-blur-xl"
        >
          <span className="w-2 h-2 rounded-full bg-[#00F5D4] animate-pulse" />
          <span className="font-manrope text-xs font-bold tracking-widest text-slate-200 uppercase">
            HH Goa 2026 • Official Builder Pass &amp; PFP Studio
          </span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-fraunces text-4xl sm:text-6xl md:text-7xl font-bold text-white leading-[1.12] tracking-tight"
        >
          Turn your Goa moment into a <br />
          <span className="bg-gradient-to-r from-[#00F5D4] via-[#38BDF8] to-[#FF5E7E] bg-clip-text text-transparent italic font-normal">
            Verified Builder Pass.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-manrope text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed"
        >
          No signup or wallet connection required. Create your social PFP overlay or full-size event pass with high-res export and 1-click sharing.
        </motion.p>

        {/* Primary CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2"
        >
          <Link
            to="/create"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#00F5D4] hover:bg-[#38BDF8] text-[#080D1A] font-manrope font-bold text-base shadow-xl hover:shadow-cyan-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group"
          >
            <Sparkles className="w-5 h-5 text-[#080D1A]" />
            <span>Generate Pass Now</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <a
            href="#features"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] border border-slate-700/80 text-slate-200 font-manrope font-semibold text-base shadow-md transition-all flex items-center justify-center gap-2"
          >
            <span>Explore Pass Formats</span>
          </a>
        </motion.div>

        {/* Key Highlight Features Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-manrope text-slate-400 font-medium"
        >
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#00F5D4]" /> No Account Required</span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#F4D03F]" /> iPhone HEIC Support</span>
          <span className="text-slate-600">•</span>
          <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#FF5E7E]" /> 2x High-Res Canvas Export</span>
        </motion.div>

      </div>
    </section>
  );
}


