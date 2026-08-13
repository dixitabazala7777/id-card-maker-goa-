import React from 'react';
import { motion } from 'framer-motion';
import { UserCheck, CreditCard } from 'lucide-react';

export default function FormatToggle({ format, setFormat }) {
  return (
    <div className="flex items-center justify-center my-4">
      <div className="relative flex items-center p-1 bg-[#0F172A] border border-slate-700/80 rounded-xl shadow-lg w-full max-w-md">
        
        {/* Animated Active Pill Indicator */}
        <motion.div
          className="absolute top-1 bottom-1 rounded-lg bg-[#00F5D4] shadow-md"
          initial={false}
          animate={{
            left: format === 'pfp' ? '4px' : '50%',
            width: 'calc(50% - 6px)',
          }}
          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
        />

        {/* Option A: PFP Frame */}
        <button
          type="button"
          onClick={() => setFormat('pfp')}
          className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-manrope font-bold text-xs sm:text-sm transition-colors duration-200 ${
            format === 'pfp' ? 'text-[#080D1A]' : 'text-slate-300 hover:text-white'
          }`}
        >
          <UserCheck className="w-4 h-4 shrink-0" />
          <span>Format A: PFP Overlay</span>
        </button>

        {/* Option B: Builder ID Card */}
        <button
          type="button"
          onClick={() => setFormat('badge')}
          className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-manrope font-bold text-xs sm:text-sm transition-colors duration-200 ${
            format === 'badge' ? 'text-[#080D1A]' : 'text-slate-300 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4 shrink-0" />
          <span>Format B: Builder Pass</span>
        </button>
      </div>
    </div>
  );
}


