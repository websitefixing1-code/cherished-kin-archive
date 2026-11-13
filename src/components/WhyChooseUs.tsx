import { useState } from "react";
import { Sparkles, ShieldCheck, Zap, Headphones, Tag, Users } from "lucide-react";

export const WhyChooseUs = () => {
  const [hovered, setHovered] = useState(false);

  return (
    <section
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative py-14 sm:py-24 md:py-28 overflow-hidden select-none"
    >
      {/* Editorial Grid & Ambient Background */}
      <div className="absolute inset-0 bg-[#030712] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.14] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
        }}
      />
      {/* Subtle Cyan Ambient Glow Center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[560px] h-[280px] sm:h-[400px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Technical Corner Crosshairs */}
      <div className="hidden lg:block absolute top-12 left-12 text-slate-700 font-mono text-xs select-none pointer-events-none">+ 01.WHY_CHOOSE</div>
      <div className="hidden lg:block absolute top-12 right-12 text-slate-700 font-mono text-xs select-none pointer-events-none">+ REF.BABA_GAMING</div>
      <div className="hidden lg:block absolute bottom-12 left-12 text-slate-700 font-mono text-xs select-none pointer-events-none">+ SECURE_GATEWAY</div>
      <div className="hidden lg:block absolute bottom-12 right-12 text-slate-700 font-mono text-xs select-none pointer-events-none">+ 2026_EDITION</div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10 max-w-6xl">
        {/* Main Composition Container */}
        <div className="relative flex flex-col items-center justify-center">

          {/* TOP ANNOTATIONS ROW */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-10 text-[11px] sm:text-xs font-mono uppercase tracking-widest text-slate-400">
            {/* Left Annotation */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#26F7FD] animate-pulse" />
              <span className="text-white font-semibold">01 // AUTOMATED DELIVERY</span>
              <span className="hidden sm:inline text-slate-500">• 60s UID TOP-UP</span>
            </div>

            {/* Right Annotation */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-white font-semibold">02 // 100% SECURE &amp; VERIFIED</span>
            </div>
          </div>

          {/* HERO TYPOGRAPHY COMPOSITION CLUSTER */}
          <div className="relative w-full max-w-4xl py-6 sm:py-10 flex flex-col items-center">

            {/* CIRCULAR BADGE SEAL (Floating to the left, styled identically to the reference) */}
            <div className="absolute -top-4 left-0 sm:left-4 md:-left-6 lg:-left-12 z-20 pointer-events-none hidden sm:flex items-center justify-center">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full border border-cyan-400/25 bg-[#050e1c]/80 backdrop-blur-md flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                {/* Rotating SVG Curved Text */}
                <svg
                  viewBox="0 0 100 100"
                  className="w-full h-full animate-spin-badge absolute inset-0"
                >
                  <path
                    id="sealCirclePath"
                    d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0"
                    fill="none"
                  />
                  <text className="text-[9.5px] font-mono font-bold uppercase tracking-[2px] fill-slate-300">
                    <textPath href="#sealCirclePath" startOffset="0%">
                      • 100% GENUINE • NEPAL'S #1 STORE •
                    </textPath>
                  </text>
                </svg>

                {/* Central Glowing Spark Star */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-[#26F7FD] flex items-center justify-center shadow-[0_0_12px_rgba(38,247,253,0.5)]">
                  <Sparkles className="w-4 h-4 text-white fill-white" />
                </div>
              </div>
            </div>

            {/* LINE 1: "Why Choose" in Cursive Premium Script with Pink-to-Cyan Gradient (Cleanly positioned above BABA GAMING without overlapping) */}
            <div className="relative z-30 mb-1 sm:mb-3 self-center sm:self-start sm:ml-4 md:ml-10 -rotate-2">
              <h2
                style={{ fontFamily: "'Dancing Script', 'Caveat', cursive, sans-serif" }}
                className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-[#26F7FD] drop-shadow-[0_4px_16px_rgba(244,114,182,0.3)] select-none capitalize leading-normal pb-1"
              >
                Why Choose
              </h2>
            </div>

            {/* LINE 2: "BABA GAMING" (Massive, full heavy impact, unreduced) */}
            <div className="relative z-20 my-0 text-center w-full">
              <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight text-white uppercase drop-shadow-2xl leading-none">
                BABA GAMING
              </h1>
            </div>

            {/* LINE 3: "STORE?" ENCLOSED IN AN EDITORIAL SELECTION BOX WITH HANDLES & MOUSE CURSOR */}
            <div className="relative z-30 self-center sm:self-end sm:mr-8 md:mr-16 mt-3 sm:mt-4">
              <div
                className={`relative px-4 sm:px-6 py-1 sm:py-2 rounded-lg bg-cyan-400/10 backdrop-blur-md border border-[#26F7FD] shadow-[0_0_20px_rgba(38,247,253,0.18)] transition-all duration-300 ${
                  hovered ? "scale-[1.03]" : ""
                }`}
              >
                {/* 4 Square Selection Corner Handles (Matching reference) */}
                <span className="absolute -top-1.5 -left-1.5 w-2.5 h-2.5 bg-[#26F7FD] border border-white shadow-sm" />
                <span className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 bg-[#26F7FD] border border-white shadow-sm" />
                <span className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 bg-[#26F7FD] border border-white shadow-sm" />
                <span className="absolute -bottom-1.5 -right-1.5 w-2.5 h-2.5 bg-[#26F7FD] border border-white shadow-sm" />

                {/* The "STORE?" Typography inside selection */}
                <span className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white uppercase flex items-center gap-1 sm:gap-2">
                  STORE<span className="text-[#26F7FD]">?</span>
                </span>

                {/* REALISTIC COMPUTER MOUSE CURSOR (Positioned near bottom-right handle, exactly as in the reference) */}
                <div
                  className={`absolute -bottom-5 -right-6 sm:-bottom-7 sm:-right-8 z-40 pointer-events-none transition-transform duration-300 ${
                    hovered ? "translate-x-1.5 translate-y-1.5" : "animate-cursor-subtle"
                  }`}
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] w-6 h-6 sm:w-8 sm:h-8"
                  >
                    <defs>
                      <linearGradient id="cursorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ff5b99" />
                        <stop offset="60%" stopColor="#ff8a65" />
                        <stop offset="100%" stopColor="#26F7FD" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M3 2L10 21L13.5 13.5L21 10L3 2Z"
                      fill="url(#cursorGradient)"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

          </div>

          {/* BOTTOM ANNOTATIONS & SELLING POINTS (Framed editorial annotations, NOT generic cards) */}
          <div className="w-full mt-8 sm:mt-12 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            {/* Feature Label 1 */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-[#26F7FD] shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold tracking-wider text-white uppercase">
                  INSTANT DELIVERY
                </p>
                <p className="text-[11px] text-slate-400">Direct in-game auto top-up</p>
              </div>
            </div>

            {/* Feature Label 2 */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold tracking-wider text-white uppercase">
                  BEST RATES GUARANTEED
                </p>
                <p className="text-[11px] text-slate-400">Cheapest pricing in Nepal</p>
              </div>
            </div>

            {/* Feature Label 3 */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-400 shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold tracking-wider text-white uppercase">
                  24/7 LIVE SUPPORT
                </p>
                <p className="text-[11px] text-slate-400">Messenger &amp; WhatsApp</p>
              </div>
            </div>

            {/* Feature Label 4 */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-400/10 border border-purple-400/20 flex items-center justify-center text-purple-300 shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold tracking-wider text-white uppercase">
                  50K+ TRUSTED GAMERS
                </p>
                <p className="text-[11px] text-slate-400">Genuine customer reviews</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
