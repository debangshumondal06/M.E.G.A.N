/* Passes tab requests from the Megan page to the extension, and the answer back. */
document.documentElement.dataset.meganTabs = "1";
window.addEventListener("message", event => {
  if (event.source !== window || event.data?.from !== "megan-page") return;
  const { id, request } = event.data;
  const answer = result => window.postMessage({ from: "megan-ext", id, result }, location.origin);
  try {
    chrome.runtime.sendMessage(request, result => answer(chrome.runtime.lastError ? null : result));
  } catch { answer(null); } // extension was reloaded: the Megan page needs a refresh
});
