import { useState, useRef, useEffect } from "react";

export default function ChatbotPage({
  apiOnline,
  dashboard,
  chatTab,
  setChatTab,
  selectedSymptoms,
  toggleSymptom,
  clearSelected,
  messages,

  chatSessions,
  activeChatId,
  loading,
  chatInput,
  setChatInput,
  severity,
  cycleSeverity,
  language,
  cycleLanguage,
  onGoHome,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onSendChat,
  onManualPredict,
  onExport,
}) {
  const [activeWorkspace, setActiveWorkspace] = useState("all");
  const [showInlinePicker, setShowInlinePicker] = useState(false);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [attachedFile, setAttachedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isListening, setIsListening] = useState(false);

  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  const symptomsList = Array.isArray(dashboard?.symptoms) ? dashboard.symptoms : [];
  const workspaces = Array.isArray(dashboard?.workspaces) ? dashboard.workspaces : [];
  const quickChips = Array.isArray(dashboard?.quick_chips) ? dashboard.quick_chips : [];
  const healthTips = Array.isArray(dashboard?.health_tips) ? dashboard.health_tips : [];
  const doctorAdvice = dashboard?.doctor_advice || {
    summary:
      "AI health predictions are for informational purposes only and do not replace professional medical advice. Please consult a licensed physician for accurate diagnosis and treatment.",
    warnings: [
      "Seek immediate medical attention if you experience severe chest pain, difficulty breathing, high fever, or sudden confusion.",
      "Always verify medication dosages and precautions with a qualified doctor or pharmacist.",
    ],
  };

  const currentWorkspace = workspaces.find((w) => w.id === activeWorkspace);
  const filteredSymptoms = symptomsList.filter(
    (s) => !currentWorkspace?.items || currentWorkspace.items.includes(s)
  );

  // Voice Input (Web Speech API)
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is supported in Google Chrome or Microsoft Edge.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    const langMap = {
      Amharic: "am-ET",
      "Afaan Oromo": "om-ET",
      Tigrigna: "ti-ET",
      English: "en-US",
      Auto: "en-US",
    };
    recognition.lang = langMap[language] || "en-US";
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setChatInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
    }
    setAttachedFile(file);
    if (file.type.startsWith("image/")) {
      setFilePreview(URL.createObjectURL(file));
    } else {
      setFilePreview(null);
    }
    e.target.value = "";
  };

  const clearAttachment = () => {
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
    }
    setAttachedFile(null);
    setFilePreview(null);
  };

  const submitChat = () => {
    if ((!chatInput.trim() && !attachedFile) || loading) return;
    onSendChat(null, attachedFile, filePreview);
    setAttachedFile(null);
    setFilePreview(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitChat();
    }
  };

  return (
    <div className="min-h-screen lg:h-screen bg-[#050403] text-stone-100 grid grid-cols-1 lg:grid-cols-[260px_1fr] font-sans lg:overflow-hidden">
      {/* LEFT SIDEBAR */}
      <aside className="bg-[#050403] border-b lg:border-b-0 lg:border-r border-amber-900/25 p-4 flex flex-col justify-between gap-5 lg:h-screen lg:overflow-y-auto">
        <div className="space-y-5">
          <div className="flex items-center justify-between px-1">
            <button onClick={onGoHome} className="flex items-center gap-2.5 cursor-pointer">
              <div className="w-7 h-7 rounded-full bg-amber-400 text-black grid place-items-center text-sm font-bold">
                ✦
              </div>
              <span className="text-base font-semibold tracking-tight text-white">
                HealthCare AI
              </span>
            </button>
            <span className="text-xs text-stone-500 border border-white/10 rounded-md px-1.5 py-0.5">
              NLP
            </span>
          </div>

          <button
            onClick={() => {
              setShowInlinePicker(false);
              clearAttachment();
              onNewChat();
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#140e0b] hover:bg-[#1f1611] border border-amber-800/30 text-sm text-stone-200 transition cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full border border-amber-500/60 grid place-items-center text-xs text-amber-300">
              +
            </span>
            <span>New Chat</span>
          </button>

          <div>
            <div className="text-[11px] font-medium text-stone-500 px-2 mb-2">Features</div>
            <div className="space-y-1">
              <button
                onClick={onGoHome}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-stone-400 hover:text-white hover:bg-amber-900/15 transition cursor-pointer"
              >
                <span>🏠</span>
                <span>Home Page</span>
              </button>
              <button
                onClick={() => setChatTab("chat")}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
                  chatTab === "chat"
                    ? "bg-[#221610] text-white border border-amber-600/40"
                    : "text-stone-400 hover:text-white hover:bg-amber-900/15"
                }`}
              >
                <span>💬</span>
                <span>Chat</span>
              </button>
              <button
                onClick={() => setChatTab("picker")}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
                  chatTab === "picker"
                    ? "bg-[#221610] text-white border border-amber-600/40"
                    : "text-stone-400 hover:text-white hover:bg-amber-900/15"
                }`}
              >
                <span>🩺</span>
                <span>Predict &amp; Health Tips</span>
              </button>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-medium text-stone-500 px-2 mb-2">Workspaces</div>
            <div className="space-y-1">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setActiveWorkspace(ws.id);
                    setChatTab("picker");
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
                    chatTab === "picker" && activeWorkspace === ws.id
                      ? "bg-amber-600/20 text-amber-200 border border-amber-500/35"
                      : "text-stone-400 hover:text-white hover:bg-amber-900/15"
                  }`}
                >
                  <span>📁</span>
                  <span>{ws.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* RECENT CHATS FROM MONGODB */}
          <div>
            <div className="text-[11px] font-medium text-stone-500 px-2 mb-2 flex items-center justify-between">
              <span>Recent Chats</span>
              <span className="text-[10px] text-amber-500/80">MongoDB</span>
            </div>
            {chatSessions.length === 0 ? (
              <p className="text-[11px] text-stone-500 px-2">No saved chats yet.</p>
            ) : (
              <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                {chatSessions.map((session) => (
                  <div
                    key={session.id}
                    className={`group flex items-center justify-between gap-1 px-2.5 py-2 rounded-lg text-xs transition ${
                      activeChatId === session.id
                        ? "bg-amber-600/20 text-amber-200 border border-amber-500/35"
                        : "text-stone-400 hover:text-white hover:bg-amber-900/15"
                    }`}
                  >
                    <button
                      onClick={() => onSelectChat(session.id)}
                      className="flex-1 text-left truncate cursor-pointer"
                      title={session.title}
                    >
                      💬 {session.title}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(session.id);
                      }}
                      className="opacity-60 hover:opacity-100 text-stone-400 hover:text-rose-400 px-1 cursor-pointer"
                      title="Delete chat"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-[#120c09] border border-amber-900/30 p-4 text-center space-y-2.5">
          <div className="w-8 h-8 mx-auto rounded-full bg-[#1f1510] border border-amber-700/30 grid place-items-center text-sm">
            👑
          </div>
          <div className="text-xs font-semibold text-white">
            {dashboard?.model_info?.name || "Multilingual AI"}
          </div>
          <p className="text-[11px] text-stone-400 leading-relaxed">
            {dashboard?.model_info?.mongodb_connected ? "🟢 MongoDB Synced" : "🟡 Local Session"} •{" "}
            {symptomsList.length} Symptoms
          </p>
          <button
            onClick={() => setShowDoctorModal(true)}
            className="w-full py-2 rounded-xl bg-[#1d140f] hover:bg-amber-700/30 border border-amber-800/30 hover:border-amber-500/50 text-xs font-medium text-stone-200 transition cursor-pointer"
          >
            Medical Disclaimer
          </button>
        </div>
      </aside>

      {/* MAIN CHAT CANVAS */}
      <main className="bg-[radial-gradient(ellipse_at_50%_20%,#361f12_0%,#150c08_48%,#070504_100%)] flex flex-col lg:h-screen min-h-screen py-4 overflow-hidden">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 mb-3 px-4 sm:px-6 shrink-0">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#140e0b]/90 border border-amber-800/30 text-xs text-stone-200">
            <span
              className={`w-2 h-2 rounded-full ${
                apiOnline ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-rose-500"
              }`}
            />
            <span>
              {dashboard?.model_info?.name || "HealthAI"} {dashboard?.model_info?.version || "v1.0"}
            </span>
            <span className="text-stone-500">• {apiOnline ? "Online" : "Offline"}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={cycleLanguage}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#140e0b]/90 border border-amber-800/30 text-xs text-amber-300 hover:border-amber-500/50 transition cursor-pointer"
            >
              <span>🌐 {language}</span>
            </button>
            <button
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#140e0b]/90 border border-amber-800/30 text-xs text-stone-300 hover:border-amber-500/50 hover:text-white transition cursor-pointer"
            >
              <span>🏠 Home</span>
            </button>
            <button
              onClick={onExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#140e0b]/90 border border-amber-800/30 text-xs text-stone-300 hover:border-amber-500/50 hover:text-white transition cursor-pointer"
            >
              <span>Export</span>
              <span>📤</span>
            </button>
          </div>
        </header>

        {/* CENTER CONTENT */}
        <div className="flex-1 flex flex-col min-h-0 w-full">
          {chatTab === "chat" ? (
            <div className="flex flex-col flex-1 min-h-0 justify-between">
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-4 px-4 sm:px-6 max-w-4xl w-full mx-auto">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#1c0f08] via-[#b45309] to-[#fbbf24] shadow-[0_0_48px_rgba(217,119,6,0.55),inset_0_0_20px_rgba(255,255,255,0.25)] mb-4 animate-pulse" />
                  <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-2">
                    Ready to Check Your Health?
                  </h1>
                  <p className="text-xs text-stone-400">
                    Type, speak (🎙️), or upload a medical image/file (📎) in any language!
                  </p>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6">
                  <div className="max-w-4xl w-full mx-auto space-y-4 py-2">
                    {messages.map((msg, index) => {
                      if (msg.role === "user") {
                        return (
                          <div key={index} className="flex justify-end">
                            <div className="max-w-[78%] px-4 py-3 rounded-2xl rounded-br-sm bg-gradient-to-r from-amber-700 to-amber-800 text-white text-sm shadow-lg shadow-amber-950/50 space-y-2">
                              {msg.attachment && (
                                <div className="rounded-lg overflow-hidden bg-black/25 p-1.5">
                                  {msg.attachment.isImage && msg.attachment.previewUrl ? (
                                    <img
                                      src={msg.attachment.previewUrl}
                                      alt={msg.attachment.name}
                                      className="max-h-44 rounded-md object-cover"
                                    />
                                  ) : (
                                    <div className="text-xs text-amber-100 flex items-center gap-1.5 px-1.5 py-1">
                                      <span>📄</span>
                                      <span>{msg.attachment.name}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                              <div>{msg.text}</div>
                              <span className="block text-[10px] text-amber-200/80 text-right">
                                {msg.time} ✓✓
                              </span>
                            </div>
                          </div>
                        );
                      }

                      if (msg.role === "info" || msg.role === "error") {
                        return (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-700 to-amber-500 grid place-items-center text-sm shrink-0">
                              ✦
                            </div>
                            <div className="flex-1 bg-[#140e0b]/95 border border-amber-800/35 rounded-2xl p-4 text-sm text-stone-200 space-y-2">
                              {msg.title && (
                                <div className="font-semibold text-amber-300 text-xs">{msg.title}</div>
                              )}
                              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{msg.text}</p>
                              {msg.items && msg.items.length > 0 && (
                                <ul className="space-y-1.5 pt-1">
                                  {msg.items.map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-xs text-stone-300">
                                      <span className="text-emerald-400 font-bold">✔</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        );
                      }

                      const d = msg.data || {};
                      const confNum = Math.min(100, Math.max(0, parseFloat(d.confidence) || 0));
                      const combinedRecs = [
                        ...(d.precautions || []),
                        ...(d.medications || []),
                        ...(d.diet || []),
                      ];

                      return (
                        <div key={index} className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-700 to-amber-500 grid place-items-center text-sm shrink-0 shadow-[0_0_15px_rgba(217,119,6,0.45)]">
                            🤖
                          </div>
                          <div className="flex-1 bg-[#140e0b]/95 border border-amber-700/35 rounded-2xl p-5 shadow-2xl">
                            <p className="text-xs text-stone-400 mb-3">
                              {(msg.symptoms || []).length > 0
                                ? `Detected symptoms (${msg.symptoms.map((s) => s.replaceAll("_", " ")).join(", ")})`
                                : "AI Multimodal Analysis"}
                              {d.detected_language ? ` • Language: ${d.detected_language}` : ""}
                            </p>

                            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-[#0a0705] border border-amber-600/40 mb-4">
                              <div className="w-11 h-11 rounded-xl bg-amber-500/15 grid place-items-center text-2xl shrink-0">
                                🦠
                              </div>
                              <div className="flex-1">
                                <div className="text-[11px] font-medium text-amber-300">
                                  Possible Disease • Severity: {d.severity || msg.severity}
                                </div>
                                <div className="text-lg font-bold text-white my-0.5">
                                  {d.predicted_disease}
                                </div>
                                <div className="flex items-center gap-2.5 text-xs text-stone-300">
                                  <span>Confidence: {d.confidence}</span>
                                  <div className="flex-1 max-w-[180px] h-2 rounded-full bg-white/10 overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.65)]"
                                      style={{ width: `${confNum}%` }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="text-xs font-semibold text-white mb-1">📋 About This Condition</div>
                            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mb-3">
                              {d.description}
                            </p>

                            <div className="text-xs font-semibold text-white mb-1.5">✅ Recommendations</div>
                            <ul className="space-y-1.5 mb-4">
                              {combinedRecs.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-stone-300">
                                  <span className="text-emerald-400 font-bold">✔</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>

                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => setChatTab("picker")}
                                className="px-3.5 py-1.5 rounded-full bg-amber-700 hover:bg-amber-600 text-white text-xs font-medium cursor-pointer"
                              >
                                ↻ Predict &amp; Health Tips
                              </button>
                              <button
                                onClick={() => setShowDoctorModal(true)}
                                className="px-3.5 py-1.5 rounded-full bg-[#1e1510] border border-amber-800/30 hover:border-amber-500/50 text-stone-300 text-xs cursor-pointer"
                              >
                                👨‍⚕️ See Doctor
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {loading && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-700 grid place-items-center text-sm">🤖</div>
                        <div className="bg-[#140e0b]/90 border border-amber-800/30 rounded-2xl px-4 py-3 text-xs text-stone-300">
                          Analyzing text, image, or file with AI &amp; saving to MongoDB...
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </div>
              )}

              {/* Bottom Controls + Prompt Box */}
              <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-3 space-y-3 shrink-0">
                {showInlinePicker && (
                  <div className="rounded-2xl bg-[#140e0b]/95 border border-amber-600/35 p-4">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-semibold text-amber-300">
                        Select Symptoms ({selectedSymptoms.length} selected)
                      </span>
                      <button
                        onClick={() => setShowInlinePicker(false)}
                        className="text-xs text-stone-400 hover:text-white cursor-pointer"
                      >
                        ✕ Close
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3 max-h-36 overflow-y-auto">
                      {symptomsList.map((sym) => {
                        const isSel = selectedSymptoms.includes(sym);
                        return (
                          <button
                            key={sym}
                            onClick={() => toggleSymptom(sym)}
                            className={`px-3 py-1 rounded-full text-xs capitalize border transition cursor-pointer ${
                              isSel
                                ? "bg-amber-700 border-amber-400 text-white font-medium"
                                : "bg-[#090705] border-white/10 text-stone-300 hover:border-amber-500/40"
                            }`}
                          >
                            {isSel ? "✓ " : "+ "}
                            {sym.replaceAll("_", " ")}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      onClick={() => {
                        setShowInlinePicker(false);
                        onManualPredict();
                      }}
                      disabled={selectedSymptoms.length === 0 || loading}
                      className="px-4 py-1.5 rounded-full bg-amber-700 hover:bg-amber-600 text-white text-xs font-medium disabled:opacity-50 cursor-pointer"
                    >
                      ✦ Predict Disease ({selectedSymptoms.length})
                    </button>
                  </div>
                )}

                {messages.length === 0 && quickChips.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {quickChips.map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSendChat(chip.text)}
                        className="px-3.5 py-1.5 rounded-full bg-[#16100c]/90 border border-amber-800/30 hover:border-amber-500/60 text-xs text-stone-300 hover:text-white transition cursor-pointer"
                      >
                        {chip.label} ✦
                      </button>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitChat();
                  }}
                  className="rounded-2xl bg-[#120d0a]/95 border border-amber-700/35 focus-within:border-amber-500/75 p-4 shadow-[0_0_30px_rgba(0,0,0,0.6)] transition"
                >
                  {attachedFile && (
                    <div className="mb-3 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#1e1510] border border-amber-600/40">
                      {filePreview ? (
                        <img
                          src={filePreview}
                          alt="preview"
                          className="w-10 h-10 rounded-md object-cover"
                        />
                      ) : (
                        <span className="text-lg">📄</span>
                      )}
                      <span className="text-xs text-amber-200 max-w-[200px] truncate">
                        {attachedFile.name}
                      </span>
                      <button
                        type="button"
                        onClick={clearAttachment}
                        className="text-xs text-stone-400 hover:text-rose-400 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5 mb-3">
                    <span className="text-amber-400 mt-1">✦</span>
                    <textarea
                      rows={2}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Write in English, አማርኛ, Afaan Oromo, ትግርኛ — or attach an image/file (Enter to send)..."
                      className="w-full bg-transparent outline-none text-sm text-white placeholder:text-stone-500 resize-none leading-relaxed"
                    />
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf,.txt,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.06]">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1.5 hover:text-amber-300 transition cursor-pointer"
                      >
                        <span>📎</span>
                        <span>Image / File</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowInlinePicker((p) => !p)}
                        className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
                      >
                        <span>🩺</span>
                        <span>Symptoms</span>
                      </button>
                      <button
                        type="button"
                        onClick={cycleSeverity}
                        className="flex items-center gap-1.5 hover:text-white transition cursor-pointer"
                      >
                        <span>⚙️</span>
                        <span>Severity: {severity}</span>
                      </button>
                      <button
                        type="button"
                        onClick={cycleLanguage}
                        className="flex items-center gap-1.5 hover:text-amber-300 transition cursor-pointer"
                      >
                        <span>🌐</span>
                        <span>{language}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleVoiceInput}
                        className={`w-8 h-8 rounded-full border grid place-items-center text-sm transition cursor-pointer ${
                          isListening
                            ? "bg-rose-600 border-rose-400 text-white animate-pulse"
                            : "bg-[#1d140f] border-amber-800/40 text-stone-300 hover:text-white hover:border-amber-500"
                        }`}
                        title={isListening ? "Stop Listening" : "Speak Symptoms (Voice)"}
                      >
                        🎙️
                      </button>
                      <button
                        type="submit"
                        disabled={loading || (!chatInput.trim() && !attachedFile)}
                        className="w-8 h-8 rounded-full bg-amber-600 hover:bg-amber-500 text-white grid place-items-center text-sm shadow-[0_0_15px_rgba(217,119,6,0.6)] disabled:opacity-50 cursor-pointer"
                      >
                        ↑
                      </button>
                    </div>
                  </div>
                </form>

                {messages.length === 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div
                      onClick={() => setChatTab("picker")}
                      className="rounded-2xl bg-[#120d0a]/90 border border-amber-900/25 hover:border-amber-500/50 p-4 cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-7 h-7 rounded-lg bg-[#1d140f] border border-amber-800/30 grid place-items-center text-xs">
                          🩺
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1d140f] border border-amber-800/30 text-stone-300">
                          Predict &amp; Tips
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white mb-0.5">Symptom &amp; Health Tips</h3>
                      <p className="text-xs text-stone-400">
                        Pick from {symptomsList.length} backend symptoms &amp; tips.
                      </p>
                    </div>

                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-2xl bg-[#120d0a]/90 border border-amber-900/25 hover:border-amber-500/50 p-4 cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-7 h-7 rounded-lg bg-[#1d140f] border border-amber-800/30 grid place-items-center text-xs">
                          🖼️
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1d140f] border border-amber-800/30 text-stone-300">
                          Multimodal
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white mb-0.5">Upload Image / Report</h3>
                      <p className="text-xs text-stone-400">
                        Attach a medical photo, PDF, or text file for analysis.
                      </p>
                    </div>

                    <div
                      onClick={handleVoiceInput}
                      className="rounded-2xl bg-[#120d0a]/90 border border-amber-900/25 hover:border-amber-500/50 p-4 cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-7 h-7 rounded-lg bg-[#1d140f] border border-amber-800/30 grid place-items-center text-xs">
                          🎙️
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1d140f] border border-amber-800/30 text-stone-300">
                          Voice Input
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white mb-0.5">Speak Your Symptoms</h3>
                      <p className="text-xs text-stone-400">
                        Use hands-free voice input in {language}.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* PREDICT & HEALTH TIPS TAB */
            <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 pb-4">
              <div className="max-w-4xl w-full mx-auto space-y-5 py-2">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#140e0b]/90 border border-amber-800/35 p-4">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Symptom Picker &amp; Health Tips
                    </h2>
                    <p className="text-xs text-stone-400">
                      {selectedSymptoms.length} selected • Severity: {severity}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedSymptoms.length > 0 && (
                      <button
                        onClick={clearSelected}
                        className="px-3 py-1.5 rounded-full bg-[#1e1510] border border-white/10 text-xs text-stone-300 hover:text-white cursor-pointer"
                      >
                        Clear ({selectedSymptoms.length})
                      </button>
                    )}
                    <button
                      onClick={onManualPredict}
                      disabled={selectedSymptoms.length === 0 || loading}
                      className="px-4 py-1.5 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                    >
                      ✦ Predict Disease
                    </button>
                    <button
                      onClick={() => setChatTab("chat")}
                      className="px-3.5 py-1.5 rounded-full bg-[#1e1510] border border-amber-800/30 text-xs text-amber-300 hover:border-amber-500/50 cursor-pointer"
                    >
                      ← Back to Chat
                    </button>
                  </div>
                </div>

                {workspaces.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        onClick={() => setActiveWorkspace(ws.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs border transition cursor-pointer ${
                          activeWorkspace === ws.id
                            ? "bg-amber-700 border-amber-400 text-white font-medium"
                            : "bg-[#120d0a] border-amber-900/30 text-stone-300 hover:border-amber-500/50"
                        }`}
                      >
                        {ws.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="rounded-2xl bg-[#120d0a]/90 border border-amber-900/30 p-4">
                  <div className="text-xs font-semibold text-amber-300 mb-3">
                    Available Symptoms ({filteredSymptoms.length})
                  </div>
                  {filteredSymptoms.length === 0 ? (
                    <p className="text-xs text-stone-400">
                      No symptoms loaded from backend yet. Make sure FastAPI is running on port 8000.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {filteredSymptoms.map((sym) => {
                        const isSel = selectedSymptoms.includes(sym);
                        return (
                          <button
                            key={sym}
                            onClick={() => toggleSymptom(sym)}
                            className={`px-3 py-1.5 rounded-full text-xs capitalize border transition cursor-pointer ${
                              isSel
                                ? "bg-amber-700 border-amber-400 text-white font-medium"
                                : "bg-[#090705] border-white/10 text-stone-300 hover:border-amber-500/40"
                            }`}
                          >
                            {isSel ? "✓ " : "+ "}
                            {sym.replaceAll("_", " ")}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {healthTips.length > 0 && (
                  <div className="rounded-2xl bg-[#120d0a]/90 border border-amber-900/30 p-4 space-y-2.5">
                    <div className="text-xs font-semibold text-amber-300">💡 Daily Health Tips</div>
                    <ul className="space-y-2">
                      {healthTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-stone-300">
                          <span className="text-emerald-400 font-bold">✔</span>
                          <span>{typeof tip === "string" ? tip : tip.text || tip.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MEDICAL DISCLAIMER MODAL */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm grid place-items-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-[#140e0b] border border-amber-700/40 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">👨‍⚕️ Medical Disclaimer &amp; Guidance</h3>
              <button
                onClick={() => setShowDoctorModal(false)}
                className="text-xs text-stone-400 hover:text-white cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">{doctorAdvice.summary}</p>
            {Array.isArray(doctorAdvice.warnings) && doctorAdvice.warnings.length > 0 && (
              <ul className="space-y-2">
                {doctorAdvice.warnings.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-amber-200/90">
                    <span>⚠️</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowDoctorModal(false)}
                className="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}