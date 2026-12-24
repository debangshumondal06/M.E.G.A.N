/* Opens websites: "open <name or link>" goes to that page; a link sent on its own goes to the site's base address. */
window.MeganWeb = (() => {
const SITES = { youtube: "youtube.com", linkedin: "linkedin.com", google: "google.com", gmail: "mail.google.com", whatsapp: "web.whatsapp.com", maps: "maps.google.com", facebook: "facebook.com", instagram: "instagram.com", wikipedia: "wikipedia.org", github: "github.com", twitter: "x.com", x: "x.com", amazon: "amazon.in", flipkart: "flipkart.com", netflix: "netflix.com", reddit: "reddit.com", spotify: "open.spotify.com", "linked in": "linkedin.com", "insta": "instagram.com", "telegram": "web.telegram.org", "snapchat": "snapchat.com", "pinterest": "pinterest.com", "discord": "discord.com", "quora": "quora.com", "chatgpt": "chatgpt.com", "chat gpt": "chatgpt.com", "claude": "claude.ai", "gemini": "gemini.google.com", "google drive": "drive.google.com", "drive": "drive.google.com", "google meet": "meet.google.com", "google calendar": "calendar.google.com", "google translate": "translate.google.com", "outlook": "outlook.live.com", "yahoo": "yahoo.com", "bing": "bing.com", "zoom": "zoom.us", "stack overflow": "stackoverflow.com", "canva": "canva.com", "hotstar": "hotstar.com", "prime video": "primevideo.com", "myntra": "myntra.com", "meesho": "meesho.com", "zomato": "zomato.com", "swiggy": "swiggy.com", "paytm": "paytm.com", "irctc": "irctc.co.in", "यूट्यूब": "youtube.com", "गूगल": "google.com", "व्हाट्सएप": "web.whatsapp.com" };
const NAMES = { youtube: "YouTube", youtu: "YouTube", linkedin: "LinkedIn", github: "GitHub", whatsapp: "WhatsApp" };
const LINK = /^(https?:\/\/[^\s]+|(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[\/?#]\S*)?)$/i;

function siteName(url) {
  const known = { "drive.google.com": "Google Drive", "meet.google.com": "Google Meet", "calendar.google.com": "Google Calendar", "translate.google.com": "Google Translate", "gemini.google.com": "Gemini", "mail.google.com": "Gmail", "web.telegram.org": "Telegram", "chatgpt.com": "ChatGPT" };
  if (known[url.hostname]) return known[url.hostname];
  const parts = url.hostname.replace(/^www\./, "").split(".");
  const short = parts.length > 2 && parts[parts.length - 2].length <= 3 ? 3 : 2; // e.g. bbc.co.uk
  const word = parts[parts.length - short] || parts[0];
  return NAMES[word] || word[0].toUpperCase() + word.slice(1);
}

/* Hindi, Hinglish and Devanagari-spelled English commands are rewritten to "open X" / "close X".
   Returns "" for "don't open/close …", and null when it is not a Hindi open or close command. */
const NAMED = [["गूगल ड्राइव", "google drive"], ["गूगल मीट", "google meet"], ["गूगल कैलेंडर", "google calendar"], ["गूगल ट्रांसलेट", "google translate"],
  ["टेलीग्राम", "telegram"], ["स्नैप ?चैट", "snapchat"], ["पिंटरेस्ट", "pinterest"], ["डिस्कॉर्ड", "discord"], ["चैट ?जीपीटी", "chatgpt"], ["क्लॉड", "claude"], ["जेमिनी", "gemini"],
  ["हॉटस्टार", "hotstar"], ["प्राइम वीडियो", "prime video"], ["मिंत्रा", "myntra"], ["मीशो", "meesho"], ["ज़ोमैटो|जोमैटो|जोमाटो", "zomato"], ["स्विगी", "swiggy"], ["पेटीएम", "paytm"], ["आईआरसीटीसी", "irctc"],
  ["गूगल मैप्स?|मैप्स", "maps"], ["यू ?ट्यूब|युट्यूब|यूटूब", "youtube"], ["जी ?मेल", "gmail"], ["गूगल", "google"],
  ["(?:व्हाट|वॉट|वाट)्?स ?(?:ऐप|एप|अप)", "whatsapp"], ["फेस ?बुक", "facebook"], ["इंस्टा(?:ग्राम)?", "instagram"], ["विकिपीडिया|विकीपीडिया", "wikipedia"],
  ["गिट ?हब", "github"], ["लिंक्ड ?इन", "linkedin"], ["ट्विटर", "twitter"], ["अमेज़?[ॉो]?न", "amazon"], ["फ्लिपकार्ट", "flipkart"],
  ["नेटफ्लिक्स", "netflix"], ["रेडिट", "reddit"], ["स्पॉटि?ी?फ[ा़]ई", "spotify"]];
const DO = "(?:करो|करें|करे|कीजिए|कीजिये|करिए|करिये|करना|करदो|कर (?:दो|दें|दीजिए|दीजिये|देना)|कर सकत[ेी] (?:हो|हैं|है))";
const OPEN = `(?:(?:ओपन|open)(?: ${DO})?|खोलो|खोलिए|खोलिये|खोलें|खोलना|खोल(?: (?:दो|दें|दीजिए|दीजिये|देना|सकत[ेी] (?:हो|हैं|है)))?)`;
const CLOSE = `(?:(?:बंद|बन्द) ${DO}|(?:क्लोज़?|close)(?: ${DO})?)`;
const word = (p, flags = "gi") => new RegExp(`(?<=^| )(?:${p})(?= |$)`, flags);
const tidy = t => t.replace(/\s+/g, " ").trim();

function fromHindi(input) {
  let t = input.normalize("NFC").replace(/[\u200b-\u200d]/g, "").replace(/क़/g, "क")
    .replace(/[,!?।"'“”]+(?=\s|$)|\.+$/g, " ").replace(/(^|\s)["'“]+/g, "$1");
  if (!/[\u0900-\u097F]/.test(t)) return null; // plain English is handled as before
  t = tidy(t.replace(/डब्ल्यू ?डब्ल्यू ?डब्ल्यू/g, "www").replace(/\s*(?:डॉट|डाट)\s*/g, ".").replace(/\s*स्लैश\s*/g, "/")
    .replace(/\.(कॉम|काम|ऑर्ग|नेट|इन)(?=[\s/]|$)/g, (_, x) => "." + ({ "कॉम": "com", "काम": "com", "ऑर्ग": "org", "नेट": "net", "इन": "in" })[x]));
  for (const [hindi, english] of NAMED) t = t.replace(new RegExp(`(?<=^|[ .])(?:${hindi})(?=[ ./]|$)`, "g"), english);
  t = tidy(t.replace(word("हे|मेगन|कृपया|कृप्या|प्लीज़?|please|ज़रा|जरा|क्या आप|क्या तुम|आप|तुम|मेरे लिए|अभी|ना|जी"), ""));
  const hasOpen = word(OPEN, "i").test(t), hasClose = word(CLOSE, "i").test(t);
  if (!hasOpen && !hasClose) return null;
  if (word("मत|न|नहीं|कैसे|क्यों|कब").test(t)) return "";

  if (hasClose) {
    let rest = t.replace(word(CLOSE), "").replace(word("को|कि|द|दिस"), "").replace(/टैब्स/g, "टैब")
      .replace(word("ऑल|सब|सारी|all"), "सभी").replace(word("करंट|वर्तमान|खुला|खुली|खुले|हुआ|हुई|हुए"), "");
    return "close " + (tidy(rest) || "it");
  }
  // a link, said once or repeated ("<link> खोलिए कि open <link>")
  const links = t.match(/(?:https?:\/\/|(?<![\w.-])(?:[a-z0-9-]+\.)+[a-z]{2,})[^\s\u0900-\u097F]*/gi) || [];
  if (links.length && new Set(links.map(l => l.replace(/\/+$/, "").toLowerCase())).size === 1) {
    const rest = tidy(links.reduce((r, l) => r.replace(l, ""), t).replace(word(OPEN), "")
      .replace(word("कि|या|और|and|or|को|इस|यह|ये|लिंक|वेबसाइट|साइट|को भी"), ""));
    if (!rest) return "open " + links[0];
  }
  const target = tidy(t.replace(word(OPEN), "").replace(word("(?:एक )?(?:नए|नई|नये) टैब (?:में|पर)"), "")
    .replace(word("कि|को|की|का|वाली|वाला|वेबसाइट|साइट|ऐप|एप|पेज|website|site|app"), ""));
  return target ? "open " + target : null;
}

const hasExtension = () => document.documentElement.dataset.meganTabs === "1";
let requests = 0;
function extension(request) {
  return new Promise(resolve => {
    const id = ++requests;
    const finish = result => { clearTimeout(timer); removeEventListener("message", onMessage); resolve(result); };
    const onMessage = e => { if (e.source === window && e.data?.from === "megan-ext" && e.data.id === id) finish(e.data.result); };
    const timer = setTimeout(finish, 3000, null);
    addEventListener("message", onMessage);
    postMessage({ from: "megan-page", id, request }, location.origin);
  });
}
function openHere(url) {
  const w = window.open(url.href, "_blank");
  if (w) w.opener = null;
  else setTimeout(() => location.assign(url.href), 1500); // new tab blocked (usual for voice): redirect this tab
}

function go(url, hindi) {
  const name = siteName(url);
  if (hasExtension()) extension({ op: "open", url: url.href }).then(r => { if (!r) openHere(url); }); // no popup blocking
  else openHere(url);
  const a = Object.assign(document.createElement("a"), { href: url.href, textContent: url.href, target: "_blank", rel: "noopener noreferrer" });
  return { text: hindi ? name + " खोल रही हूँ।" : "Opening " + name + ".", node: a };
}

/* "close youtube", "close https://…", "close the tab", "close all tabs", "यूट्यूब बंद करो" */
function closeRequest(s) {
  s = s.replace(/[.!?,।]+$/, "").replace(/\s+(?:please|right now|now|for me)$/i, "").trim();
  const m = s.match(/^(?:close|shut(?: down)?|exit)\s+(.+)$/i) || s.match(/^(.+?)\s+(?:(?:को )?बंद (?:करो|करें|कीजिए|कर दो|कर दीजिए))$/);
  if (!m) return null;
  let t = m[1].replace(/\s+dot\s+/gi, ".").replace(/\s+slash\s*/gi, "/");
  const all = /(?:^|\s)(?:all|every|सभी|सारे)(?:\s|$)/i.test(t);
  const saidTab = /\b(?:tabs?|windows?|website|site|page)\b|टैब|विंडो/i.test(t);
  // drop the filler words so only the site (if any) is left
  t = t.replace(/\b(?:the|this|that|my|a|an|any|all|every|of|for|on|in|which|is|are|currently|current|open|opened|other|last|recent|web|browser|tabs?|windows?|websites?|sites?|pages?|app)\b(?![.\/-])/gi, " ")
    .replace(/(?:^|\s)(?:सभी|सारे|यह|ये|वाला|वाली|का|की|के|टैब|विंडो|वेबसाइट)(?=\s|$)/g, " ")
    .replace(/\s+/g, " ").replace(/^["'“<]+|["'”>]+$/g, "").trim();
  if (!t) return saidTab ? { all, label: "" } : null;
  const key = t.toLowerCase().replace(/^(linked|you|what's|whats|git|face|insta) (in|tube|app|hub|book|gram)$/, "$1$2").replace("what'sapp", "whatsapp");
  const target = SITES[key] || t;
  if (LINK.test(target)) {
    try {
      const url = new URL(/^https?:\/\//i.test(target) ? target : "https://" + target);
      const path = url.pathname === "/" && !url.search ? "" : url.pathname + url.search;
      return { all, host: url.hostname, path, label: siteName(url) };
    } catch { return null; }
  }
  return saidTab || t.split(" ").length <= 2 ? { all, name: t, label: t } : null; // longer sentences go to the AI
}

async function close(q, hindi) {
  const say = (en, hin) => ({ text: hindi ? hin : en });
  const what = q.label ? q.label + " " : "";
  if (hasExtension()) {
    const r = await extension({ op: "close", ...q });
    if (!r) return say("I couldn't reach the tab extension. Please refresh this page and try again.", "टैब बंद नहीं हो पाया। यह पृष्ठ दोबारा खोलकर कोशिश कीजिए।");
    if (!r.closed) return say(`I couldn't find an open ${what}tab.`, "ऐसा कोई खुला टैब नहीं मिला।");
    return r.closed === 1 ? say(`Closed the ${what}tab.`, "टैब बंद कर दिया।") : say(`Closed ${r.closed} ${what}tabs.`, `${r.closed} टैब बंद कर दिए।`);
  }
  return say(`To close tabs, I need my Megan Tab Control extension. Please install it from the extension folder on a computer, then refresh me.`, "टैब बंद करने के लिए कंप्यूटर पर मेगन का टैब विस्तार जोड़िए, फिर यह पृष्ठ दोबारा खोलिए।");
}

function command(raw) {
  let s = raw.trim().replace(/^(?:(?:hey|ok|okay) )?megan[, ]+/i, "").replace(/^(?:(?:please|can you|could you|will you) )+/i, "");
  if (/^close\s+(?:the\s+)?menu[.!]*$/i.test(s)) { window.MeganMenu.close(); return { text: "Menu closed." }; }
  const spoken = fromHindi(s);
  if (spoken === "") return null;
  if (spoken) s = spoken;
  if (/^close it$/.test(s)) return null; // e.g. "बंद करो" with nothing named
  const q = closeRequest(s);
  if (q) return close(q, window.MeganHindi(raw));
  const m = s.match(/^(?:open|launch|visit|go to|redirect(?: me)? to|take me to)\s+(.+)$/i) || s.match(/^(.+?)\s+(?:खोलो|खोलिए|खोल दो)[.!।]*$/);
  let target = (m ? m[1] : s).replace(/\s+(?:please|in a new tab)[.!]*$/i, "").replace(/^["'“<]+|["'”>.,!?।]+$/g, "").trim();
  if (m) target = target.replace(/\s+dot\s+/gi, ".").replace(/\s+slash\s*/gi, "/").replace(/^(?:the\s+)?(.+?)(?:\s+(?:website|site|app))?$/i, "$1");
  const key = target.toLowerCase().replace(/^(linked|you|what's|whats|git|face|insta) (in|tube|app|hub|book|gram)$/, "$1$2").replace("what'sapp", "whatsapp");
  if (m && SITES[key]) target = SITES[key];
  if (!LINK.test(target)) return null;
  let url;
  try { url = new URL(/^https?:\/\//i.test(target) ? target : "https://" + target); } catch { return null; }
  if (!m) url = new URL(url.origin + "/"); // only a link was sent: use the base address
  return go(url, window.MeganHindi(raw.replace(target, "")));
}
return { command };
})();
