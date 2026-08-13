import React, { useEffect, useState } from 'react';
import StepWizard from '../components/StepWizard';

export default function CreateFrame() {
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    fetch('/api/templates')
      .then((res) => res.json())
      .then((data) => data.success && setTemplates(data.data))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0F172A]/90 border border-[#FF5E7E]/40 text-xs font-black text-[#FF5E7E] tracking-widest uppercase shadow-lg">
          💳 Builder Pass &amp; PFP Studio
        </div>
        <h1 className="font-fraunces text-3xl sm:text-5xl font-extrabold text-white">
          Generate Your HH Goa Pass
        </h1>
        <p className="font-manrope text-sm sm:text-base text-slate-300">
          Upload your photo, fine-tune position &amp; zoom, add your builder title, and export instant 2x high-resolution PNG pass.
        </p>
      </div>

      {/* Step Wizard Container */}
      <StepWizard templates={templates} />
    </div>
  );
}

