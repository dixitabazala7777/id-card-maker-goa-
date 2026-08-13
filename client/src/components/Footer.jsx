import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#070B19] border-t border-[#00F5D4]/20 py-12 px-4 sm:px-6 lg:px-8 text-slate-400 text-sm relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF5E7E] via-[#F4D03F] to-[#00F5D4] p-[1.5px] shadow-lg">
            <div className="w-full h-full bg-[#0B132B] rounded-[10px] flex items-center justify-center text-lg">
              🌴
            </div>
          </div>
          <div>
            <span className="font-fraunces font-extrabold text-lg text-white block">FRAME IN GOA</span>
            <span className="font-manrope text-xs text-[#00F5D4] font-semibold">HH Goa 2026 • Official Builder Pass &amp; PFP Studio</span>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 font-semibold text-xs uppercase tracking-wider">
          <Link to="/" className="hover:text-[#FF5E7E] transition-colors">Home</Link>
          <Link to="/create" className="hover:text-[#FF5E7E] transition-colors">Create Pass</Link>
          <Link to="/admin" className="hover:text-[#FF5E7E] transition-colors">Admin Portal</Link>
        </div>

        {/* Copyright */}
        <div className="text-center md:text-right text-xs space-y-1">
          <p className="text-slate-300">© {new Date().getFullYear()} Frame in Goa. All rights reserved.</p>
          <p className="text-slate-500">Built with React, Framer Motion &amp; HTML5 Canvas • Coastal Sunset Edition</p>
        </div>

      </div>
    </footer>
  );
}

