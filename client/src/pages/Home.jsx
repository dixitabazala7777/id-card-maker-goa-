import React from 'react';
import Hero from '../components/Hero';
import StepWizard from '../components/StepWizard';
import { UserCheck, CreditCard, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="space-y-16 pb-20">
      {/* Hero Header */}
      <Hero />

      {/* Interactive StepWizard Generator */}
      <section id="generator" className="scroll-mt-24">
        <StepWizard />
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0F172A] border border-slate-700/80 text-xs font-bold text-[#00F5D4] uppercase tracking-widest shadow-md">
            <Sparkles className="w-3.5 h-3.5" /> Tailored for HH Goa 2026
          </div>
          <h2 className="font-fraunces text-3xl sm:text-5xl font-bold text-white">
            Dual Format Studio
          </h2>
          <p className="font-manrope text-base text-slate-300">
            Switch smoothly between your social profile avatar and your official event builder pass.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Format A Card */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="p-8 rounded-3xl glass-card space-y-5 border border-slate-700/80 hover:border-[#F4D03F]/60 shadow-xl relative overflow-hidden group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#080D1A] border border-slate-700 flex items-center justify-center text-[#F4D03F] group-hover:scale-105 transition-transform">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#F4D03F] uppercase tracking-wider">Format A</span>
              <h3 className="font-fraunces font-bold text-2xl text-white mt-1">PFP Overlay Frame</h3>
              <p className="font-manrope text-sm text-slate-300 mt-2 leading-relaxed">
                Square ready-to-use profile image for X &amp; Farcaster. Your photo framed with official HH Goa 2026 branding and hashtag stamp.
              </p>
            </div>
          </motion.div>

          {/* Format B Card */}
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="p-8 rounded-3xl glass-card space-y-5 border border-slate-700/80 hover:border-[#00F5D4]/60 shadow-xl relative overflow-hidden group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#080D1A] border border-slate-700 flex items-center justify-center text-[#00F5D4] group-hover:scale-105 transition-transform">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#00F5D4] uppercase tracking-wider">Format B</span>
              <h3 className="font-fraunces font-bold text-2xl text-white mt-1">Builder Event Pass</h3>
              <p className="font-manrope text-sm text-slate-300 mt-2 leading-relaxed">
                Full-size event badge photo pass featuring your Name, Stack/Role, Generated Builder Title, Unique Badge ID, and scan-to-verify QR code.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}


