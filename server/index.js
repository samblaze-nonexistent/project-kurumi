require("dotenv").config();
const express = require("express");
const path = require("path");
const { generateReply } = require("../shared/ai");

const app = express();
const port = Number(process.env.PORT || 3000);

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(__dirname, "../public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, project: "Project Kurumi", aiConfigured: Boolean(
    process.env.AI_BASE_URL && process.env.AI_API_KEY && process.env.AI_MODEL
  ) });
});

// Local prototype only. Before public deployment, add authentication,
// per-user history, rate limits, abuse controls, and server-side authorization.
app.post("/api/chat", async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message) return res.status(400).json({ error: "Please enter a message." });
  if (message.length > 4000) return res.status(413).json({ error: "Message is too long." });

  try {
    const reply = await generateReply(message, req.body?.history);
    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(502).json({ error: "Kurumi couldn't reach the AI service. Please try again later." });
  }
});

app.listen(port, () => {
  console.log(`Project Kurumi web server: http://localhost:${port}`);
});
