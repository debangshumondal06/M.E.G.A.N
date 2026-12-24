/* Additive personal-assistant layer. It deliberately uses Megan's existing chat surface. */
window.MeganFuture = (() => {
  const get = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const set = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const hindi = () => window.MeganHindi?.('') || false;
  const answer = (en, hi) => ({ text: hindi() ? hi : en, skip: true });
  const list = key => get('megan_' + key, []);
  const clean = s => s.trim().replace(/[.!?।]+$/, '').toLowerCase();

  const capabilities = [
    'remember your preferences and important facts, with commands to inspect, export, or erase memory',
    'plan your day, prioritize tasks, and suggest a next step from your local task list',
    'work offline for local commands, memory, notes, tasks, reminders, calculations, and planning',
    'use voice, Hindi or English, website navigation, image understanding, and connected AI providers',
    'prepare integration-ready workflows for calendars, email, files, smart devices, and browser tabs',
    'explain what data stays private and ask for permission before connected or consequential actions'
  ];

  async function command(raw) {
    const s = clean(raw);
    let m;
    if (/^(what can you do|show (your )?capabilities|what are your abilities|help me understand you)$/.test(s)) {
      return answer('I am your private personal operating system. I can:\n• ' + capabilities.join('\n• ') + '\n\nSay “plan my day”, “what stays private”, or “show my permissions” to explore.', 'मैं आपकी निजी व्यक्तिगत सहायक हूँ। मैं आपके काम, यादों, अनुस्मारकों और दिन की योजना में मदद कर सकती हूँ। मैं अंतरजाल के बिना भी काम कर सकती हूँ, आवाज़ और चित्र समझ सकती हूँ, और आपकी अनुमति से दूसरे अनुप्रयोगों से जुड़ने के लिए तैयार हूँ। आप कहें “मेरे दिन की योजना बनाओ”, “मेरी जानकारी कितनी निजी है” या “मेरी अनुमतियाँ दिखाओ।”');
    }
    if (/^(what stays private|privacy|privacy status|is my data private|मेरी जानकारी कितनी निजी है)$/.test(s)) {
      return answer('Privacy status: local memory, tasks, notes, reminders, voice preferences, and backups stay in this browser. Nothing is sent to an AI provider until you save a provider key and ask an online question. API keys are browser-stored, so do not use this on a shared device. Say “forget everything” to erase conversation memory.', 'आपकी बातचीत, काम, टिप्पणियाँ, अनुस्मारक और आवाज़ की पसंद इसी ब्राउज़र में रहती हैं। जब तक आप किसी सेवा की गुप्त कुंजी नहीं जोड़ते और ऑनलाइन सवाल नहीं पूछते, कुछ भी बाहर नहीं भेजा जाता। साझा उपकरण पर गुप्त कुंजी न रखें। सारी यादें मिटाने के लिए कहें “सब भूल जाओ।”');
    }
    if (/^(show (my )?permissions|what can you access|connected services|मेरी अनुमतियाँ दिखाओ)$/.test(s)) {
      const online = navigator.onLine ? 'Online services are reachable, but no external service is granted by default.' : 'You are offline, so external services are unavailable.';
      return answer('Permission center:\n• Local memory: available\n• Tasks, notes, reminders: available\n• Microphone and speech: only when you press Talk\n• Camera/files: only when you choose an image or file\n• Websites/browser tabs: only when you request it; tab closing needs the optional extension\n• Calendar, email, cloud files, smart devices: not connected yet\n\n' + online, 'अनुमति केंद्र:\n• स्थानीय यादें: उपलब्ध\n• काम, टिप्पणियाँ और अनुस्मारक: उपलब्ध\n• माइक्रोफ़ोन और आवाज़: केवल आपके बोलने पर\n• चित्र और फ़ाइलें: केवल आपकी पसंद पर\n• जालस्थल और टैब: केवल आपके कहने पर\n• पंचांग, डाक, बादल की फ़ाइलें और उपकरण: अभी जुड़े नहीं हैं\n\n' + (navigator.onLine ? 'अंतरजाल उपलब्ध है, पर किसी बाहरी सेवा को अपने-आप अनुमति नहीं है।' : 'आप अभी बिना अंतरजाल के हैं।'));
    }
    if (/^(enable|turn on|allow) proactive (suggestions|help|mode)$/.test(s)) {
      set('megan_proactive', true); return answer('Proactive suggestions are on. Megan will suggest planning help from information already stored locally; she will not send messages or change data without your request.', 'सक्रिय सुझाव चालू हैं। मेगन आपकी स्थानीय जानकारी के आधार पर योजना में मदद सुझाएगी, पर आपकी अनुमति के बिना कोई संदेश नहीं भेजेगी और न ही जानकारी बदलेगी।');
    }
    if (/^(disable|turn off|stop) proactive (suggestions|help|mode)$/.test(s)) {
      set('megan_proactive', false); return answer('Proactive suggestions are off. Megan will respond when you ask.', 'सक्रिय सुझाव बंद हैं। मेगन आपके पूछने पर ही उत्तर देगी।');
    }
    if (/^(am i offline|offline mode|local mode|work offline|स्थानीय रूप से काम करो)$/.test(s)) {
      return answer(navigator.onLine ? 'Local mode is always available. You are currently online, but local commands and memory stay on this device. Deep AI and web actions may use the network only when requested.' : 'You are offline. Local commands, memory, tasks, notes, reminders, calculations, and planning remain available. Deep AI and live websites will wait until you reconnect.', 'स्थानीय मोड हमेशा उपलब्ध है। स्थानीय काम और यादें इसी उपकरण पर रहती हैं। गहरे उत्तर और जालस्थल के लिए अंतरजाल चाहिए।');
    }
    if (/^(plan my day|prepare my day|morning briefing|prioritize my tasks|आज की योजना बनाओ)$/.test(s)) {
      const tasks = list('tasks'), reminders = list('reminders');
      if (!tasks.length && !reminders.length) return answer('Your local workspace is clear. Add a task such as “add task finish the project outline” and I can help prioritize it.', 'आपकी स्थानीय सूची अभी खाली है। “काम जोड़ो परियोजना की रूपरेखा पूरी करना” कहकर कोई काम जोड़िए।');
      const lines = tasks.slice(0, 8).map((x, i) => `${i + 1}. ${x}`).join('\n');
      return answer(`Your local day plan:\n1. Start with the most important task: ${tasks[0] || 'review your priorities'}\n2. Keep ${tasks.length} task(s) visible and take one small next action.\n3. You have ${reminders.length} reminder(s) scheduled.\n\nCurrent tasks:\n${lines || 'None'}`, `आपकी आज की योजना:\n1. सबसे ज़रूरी काम से शुरू कीजिए: ${tasks[0] || 'अपनी प्राथमिकताएँ देखिए'}\n2. एक समय में एक छोटा अगला कदम उठाइए।\n3. आपके ${reminders.length} अनुस्मारक हैं।\n\nआपके काम:\n${lines || 'कोई काम नहीं'}`);
    }
    if ((m = s.match(/^(connect|set up|integrate) (calendar|email|mail|drive|cloud files|smart home|devices?)$/))) {
      const service = m[2];
      return answer(`${service[0].toUpperCase() + service.slice(1)} integration is ready for a permission-based connector, but it is not linked in this offline package. When connected, Megan should only read or change it after you approve the specific action.`, `${service} को जोड़ने के लिए अनुमति-आधारित संपर्क तैयार है, पर यह अभी इस स्थानीय अनुप्रयोग में जुड़ा नहीं है। जुड़ने पर मेगन हर पढ़ने या बदलाव से पहले आपकी अनुमति लेगी।`);
    }
    if (/^(summarize my memory|summarise my memory|personal profile|my profile)$/.test(s)) {
      const memory = await window.MeganMemory?.history?.() || [], facts = memory.filter(x => x.kind === 'fact').slice(-10);
      return answer(facts.length ? 'Your local profile facts:\n' + facts.map(x => '• ' + x.text).join('\n') : 'Your local profile is empty. Say “remember that…” when you want me to keep a preference or fact.', facts.length ? 'आपकी स्थानीय जानकारी:\n' + facts.map(x => '• ' + x.text).join('\n') : 'आपकी स्थानीय जानकारी अभी खाली है। किसी पसंद या तथ्य के लिए कहें “याद रखो कि…”।');
    }
    return null;
  }
  return command;
})();
