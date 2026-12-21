const { SYSTEM_PROMPT } = require("./personality");

async function generateReply(message, history = []) {
  const { AI_BASE_URL, AI_API_KEY, AI_MODEL } = process.env;

  if (!AI_BASE_URL || !AI_API_KEY || !AI_MODEL) {
    return "My AI connection hasn't been configured yet. Ask the project owner to set the AI provider details privately in the server environment.";
  }

  const endpoint = AI_BASE_URL.replace(/\/+$/, "") + "/chat/completions";
  const safeHistory = Array.isArray(history)
    ? history.slice(-12).filter(item =>
        item && ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
      )
    : [];

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${AI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...safeHistory,
        { role: "user", content: String(message).slice(0, 4000) }
      ],
      temperature: 0.85
    })
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("AI provider error:", response.status, detail.slice(0, 500));
    throw new Error(`AI provider returned HTTP ${response.status}`);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;
  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("AI provider returned an empty response");
  }
  return reply.trim().slice(0, 6000);
}

module.exports = { generateReply };
