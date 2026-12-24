/* Hides a message inside a picture and reads it back. Everything stays on this device. */
window.MeganImage = (() => {
const MAGIC = [77, 71, 78, 49]; // "MGN1"
let stage = null, picture = null, fileName = "image";

const input = Object.assign(document.createElement("input"), { type: "file", accept: "image/*", hidden: true });
document.body.append(input);
const button = label => {
  const b = Object.assign(document.createElement("button"), { type: "button", textContent: label });
  b.onclick = () => input.click();
  return b;
};
const show = (text, node) => window.MeganShow(text, node);

async function load(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, Math.sqrt(16e6 / (bmp.width * bmp.height))); // very large photos exceed browser limits
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(bmp.width * scale)); canvas.height = Math.max(1, Math.floor(bmp.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return { canvas, ctx, bmp };
}
// pixel index of the n-th hidden bit (red, green, blue only; alpha is skipped)
const at = n => Math.floor(n / 3) * 4 + (n % 3);

function hide(p, message) {
  const body = new TextEncoder().encode(message), n = body.length;
  const data = [...MAGIC, n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...body];
  const { canvas, ctx, bmp } = p;
  if (data.length * 8 > canvas.width * canvas.height * 3) return null;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); // transparency would corrupt hidden bits
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.length * 8; i++) pixels.data[at(i)] = (pixels.data[at(i)] & 254) | ((data[i >> 3] >> (7 - (i & 7))) & 1);
  ctx.putImageData(pixels, 0, 0);
  return new Promise(ok => canvas.toBlob(ok, "image/png"));
}

function reveal({ canvas, ctx, bmp }) {
  if (bmp.width !== canvas.width) return null;
  ctx.drawImage(bmp, 0, 0);
  const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data, room = Math.floor(canvas.width * canvas.height * 3 / 8);
  const bytes = (from, count) => Uint8Array.from({ length: count }, (_, i) => {
    let v = 0; for (let b = 0; b < 8; b++) v = (v << 1) | (d[at((from + i) * 8 + b)] & 1); return v;
  });
  if (room < 8 || bytes(0, 4).some((v, i) => v !== MAGIC[i])) return null;
  const n = new DataView(bytes(4, 4).buffer).getUint32(0);
  return n <= room - 8 ? new TextDecoder().decode(bytes(8, n)) : null;
}

input.onchange = async () => {
  const file = input.files[0]; input.value = "";
  if (!file || !stage) return;
  let p;
  try { p = await load(file); } catch { return show("I couldn't open that file. Please choose a PNG or JPG image.", button("Choose image")); }
  if (stage === "read") {
    const message = reveal(p); stage = null;
    return show(message === null ? "I didn't find a hidden message in that image." : "The hidden message is:\n" + message);
  }
  picture = p; fileName = file.name.replace(/\.[^.]*$/, ""); stage = "message";
  show("Got the image. Now type or say the message you want me to pack into it.");
};

const READ = /\b(read|extract|reveal|decode|show|get)\b.*\b(hidden|secret|message|data)\b.*\b(image|photo|picture)\b|(इमेज|फ़ोटो|तस्वीर).*(संदेश|मैसेज|डेटा).*(पढ़|निकाल)/i;
const HIDE = /\b(incorporate|hide|pack|embed|put|add|insert|store|encode)\b.*\b(data|message|text|information|info)\b.*\b(image|photo|picture)\b|(इमेज|फ़ोटो|तस्वीर).*(संदेश|मैसेज|डेटा).*(छिपा|छुपा|डाल|जोड़)/i;

/* Returns a reply while a picture task is running or being started, otherwise null. */
async function command(text) {
  if (stage && /^(cancel|रद्द करो)[.!।]?$/i.test(text)) { stage = null; return { text: "Cancelled." }; }
  const start = /^(add (a )?(task|note)|note|remember|search)\b/i.test(text) ? null : READ.test(text) ? "read" : HIDE.test(text) ? "image" : null;
  if (start) {
    stage = start; picture = null; input.click(); // opens the picker after typing; the button covers voice
    return { text: start === "read" ? "Please give me the image that has the hidden message." : "Please give me the image.", node: button("Choose image") };
  }
  if (stage === "message") {
    const blob = await hide(picture, text);
    if (!blob) return { text: "That message is too long for this image. Send a shorter one, or say cancel." };
    stage = null;
    const url = URL.createObjectURL(blob);
    const box = document.createElement("span");
    const img = Object.assign(document.createElement("img"), { src: url, alt: "Your image with the message inside" });
    img.style.cssText = "display:block;max-width:160px;max-height:110px;margin:6px 0";
    box.append(img, Object.assign(document.createElement("a"), { href: url, download: fileName + "-with-message.png", textContent: "Download your image" }));
    return { text: "Done. Your message is packed inside this image.", node: box };
  }
  if (stage) return { text: "I still need the image. Tap the button, or say cancel.", node: button("Choose image") };
  return null;
}
return { command, cancel: () => { stage = null; } };
})();
