/* History: every past chat, readable here and nowhere else. A new chat starts blank. */
window.MeganHistory = (() => {
const el = id => document.getElementById(id);
const node = (tag, props) => Object.assign(document.createElement(tag), props);
const hindi = () => el("lang").value === "hi-IN";
const when = at => new Date(at).toLocaleString(hindi() ? "hi-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" });

async function chats() {
  const all = await window.MeganMemory.history(), groups = new Map();
  for (const m of all) {
    const old = !m.chat && (m.kind === "chat" || m.kind === "query"); // saved before History existed
    if (m.kind !== "history" && !old) continue;
    const key = old ? "earlier" : m.chat;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  }
  return [...groups].filter(([, list]) => list.some(m => m.role === "user")).sort((a, b) => b[1].at(-1).at - a[1].at(-1).at);
}
function frame(title, ...content) {
  el("history-title").textContent = title;
  el("history-close").textContent = hindi() ? "बंद करें" : "Close";
  el("history-body").replaceChildren(...content);
  el("history-body").scrollTop = 0;
}
async function list() {
  const found = await chats();
  const rows = found.map(([key, messages]) => {
    const first = messages.find(m => m.role === "user").text;
    const b = node("button", { type: "button", className: "history-row" });
    b.append(node("strong", { textContent: key === "earlier" ? (hindi() ? "पुरानी बातचीत" : "Earlier conversations") : first.slice(0, 70) }),
      node("small", { textContent: when(messages[0].at) + (key === window.MeganMemory.chat() ? (hindi() ? " (अभी की)" : " (this chat)") : "") }));
    b.onclick = () => read(messages);
    return b;
  });
  frame(hindi() ? "पिछली बातचीत" : "History", ...(rows.length ? rows : [node("p", { textContent: hindi() ? "अभी कोई पुरानी बातचीत नहीं है।" : "No conversations yet. Your chats will appear here." })]));
}
function read(messages) {
  const back = node("button", { type: "button", textContent: hindi() ? "सभी बातचीत" : "All conversations" });
  back.onclick = list;
  frame(when(messages[0].at), back, ...messages.map(m => node("p", { className: m.role === "user" ? "from-user" : "from-megan", textContent: m.text })));
}
async function open() {
  if (!el("history").open) el("history").showModal();
  await list();
}
function command(raw) {
  const s = raw.trim().toLowerCase().replace(/[.!?।]+$/, "");
  if (/^(?:(?:show|open)(?: me)?(?: my| the)? )?(?:chat )?history$|^(?:इतिहास|हिस्ट्री|पिछली बातचीत)(?: दिखाओ| खोलो)?$/.test(s)) {
    open();
    return { skip: true, text: window.MeganHindi(raw) ? "पिछली बातचीत खोल दी है।" : "Here's your history." };
  }
  if (/^(?:start )?(?:a )?new (?:chat|conversation)$|^(?:नई|नयी) (?:बातचीत|चैट)(?: शुरू करो)?$/.test(s)) {
    window.MeganNewChat();
    return { skip: true, text: window.MeganHindi(raw) ? "नई बातचीत शुरू हो गई।" : "Started a new chat." };
  }
  return null;
}
el("history-open").onclick = open;
el("new-chat").onclick = () => window.MeganNewChat();
el("history-close").onclick = () => el("history").close();
el("history").onclick = e => { if (e.target === el("history")) el("history").close(); };
return { open, command };
})();
