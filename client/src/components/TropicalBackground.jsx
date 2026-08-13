import React from 'react';
import { motion } from 'framer-motion';

export default function TropicalBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-50 bg-[#080D1A]">
      {/* Deep Radial Ambient Mesh Gradient */}
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.7, 0.9, 0.7],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute inset-0 bg-space-mesh"
      />

      {/* Subtle Atmospheric Lighting Orbs */}
      <div className="ambient-glow -top-[20%] -left-[10%] w-[700px] h-[700px] bg-[#00F5D4]/10" />
      <div className="ambient-glow bottom-[-20%] right-[-10%] w-[750px] h-[750px] bg-[#FF5E7E]/10" />
      <div className="ambient-glow top-[40%] right-[15%] w-[500px] h-[500px] bg-[#F4D03F]/05" />
    </div>
  );
}


