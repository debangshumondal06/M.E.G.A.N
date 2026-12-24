/* Long-term memory: every conversation is kept in this browser (IndexedDB) until you ask her to forget. */
window.MeganMemory = (() => {
const CRISIS = /suicid|kill myself|end my life|want to die|hurt myself|आत्महत्या|मरना चाहत|जीना नहीं/i;
let db, all = [], wiping = false, chat = String(Date.now()); // id of the chat now on screen
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const table = (mode = "readonly") => db.transaction("log", mode).objectStore("log");
const redact = t => t.replace(/\b(sk-[\w-]{12,}|gsk_\w{12,}|AIza[\w-]{20,})/g, "[key hidden]").replace(/\b(?:\d[ -]?){13,19}\b/g, "[number hidden]");

async function refresh() { if (db) all = await req(table().getAll()); return all; }
const ready = (async () => {
  try {
    const open = indexedDB.open("megan_memory", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("log", { keyPath: "id", autoIncrement: true });
    db = await req(open);
    await refresh();
    navigator.storage?.persist?.(); // ask the browser not to clear it when space runs low
  } catch { db = null; }
})();

async function add(role, text, kind = "chat", extra) {
  const meta = { chat, at: Date.now(), ...extra }; // fixed now, even if a new chat starts while saving
  await ready;
  const item = { ...meta, role, text: redact(text), kind };
  if (!db) { all.push(item); return false; }
  try { item.id = await req(table("readwrite").add(item)); all.push(item); return true; }
  catch { all.push(item); return false; }
}

const STOP = new Set("a an the is am are was were be i me my you your we it this that these of to in on at for and or what when where who how did do does about say said tell told remember please can could megan with from have has मेरा मेरी मेरे क्या है था मैंने के बारे में".split(" "));
const words = t => (t.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter(w => w.length > 1 && !STOP.has(w));
function find(query, pool, limit) {
  const q = words(query);
  return pool.map(m => { const w = new Set(words(m.text)); return { m, score: q.filter(x => w.has(x)).length }; })
    .filter(x => x.score).sort((a, b) => b.score - a.score || b.m.at - a.m.at).slice(0, limit).map(x => x.m);
}
const when = (at, hi) => new Date(at).toLocaleString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", ...(hi && { hourCycle: "h23" }) });
const lines = (a, hi) => a.map(m => `• ${when(m.at, hi)}: ${m.text}`).join("\n");
const facts = () => all.filter(m => m.kind === "fact");
const said = () => all.filter(m => m.role === "user" && m.kind === "chat" && m.chat === chat); // this chat only

/* Commands. Returns {text, skip?} or null. skip = don't store this exchange. */
async function command(raw) {
  await ready; await refresh();
  const s = raw.trim().replace(/[.!?।]+$/, "").replace(/^(hey |ok |okay )?megan[, ]+/i, "");
  if (CRISIS.test(s)) return null;
  const hi = window.MeganHindi(s);
  const out = (en, hin, skip = true) => ({ text: hi ? hin : en, skip });
  let m;

  if (wiping) {
    wiping = false;
    if (/^(yes,? forget everything|हाँ,? सब भूल जाओ)$/i.test(s)) {
      if (db) await req(table("readwrite").clear());
      all = [];
      return out("Done. I've erased our conversation memory.", "ठीक है, मैंने सारी बातें भुला दीं।");
    }
  }
  if (/^(forget everything|erase (your )?memory|सब भूल जाओ)$/i.test(s)) {
    wiping = true;
    return out("This erases every saved conversation. Say “yes, forget everything” to confirm.", "इससे सारी बातें मिट जाएँगी। पक्का करने के लिए कहें “हाँ सब भूल जाओ”।");
  }
  if ((m = s.match(/^forget (?:about |that )?(.+)/i) || s.match(/^(.+?) (?:को )?भूल जाओ$/)) && words(m[1]).length) { // so "forget it" erases nothing
    const term = m[1].toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const whole = new RegExp(`(^|[^\\p{L}\\p{M}\\p{N}])${term}($|[^\\p{L}\\p{M}\\p{N}])`, "iu");
    const gone = all.filter(x => whole.test(x.text));
    if (db) for (const x of gone) await req(table("readwrite").delete(x.id));
    all = all.filter(x => !gone.includes(x));
    return out(`I removed ${gone.length} saved message(s) mentioning that.`, `मैंने ${gone.length} संदेश मिटा दिए।`);
  }
  if ((m = s.match(/^(?:please )?(?:remember|keep in mind)(?: that)?[: ]+(?!to\b)(.+)/i) || s.match(/^याद रखो(?: कि)?[: ]+(.+)/))) {
    const ok = await add("user", m[1], "fact");
    return ok ? out("I'll remember that.", "मैं याद रखूँगी।") : out("I couldn't save that in this browser.", "यह सुरक्षित नहीं हो पाया।");
  }
  if (/^(what do you remember( about me)?|show (my |your )?memory|तुम्हें क्या याद है)$/i.test(s)) {
    const f = facts();
    return out(f.length ? "Things you asked me to remember:\n" + lines(f.slice(-20)) : "You haven't asked me to remember anything yet. Past chats are in History.",
      f.length ? "आपने मुझसे यह याद रखने को कहा था:\n" + lines(f.slice(-20), true) : "आपने अभी कुछ याद रखने को नहीं कहा है। पुरानी बातचीत इतिहास में है।");
  }
  if ((m = s.match(/^what did (?:i|we) (?:say|talk about|discuss|ask) (today|yesterday)$/i))) {
    const d = new Date(); if (m[1].toLowerCase() === "yesterday") d.setDate(d.getDate() - 1);
    const hits = said().filter(x => new Date(x.at).toDateString() === d.toDateString()).slice(-10);
    return out(hits.length ? "Here's what you said:\n" + lines(hits) : "Nothing from " + m[1].toLowerCase() + " is in this chat. Open History to read earlier ones.", hits.length ? "आपने यह कहा था:\n" + lines(hits, true) : "इस बातचीत में ऐसा कुछ नहीं है। पुरानी बातें इतिहास में देखिए।");
  }
  if ((m = s.match(/^(?:what did (?:i|we) (?:say|tell you|talk about|discuss) about|search (?:our |my )?(?:chats?|conversations?|history|memory) for|do you remember(?: anything about)?) (.+)/i) || s.match(/^मैंने (.+?) के बारे में क्या (?:कहा|बताया)(?: था)?$/))) {
    const hits = find(m[1], [...facts(), ...said()], 5);
    return hits.length ? out("Here's what I found:\n" + lines(hits), "मुझे यह मिला:\n" + lines(hits, true)) : out("I don't have anything saved about that.", "इस बारे में मुझे कुछ याद नहीं है।");
  }
  // "what is my X": answer from something you told me earlier
  if ((m = s.match(/^(?:what(?:'s| is| are)|when is|where is|who is) my (.+)/i))) {
    const key = m[1].toLowerCase();
    const hit = [...facts(), ...said()].reverse().find(x => x.role === "user" && x.text.toLowerCase().includes("my " + key + " ") && /\b(is|are|was)\b/i.test(x.text) && !/^(what|when|where|who)\b/i.test(x.text));
    if (hit) return out("You told me: " + hit.text, "आपने मुझे बताया था: " + hit.text);
  }
  return null;
}

/* What the AI model sees: recent turns in order, plus older messages related to the question. */
function context(query) {
  const recent = all.filter(m => m.chat === chat && (m.kind === "chat" || m.kind === "query")).slice(-20), turns = [];
  for (const m of recent) {
    const role = m.role === "user" ? "user" : "assistant", last = turns[turns.length - 1];
    if (last?.role === role) last.content += "\n" + m.text;
    else if (turns.length || role === "user") turns.push({ role, content: m.text });
  }
  const notes = facts().slice(-40).map(m => `- ${m.text.slice(0, 400)}`);
  return { turns, notes: notes.join("\n") };
}

return { ready, add, command, context, chat: () => chat, newChat: () => { chat = String(Date.now()); wiping = false; }, history: async () => { await ready; return refresh(); } };
})();
