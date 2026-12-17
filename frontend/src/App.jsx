import { useState, useEffect } from "react";
import {
  fetchDashboardData,
  predictDisease,
  sendChatMessage,
  sendChatWithFile,
  fetchChats,
  fetchChatMessages,
  deleteChatSession,
} from "./services/api.js";
import HomePage from "./components/HomePage";
import ChatbotPage from "./components/ChatbotPage";

function App() {
  const [page, setPage] = useState("home");
  const [chatTab, setChatTab] = useState("chat");
  const [severity, setSeverity] = useState("Moderate");
  const [language, setLanguage] = useState("Auto");
  const [dashboard, setDashboard] = useState(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatSessions, setChatSessions] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [lastPrediction, setLastPrediction] = useState(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadSessions = () => {
    fetchChats()
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.chats)
          ? data.chats
          : Array.isArray(data?.sessions)
          ? data.sessions
          : [];
        setChatSessions(list);
      })
      .catch(() => setChatSessions([]));
  };

  useEffect(() => {
    const syncBackend = () => {
      fetchDashboardData()
        .then((data) => {
          setDashboard(data);
          setApiOnline(true);
        })
        .catch(() => setApiOnline(false));
    };

    syncBackend();
    loadSessions();
    const interval = setInterval(syncBackend, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleBackendResponse = (data, time) => {
    if (data?.chat_id) {
      setActiveChatId(data.chat_id);
      loadSessions();
    }

    if (data?.type === "info") {
      setMessages((prev) => [
        ...prev,
        {
          role: "info",
          title: data.title,
          text: data.reply,
          items: Array.isArray(data.items) ? data.items : [],
          time,
        },
      ]);
    } else {
      const symptomsUsed = Array.isArray(data?.detected_symptoms)
        ? data.detected_symptoms
        : selectedSymptoms;
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          data,
          symptoms: symptomsUsed,
          severity: data?.severity || severity,
          time,
        },
      ]);
      setLastPrediction({
        time,
        disease: data?.predicted_disease,
        confidence: data?.confidence,
        symptoms: symptomsUsed,
        severity: data?.severity || severity,
      });
    }
  };

  const handleSendChat = async (customText, attachedFile = null, previewUrl = null) => {
    const text = (customText ?? chatInput).trim();
    if ((!text && !attachedFile) || loading) return;

    if (!customText) setChatInput("");
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const attachmentMeta = attachedFile
      ? {
          name: attachedFile.name,
          isImage: attachedFile.type.startsWith("image/"),
          previewUrl,
        }
      : null;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: text || `Uploaded: ${attachedFile.name}`,
        attachment: attachmentMeta,
        time,
      },
    ]);
    setPage("chat");
    setChatTab("chat");
    setLoading(true);

    try {
      const data = attachedFile
        ? await sendChatWithFile(text, attachedFile, severity, activeChatId, language)
        : await sendChatMessage(text, severity, activeChatId, language);
      handleBackendResponse(data, time);
    } catch (err) {
      const errorText =
        err.message === "Failed to fetch"
          ? "Cannot reach FastAPI backend. Please run uvicorn main:app --reload on port 8000."
          : err.message;
      setMessages((prev) => [
        ...prev,
        { role: "error", title: "Connection Error", text: errorText, time },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleManualPredict = async () => {
    if (selectedSymptoms.length === 0 || loading) return;
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const msgText = `I have ${selectedSymptoms.map((s) => s.replaceAll("_", " ")).join(", ")}`;

    setMessages((prev) => [...prev, { role: "user", text: msgText, time }]);
    setPage("chat");
    setChatTab("chat");
    setLoading(true);

    try {
      const data = await predictDisease(selectedSymptoms, severity, activeChatId, language);
      handleBackendResponse({ type: "prediction", ...data }, time);
    } catch (err) {
      const errorText =
        err.message === "Failed to fetch"
          ? "Cannot reach FastAPI backend. Please run uvicorn main:app --reload on port 8000."
          : err.message;
      setMessages((prev) => [
        ...prev,
        { role: "error", title: "Connection Error", text: errorText, time },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChat = async (id) => {
    try {
      const chat = await fetchChatMessages(id);
      const msgs = Array.isArray(chat)
        ? chat
        : Array.isArray(chat?.messages)
        ? chat.messages
        : [];
      setActiveChatId(chat?.id || id);
      setMessages(msgs);
      setChatTab("chat");
      setPage("chat");
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteChat = async (id) => {
    try {
      await deleteChatSession(id);
      if (activeChatId === id) {
        setActiveChatId(null);
        setMessages([]);
      }
      loadSessions();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSymptom = (sym) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
    setSelectedSymptoms([]);
    setChatTab("chat");
  };

  const cycleSeverity = () => {
    setSeverity((prev) =>
      prev === "Mild" ? "Moderate" : prev === "Moderate" ? "Severe" : "Mild"
    );
  };

  const cycleLanguage = () => {
    const langs =
      Array.isArray(dashboard?.languages) && dashboard.languages.length > 0
        ? dashboard.languages
        : ["Auto", "English", "Amharic", "Afaan Oromo", "Tigrigna"];
    const currentIndex = langs.indexOf(language);
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % langs.length : 0;
    setLanguage(langs[nextIndex]);
  };

  const handleExport = () => {
    if (!lastPrediction) {
      alert("Run a prediction first to export a report.");
      return;
    }
    const report = [
      "HealthAI - Real-Time Diagnosis Report",
      "======================================",
      `Time: ${lastPrediction.time}`,
      `Possible Disease: ${lastPrediction.disease}`,
      `AI Confidence: ${lastPrediction.confidence}`,
      `Severity Level: ${lastPrediction.severity}`,
      `Symptoms: ${lastPrediction.symptoms.join(", ")}`,
    ].join("\n");

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "healthai-report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (page === "home") {
    return (
      <HomePage
        apiOnline={apiOnline}
        symptomsCount={
          Array.isArray(dashboard?.symptoms) ? dashboard.symptoms.length : undefined
        }
        modelInfo={dashboard?.model_info}
        lastPrediction={lastPrediction}
        onOpenChat={() => {
          setChatTab("chat");
          setPage("chat");
        }}
        onOpenPredictAndTips={() => {
          setChatTab("picker");
          setPage("chat");
        }}
      />
    );
  }

  return (
    <ChatbotPage
      apiOnline={apiOnline}
      dashboard={dashboard}
      chatTab={chatTab}
      setChatTab={setChatTab}
      selectedSymptoms={Array.isArray(selectedSymptoms) ? selectedSymptoms : []}
      toggleSymptom={toggleSymptom}
      clearSelected={() => setSelectedSymptoms([])}
      messages={Array.isArray(messages) ? messages : []}
      chatSessions={Array.isArray(chatSessions) ? chatSessions : []}
      activeChatId={activeChatId}
      loading={loading}
      chatInput={chatInput}
      setChatInput={setChatInput}
      severity={severity}
      cycleSeverity={cycleSeverity}
      language={language}
      cycleLanguage={cycleLanguage}
      onGoHome={() => setPage("home")}
      onNewChat={handleNewChat}
      onSelectChat={handleSelectChat}
      onDeleteChat={handleDeleteChat}
      onSendChat={handleSendChat}
      onManualPredict={handleManualPredict}
      onExport={handleExport}
    />
  );
}

export default App;