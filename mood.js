/* Reads the feeling in a message, and shapes Megan's words, voice and colour to suit it. */
window.MeganMood = (() => {
// rate and pitch multiply the Voice studio settings; volume multiplies the chosen volume
const MOODS = {
  neutral: { rate: 1, pitch: 1, volume: 1 },
  care: { rate: 0.85, pitch: 0.93, volume: 0.85, label: "caring", words: /\b(sad|unhappy|upset|lonely|alone|heartbroken|crying|cried|depressed|miss|hurt|failed|lost)\b|उदास|दुखी|अकेला|अकेली|रोना|बुरा लग/i,
    en: "I'm sorry you're feeling this way. I'm here with you.", hi: "आपको ऐसा महसूस हो रहा है, मुझे अफ़सोस है। मैं आपके साथ हूँ।", tone: "sad: be gentle, comforting and unhurried" },
  calm: { rate: 0.88, pitch: 0.96, volume: 0.9, label: "calm", words: /\b(angry|annoyed|frustrated|furious|irritated|hate|fed up|mad)\b|गुस्सा|चिढ़|तंग आ/i,
    en: "That sounds really frustrating. Let's take it one step at a time.", hi: "यह सचमुच झुँझलाने वाली बात है। आराम से, एक-एक कदम देखते हैं।", tone: "frustrated: be calm, patient and direct, without cheerfulness" },
  reassure: { rate: 0.9, pitch: 1, volume: 0.95, label: "reassuring", words: /\b(worried|anxious|nervous|scared|afraid|stressed|tense|panic|overwhelmed)\b|चिंता|परेशान|घबरा|डर लग|तनाव|टेंशन/i,
    en: "It's okay to feel that way. Take a slow breath; we'll work through it.", hi: "ऐसा महसूस होना स्वाभाविक है। धीरे से साँस लीजिए, हम मिलकर देखेंगे।", tone: "anxious: be steady and reassuring, and offer one small next step" },
  soft: { rate: 0.88, pitch: 0.97, volume: 0.85, label: "soft", words: /\b(tired|exhausted|sleepy|drained|bored)\b|थक|नींद आ|बोर हो/i,
    en: "You sound worn out. Be kind to yourself.", hi: "आप थके हुए लग रहे हैं। थोड़ा आराम भी कीजिए।", tone: "tired: be soft, brief and easy to follow" },
  joy: { rate: 1.1, pitch: 1.14, volume: 1, label: "cheerful", words: /\b(happy|great|awesome|amazing|excited|wonderful|fantastic|glad|won|passed|yay|love it)\b|खुश|बहुत बढ़िया|मज़ा आ|जीत ग|पास हो ग/i,
    en: "That's wonderful! I'm so happy for you!", hi: "वाह, यह तो बहुत अच्छी बात है! मुझे बहुत खुशी हुई!", tone: "happy: be bright, playful and share the excitement" },
  warm: { rate: 1, pitch: 1.07, volume: 1, label: "warm", words: /\b(thank you|thanks|you're (the best|sweet|great))\b|धन्यवाद|शुक्रिया/i, tone: "grateful: be warm and affectionate" }
};
const COMMAND = /^(?:please )?(?:open|close|search|google|add|note|remind|remember|convert|qr|launch|go to|hide|timer)\b|खोलो|खोलिए|बंद कर|खोजो|याद रखो|काम जोड़ो/i;
const SELF = /\b(i|i'm|im|i've|my|me|feel|feeling)\b|मैं|मुझे|मेरा|मेरी|मन/i;
let now = "neutral";

function detect(text) {
  const t = text.trim().toLowerCase().replace(/’/g, "'");
  if (COMMAND.test(t) || !(SELF.test(t) || t.split(/\s+/).length <= 3)) return "neutral";
  if (/\b(not|never|n't)\s+(?:\w+\s+)?(happy|great|good|glad|excited)\b|खुश नहीं/.test(t)) return "care";
  if (/\b(not|no longer)\s+(?:\w+\s+)?(sad|angry|worried|tired|upset|scared|stressed)\b/.test(t)) return "neutral";
  return Object.keys(MOODS).find(k => MOODS[k].words?.test(t)) || "neutral";
}
function read(text) {
  now = /suicid|kill myself|end my life|want to die|hurt myself|आत्महत्या|मरना चाहत|जीना नहीं/i.test(text) ? "care" : detect(text);
  if (now === "neutral") delete document.body.dataset.mood; else document.body.dataset.mood = now;
  return now;
}
return {
  read,
  voice: () => MOODS[now],
  label: () => MOODS[now].label,
  line: hi => MOODS[now][hi ? "hi" : "en"] || "",
  prompt: () => MOODS[now].tone ? " The user seems " + MOODS[now].tone + ". Let your wording show that feeling naturally." : " Sound warm and expressive, matching the feeling of the conversation."
};
})();
