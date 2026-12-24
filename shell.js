(() => {
  const $ = id => document.getElementById(id);
  const storage = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  let installEvent;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; const b = $('install'); if (b) b.hidden = false; });
  $('install')?.addEventListener('click', async () => { if (!installEvent) return; installEvent.prompt(); await installEvent.userChoice; installEvent = null; $('install').hidden = true; });

  const paintNetwork = () => {
    const online = navigator.onLine;
    $('network-label').textContent = online ? 'Online · local-first' : 'Offline · local mode';
    $('provider-state').textContent = online ? 'API available' : 'Offline-ready';
  };
  addEventListener('online', paintNetwork); addEventListener('offline', paintNetwork); paintNetwork();

  const theme = storage.get('megan_theme', 'dark');
  if (theme === 'light') document.body.classList.add('light');
  $('theme')?.addEventListener('click', () => { document.body.classList.toggle('light'); storage.set('megan_theme', document.body.classList.contains('light') ? 'light' : 'dark'); });

  $('text')?.addEventListener('keydown', e => { if (e.key === 'Escape') { $('stop')?.click(); } });
  addEventListener('keydown', e => { if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); $('text')?.focus(); } });

  const updateStats = async () => {
    const history = await window.MeganMemory?.history?.() || [];
    $('memory-count').textContent = history.filter(x => x.kind === 'fact').length;
    let tasks = [], reminders = [];
    try { tasks = JSON.parse(localStorage.getItem('megan_tasks')) || []; reminders = JSON.parse(localStorage.getItem('megan_reminders')) || []; } catch {}
    $('task-count').textContent = tasks.length; $('reminder-count').textContent = reminders.length;
  };
  updateStats(); setInterval(updateStats, 2500);

  $('export-data')?.addEventListener('click', async () => {
    const payload = { version: 1, exportedAt: new Date().toISOString(), memory: await window.MeganMemory?.history?.() || [], local: {} };
    for (const key of ['megan_tasks','megan_notes','megan_reminders','megan_voicecfg','megan_theme']) payload.local[key] = storage.get(key, null);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'megan-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    window.MeganStatus?.('Backup exported.');
  });
  $('import-data')?.addEventListener('click', () => $('import-file')?.click());
  $('import-file')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const payload = JSON.parse(await file.text());
      for (const [key, value] of Object.entries(payload.local || {})) if (value !== null) storage.set(key, value);
      for (const item of (payload.memory || [])) if (item?.text && item.role) await window.MeganMemory?.add(item.role, item.text, item.kind || 'chat', { chat: item.chat, at: item.at });
      window.MeganStatus?.('Backup imported. Reloading your workspace…'); setTimeout(() => location.reload(), 500);
    } catch { window.MeganStatus?.('That backup file could not be read.'); }
    e.target.value = '';
  });
})();
