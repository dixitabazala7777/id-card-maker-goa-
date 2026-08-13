import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import CreateFrame from './pages/CreateFrame';
import Result from './pages/Result';
import PublicFrame from './pages/PublicFrame';
import AdminDashboard from './pages/AdminDashboard';
import TropicalBackground from './components/TropicalBackground';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col justify-between text-[#F8FAFC] relative selection:bg-[#FF5E7E] selection:text-white">
      {/* Animated Tropical Sunset & Ocean Background */}
      <TropicalBackground />

      <Navbar />

      <main className="flex-grow z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateFrame />} />
          <Route path="/result/:id" element={<Result />} />
          <Route path="/f/:slug" element={<PublicFrame />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
