const panel = document.getElementById("chat-panel");
const messages = document.getElementById("messages");
const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const history = [];

document.getElementById("open-chat").addEventListener("click", () => {
  panel.classList.remove("hidden");
  panel.scrollIntoView({ behavior: "smooth", block: "center" });
  input.focus();
});
document.getElementById("close-chat").addEventListener("click", () => panel.classList.add("hidden"));

function addBubble(text, role) {
  const bubble = document.createElement("div");
  bubble.className = `bubble ${role}`;
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  addBubble(message, "user");
  input.value = "";
  const pending = addBubble("Thinking…", "bot");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");
    pending.textContent = data.reply;
    history.push({ role: "user", content: message }, { role: "assistant", content: data.reply });
    if (history.length > 12) history.splice(0, history.length - 12);
  } catch (error) {
    pending.textContent = error.message || "Connection error. Please try again.";
  }
});
