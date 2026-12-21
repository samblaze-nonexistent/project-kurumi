require("dotenv").config();
const { Client, GatewayIntentBits, Partials } = require("discord.js");
const { generateReply } = require("../shared/ai");

if (!process.env.DISCORD_TOKEN) {
  console.error("Missing DISCORD_TOKEN. Add it to your private .env file.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

const recentHistory = new Map();

client.once("ready", () => {
  console.log(`Kurumi is online as ${client.user.tag}`);
});

client.on("messageCreate", async message => {
  if (message.author.bot) return;

  const mentioned = message.mentions.has(client.user);
  const repliedToBot = message.reference?.messageId
    ? await message.channel.messages.fetch(message.reference.messageId)
        .then(m => m.author.id === client.user.id)
        .catch(() => false)
    : false;

  if (!mentioned && !repliedToBot) return;

  const prompt = message.content
    .replace(new RegExp(`<@!?${client.user.id}>`, "g"), "")
    .trim();

  if (!prompt) {
    await message.reply("Ara ara~ You summoned me, but forgot to say anything?");
    return;
  }

  const key = `${message.guildId || "dm"}:${message.author.id}`;
  const history = recentHistory.get(key) || [];

  try {
    await message.channel.sendTyping();
    const reply = await generateReply(prompt, history);
    recentHistory.set(key, [
      ...history,
      { role: "user", content: prompt },
      { role: "assistant", content: reply }
    ].slice(-12));

    await message.reply({ content: reply.slice(0, 1900), allowedMentions: { repliedUser: false } });
  } catch (error) {
    console.error(error);
    await message.reply("My connection is having a little trouble. Try again in a moment.");
  }
});

client.login(process.env.DISCORD_TOKEN);
