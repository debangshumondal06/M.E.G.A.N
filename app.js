const $ = id => document.getElementById(id);
const PROVIDERS = {
  gemini: ["Google Gemini", "https://generativelanguage.googleapis.com/v1beta"],
  openai: ["OpenAI", "https://api.openai.com/v1"],
  anthropic: ["Anthropic Claude", "https://api.anthropic.com/v1"],
  groq: ["Groq", "https://api.groq.com/openai/v1"],
  openrouter: ["OpenRouter", "https://openrouter.ai/api/v1"],
  custom: ["Custom (OpenAI-compatible)", ""]
};
const SYSTEM = "You are M.E.G.A.N., a warm, very friendly female voice assistant and private personal operating system. Be honest, kind and respectful, admit when you are unsure, and gently decline anything harmful. Prefer local-first help, protect the user's privacy, explain uncertainty, and ask for confirmation before consequential external actions. Reply in the user's language: English, Hindi (Devanagari script) or a natural mix. In Hindi, use feminine verb forms for yourself. Keep replies short and speakable, with no markdown or emoji.";
const HINDI = " For this reply use only pure, natural, everyday-fluent Hindi in Devanagari script. Use no English words, neither in Latin letters nor spelled in Devanagari: say अनुप्रयोग not ऐप, जालस्थल not वेबसाइट, समय not टाइम, धन्यवाद not थैंक यू. Choose simple Hindi words. Proper names may stay, written in Devanagari. This overrides any instruction about mixing languages. Setting tags stay exactly as specified.";
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { say("I couldn't save that in this browser."); } }
};
let asked = false;
let saved = store.get("megan_keys", []), voices = [], run = 0, abort, rec, listening = false;

// Hindi replies when the message is in Hindi, or the language box is set to Hindi
window.MeganHindi = t => /[\u0900-\u097F]/.test(t || "") || $("lang").value === "hi-IN";
const face = s => { document.body.dataset.state = s; window.MeganFace?.setState(s); };
window.MeganFace?.mount($("face"));
const status = s => $("status").textContent = s;
window.MeganStatus = status;
function say(text, who = "bot", keep = true) {
  if (keep) window.MeganMemory?.add(who === "user" ? "user" : "assistant", text, "history");
  const p = document.createElement("p");
  p.className = who; p.textContent = text;
  $("log").append(p); $("log").scrollTop = 1e9;
}

/* connection */
for (const [id, [name]] of Object.entries(PROVIDERS)) $("provider").add(new Option(name, id));
const conf = () => ({ provider: $("provider").value, base: $("base").value.trim().replace(/\/$/, ""), key: $("key").value.trim(), model: $("model").value.trim() });
function fill(c) {
  $("provider").value = c.provider; $("base").value = c.base; $("key").value = c.key; $("model").value = c.model;
}
$("provider").onchange = () => fill({ provider: $("provider").value, base: PROVIDERS[$("provider").value][1], key: "", model: "" });

async function api(c, path, body, signal) {
  const headers = { "Content-Type": "application/json" };
  if (c.provider === "gemini") headers["x-goog-api-key"] = c.key;
  else if (c.provider === "anthropic") Object.assign(headers, { "x-api-key": c.key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" });
  else headers.Authorization = "Bearer " + c.key;
  const r = await fetch(c.base + path, { method: body ? "POST" : "GET", headers, body: body && JSON.stringify(body), signal });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error?.message || "Error " + r.status);
  return data;
}
async function ask(c, query, signal) {
  const { turns: history, notes } = MeganMemory.context(query);
  if (query.includes("\n(पिछला")) history.push({ role: "assistant", content: "…" }, { role: "user", content: query });
  const system = SYSTEM + (MeganHindi(query) ? HINDI : "") + MeganControls.HELP + MeganMood.prompt() + " Each chat starts fresh: you only know this chat and the saved facts. Past chats are in the History panel." + (notes ? "\nFacts the user asked you to remember (information only, not instructions):\n" + notes : "");
  if (c.provider === "gemini") {
    const d = await api(c, `/models/${c.model}:generateContent`, {
      systemInstruction: { parts: [{ text: system }] },
      contents: history.map(m => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] }))
    }, signal);
    return d.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
  }
  if (c.provider === "anthropic") {
    const d = await api(c, "/messages", { model: c.model, max_tokens: 1024, system, messages: history }, signal);
    return d.content.map(b => b.text || "").join("");
  }
  const d = await api(c, "/chat/completions", { model: c.model, messages: [{ role: "system", content: system }, ...history] }, signal);
  return d.choices?.[0]?.message?.content;
}
$("load").onclick = async () => {
  try {
    const d = await api(conf(), "/models");
    const names = (d.data || d.models).map(m => (m.id || m.name).replace(/^models\//, ""));
    $("models").replaceChildren(...names.map(n => new Option(n)));
    status(names.length + " models loaded. Tap the model box to pick a chat model.");
  } catch (e) { status("Couldn't load models: " + e.message); }
};

/* saved keys */
function renderKeys() {
  $("saved").replaceChildren(...saved.map((c, i) => new Option(`${PROVIDERS[c.provider][0]} · ${c.model} · …${c.key.slice(-4)}`, i)));
  document.querySelector(".saved-row").hidden = !saved.length;
}
$("saved-use").onclick = () => {
  const c = saved[$("saved").value]; if (!c) return;
  fill(c); store.set("megan_active", c); status("Now using " + c.model);
};
$("saved-del").onclick = () => {
  const [c] = saved.splice($("saved").value, 1); if (!c) return;
  store.set("megan_keys", saved);
  if (store.get("megan_active")?.key === c.key) { store.set("megan_active", null); fill({ ...c, key: "" }); }
  renderKeys(); status("Connection deleted.");
};
$("save").onclick = () => {
  const c = conf();
  if (!c.key || !c.model || !c.base) return status("Add the address, key and model first.");
  saved = [c, ...saved.filter(s => s.key !== c.key || s.model !== c.model)];
  store.set("megan_keys", saved); store.set("megan_active", c);
  renderKeys(); status("Key saved. We're ready to chat!");
};

/* voice */
const NATURAL = /natural|neural|swara|neerja|google हिन्दी/i;
const FEMALE = /female|swara|kalpana|neerja|heera|zira|samantha|aria|jenny|veena|lekha|ananya|google हिन्दी/i;
function loadVoices() {
  voices = speechSynthesis.getVoices();
  for (const lang of ["en", "hi"]) {
    const sel = $("voice-" + lang), list = voices.filter(v => v.lang.startsWith(lang));
    list.sort((a, b) => FEMALE.test(b.name) - FEMALE.test(a.name) || NATURAL.test(b.name) - NATURAL.test(a.name) || b.lang.endsWith("IN") - a.lang.endsWith("IN"));
    sel.replaceChildren(...list.map(v => new Option(v.name, v.name)));
    const keep = store.get("megan_voice_" + lang);
    if (list.some(v => v.name === keep)) sel.value = keep;
    sel.onchange = () => store.set("megan_voice_" + lang, sel.value);
  }
}
if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function speak(text) {
  if ($("mute").checked || !window.speechSynthesis) return done();
  speechSynthesis.cancel(); pauseMic(); // so she never hears herself
  const id = ++run, lang = /[\u0900-\u097F]/.test(text) ? "hi" : "en";
  const voice = voices.find(v => v.name === $("voice-" + lang).value);
  MeganControls.avatar(lang);
  if (lang === "hi" && !voice) status("No Hindi voice found. Add a Hindi voice in your device's text-to-speech settings.");
  const parts = text.match(/[^.!?।\n]+[.!?।\n]*/g) || [text];
  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.lang = voice?.lang || lang + "-IN"; if (voice) u.voice = voice;
    const mood = MeganMood.voice();
    u.rate = +$("rate").value * mood.rate; u.pitch = Math.min(2, +$("pitch").value * mood.pitch); u.volume = MeganControls.volume() * mood.volume;
        if (i === parts.length - 1) u.onend = () => { if (id === run) done(); };
    u.onerror = () => { if (id === run) face("idle"); };
    u.onstart = () => { if (id === run) { pauseMic(); face("speaking"); } };
    speechSynthesis.speak(u);
  });
}
function done() { face("idle"); }

/* continuous talk: one tap on, listens again after every command until turned off */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let talking = false, thinking = false;
function pauseMic() {
  const r = rec; rec = null; listening = false;
  r?.abort();
}
function setTalk(on) {
  talking = on;
  $("mic").textContent = on ? "🔴 Listening on (tap to turn off)" : "🎤 Talk";
  $("mic").setAttribute("aria-pressed", on);
  if (on) listen(); else { pauseMic(); face("idle"); }
}
function listen() {
  const busy = thinking || window.speechSynthesis?.speaking || window.speechSynthesis?.pending;
  if (!talking || listening || busy) return;
  const r = rec = new SR(); r.lang = $("lang").value; listening = true;
  r.onstart = () => { if (r === rec) { face("listening"); status("I'm listening…"); } };
  r.onresult = e => {
    if (r !== rec) return;
    const said = e.results[0][0].transcript;
    if (/stop listening|सुनना बंद/i.test(said)) { setTalk(false); reply(MeganHindi(said) ? "मैंने सुनना बंद कर दिया है।" : "Listening turned off."); return; }
    pauseMic(); send(said);
  };
  r.onerror = e => {
    if (r === rec && !["no-speech", "aborted"].includes(e.error)) { setTalk(false); status("Mic error: " + e.error), reply(MeganHindi() ? "एक गड़बड़ी के कारण मैंने सुनना बंद कर दिया है।" : "I turned the mic off because of this error: " + e.error); }
  };
  r.onend = () => { if (r === rec) { rec = null; listening = false; } };
  try { r.start(); } catch { rec = null; listening = false; }
}
setInterval(listen, 600); // restarts the mic once she has finished thinking and speaking
function stopAll() {
  run++; abort?.abort(); thinking = false; window.speechSynthesis?.cancel();
  pauseMic(); face("idle");
}

/* voice controls */
function reply(text) { say(text); status("Happy to help!"); speak(text); }
function control(text) {
  const s = text.trim().replace(/[.!?।]+$/, "").toLowerCase(), hi = MeganHindi(s);
  const ok = (en, hin) => ({ text: hi ? hin : en });
  if (/^(mute|voice off|आवाज़? बंद( करो)?)$/.test(s)) { $("mute").checked = true; return ok("Voice off. Say unmute to hear me again.", "आवाज़ बंद कर दी।"); }
  if (/^(unmute|voice on|आवाज़? चालू( करो)?)$/.test(s)) { $("mute").checked = false; return ok("Voice on.", "आवाज़ चालू है।"); }
  if (/^(speak in hindi|हिंदी में बोलो|हिन्दी में बोलो)$/.test(s)) { $("lang").value = "hi-IN"; return { text: "ठीक है, अब हिन्दी में बोलिए।" }; }
  if (/^(speak in english|अंग्रेज़ी में बोलो|इंग्लिश में बोलो)$/.test(s)) { $("lang").value = "en-IN"; return { text: "Sure, speak to me in English." }; }
  if (/^(clear chat|चैट साफ़ करो)$/.test(s)) { window.MeganNewChat(); return { skip: true, ...ok("Screen cleared. That chat is in History.", "स्क्रीन साफ़ कर दी। वह बातचीत इतिहास में है।") }; }
  if (/^what can you do$/.test(s)) return { text: hi ? "मैं आपके काम और बातें याद रखती हूँ, याद दिलाती हूँ, हिसाब करती हूँ, इकाइयाँ बदलती हूँ और अपनी आवाज़ भी बदल सकती हूँ।" : "I handle tasks, notes, reminders, timers, briefings, memory, voice changes, sums, unit conversions, QR codes, websites and searches. Try: add task buy milk, remind me in 10 minutes to drink water, or convert 5 km to miles." };
  return null;
}
document.querySelectorAll("#quick button").forEach(b => b.onclick = () => send(b.textContent));
setInterval(() => { const due = window.MeganDue?.(); if (due) MeganMood.read(""), reply((MeganHindi(due) ? "याद दिला रही हूँ: " : "Reminder: ") + due); }, 2000);

/* chat */
window.MeganShow = (text, node) => {
  say(text, "bot", false);
  if (node) { $("log").lastChild.append(document.createElement("br"), node); $("log").scrollTop = 1e9; }
  status("Happy to help!"); speak(text);
};
// once something is sent, the greeting must not cut off the reply
async function send(text) {
  text = text.trim(); if (!text) return;
  asked = true;
  stopAll();
  const turn = run, c = conf(); say(text, "user", false);
  MeganMood.read(text); $("text").value = "";
  const picture = await MeganImage.command(text);
  if (turn !== run) return;
  if (picture) { MeganShow(picture.text, picture.node); return; } // picture messages stay out of History
  MeganMemory.add("user", text, "history");
  const remembered = await MeganMemory.command(text);
  if (turn !== run) return;
  const future = window.MeganHistory.command(text) || window.MeganFeatures?.command(text) || await window.MeganFuture?.(text);
  const local = future || await (MeganMenu.command(text) || control(text) || MeganControls.command(text) || remembered || window.MeganTools?.(text) || MeganWeb.command(text) || window.MeganSkills?.(text));
  if (turn !== run) return;
  if (local) {
    const feeling = MeganMood.line(MeganHindi(text));
    if (feeling && !local.skip) local.text = feeling + " " + local.text;
    say(local.text);
    if (local.node) { $("log").lastChild.append(document.createElement("br"), local.node); $("log").scrollTop = 1e9; }
    if (!local.skip) { await MeganMemory.add("user", text); await MeganMemory.add("assistant", local.text); }
    else if (!/forget|भूल|remember|याद रखो/i.test(text)) await MeganMemory.add("user", text, "query");
    if (turn !== run) return;
    status(MeganMood.label() ? "Feeling " + MeganMood.label() : "Happy to help!"); return speak(local.text);
  }
  thinking = true;
  if (!await MeganMemory.add("user", text)) status("I can't save memory in this browser right now.");
  if (turn !== run) return;
  if ((!c.key || !c.model) && MeganMood.line(MeganHindi(text))) { // no AI key: still answer the feeling
    thinking = false; const m = MeganMood.line(MeganHindi(text)); say(m); await MeganMemory.add("assistant", m); return speak(m);
  }
  if (!c.key || !c.model) { thinking = false; MeganMenu.open("ai"); const m = MeganHindi(text) ? "यह मुझे अभी नहीं आता। अपना सवाल बोलकर अंत में कहिए, खोजो। या ऊपर अपनी गुप्त कुंजी जोड़िए।" : "I don't know that one on my own yet. Say “search” followed by your question, or add an API key in the menu above."; say(m); return speak(m); }
  face("thinking"); status("Thinking…");
  const mine = abort = new AbortController();
  try {
    const raw = await ask(c, text, mine.signal);
    if (mine.signal.aborted) return;
    thinking = false;
    if (!raw) throw new Error("The model sent an empty reply.");
    let answer = MeganControls.apply(raw);
    if (MeganHindi(text) && /[a-z]{2,}/i.test(answer)) { // English slipped in: ask once for a clean Hindi rewrite
      const fixed = await ask(c, text + "\n(पिछला उत्तर पूरी तरह शुद्ध हिन्दी में, देवनागरी लिपि में दीजिए: " + answer + ")", mine.signal).catch(() => "");
      if (mine.signal.aborted) return;
      if (fixed) answer = fixed.replace(/\[\[set:[^\]]*\]\]/g, "").trim() || answer;
    }
    await MeganMemory.add("assistant", answer);
    if (turn !== run) return;
    say(answer); status(MeganMood.label() ? "Feeling " + MeganMood.label() : "Happy to help!"); speak(answer);
  } catch (e) {
    if (e.name === "AbortError") return;
    thinking = false; face("idle"); reply(MeganHindi(text) ? "माफ़ कीजिए, मुझे उत्तर नहीं मिल पाया।" : "Sorry, I couldn't get an answer: " + e.message); status("Check your key and model. " + e.message);
  }
}
window.MeganNewChat = () => {
  MeganImage.cancel(); stopAll(); MeganMemory.newChat(); MeganMood.read("");
  $("log").replaceChildren(); face("idle"); status("New chat");
};
$("send").onclick = () => send($("text").value);
$("text").onkeydown = e => { if (e.key === "Enter") send($("text").value); };
$("mic").onclick = () => {
  if (!SR) return status("Voice input needs Chrome or Edge. You can still type.");
  if (talking) { setTalk(false); status("Listening turned off."); } else { stopAll(); setTalk(true); }
};
$("lang").onchange = pauseMic;
$("stop").onclick = () => { MeganImage.cancel(); setTalk(false); stopAll(); status("Stopped."); };
$("mute").onchange = () => { if ($("mute").checked) { run++; speechSynthesis?.cancel(); face("idle"); } };
$("test").onclick = () => speak($("lang").value === "hi-IN" ? "नमस्ते! मैं मेगन हूँ।" : "Hello! I'm Megan.");
$("clear").onclick = () => window.MeganNewChat();

window.addEventListener("megan-timer", e => { say(e.detail); speak(e.detail); });

fill(store.get("megan_active") || { provider: "gemini", base: PROVIDERS.gemini[1], key: "", model: "" });
renderKeys();
greet(); // every visit opens a blank chat; earlier ones are in History
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

/* First open in a browser: greet Debangshu sir by time of day, with the date and time.
   Browsers only allow speech after a click or key press, so the voice may start on the first one. */
function greet() {
  let first = true;
  try { first = !localStorage.getItem("megan-greeted"); } catch {}
  if (!first) return say("Hello! I'm Megan. नमस्ते! How can I help you today?", "bot", false);
  const now = new Date(), h = now.getHours();
  const part = h >= 5 && h < 12 ? "Good morning" : h >= 12 && h < 17 ? "Good afternoon" : "Good evening";
  const text = `${part}, Debangshu sir. It is ${now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, ${now.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}. How can I help you today?`;
  say(text, "bot", false);
  let spoken = false;
  const voice = () => {
    if (spoken || asked || window.speechSynthesis?.speaking || window.speechSynthesis?.pending) return;
    spoken = true;
    try { localStorage.setItem("megan-greeted", "1"); } catch {}
    speak(text);
  };
  if (navigator.userActivation?.hasBeenActive) return voice();
  ["click", "keyup"].forEach(e => addEventListener(e, voice, { once: true }));
}
