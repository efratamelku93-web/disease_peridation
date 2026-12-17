export default function TopNavbar({ activeView, setActiveView, apiOnline, historyCount }) {
  const navItems = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "picker", label: "Predict Disease", icon: "🩺" },
    { id: "chat", label: "Chat with AI", icon: "💬" },
    { id: "history", label: historyCount > 0 ? `History (${historyCount})` : "History", icon: "🕘" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];

  return (
    <header className="w-full max-w-6xl mx-auto mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 rounded-2xl bg-[#0d1230]/85 backdrop-blur-xl border border-indigo-500/20 shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
        {/* Left: Brand Logo */}
        <button
          onClick={() => setActiveView("home")}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 grid place-items-center shadow-[0_0_18px_rgba(99,102,241,0.6)]">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l2.5-5 3 10 2.5-5H21" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            Health<span className="text-purple-400">AI</span>
          </span>
        </button>

        {/* Right: All Navigation Links + Live Status */}
        <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
          <nav className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition cursor-pointer ${
                  activeView === item.id
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_0_16px_rgba(124,58,237,0.5)]"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="hidden sm:block h-5 w-px bg-white/10 mx-1" />

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#090d24] border border-white/10 text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                apiOnline ? "bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse" : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300">{apiOnline ? "Live" : "Offline"}</span>
          </div>
        </div>
      </div>
    </header>
  );
}