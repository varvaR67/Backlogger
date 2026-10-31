import React from 'react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#050508] text-white font-sans relative overflow-x-hidden flex flex-col selection:bg-indigo-500/30">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          className="absolute -top-32 -left-20 w-[680px] h-[500px] rounded-full opacity-70"
          style={{
            background: 'radial-gradient(circle, rgba(124, 58, 237, 0.22) 0%, rgba(79, 70, 229, 0.08) 45%, transparent 72%)',
            filter: 'blur(50px)',
          }}
        />
        <div
          className="absolute top-20 -right-24 w-[620px] h-[480px] rounded-full opacity-65"
          style={{
            background: 'radial-gradient(circle, rgba(225, 29, 72, 0.16) 0%, rgba(16, 185, 129, 0.06) 45%, transparent 72%)',
            filter: 'blur(55px)',
          }}
        />
      </div>

      {/* Main container */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-9 relative z-10 flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
      </div>

      <Footer />
    </div>
  );
}

