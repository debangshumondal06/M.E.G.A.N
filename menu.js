/* Top drop-down menu for Voice studio and AI connection. */
window.MeganMenu = (() => {
  const el = id => document.getElementById(id);
  const menu = el("top-menu");
  const openers = document.querySelectorAll("[data-menu]"), tabs = document.querySelectorAll("[data-tab]");
  let current = null;

  function open(name) {
    current = name; menu.hidden = false;
    el("menu-voice").hidden = name !== "voice";
    el("menu-ai").hidden = name !== "ai";
    el("menu-status").textContent = "";
    tabs.forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === name));
    openers.forEach(b => b.setAttribute("aria-expanded", b.dataset.menu === name));
  }
  function close() {
    current = null; menu.hidden = true;
    openers.forEach(b => b.setAttribute("aria-expanded", false));
  }

  openers.forEach(b => b.onclick = () => current === b.dataset.menu ? close() : open(b.dataset.menu));
  tabs.forEach(b => b.onclick = () => open(b.dataset.tab));
  el("menu-close").onclick = close;
  addEventListener("keydown", e => { if (e.key === "Escape" && current) close(); });
  addEventListener("pointerdown", e => { if (current && !menu.contains(e.target) && !e.target.closest("[data-menu]")) close(); });
  // any change to Megan's voice (typed, spoken or from the AI reply) shows the voice menu
  addEventListener("megan-voice-change", () => { if (current !== "voice") open("voice"); });
  // messages such as "Key saved" are repeated inside the menu
  new MutationObserver(() => { if (current) el("menu-status").textContent = el("status").textContent; })
    .observe(el("status"), { childList: true });

  const AI = /^(?:(?:open|show|change|switch|edit|connect|add|set up|setup)\s+)?(?:(?:the|my|your|an?)\s+)?(?:ai|a\.i\.|api)(?:\s+(?:connection|settings?|setup|menu|key|provider|model|incorporation|integration))?$|^(?:ए ?आई|एआई)(?: (?:कनेक्शन|सेटिंग्स?))?(?: (?:खोलो|बदलो|जोड़ो))?$/;
  const VOICE = /^(?:(?:open|show|change|switch|edit|set up|setup)\s+)?(?:(?:the|my|your)\s+)?voice(?:\s+(?:studio|settings?|menu|options|change|incorporation|integration))?$|^(?:आवाज़?|वॉइस)(?: की)?(?: सेटिंग्स?)? (?:बदलो|खोलो)$|^(?:आवाज़?|वॉइस) सेटिंग्स?$/;

  /* Returns a reply when the message asks for one of the menus, otherwise null. */
  function command(raw) {
    const s = raw.trim().toLowerCase().replace(/[.!?।]+$/, "").replace(/^(hey |ok |okay )?megan[, ]+/, "").replace(/^please | please$/g, "");
    const name = AI.test(s) ? "ai" : VOICE.test(s) ? "voice" : null;
    if (!name) return null;
    open(name);
    const hi = window.MeganHindi(raw);
    return { text: name === "ai" ? (hi ? "एआई कनेक्शन ऊपर खुल गया है।" : "AI connection is open at the top.") : (hi ? "आवाज़ की सेटिंग ऊपर खुल गई है।" : "Voice studio is open at the top.") };
  }
  return { open, close, command };
})();
