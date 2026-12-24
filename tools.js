/* Day-to-day tools: to-dos, notes, reminders, briefing, conversions. No API key needed. */
(() => {
const get = k => { try { return JSON.parse(localStorage.getItem("megan_" + k)) || []; } catch { return []; } };
const put = (k, v) => { try { localStorage.setItem("megan_" + k, JSON.stringify(v)); return true; } catch { return false; } };
const list = a => a.map((x, i) => `${i + 1}. ${x}`).join("\n");

window.MeganTools = raw => {
  const s = raw.trim().replace(/[.!?।]+$/, "");
  const hi = window.MeganHindi(s);
  const say = (en, hin) => ({ text: hi ? hin : en });
  const failed = () => say("I couldn't save that in this browser.", "यह सुरक्षित नहीं हो पाया।");
  if (/suicid|kill myself|end my life|want to die|hurt myself|आत्महत्या|मरना चाहत|जीना नहीं/i.test(s)) return null;
  let m;

  if ((m = s.match(/^remind me in (\d+) (minute|hour)s? to (.+)/i) || s.match(/^(\d+) (मिनट|घंटे) (?:में|बाद) (.+?) (?:याद दिलाना|याद दिलाओ)/))) {
    const at = Date.now() + m[1] * (/hour|घंट/i.test(m[2]) ? 3600000 : 60000);
    return put("reminders", [...get("reminders"), { at, what: m[3] }]) ? say("Okay, I'll remind you to " + m[3] + ". Keep me open.", "ठीक है, मैं याद दिला दूँगी। मुझे खुला रखिए।") : failed();
  }
  for (const [key, one, hin, addRe] of [
    ["tasks", "task", "काम", /^(?:add (?:a )?(?:task|to-?do)[: ]+(.+)|काम जोड़ो[: ]+(.+))/i],
    ["notes", "note", "टिप्पणी", /^(?:(?:take a |make a )?note(?: that)?[: ]+(.+)|(?:नोट करो|लिख लो)[: ]+(.+))/i]]) {
    const items = get(key);
    if ((m = s.match(addRe))) return put(key, [...items, m[1] || m[2]]) ? say(`Added to your ${one}s.`, `${hin} जोड़ दिया।`) : failed();
    if (new RegExp(`^(?:show|read|list)(?: me)?(?: my)? (?:${one}|to-?do)s?(?: list)?$`.replace("|to-?do", one === "task" ? "|to-?do" : ""), "i").test(s) || new RegExp(`^(?:मेरे )?${hin} (?:दिखाओ|सुनाओ|बताओ)$`).test(s))
      return items.length ? say(`Your ${one}s:\n` + list(items), `आपके ${hin}:\n` + list(items)) : say(`You have no ${one}s.`, `कोई ${hin} नहीं है।`);
    if ((m = s.match(new RegExp(`^(?:done|finish|delete|remove) ${one} (\\d+)$`, "i")))) {
      const gone = items.splice(m[1] - 1, m[1] > 0 ? 1 : 0);
      return gone.length && put(key, items) ? say("Removed: " + gone[0], "हटा दिया।") : say("I couldn't find that number.", "वह क्रमांक नहीं मिला।");
    }
    if (new RegExp(`^clear (?:all )?(?:my )?${one}s$`, "i").test(s)) return put(key, []) ? say(`All ${one}s cleared.`, "साफ़ कर दिया।") : failed();
  }
  if (/^(daily |my )?briefing$|^plan my day$|^आज का हाल$/i.test(s)) {
    const d = new Date().toLocaleDateString(hi ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" });
    const t = get("tasks"), r = get("reminders").length;
    return say(`Today is ${d}. You have ${t.length} tasks and ${r} reminders.\n${list(t)}`, `आज ${d} है। ${t.length} काम और ${r} अनुस्मारक हैं।\n${list(t)}`);
  }
  if ((m = s.match(/^(?:convert )?(-?\d+(?:\.\d+)?) ?(km|miles?|kg|pounds?|celsius|fahrenheit) (?:to|in) (km|miles|kg|pounds|celsius|fahrenheit)$/i))) {
    const n = +m[1], from = m[2].toLowerCase().replace(/^(mile|pound)$/, "$1s"), to = m[3].toLowerCase();
    const f = { "km>miles": n * 0.621371, "miles>km": n * 1.609344, "kg>pounds": n * 2.204623, "pounds>kg": n * 0.453592, "celsius>fahrenheit": n * 9 / 5 + 32, "fahrenheit>celsius": (n - 32) * 5 / 9 }[from + ">" + to];
    const u = { km: "किलोमीटर", miles: "मील", kg: "किलोग्राम", pounds: "पाउंड", celsius: "डिग्री सेल्सियस", fahrenheit: "डिग्री फ़ारेनहाइट" };
    if (f !== undefined) if (f !== undefined) return say(`${n} ${from} is ${+f.toFixed(2)} ${to}.`, `${n} ${u[from]} बराबर ${+f.toFixed(2)} ${u[to]}।`);
  }
  return null;
};
window.MeganDue = () => {
  const all = get("reminders"), due = all.filter(r => r.at <= Date.now());
  return due.length && put("reminders", all.filter(r => !due.includes(r))) ? due.map(r => r.what).join(", ") : "";
};
})();
