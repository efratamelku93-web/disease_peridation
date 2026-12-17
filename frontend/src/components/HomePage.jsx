export default function HomePage({
  apiOnline,
  symptomsCount,
  modelInfo,
  lastPrediction,
  onOpenChat,
  onOpenPredictAndTips,
}) {
  const confidenceDisplay = lastPrediction ? lastPrediction.confidence : "Ready";
  const activeFeaturesCount =
    symptomsCount ?? modelInfo?.num_features ?? modelInfo?.symptoms_count ?? 16;

  return (
    <div className="min-h-screen bg-[#070606] text-stone-100 flex flex-col font-sans overflow-x-hidden">
      {/* TOP MINIMAL NAVBAR */}
      <header className="w-full max-w-6xl mx-auto px-5 pt-5 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 to-amber-900 grid place-items-center text-white font-bold text-sm shadow-[0_0_16px_rgba(217,119,6,0.45)]">
              ▲
            </div>
            <span className="text-base font-bold tracking-wider uppercase text-white">
              Health<span className="text-amber-500">AI</span>
            </span>
          </div>

          {/* Center / Right Clean Nav Links */}
          <nav className="flex flex-wrap items-center gap-6 text-xs sm:text-sm font-medium">
            <button className="text-amber-400 cursor-pointer">Home</button>
            <button
              onClick={onOpenPredictAndTips}
              className="text-stone-400 hover:text-white transition cursor-pointer"
            >
              Predict &amp; Health Tips
            </button>
            <button
              onClick={onOpenChat}
              className="text-stone-400 hover:text-white transition cursor-pointer"
            >
              Chat with AI
            </button>
          </nav>

          {/* Right Live Status + Get Started CTA */}
          <div className="flex items-center gap-3">
            <div
              title={apiOnline ? "FastAPI Backend Online" : "Backend Offline"}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#120e0b] border border-amber-900/35 text-xs text-stone-300"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  apiOnline ? "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" : "bg-rose-500"
                }`}
              />
              <span>{apiOnline ? "Live" : "Offline"}</span>
            </div>

            <button
              onClick={onOpenPredictAndTips}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white text-xs sm:text-sm font-semibold shadow-[0_0_20px_rgba(217,119,6,0.45)] transition cursor-pointer"
            >
              <span>Get Started</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN HERO + 4 FEATURE CARDS */}
      <main className="w-full max-w-6xl mx-auto px-5 py-6 pb-10 flex-1 flex flex-col justify-center space-y-10">
        {/* 2-COLUMN HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#140e0b] border border-amber-800/40 text-xs text-stone-300">
              <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
              <span>Real-Time Medical AI Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold text-white leading-[1.08] tracking-tight">
              Smarter AI. <br />
              Better <span className="text-amber-500">Health.</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-400 leading-relaxed max-w-md">
              HealthAI empowers you with real-time symptom analysis, Random Forest disease prediction, and personalized care &amp; health tips.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={onOpenPredictAndTips}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white text-sm font-semibold shadow-[0_0_25px_rgba(217,119,6,0.45)] transition cursor-pointer"
              >
                <span>Start Prediction</span>
                <span>→</span>
              </button>

              <button
                onClick={onOpenChat}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#120d0a] hover:bg-[#1c140f] border border-amber-800/40 text-stone-200 text-sm font-medium transition cursor-pointer"
              >
                <span>Chat with AI</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Right Side: Cute Floating AI Robot + Glowing Pedestal + 4 Analytics Cards */}
          <div className="relative flex items-center justify-center min-h-[360px]">
            <div className="absolute w-80 h-80 rounded-full bg-amber-700/15 blur-3xl pointer-events-none" />

            {/* Floating Card 1: Top-Left */}
            <div className="hidden sm:block absolute top-3 left-0 z-20 w-44 rounded-2xl bg-[#130e0b]/90 backdrop-blur-md border border-amber-800/35 p-3 shadow-2xl">
              <div className="flex justify-between items-center text-[11px] text-stone-300 mb-2">
                <span>AI Diagnostics</span>
                <span className="text-amber-400 font-semibold">Live</span>
              </div>
              <svg width="150" height="42" viewBox="0 0 150 42" className="w-full h-10" fill="none">
                <path
                  d="M4 34 C 24 28, 34 14, 54 20 C 74 26, 86 8, 108 14 C 124 18, 134 6, 146 8"
                  stroke="#f59e0b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M4 34 C 24 28, 34 14, 54 20 C 74 26, 86 8, 108 14 C 124 18, 134 6, 146 8 L 146 40 L 4 40 Z"
                  fill="rgba(245,158,11,0.16)"
                />
              </svg>
            </div>

            {/* Floating Card 2: Bottom-Left */}
            <div className="hidden sm:block absolute bottom-6 left-2 z-20 w-44 rounded-2xl bg-[#130e0b]/90 backdrop-blur-md border border-amber-800/35 p-3 shadow-2xl">
              <div className="text-[11px] text-stone-300 mb-2">ML Confidence</div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full border-[3px] border-amber-500 border-t-stone-700 grid place-items-center text-[10px] font-bold text-white text-center shrink-0">
                  {confidenceDisplay}
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="h-1.5 rounded-full bg-amber-500/60 w-full" />
                  <div className="h-1.5 rounded-full bg-stone-700 w-3/4" />
                  <div className="h-1.5 rounded-full bg-stone-800 w-1/2" />
                </div>
              </div>
            </div>

            {/* Floating Card 3: Top-Right */}
            <div className="hidden sm:block absolute top-6 right-0 z-20 w-44 rounded-2xl bg-[#130e0b]/90 backdrop-blur-md border border-amber-800/35 p-3 shadow-2xl">
              <div className="text-[11px] text-stone-300 mb-2">Symptom Mapping</div>
              <div className="grid grid-cols-3 gap-1.5 items-center justify-items-center py-1">
                <span className="w-6 h-6 rounded-md bg-amber-900/40 border border-amber-600/40 grid place-items-center text-[10px]">🩺</span>
                <span className="text-amber-400 text-xs">→</span>
                <span className="w-6 h-6 rounded-md bg-amber-900/40 border border-amber-600/40 grid place-items-center text-[10px]">🧠</span>
              </div>
              <div className="text-[10px] text-stone-400 text-center mt-1">
                {activeFeaturesCount} Active Features
              </div>
            </div>

            {/* Floating Card 4: Bottom-Right */}
            <div className="hidden sm:block absolute bottom-4 right-0 z-20 w-44 rounded-2xl bg-[#130e0b]/90 backdrop-blur-md border border-amber-800/35 p-3 shadow-2xl">
              <div className="text-[11px] text-stone-300 mb-2">System Response</div>
              <div className="flex items-end gap-1.5 h-10 pt-1">
                <div className="flex-1 bg-stone-700 rounded-t h-4" />
                <div className="flex-1 bg-amber-800 rounded-t h-6" />
                <div className="flex-1 bg-stone-700 rounded-t h-5" />
                <div className="flex-1 bg-amber-600 rounded-t h-8" />
                <div className="flex-1 bg-amber-500 rounded-t h-10" />
                <div className="flex-1 bg-amber-700 rounded-t h-7" />
              </div>
            </div>

            {/* Center Cute AI Robot + Glowing Pedestal */}
            <div className="relative z-10 flex flex-col items-center">
              <svg
                width="180"
                height="190"
                viewBox="0 0 180 190"
                className="w-44 h-48 drop-shadow-[0_14px_24px_rgba(217,119,6,0.35)] animate-bounce"
                style={{ animationDuration: "3.4s" }}
                fill="none"
              >
                <line x1="56" y1="30" x2="50" y2="16" stroke="#a8a29e" strokeWidth="3" strokeLinecap="round" />
                <circle cx="49" cy="14" r="3.5" fill="#f59e0b" />
                <line x1="124" y1="30" x2="130" y2="16" stroke="#a8a29e" strokeWidth="3" strokeLinecap="round" />
                <circle cx="131" cy="14" r="3.5" fill="#f59e0b" />

                <rect x="38" y="26" width="104" height="78" rx="38" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="2" />
                <rect x="28" y="50" width="12" height="30" rx="6" fill="#d6d3d1" />
                <rect x="140" y="50" width="12" height="30" rx="6" fill="#d6d3d1" />
                <rect x="49" y="38" width="82" height="54" rx="26" fill="#0c0a09" />
                <path d="M68 65 Q75 56 82 65" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
                <path d="M98 65 Q105 56 112 65" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />

                <ellipse cx="42" cy="128" rx="14" ry="11" transform="rotate(-25 42 128)" fill="#d6d3d1" />
                <ellipse cx="138" cy="128" rx="14" ry="11" transform="rotate(25 138 128)" fill="#d6d3d1" />

                <rect x="52" y="106" width="76" height="62" rx="32" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="2" />
                <circle cx="90" cy="136" r="14" fill="#1c1917" />
                <path d="M90 128 L97 142 H83 Z" fill="#f59e0b" />
              </svg>

              <div className="relative -mt-3 flex items-center justify-center">
                <div className="w-56 h-14 rounded-full bg-gradient-to-b from-[#2a1a12] to-[#0c0806] border border-amber-700/40 shadow-[0_0_35px_rgba(217,119,6,0.35)] grid place-items-center">
                  <div className="w-36 h-8 rounded-full border border-amber-500/50 bg-amber-600/20 grid place-items-center">
                    <div className="w-16 h-4 rounded-full bg-amber-500/70 blur-[2px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 FEATURE CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={onOpenPredictAndTips}
            className="text-left rounded-2xl p-5 bg-gradient-to-br from-[#2b140b] via-[#160c08] to-[#0d0907] border border-amber-700/40 hover:border-amber-500 transition flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <span className="w-9 h-9 rounded-full bg-amber-600 text-white grid place-items-center text-sm shadow-[0_0_15px_rgba(217,119,6,0.5)]">
                🩺
              </span>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Disease Prediction</h3>
                <p className="text-xs text-stone-400 leading-relaxed">
                  Analyze {activeFeaturesCount} clinical symptoms using our Random Forest ML model.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <span className="w-7 h-7 rounded-full bg-white/5 border border-white/10 grid place-items-center text-xs text-stone-300">
                →
              </span>
            </div>
          </button>

          <button
            onClick={onOpenChat}
            className="text-left rounded-2xl p-5 bg-[#100d0b] border border-white/[0.08] hover:border-amber-600/50 transition flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <span className="w-9 h-9 rounded-full bg-stone-800 text-amber-400 grid place-items-center text-sm">
                ⚡
              </span>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">AI Health Chatbot</h3>
                <p className="text-xs text-stone-400 leading-relaxed">
                  Describe symptoms naturally and get real-time diagnosis in seconds.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <span className="w-7 h-7 rounded-full bg-white/5 border border-white/10 grid place-items-center text-xs text-stone-300">
                →
              </span>
            </div>
          </button>

          <button
            onClick={onOpenPredictAndTips}
            className="text-left rounded-2xl p-5 bg-[#100d0b] border border-white/[0.08] hover:border-amber-600/50 transition flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <span className="w-9 h-9 rounded-full bg-stone-800 text-amber-400 grid place-items-center text-sm">
                💡
              </span>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Daily Health Tips</h3>
                <p className="text-xs text-stone-400 leading-relaxed">
                  View prevention habits and wellness guidance alongside predictions.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <span className="w-7 h-7 rounded-full bg-white/5 border border-white/10 grid place-items-center text-xs text-stone-300">
                →
              </span>
            </div>
          </button>

          <button
            onClick={onOpenChat}
            className="text-left rounded-2xl p-5 bg-[#100d0b] border border-white/[0.08] hover:border-amber-600/50 transition flex flex-col justify-between gap-4 cursor-pointer"
          >
            <div className="space-y-3">
              <span className="w-9 h-9 rounded-full bg-stone-800 text-amber-400 grid place-items-center text-sm">
                💊
              </span>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Care &amp; Diet Plan</h3>
                <p className="text-xs text-stone-400 leading-relaxed">
                  Receive tailored precautions, medication notes, and diet advice.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <span className="w-7 h-7 rounded-full bg-white/5 border border-white/10 grid place-items-center text-xs text-stone-300">
                →
              </span>
            </div>
          </button>
        </section>
      </main>
    </div>
  );
}