import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, ShieldCheck, Sparkles, CreditCard, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-[#080D1A]/90 backdrop-blur-xl border-b border-slate-800/80 transition-all shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3.5 group">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#00F5D4] via-[#38BDF8] to-[#FF5E7E] p-[1.5px] shadow-lg group-hover:scale-[1.03] transition-transform">
            <div className="w-full h-full bg-[#080D1A] rounded-[10px] flex items-center justify-center">
              <Compass className="w-5 h-5 text-[#00F5D4]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-fraunces font-bold text-xl sm:text-2xl tracking-tight text-white block leading-none">
                Frame in Goa
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#00F5D4]/10 border border-[#00F5D4]/30 text-[10px] font-bold text-[#00F5D4] tracking-wider uppercase">
                HH Goa 2026
              </span>
            </div>
            <span className="font-manrope text-[11px] text-slate-400 font-medium tracking-wide mt-1 block">
              Official Builder Pass &amp; Profile Studio
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 font-manrope font-semibold text-sm">
          <Link
            to="/"
            className={`transition-colors flex items-center gap-2 ${
              isActive('/') ? 'text-[#00F5D4]' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4 opacity-80" /> Home
          </Link>

          <Link
            to="/create"
            className={`transition-colors flex items-center gap-2 ${
              isActive('/create') ? 'text-[#00F5D4]' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#F4D03F]" /> Create Pass
          </Link>

          <Link
            to="/admin"
            className={`transition-colors flex items-center gap-2 ${
              isActive('/admin') ? 'text-[#00F5D4]' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 opacity-70" /> Admin
          </Link>
        </nav>

        {/* CTA Button */}
        <div className="flex items-center gap-3">
          <Link
            to="/create"
            className="group px-5 py-2.5 rounded-xl bg-[#00F5D4] hover:bg-[#38BDF8] text-[#080D1A] font-manrope font-bold text-sm shadow-lg hover:shadow-cyan-500/20 transition-all flex items-center gap-2"
          >
            <span>Create Your Pass</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </header>
  );
}


