const API_BASE = "http://127.0.0.1:8000";

async function parseResponse(res, fallbackMessage) {
  if (!res.ok) {
    let detail = fallbackMessage;
    try {
      const errData = await res.json();
      if (errData?.detail) {
        detail = typeof errData.detail === "string" ? errData.detail : JSON.stringify(errData.detail);
      }
    } catch {
      // Response is not JSON
    }
    throw new Error(detail);
  }
  return res.json();
}

export async function fetchDashboardData() {
  const res = await fetch(`${API_BASE}/dashboard`);
  return parseResponse(res, "Failed to fetch dashboard data");
}

export async function predictDisease(symptoms, severity = "Moderate", chatId = null, language = "Auto") {
  const res = await fetch(`${API_BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      symptoms,
      severity,
      chat_id: chatId,
      language,
    }),
  });
  return parseResponse(res, "Failed to predict disease");
}

export async function sendChatMessage(message, severity = "Moderate", chatId = null, language = "Auto") {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      severity,
      chat_id: chatId,
      language,
    }),
  });
  return parseResponse(res, "Failed to send chat message");
}

export async function sendChatWithFile(message, file, severity = "Moderate", chatId = null, language = "Auto") {
  const formData = new FormData();
  if (message) formData.append("message", message);
  formData.append("file", file);
  formData.append("severity", severity);
  if (chatId) formData.append("chat_id", chatId);
  formData.append("language", language);

  const res = await fetch(`${API_BASE}/chat/upload`, {
    method: "POST",
    body: formData,
  });
  return parseResponse(res, "Failed to upload file and send chat");
}

export async function fetchChats() {
  const res = await fetch(`${API_BASE}/chats`);
  return parseResponse(res, "Failed to fetch chat sessions");
}

export async function fetchChatMessages(chatId) {
  const res = await fetch(`${API_BASE}/chats/${chatId}`);
  return parseResponse(res, "Failed to fetch chat messages");
}

export async function deleteChatSession(chatId) {
  const res = await fetch(`${API_BASE}/chats/${chatId}`, {
    method: "DELETE",
  });
  return parseResponse(res, "Failed to delete chat session");
}