import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Share2, Twitter, Sparkles, ExternalLink, Calendar, MapPin, Building, ShieldCheck, CreditCard, User, Briefcase } from 'lucide-react';

export default function PublicFrame() {
  const { slug } = useParams();
  const [frame, setFrame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/frames/slug/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setFrame(data.data);
          document.title = `${data.data.name || 'Digital ID Pass'} — Official HH Goa 2026 Pass`;
        } else {
          setError(data.error || "This Goa digital pass is no longer publicly available.");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("This Goa digital pass is no longer publicly available.");
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-4 px-4">
        <div className="w-12 h-12 border-4 border-[#00F5D4] border-t-transparent rounded-full animate-spin"></div>
        <p className="font-fraunces text-2xl text-[#F8FAFC]">Verifying Digital Pass...</p>
      </div>
    );
  }

  if (error || !frame) {
    return (
      <div className="min-h-[70vh] max-w-md mx-auto flex flex-col items-center justify-center text-center space-y-4 px-4">
        <div className="text-6xl">💳</div>
        <h2 className="font-fraunces text-3xl font-bold text-[#F8FAFC]">
          {error || "This Goa digital pass is no longer publicly available."}
        </h2>
        <p className="font-manrope text-sm text-slate-400">
          The pass link might have expired or been disabled by an administrator.
        </p>
        <Link
          to="/create"
          className="px-6 py-3 rounded-2xl bg-[#00F5D4] text-[#0B132B] font-extrabold text-sm"
        >
          Generate Your Own Pass →
        </Link>
      </div>
    );
  }

  const fullPublicUrl = window.location.href;

  const handleShareX = () => {
    const text = encodeURIComponent(`Verified Digital Pass for ${frame.name} at HH Goa 2026! 🌴 #FrameInGoa`);
    window.open(`https://x.com/intent/post?text=${text}&url=${encodeURIComponent(fullPublicUrl)}`, '_blank');
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = frame.generatedImageUrl || '/assets/placeholder-card.png';
    link.download = `HH-Goa-Pass-${frame.uniqueId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    fetch(`/api/frames/${frame.id}/download`, { method: 'POST' }).catch(() => {});
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12 animate-fadeIn w-full">
      
      {/* Top Banner Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0F172A]/90 border border-[#00F5D4]/40 shadow-xl">
          <ShieldCheck className="w-4 h-4 text-[#00F5D4]" />
          <span className="font-manrope text-xs font-extrabold tracking-widest text-[#F8FAFC] uppercase">
            VERIFIED GOA DIGITAL PASS • {frame.uniqueId}
          </span>
        </div>
        <h1 className="font-fraunces text-3xl sm:text-5xl font-extrabold text-[#F8FAFC]">
          {frame.name}
        </h1>
        <p className="font-manrope text-base sm:text-lg text-slate-300 font-semibold">
          {frame.role} {frame.company ? `• ${frame.company}` : ''}
        </p>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        
        {/* Left Column: Graphic Display (6 cols) */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="relative w-full max-w-[400px] sm:max-w-[420px] rounded-[36px] overflow-hidden shadow-2xl border-4 border-[#00F5D4]/40 bg-[#0F172A]">
            {frame.generatedImageUrl && (
              <img src={frame.generatedImageUrl} alt={frame.name} className="w-full h-auto object-cover" />
            )}
          </div>
        </div>

        {/* Right Column: ID Holder Details Card (6 cols) */}
        <div className="lg:col-span-6 space-y-6 bg-[#0F172A]/85 border border-white/15 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          
          <div className="space-y-4">
            <h3 className="font-fraunces text-2xl font-bold text-[#F8FAFC] flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-[#FF5E7E]" /> Cardholder Profile Details
            </h3>
            
            <div className="space-y-3.5 text-sm font-manrope bg-[#0B132B]/80 p-5 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3 text-[#F8FAFC]">
                <User className="w-4 h-4 text-[#00F5D4] shrink-0" />
                <span>Name: <strong className="font-bold text-[#F8FAFC]">{frame.name}</strong></span>
              </div>

              {frame.role && (
                <div className="flex items-center gap-3 text-[#F8FAFC]">
                  <Briefcase className="w-4 h-4 text-[#F4D03F] shrink-0" />
                  <span>Designation: <strong>{frame.role}</strong></span>
                </div>
              )}

              {frame.company && (
                <div className="flex items-center gap-3 text-[#F8FAFC]">
                  <Building className="w-4 h-4 text-[#FF5E7E] shrink-0" />
                  <span>Organization: <strong>{frame.company}</strong></span>
                </div>
              )}

              {frame.event && (
                <div className="flex items-center gap-3 text-[#F8FAFC]">
                  <MapPin className="w-4 h-4 text-[#F4D03F] shrink-0" />
                  <span>Event: <strong>{frame.event}</strong></span>
                </div>
              )}

              <div className="flex items-center gap-3 text-[#F8FAFC]">
                <ShieldCheck className="w-4 h-4 text-[#00F5D4] shrink-0" />
                <span>Verified Badge ID: <strong className="font-mono text-[#FF5E7E]">{frame.uniqueId}</strong></span>
              </div>

              <div className="flex items-center gap-3 text-slate-400 text-xs pt-1 border-t border-white/10">
                <Calendar className="w-3.5 h-3.5 text-[#FF5E7E] shrink-0" />
                <span>Issued Date: {new Date(frame.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleDownload}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF5E7E] via-[#FF9966] to-[#F4D03F] text-[#0B132B] font-manrope font-black text-sm shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Digital Pass</span>
            </button>

            <button
              onClick={handleShareX}
              className="w-full py-3.5 rounded-2xl bg-[#1DA1F2]/20 hover:bg-[#1DA1F2]/30 border border-[#1DA1F2]/40 text-[#F8FAFC] font-manrope font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <Twitter className="w-4 h-4 text-[#1DA1F2]" />
              <span>Share Pass to X</span>
            </button>
          </div>

          {/* Verification QR Code Section */}
          <div className="p-4 rounded-2xl bg-[#0B132B]/90 border border-white/10 flex items-center gap-4">
            <div className="p-2 bg-white rounded-xl shadow shrink-0">
              <QRCodeSVG value={fullPublicUrl} size={75} level="H" fgColor="#0B132B" bgColor="#FFFFFF" />
            </div>
            <div className="text-xs space-y-1">
              <p className="font-bold text-[#F8FAFC]">Authentic Verification QR</p>
              <p className="text-slate-400">Scan on mobile to view &amp; verify cardholder details anytime.</p>
            </div>
          </div>

          {/* Create Your Own CTA Prompt */}
          <div className="pt-4 border-t border-white/10 text-center">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 text-base font-fraunces font-bold text-[#FF5E7E] hover:text-[#F4D03F] transition-colors"
            >
              <span>Generate your own Goa Digital Pass</span>
              <span>→</span>
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}

