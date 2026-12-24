/* Spoken/typed control of Megan's own voice. Settings stay in this browser. */
window.MeganControls = (() => {
const el = id => document.getElementById(id);
const FEMALE = /female|swara|kalpana|neerja|heera|zira|samantha|aria|jenny|veena|lekha|ananya|susan|hazel|karen|google हिन्दी|google uk english female/i;
const MALE = /\bmale\b|david|mark|ravi|hemant|daniel|alex|guy\b|prabhat|madhur|rishi|george/i;
const DEFAULTS = { rate: 0.95, pitch: 1.1, volume: 1 };
let cfg = { ...DEFAULTS };
try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem("megan_voicecfg")) }; } catch {}
const persist = () => { try { localStorage.setItem("megan_voicecfg", JSON.stringify(cfg)); } catch {} window.dispatchEvent(new CustomEvent("megan-voice-change")); };
/* The avatar follows the voice in use: pixel girl for female, the original face for male. */
let spoken = null; // language of the latest reply
function avatar(lang) {
  spoken = lang || spoken;
  const l = spoken || (el("lang").value === "hi-IN" ? "hi" : "en"), name = el("voice-" + l).value;
  window.MeganFace?.setGender?.(cfg.gender?.[l] || (MALE.test(name) && !FEMALE.test(name) ? "male" : "female"));
}
for (const l of ["en", "hi"]) el("voice-" + l).addEventListener("change", () => { // picked by hand in Voice studio
  const name = el("voice-" + l).value, g = FEMALE.test(name) ? "female" : MALE.test(name) ? "male" : null;
  cfg.gender = { ...cfg.gender, [l]: g }; persist(); avatar(l);
});
el("lang").addEventListener("change", () => avatar(el("lang").value === "hi-IN" ? "hi" : "en"));
window.speechSynthesis?.addEventListener?.("voiceschanged", () => setTimeout(avatar));
setTimeout(avatar); // after the voice lists are filled

function show() { el("rate").value = cfg.rate; el("pitch").value = cfg.pitch; }
show();
for (const k of ["rate", "pitch"]) el(k).oninput = () => { cfg[k] = +el(k).value; persist(); };

function nudge(k, by, min, max) { cfg[k] = +Math.min(max, Math.max(min, cfg[k] + by)).toFixed(2); persist(); show(); }
function gender(want) {
  const match = want === "female" ? n => FEMALE.test(n) : n => MALE.test(n) && !FEMALE.test(n);
  const found = [];
  for (const lang of ["en", "hi"]) {
    const sel = el("voice-" + lang), opt = [...sel.options].find(o => match(o.value));
    if (opt) { sel.value = opt.value; sel.onchange?.(); found.push(lang); }
  }
  cfg.pitch = want === "female" ? (found.length ? 1.1 : 1.4) : (found.length ? 1 : 0.8); cfg.gender = { en: want, hi: want }; persist(); show(); avatar();
  return found.length ? `Done, I'm using a ${want} voice now.` : `This device has no voice I recognise as ${want}, so I changed my pitch instead.`;
}
function set(key, value) {
  if (key === "voice" && /^(female|male)$/.test(value)) return gender(value);
  if (key === "pitch") nudge("pitch", value === "up" ? 0.15 : -0.15, 0.8, 1.6);
  else if (key === "rate") nudge("rate", value === "up" ? 0.15 : -0.15, 0.6, 1.6);
  else if (key === "volume") nudge("volume", value === "up" ? 0.25 : -0.25, 0.25, 1);
  else if (key === "mute") el("mute").checked = value === "on";
  else if (key === "lang") el("lang").value = value === "hi" ? "hi-IN" : "en-IN";
  else if (key === "reset") { cfg = { ...DEFAULTS }; persist(); show(); el("mute").checked = false; gender("female"); }
  else return "";
  return "Done. How is this?";
}

function command(raw) {
  const s = raw.trim().toLowerCase().replace(/[.!?।]+$/, "")
    .replace(/^(hey |ok |okay )?megan[, ]+/, "").replace(/^(please |can you |could you |will you )+/, "").replace(/ please$/, "");
  const hi = /[\u0900-\u097F]/.test(s);
  if (hi) {
    if (/^(महिला|औरत|लड़की)( की)? आवाज़?/.test(s)) return { text: (gender("female"), "ठीक है, अब महिला आवाज़ में बोलूँगी।") };
    if (/^(पुरुष|आदमी|लड़के)( की)? आवाज़?/.test(s)) return { text: (gender("male"), "ठीक है, आवाज़ बदल दी।") };
    if (/^(धीरे|धीमे) बोलो$/.test(s)) return { text: (set("rate", "down"), "ठीक है।") };
    if (/^(तेज़?|जल्दी) बोलो$/.test(s)) return { text: (set("rate", "up"), "ठीक है।") };
    return null;
  }
  const aboutVoice = /^(change|switch|set|make|turn|use)\b.*\b(your (voice|tone|pitch|speed|volume)|the (voice|volume|pitch|speed))\b/.test(s)
    || /^(use|switch to|change to|give me) (a |the )?(more )?(female|male|woman's|man's) (voice|tone)\b/.test(s)
    || /^(speak|talk|sound)( to me)?( in)?( a| an)?( bit| little)?( more)? (female|male|like a (woman|man|girl|boy)|slower|faster|slowly|quickly|louder|softer|quieter|deeper|higher|lower)( voice| tone| please)?$/.test(s)
    || /^reset (your |the )?voice$/.test(s);
  if (!aboutVoice) return null;
  const done = [];
  if (/^reset/.test(s)) done.push(set("reset"));
  if (/\b(female|woman|woman's|girl|feminine)\b/.test(s)) done.push(gender("female"));
  else if (/\b(male|man|man's|boy|masculine)\b/.test(s)) done.push(gender("male"));
  if (/\b(slow|slower|slowly)\b/.test(s)) done.push(set("rate", "down"));
  if (/\b(fast|faster|quickly)\b/.test(s)) done.push(set("rate", "up"));
  if (/\b(louder)\b|volume (up|higher)/.test(s)) done.push(set("volume", "up"));
  if (/\b(softer|quieter)\b|volume (down|lower)/.test(s)) done.push(set("volume", "down"));
  if (/\b(deeper)\b|(?<!volume )\blower\b/.test(s)) done.push(set("pitch", "down"));
  if (/(?<!volume )\bhigher\b/.test(s)) done.push(set("pitch", "up"));
  return { text: done.length ? [...new Set(done)].join(" ") : "Tell me how: female, male, slower, faster, louder, softer, deeper or higher." };
}

/* The AI model may end a reply with tags like [[set:voice=female]]. Only the settings above can be changed. */
const HELP = " You can change your own voice settings. Only when the user asks for that, add tags at the end of your reply: [[set:KEY=VALUE]] where KEY=VALUE is one of voice=female, voice=male, pitch=up, pitch=down, rate=up, rate=down, volume=up, volume=down, mute=on, mute=off, lang=en, lang=hi.";
function apply(reply) {
  reply.replace(/\[\[set:(\w+)=(\w+)\]\]/g, (_, k, v) => set(k, v));
  return reply.replace(/\[\[set:[^\]]*\]\]/g, "").trim() || "Done.";
}
// English commands typed while Hindi is selected still get a Hindi answer
const answer = raw => { const r = command(raw); return r && window.MeganHindi(raw) && /[a-z]/i.test(r.text) ? { text: "ठीक है, मैंने बदलाव कर दिया है।" } : r; };
return { command: answer, apply, HELP, volume: () => cfg.volume, avatar };
})();
