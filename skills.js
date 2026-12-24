/* Built-in skills: no API key needed. Returns {text, node?} or null. */
(() => {
const SITES = { youtube: "youtube.com", "यूट्यूब": "youtube.com", google: "google.com", "गूगल": "google.com", gmail: "mail.google.com", whatsapp: "web.whatsapp.com", "व्हाट्सएप": "web.whatsapp.com", maps: "maps.google.com", facebook: "facebook.com", instagram: "instagram.com", wikipedia: "wikipedia.org", github: "github.com" };
const link = (url, label) => Object.assign(document.createElement("a"), { href: url, textContent: label, target: "_blank", rel: "noopener noreferrer" });
const pick = list => list[Math.floor(Math.random() * list.length)];

function open(url, hindi) {
  const w = window.open(url, "_blank");
  if (w) w.opener = null;
  return { text: hindi ? "ज़रूर! अगर पन्ना न खुले, तो नीचे दी गई कड़ी को दबाइए।" : "Sure! If it didn't open, just tap the link below.", node: link(url, url) };
}


const CC = [
  ["93","Afghanistan"],["355","Albania"],["213","Algeria"],["376","Andorra"],["244","Angola"],["54","Argentina"],
  ["374","Armenia"],["61","Australia"],["43","Austria"],["994","Azerbaijan"],["973","Bahrain"],["880","Bangladesh"],
  ["375","Belarus"],["32","Belgium"],["501","Belize"],["229","Benin"],["975","Bhutan"],["591","Bolivia"],
  ["387","Bosnia and Herzegovina"],["267","Botswana"],["55","Brazil"],["673","Brunei"],["359","Bulgaria"],
  ["855","Cambodia"],["237","Cameroon"],["1","United States/Canada"],["238","Cabo Verde"],["236","Central African Republic"],
  ["235","Chad"],["56","Chile"],["86","China"],["57","Colombia"],["506","Costa Rica"],["385","Croatia"],["53","Cuba"],
  ["357","Cyprus"],["420","Czech Republic"],["45","Denmark"],["253","Djibouti"],["593","Ecuador"],["20","Egypt"],
  ["503","El Salvador"],["372","Estonia"],["251","Ethiopia"],["679","Fiji"],["358","Finland"],["33","France"],
  ["241","Gabon"],["220","Gambia"],["995","Georgia"],["49","Germany"],["233","Ghana"],["30","Greece"],["502","Guatemala"],
  ["224","Guinea"],["592","Guyana"],["509","Haiti"],["504","Honduras"],["852","Hong Kong"],["36","Hungary"],["354","Iceland"],
  ["91","India"],["62","Indonesia"],["98","Iran"],["964","Iraq"],["353","Ireland"],["972","Israel"],["39","Italy"],
  ["225","Ivory Coast"],["81","Japan"],["962","Jordan"],["7","Russia/Kazakhstan"],["254","Kenya"],["965","Kuwait"],
  ["996","Kyrgyzstan"],["856","Laos"],["371","Latvia"],["961","Lebanon"],["266","Lesotho"],["231","Liberia"],["218","Libya"],
  ["423","Liechtenstein"],["370","Lithuania"],["352","Luxembourg"],["853","Macau"],["389","North Macedonia"],
  ["261","Madagascar"],["265","Malawi"],["60","Malaysia"],["960","Maldives"],["223","Mali"],["356","Malta"],["222","Mauritania"],
  ["230","Mauritius"],["52","Mexico"],["373","Moldova"],["377","Monaco"],["976","Mongolia"],["382","Montenegro"],
  ["212","Morocco"],["258","Mozambique"],["95","Myanmar"],["264","Namibia"],["977","Nepal"],["31","Netherlands"],
  ["64","New Zealand"],["505","Nicaragua"],["227","Niger"],["234","Nigeria"],["850","North Korea"],["47","Norway"],
  ["968","Oman"],["92","Pakistan"],["507","Panama"],["675","Papua New Guinea"],["595","Paraguay"],["51","Peru"],
  ["63","Philippines"],["48","Poland"],["351","Portugal"],["974","Qatar"],["40","Romania"],["250","Rwanda"],
  ["966","Saudi Arabia"],["221","Senegal"],["381","Serbia"],["65","Singapore"],["421","Slovakia"],["386","Slovenia"],
  ["252","Somalia"],["27","South Africa"],["82","South Korea"],["211","South Sudan"],["34","Spain"],["94","Sri Lanka"],
  ["249","Sudan"],["597","Suriname"],["268","Eswatini"],["46","Sweden"],["41","Switzerland"],["963","Syria"],
  ["886","Taiwan"],["992","Tajikistan"],["255","Tanzania"],["66","Thailand"],["228","Togo"],["676","Tonga"],
  ["216","Tunisia"],["90","Turkey"],["993","Turkmenistan"],["256","Uganda"],["380","Ukraine"],["971","United Arab Emirates"],
  ["44","United Kingdom"],["598","Uruguay"],["998","Uzbekistan"],["58","Venezuela"],["84","Vietnam"],["967","Yemen"],
  ["260","Zambia"],["263","Zimbabwe"]
].sort((a, b) => b[0].length - a[0].length);

function lineType(cc, nsn) {
  if (cc === "91" && /^[6-9]\d{9}$/.test(nsn)) return "Mobile (India numbering plan: 6xx-9xx series)";
  if (cc === "91" && /^[2-5]\d{7,9}$/.test(nsn)) return "Landline (India)";
  if (cc === "1" && nsn.length === 10) return "Mobile or landline (NANP doesn't mark this publicly)";
  if (cc === "44" && /^7/.test(nsn)) return "Mobile (UK, 07xx series)";
  return "Not publicly determinable from the number alone";
}

function phoneInfo(raw) {
  const digits = raw.replace(/[^\d+]/g, "");
  const hadPlus = digits.startsWith("+");
  const d = digits.replace(/^\+/, "").replace(/^0+/, "");
  if (d.length < 6) return null;
  let cc, country, nsn;
  if (!hadPlus && d.length === 10) { cc = "91"; country = "India"; nsn = d; } // bare 10-digit default assumption
  else {
    const hit = CC.find(([c]) => d.startsWith(c) && d.length - c.length >= 5 && d.length - c.length <= 11);
    if (!hit) return { text: "I couldn't work out a country from that number. Please include the country code, like +91 98765 43210." };
    [cc, country] = hit; nsn = d.slice(cc.length);
  }
  const waNum = cc + nsn;
  const box = document.createElement("div");
  box.style.cssText = "margin-top:6px;display:flex;flex-direction:column;gap:4px";
  const row = document.createElement("div");
  row.textContent = `Country: ${country} (+${cc}) - Type: ${lineType(cc, nsn)}`;
  box.append(row);
  const links = document.createElement("div");
  links.style.cssText = "display:flex;gap:10px;flex-wrap:wrap";
  links.append(link(`tel:+${waNum}`, "Call"), link(`https://wa.me/${waNum}`, "WhatsApp chat"), link(`https://wa.me/${waNum}?call`, "WhatsApp call"));
  box.append(links);
  return { text: `Here's what's publicly known about +${waNum}. I can't see the carrier or any private owner details -- that needs a paid lookup service, which I don't have access to here.`, node: box };
}

window.MeganSkills = raw => {
  const t = raw.toLowerCase().replace(/[?!.।,]+$/g, "").trim();
  const hi = window.MeganHindi(raw);
  const say = (en, hin) => ({ text: hi ? hin : en });
  let m;

  if (/suicid|kill myself|end my life|want to die|hurt myself|आत्महत्या|मरना चाहत|जीना नहीं/.test(t))
    return say("I'm really glad you told me. You deserve support right now. Please call Tele-MANAS on 14416 (India, free), or 112 if you're in danger, and stay with someone you trust.", "अच्छा किया कि आपने बताया। कृपया अभी टेली-मानस 14416 पर फ़ोन कीजिए, खतरा हो तो 112 पर, और किसी भरोसेमंद व्यक्ति के साथ रहें।");

  if (/^(hi|hii|hello|hey|namaste|good (morning|afternoon|evening))( megan)?$|^(नमस्ते|नमस्कार|हेलो|हाय)( मेगन)?$/.test(t))
    return say(pick(["Hello! It's lovely to hear from you. How can I help?", "Hi there! What can I do for you today?"]), "नमस्ते! आपसे बात करके अच्छा लगा। मैं कैसे मदद करूँ?");
  if (/^good ?night/.test(t) || /शुभ रात्रि/.test(t)) return say("Good night! Rest well.", "शुभ रात्रि! अच्छे से आराम कीजिए।");
  if (/how are you|कैसी हो|कैसे हो|आप कैस/.test(t)) return say("I'm doing well, thank you for asking! How are you?", "मैं अच्छी हूँ, पूछने के लिए शुक्रिया! आप कैसे हैं?");
  if (/your name|who are you|तुम कौन|आप कौन|तुम्हारा नाम|आपका नाम/.test(t)) return say("I'm Megan, your friendly assistant.", "मैं मेगन हूँ, आपकी सहायक।");
  if (/^(thanks|thank you)|धन्यवाद|शुक्रिया/.test(t)) return say("You're most welcome!", "आपका स्वागत है!");
  if (/^(bye|goodbye)|अलविदा/.test(t)) return say("Bye! Take care.", "अलविदा! अपना ख्याल रखिए।");
  if (/what can you do|^help$|क्या कर सकती/.test(t)) return say("I can greet you, tell the time and date, do sums, open websites, search Google, make QR codes, set timers, toss a coin, roll a die, tell a joke, and look up a phone number's country and line type with one-tap call and WhatsApp links.", "मैं समय और तारीख बता सकती हूँ, हिसाब कर सकती हूँ, जालस्थल खोल सकती हूँ और समय गिन सकती हूँ।");

  if (/\b(what('s| is) the time|what time is it|time now)\b|^time$|समय क्या|कितने बजे|टाइम क्या/.test(t)) {
    const v = new Date().toLocaleTimeString(hi ? "hi-IN" : "en-IN", { hour: "numeric", minute: "2-digit", ...(hi && { hourCycle: "h23" }) });
    return say("It's " + v + ".", "अभी " + v + " बजे हैं।");
  }
  if (/\b(today'?s date|what('s| is) the date|what day is it)\b|^date$|तारीख|कौन सा दिन/.test(t)) {
    const v = new Date().toLocaleDateString(hi ? "hi-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return say("Today is " + v + ".", "आज " + v + " है।");
  }

  if ((m = raw.match(/qr(?:\s*code)?\s+(?:for|of)\s+(.+)/i) || raw.match(/(.+?)\s+का\s+(?:qr|क्यूआर)/i))) {
    if (!window.QRCode) return say("The QR tool didn't load. Connect to the internet and reload.", "चित्र-संकेत बनाने का साधन नहीं खुला। अंतरजाल से जुड़कर पन्ना दोबारा खोलिए।");
    const box = document.createElement("div");
    box.style.cssText = "background:#fff;padding:10px;margin-top:6px;width:max-content";
    try { new QRCode(box, { text: m[1].trim(), width: 180, height: 180 }); }
    catch { return say("That's too long for a QR code.", "यह चित्र-संकेत के लिए बहुत लंबा है।"); }
    return { ...say("Here's your QR code.", "यह रहा आपका चित्र-संकेत।"), node: box };
  }

  if ((m = t.match(/(?:timer\s*(?:for)?\s*)?(\d+)\s*(second|minute|सेकंड|मिनट)s?(?:\s*(?:का)?\s*(?:timer|टाइमर))?/)) && /timer|टाइमर/.test(t)) {
    const ms = m[1] * (/minute|मिनट/.test(m[2]) ? 60000 : 1000);
    if (ms > 86400000) return say("Please pick a time under a day.", "कृपया एक दिन से कम का समय चुनें।");
    setTimeout(() => window.dispatchEvent(new CustomEvent("megan-timer", { detail: hi ? "समय पूरा हो गया!" : "Time's up!" })), ms);
    return say("Timer set. Keep this page open.", "समय गिनना शुरू कर दिया है। यह पन्ना खुला रखिए।");
  }

  if ((m = t.match(/^(?:search(?: google)?(?: for)?|google)\s+(.+)/) || t.match(/^(.+?)\s+(?:सर्च करो|खोजो)$/)))
    return open("https://www.google.com/search?q=" + encodeURIComponent(m[1]), hi);
  if ((m = t.match(/^(?:please )?(?:open|launch|go to)\s+(.+)/) || t.match(/^(.+?)\s+(?:खोलो|खोलिए|खोल दो)$/))) {
    const name = m[1].trim();
    const site = SITES[name] || (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/.test(name) && name);
    if (site) return open("https://" + site, hi);
    if (/chrome|edge|firefox|browser|ब्राउज़र/.test(name)) return say("A web page can't start another app, but I can open any website in this browser.", "यह पन्ना दूसरा अनुप्रयोग नहीं खोल सकता, पर मैं कोई भी जालस्थल खोल सकती हूँ।");
  }

  const sum = t.replace(/^(what is|what's|calculate)\s+/, "").replace(/plus|जोड़/g, "+").replace(/minus|घटा/g, "-")
    .replace(/times|multiplied by|गुणा|×|\bx\b/g, "*").replace(/divided by|भाग|÷/g, "/").replace(/(\d+(?:\.\d+)?)\s*(?:%|percent) of/g, "$1/100*");
  if (/^[\d\s.+\-*/()]+$/.test(sum) && /\d\s*[+\-*/]\s*[\d(]/.test(sum) && !sum.includes("**")) {
    try {
      const v = Function("return (" + sum + ")")();
      return Number.isFinite(v) ? say("The answer is " + +v.toFixed(8), "उत्तर है " + +v.toFixed(8)) : say("I can't divide by zero.", "शून्य से भाग नहीं दिया जा सकता।");
    } catch { return null; }
  }
  if (/toss a coin|flip a coin|सिक्का उछाल/.test(t)) return Math.random() < 0.5 ? say("Heads!", "चित!") : say("Tails!", "पट!");
  if (/roll (a )?(die|dice)|पासा/.test(t)) { const n = 1 + Math.floor(Math.random() * 6); return say("You rolled " + n + ".", "आया " + n + "।"); }
  if (/joke|चुटकुला|जोक/.test(t)) return say("Why did the computer go to the doctor? It caught a virus!", "टीचर: होमवर्क क्यों नहीं किया? छात्र: सर, बिजली नहीं थी, और पंखे के बिना दिमाग नहीं चलता!");
  if ((m = raw.match(/(?:track|trace|lookup|look up|find out about|whose number is|check)\s*(?:this\s*)?(?:number|phone)?\s*[:\-]?\s*(\+?[\d][\d \-()]{6,})/i) || raw.match(/^\s*(\+?\d[\d \-()]{7,})\s*$/))) {
    const info = phoneInfo(m[1]);
    if (info) return info;
  }
  return null;
};
})();
