/* Header read-out: live clock, connection and saved-message count. */
(() => {
  const clock = document.getElementById("clock"), info = document.getElementById("sys");
  let count = 0;
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString("en-GB");
    info.textContent = `${navigator.onLine ? "Online" : "Offline"}, ${count} saved messages`;
  };
  const recount = () => window.MeganMemory?.history().then(all => { count = all.length; });
  recount(); tick();
  setInterval(tick, 1000); setInterval(recount, 5000);
})();
