import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Share2, Copy, Check, Twitter, Sparkles, RefreshCw, ExternalLink, QrCode, CreditCard, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Result() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [frame, setFrame] = useState(location.state?.frame || null);
  const [loading, setLoading] = useState(!location.state?.frame);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#FF5E7E', '#FF9966', '#00F5D4', '#F4D03F', '#FF007F'],
      });
    } catch (e) {}

    if (!frame && id) {
      fetch(`/api/frames/${id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setFrame(data.data);
          } else {
            setError(data.error || "We couldn't find that Goa ID Pass.");
          }
          setLoading(false);
        })
        .catch(() => {
          setError("We couldn't find that Goa ID Pass.");
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4">
        <RefreshCw className="w-10 h-10 text-[#00F5D4] animate-spin" />
        <p className="font-fraunces text-2xl text-[#F8FAFC]">Retrieving your Goa ID Pass...</p>
      </div>
    );
  }

  if (error || !frame) {
    return (
      <div className="min-h-[60vh] max-w-md mx-auto flex flex-col items-center justify-center text-center space-y-4 px-4">
        <div className="text-5xl">💳</div>
        <h2 className="font-fraunces text-3xl font-bold text-[#F8FAFC]">
          {error || "We couldn't find that Goa ID Pass."}
        </h2>
        <Link
          to="/create"
          className="px-6 py-3 rounded-2xl bg-[#00F5D4] text-[#0B132B] font-bold text-sm"
        >
          Generate New ID Card →
        </Link>
      </div>
    );
  }

  const fullPublicUrl = frame.publicUrl || `${window.location.origin}/f/${frame.slug}`;
  const displayUrl = `frameingoa.com/f/${frame.slug}`;

  // Copy Link Handler
  const handleCopy = () => {
    navigator.clipboard.writeText(fullPublicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);

    fetch(`/api/frames/${frame.id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform: 'COPY_LINK' }),
    }).catch(() => {});
  };

  // Dedicated X (Twitter) Sharing Intent
  const handleShareX = () => {
    const text = encodeURIComponent(`Here is my official HH Goa 2026 Pass! 🌴 #FrameInGoa`);
    const url = encodeURIComponent(fullPublicUrl);
    window.open(`https://x.com/intent/post?text=${text}&url=${url}`, '_blank');

    fetch(`/api/frames/${frame.id}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform: 'X' }),
    }).catch(() => {});
  };

  // Download High-Res Graphic Image
  const handleDownloadImage = () => {
    const link = document.createElement('a');
    link.href = frame.generatedImageUrl || '/assets/placeholder-card.png';
    link.download = `HH-Goa-2026-${frame.uniqueId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    fetch(`/api/frames/${frame.id}/download`, { method: 'POST' }).catch(() => {});
  };

  // Download QR Code PNG
  const handleDownloadQR = () => {
    const link = document.createElement('a');
    link.href = frame.qrCodeUrl || '';
    link.download = `HH-Goa-QR-${frame.uniqueId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0F172A]/90 border border-[#00F5D4]/40 shadow-xl">
          <ShieldCheck className="w-4 h-4 text-[#00F5D4]" />
          <span className="font-manrope text-xs font-extrabold tracking-widest text-[#F8FAFC] uppercase">
            VERIFIED DIGITAL PASS ISSUED
          </span>
        </div>
        <h1 className="font-fraunces text-3xl sm:text-5xl font-extrabold text-[#F8FAFC]">
          Your Goa Pass is ready! 🌴
        </h1>
        <p className="font-manrope text-base text-slate-300 max-w-lg mx-auto">
          Your official digital pass is generated with dynamic verification QR code and permanent URL.
        </p>
      </div>

      {/* Main Result Card & Actions Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Column: Graphic Preview (6 cols) */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-4">
          <div className="relative w-full max-w-[440px] rounded-[36px] overflow-hidden shadow-2xl border-4 border-[#00F5D4]/50 bg-[#0F172A]">
            {frame.generatedImageUrl ? (
              <img
                src={frame.generatedImageUrl}
                alt="Generated Goa Pass"
                className="w-full h-auto object-cover"
              />
            ) : (
              <div className="p-12 text-center">
                <span className="text-5xl">💳</span>
                <p className="font-fraunces font-bold text-xl text-[#F8FAFC] mt-4">Pass Issued</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 font-manrope">
            <CreditCard className="w-4 h-4 text-[#F4D03F]" />
            <span>Official High-Res Pass • Badge ID: {frame.uniqueId}</span>
          </div>
        </div>

        {/* Right Column: Sharing & Controls (6 cols) */}
        <div className="lg:col-span-6 space-y-6 bg-[#0F172A]/85 border border-white/15 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          
          {/* Unique URL Link Box */}
          <div className="space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#FF5E7E]">
              Permanent Verified Public Pass URL
            </label>
            <div className="flex items-center gap-2 p-2 rounded-2xl bg-[#0B132B] border border-white/15">
              <span className="font-mono text-sm sm:text-base font-bold text-[#F8FAFC] px-3 truncate flex-1">
                {displayUrl}
              </span>
              <button
                onClick={handleCopy}
                className="px-4 py-2.5 rounded-xl bg-[#00F5D4] hover:bg-[#38BDF8] text-[#0B132B] font-manrope font-extrabold text-xs flex items-center gap-1.5 transition-all shrink-0"
              >
                {copied ? <Check className="w-4 h-4 text-[#0B132B]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Action Buttons Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleDownloadImage}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF5E7E] via-[#FF9966] to-[#F4D03F] text-[#0B132B] font-manrope font-black text-sm shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Download Pass PNG</span>
            </button>

            <button
              onClick={handleDownloadQR}
              className="w-full py-3.5 rounded-2xl bg-[#00F5D4] hover:bg-[#38BDF8] text-[#0B132B] font-manrope font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>Download QR Code</span>
            </button>

            <button
              onClick={handleShareX}
              className="w-full py-3.5 rounded-2xl bg-[#1DA1F2]/20 hover:bg-[#1DA1F2]/30 border border-[#1DA1F2]/40 text-[#F8FAFC] font-manrope font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <Twitter className="w-4 h-4 text-[#1DA1F2]" />
              <span>Share Pass to X</span>
            </button>

            <a
              href={fullPublicUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-[#F8FAFC] font-manrope font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Public Pass Page</span>
            </a>
          </div>

          {/* QR Code Container Section */}
          <div className="p-6 rounded-2xl bg-[#0B132B]/90 border border-white/10 flex flex-col sm:flex-row items-center gap-6">
            <div className="p-3 bg-white rounded-2xl shadow-xl shrink-0">
              <QRCodeSVG value={fullPublicUrl} size={110} level="H" fgColor="#0B132B" bgColor="#FFFFFF" />
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="font-fraunces font-bold text-lg text-[#F8FAFC]">Dynamic Verification QR</h4>
              <p className="font-manrope text-xs text-slate-400 leading-relaxed">
                Scan with any mobile camera to instantly open and verify this digital Goa pass profile.
              </p>
              <span className="inline-block pt-1 font-manrope text-[11px] font-bold text-[#FF5E7E]">
                Pass Code: {frame.uniqueId}
              </span>
            </div>
          </div>

          {/* Create Another CTA */}
          <div className="pt-2">
            <Link
              to="/create"
              className="w-full py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-[#F8FAFC] font-manrope font-bold text-sm text-center block transition-all"
            >
              ← Issue Another Goa Pass
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
}

