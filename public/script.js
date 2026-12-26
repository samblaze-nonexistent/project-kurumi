const q = new URLSearchParams(location.search);
const h = new URLSearchParams(location.hash.slice(1));
const authError = q.get("error_description") || h.get("error_description");
if (authError) alert(authError);
const { createClient } = supabase;

const db = createClient(
  window.KURUMI_CONFIG.SUPABASE_URL,
  window.KURUMI_CONFIG.SUPABASE_KEY
);

const authPanel = document.getElementById("auth-panel");
const authForm = document.getElementById("auth-form");
const email = document.getElementById("auth-email");
const password = document.getElementById("auth-password");
const status = document.getElementById("auth-status");

const chatPanel = document.getElementById("chat-panel");

function showStatus(message) {
  status.textContent = message;
}

function updateUI(session) {
  const loggedIn = Boolean(session);

  authPanel.classList.toggle("hidden", loggedIn);
  chatPanel.classList.add("hidden");

  if (loggedIn) {
    showStatus("");
  }
}

authForm.addEventListener("submit", async event => {
  event.preventDefault();
  showStatus("Signing in...");

  const { error } = await db.auth.signInWithPassword({
    email: email.value.trim(),
    password: password.value
  });

  showStatus(error ? error.message : "Signed in!");
});

document.getElementById("signup-button")
  .addEventListener("click", async () => {
    showStatus("Creating your account...");

    const { error } = await db.auth.signUp({
      email: email.value.trim(),
      password: password.value
    });

    showStatus(
      error ? error.message :
      "Account created! Check your email if confirmation is required."
    );
  });

document.getElementById("discord-login")
  .addEventListener("click", async () => {
    const { error } = await db.auth.signInWithOAuth({
      provider: "discord",
      options: {
        redirectTo: window.location.origin + window.location.pathname
      }
    });

    if (error) showStatus(error.message);
  });

document.getElementById("open-chat")
  .addEventListener("click", async () => {
    const { data } = await db.auth.getSession();

    if (!data.session) {
      authPanel.scrollIntoView({ behavior: "smooth" });
      showStatus("Please sign in first.");
      return;
    }

    chatPanel.classList.remove("hidden");
    chatPanel.scrollIntoView({ behavior: "smooth" });
  });

document.getElementById("close-chat")
  .addEventListener("click", () => {
    chatPanel.classList.add("hidden");
  });

db.auth.onAuthStateChange((_event, session) => {
  updateUI(session);
});

db.auth.getSession().then(({ data }) => {
  updateUI(data.session);
});
