/* The Features button, its pop-up list, and answers to "What can you do?" in English and Hindi. */
window.MeganFeatures = (() => {
const el = id => document.getElementById(id);
const LIST = {
  en: { title: "What Megan can do", close: "Close", groups: [
    ["Websites and tabs", ["Open YouTube, LinkedIn, Instagram, Facebook, WhatsApp, Gmail, GitHub, ChatGPT, Amazon and more: “open LinkedIn”", "Open any link: “open example.com”", "Close tabs (needs the Megan Tab Control extension): “close YouTube”", "Search Google: “search weather in Delhi”"]],
    ["Your day", ["Tasks: “add task buy milk”, “show my tasks”", "Notes: “note: call the bank”, “show my notes”", "Reminders: “remind me in 10 minutes to drink water”", "Timers and a daily briefing: “timer for 5 minutes”, “daily briefing”"]],
    ["Feelings and history", ["Her words, voice and colour change with your mood: “I am feeling sad”", "Start fresh with New chat, and read past chats in History"]],
    ["Memory", ["Remember facts: “remember that my bike is blue”", "Recall or erase: “what do you remember”, “forget everything”"]],
    ["Quick tools", ["Time and date, sums, unit conversions: “convert 5 km to miles”", "QR codes: “QR code for hello”", "Coin toss, dice and jokes", "Phone number country and type: “lookup +91 98765 43210”"]],
    ["Pictures", ["Hide a message in an image, or read one back: “hide a message in an image”"]],
    ["Voice and language", ["Talk or type in English or Hindi", "Change her voice: “use a male voice”, “speak slower”"]],
    ["Deeper answers", ["Ask anything after adding your own API key under AI connection"]]] },
  hi: { title: "मेगन क्या कर सकती है", close: "बंद करें", groups: [
    ["जालस्थल और टैब", ["यूट्यूब, लिंक्डइन, इंस्टाग्राम, फ़ेसबुक, व्हाट्सएप, जीमेल और अन्य खोलना: “लिंक्डइन खोलो”", "कोई भी कड़ी खोलना: “example.com खोलो”", "टैब बंद करना (टैब विस्तार ज़रूरी): “यूट्यूब बंद करो”", "गूगल पर खोज: “दिल्ली का मौसम खोजो”"]],
    ["आपका दिन", ["काम: “काम जोड़ो दूध लाना”, “मेरे काम दिखाओ”", "टिप्पणियाँ: “नोट करो बैंक को फ़ोन करना”", "अनुस्मारक: “10 मिनट में पानी पीना याद दिलाना”", "समय गिनना और दिन का हाल: “5 मिनट का टाइमर”, “आज का हाल”"]],
    ["भावनाएँ और इतिहास", ["आपके मन के अनुसार उनके शब्द, आवाज़ और रंग बदलते हैं: “मैं आज उदास हूँ”", "नई बातचीत से नई शुरुआत, पुरानी बातें इतिहास में"]],
    ["यादें", ["बात याद रखना: “याद रखो कि मेरी साइकिल नीली है”", "याद दिखाना या मिटाना: “तुम्हें क्या याद है”, “सब भूल जाओ”"]],
    ["झटपट काम", ["समय, तारीख और हिसाब", "चित्र-संकेत (क्यूआर), सिक्का, पासा और चुटकुले"]],
    ["चित्र", ["चित्र में संदेश छिपाना और पढ़ना: “तस्वीर में संदेश छिपाओ”"]],
    ["आवाज़ और भाषा", ["हिन्दी या अंग्रेज़ी में बोलिए या लिखिए", "आवाज़ बदलना: “पुरुष आवाज़”, “धीरे बोलो”"]],
    ["गहरे उत्तर", ["एआई कनेक्शन में अपनी गुप्त कुंजी जोड़कर कुछ भी पूछिए"]]] }
};
const ASK = [
  /^(?:what (?:all )?(?:can|could) (?:you|megan) do(?: for me)?|(?:what are|tell me|show|show me|list)(?: all)?(?: of)?(?: your| the| megan's)? (?:features|abilities|capabilities|functions)|(?:your )?features|help)$/,
  /^(?:(?:आप|तुम) (?:मेरे लिए )?क्या(?: क्या|-क्या)? कर (?:सकती|सकते) (?:हैं|है|हो)|(?:अपनी |आपकी |तुम्हारी )?(?:विशेषताएँ|विशेषताएं|खूबियाँ)(?: क्या(?: क्या)? (?:हैं|है)| बताओ| बताइए| दिखाओ)?|(?:अपने |आपके |तुम्हारे )?(?:फीचर्स?)(?: क्या(?: क्या)? (?:हैं|है)| बताओ| बताइए| दिखाओ)?|व्हाट कैन यू डू|व्हाट आर (?:योर|यूअर) फीचर्स)$/
];

function show(hi = el("lang").value === "hi-IN") {
  const L = LIST[hi ? "hi" : "en"], body = el("features-body");
  el("features-title").textContent = L.title;
  el("features-close").textContent = L.close;
  body.replaceChildren(...L.groups.flatMap(([name, items]) => {
    const h = Object.assign(document.createElement("h3"), { textContent: name });
    const ul = document.createElement("ul");
    ul.append(...items.map(t => Object.assign(document.createElement("li"), { textContent: t })));
    return [h, ul];
  }));
  if (!el("features").open) el("features").showModal();
  body.scrollTop = 0;
}
function command(raw) {
  const s = raw.normalize("NFC").replace(/\u093c/g, "").trim().toLowerCase().replace(/[.!?।]+$/, "")
    .replace(/^(?:(?:hey|ok|okay) )?(?:megan|मेगन)[, ]+/, "").replace(/^(?:please |can you |could you |कृपया )+/, "").replace(/ please$/, "");
  if (!ASK.some(r => r.test(s))) return null;
  const hi = window.MeganHindi(raw);
  show(hi);
  return { skip: true, text: hi ? "मैं जालस्थल खोल सकती हूँ, काम, टिप्पणियाँ और अनुस्मारक संभाल सकती हूँ, बातें याद रख सकती हूँ, हिसाब कर सकती हूँ और हिन्दी या अंग्रेज़ी में बात कर सकती हूँ। पूरी सूची खोल दी है।"
    : "I can open websites, manage tasks, notes and reminders, remember things, do sums and talk in English or Hindi. I've opened the full list for you." };
}
el("features-open").onclick = () => show();
el("features-close").onclick = () => el("features").close();
el("features").onclick = e => { if (e.target === el("features")) el("features").close(); };
return { command };
})();
