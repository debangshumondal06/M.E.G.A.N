/* Opens and closes tabs for Megan. The Megan tab itself is never closed. */
const parse = address => { try { return new URL(address); } catch { return null; } };
const bare = host => host.replace(/^www\./, "");

function matches(tab, q) {
  const url = parse(tab.url || tab.pendingUrl);
  if (!url) return false;
  if (q.host) {
    const host = bare(url.hostname), want = bare(q.host);
    const sameSite = host === want || host.endsWith("." + want) || (want === "youtube.com" && host === "youtu.be");
    return sameSite && (!q.path || (url.pathname + url.search).startsWith(q.path));
  }
  if (q.name) {
    const squash = t => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
    const name = squash(q.name);
    return !!name && (squash(url.hostname).includes(name) || squash(tab.title || "").includes(name));
  }
  return true; // "close the tab": any tab
}

async function handle(msg, sender) {
  if (msg.op === "open") {
    if (!/^https?:\/\//i.test(msg.url)) return null;
    await chrome.tabs.create({ url: msg.url, windowId: sender.tab.windowId });
    return { opened: true };
  }
  if (msg.op === "close") {
    const megan = new URL(sender.tab.url).origin;
    const found = (await chrome.tabs.query({}))
      .filter(t => t.id !== sender.tab.id && parse(t.url || t.pendingUrl)?.origin !== megan && matches(t, msg))
      .sort((a, b) => (b.lastAccessed || b.id) - (a.lastAccessed || a.id)); // most recently used first
    const closing = msg.all ? found : found.slice(0, 1);
    if (closing.length) await chrome.tabs.remove(closing.map(t => t.id));
    return { closed: closing.length };
  }
  return null;
}

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  handle(msg, sender).then(respond, () => respond(null));
  return true;
});
