// Start and duration in milliseconds in the shared vocal effects bank.
const bites = [
  [
    [0, 372],
    [402, 167],
    [598, 60],
    [689, 164],
    [883, 240],
    [1153, 234],
    [1417, 323],
    [1770, 176],
    [1976, 244],
    [2251, 232],
    [2513, 220],
    [2763, 244],
    [3037, 404],
  ],
  [
    [3471, 349],
    [3849, 380],
    [4259, 400],
    [4689, 380],
    [5099, 330],
    [5459, 410],
    [5899, 280],
    [6209, 400],
    [6639, 410],
  ],
  [
    [7079, 171],
    [7280, 99],
    [7409, 133],
    [7572, 116],
    [7718, 158],
    [7906, 219],
    [8155, 290],
    [8475, 320],
    [8825, 77],
    [8931, 97],
    [9059, 123],
    [9211, 113],
    [9354, 81],
    [9465, 250],
    [9745, 297],
  ],
  [
    [10073, 316],
    [10418, 370],
    [10818, 326],
    [11175, 340],
    [11545, 370],
    [11944, 307],
    [12282, 307],
    [12619, 335],
  ],
  [
    [12984, 359],
    [13373, 306],
    [13709, 141],
    [13880, 231],
    [14141, 256],
    [14426, 190],
    [14646, 119],
    [14796, 190],
    [15016, 276],
    [15321, 269],
    [15620, 400],
    [16050, 197],
    [16278, 245],
    [16553, 240],
    [16823, 221],
  ],
  [
    [17074, 420],
    [17524, 400],
    [17954, 221],
    [18205, 380],
    [18615, 290],
    [18935, 266],
    [19231, 330],
    [19591, 360],
    [19981, 410],
  ],
  [
    [20421, 242],
    [20693, 240],
    [20963, 161],
    [21154, 219],
    [21403, 160],
    [21593, 305],
    [21928, 300],
    [22258, 350],
  ],
  [
    [22638, 247],
    [22915, 249],
    [23194, 242],
    [23465, 185],
    [23680, 227],
    [23937, 288],
    [24254, 233],
    [24517, 188],
    [24735, 213],
    [24978, 287],
    [25295, 162],
    [25487, 225],
    [25742, 267],
    [26040, 299],
    [26369, 250],
    [26649, 225],
    [26904, 239],
    [27173, 461],
  ],
  [
    [27664, 234],
    [27928, 226],
    [28184, 237],
    [28451, 266],
    [28746, 229],
    [29005, 216],
    [29251, 269],
    [29550, 163],
    [29744, 190],
    [29964, 114],
    [30108, 82],
    [30220, 177],
    [30427, 199],
    [30656, 227],
    [30913, 255],
    [31198, 260],
    [31487, 260],
    [31777, 230],
    [32037, 260],
    [32327, 331],
  ],
];
// Source banks, pitch, cadence and warmth. Variants of the same character
// keep their identity even over the speaking tube and the old recorder.
const voices = {
  Nica: [[0, 0, 8], 0.95, 1, 6700],
  Cida: [[7, 7, 8], 0.87, 1.08, 4550],
  Alhozé: [[2], 1.09, 0.88, 7300],
  "Sir Cascudo": [[4, 4, 3], 0.79, 1.02, 4800],
  Sargento: [[6, 6, 4], 1.02, 0.93, 4500],
  "Dona Salmoura": [[8], 1.13, 0.91, 6000],
  "Duquesa da Pressão": [[0, 4], 0.82, 1.07, 3400],
  Patinador: [[2, 7], 0.84, 0.93, 5150],
  "Doutor Carimbo": [[4, 6], 1.15, 0.9, 5400],
  "Mordomo Réchaud": [[1, 7], 1.18, 1.1, 3700],
  "Chef Mil-Folhas": [[5, 5, 1], 1.1, 1.12, 3800],
};
function voiceFor(who) {
  if (who.startsWith("Cida, pelo")) return voices.Cida;
  if (who === "Chef, na gravação") return voices["Chef Mil-Folhas"];
  return voices[who];
}
let chatterBuffer, reading, loadingVoice;
const liveBites = new Map();
function loadVoice() {
  if (!ac || loadingVoice || chatterBuffer) return;
  loadingVoice = fetch(asset("chatter.mp3"))
    .then((r) => r.arrayBuffer())
    .then((data) => ac.decodeAudioData(data))
    .then((decoded) => (chatterBuffer = decoded))
    .catch(() => {
      loadingVoice = null;
    });
}
function hush() {
  if (!ac) return;
  const t = ac.currentTime;
  for (const [source, level] of liveBites) {
    level.gain.cancelScheduledValues(t);
    level.gain.setTargetAtTime(0, t, 0.006);
    source.stop(t + 0.025);
  }
  liveBites.clear();
}
function mouthSound(r, word, span, random, delay = 0) {
  if (!chatterBuffer || !opt.voice || !r.voice || ac.state !== "running")
    return;
  const [banks, pitch, , cutoff] = r.voice;
  const bank = banks[Math.floor(random() * banks.length)];
  let id = Math.floor(random() * bites[bank].length);
  if (r.lastBank === bank && r.lastId === id)
    id = (id + 1) % bites[bank].length;
  r.lastBank = bank;
  r.lastId = id;
  const [start, length] = bites[bank][id];
  const source = ac.createBufferSource(),
    level = ac.createGain(),
    tone = ac.createBiquadFilter();
  const t = ac.currentTime + delay;
  const q = word.endsWith("?"),
    ex = word.endsWith("!"),
    fall = /[.…]$/.test(word);
  const rate =
    pitch *
    (0.94 + random() * 0.12) *
    (1 + 0.055 * Math.sin(r.index * 1.8)) *
    (ex ? 1.12 : 1);
  const duration = Math.min((length / 1000 / rate) * 0.96, span * 0.001);
  source.buffer = chatterBuffer;
  source.playbackRate.setValueAtTime(rate, t);
  source.playbackRate.linearRampToValueAtTime(
    rate * (q ? 1.23 : fall ? 0.83 : ex ? 1.04 : 0.95 + random() * 0.105),
    t + duration,
  );
  tone.type = "lowpass";
  tone.frequency.value = r.filtered ? 1750 : cutoff;
  const gain =
    opt.voice * 0.009 * (0.84 + 0.16 * random()) * (span < 185 ? 0.78 : 1);
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(gain, t + 0.009);
  level.gain.setValueAtTime(gain, t + duration * 0.69);
  level.gain.linearRampToValueAtTime(0, t + duration);
  source.connect(tone).connect(level).connect(ac.destination);
  liveBites.set(source, level);
  source.onended = () => liveBites.delete(source);
  source.start(t, start * 0.001, length * 0.001);
  source.stop(t + duration + 0.003);
  // A long word gets a second syllable when the first sound is short.
  if (!delay && span >= 265 && span - duration * 1000 > 101) {
    const offset = Math.max(0, duration - 0.012);
    mouthSound(r, word, span - offset * 1000, random, offset);
  }
}
function beginReading(guide = null) {
  const [, who, line] = guide
    ? ["", "Nica", guide.textContent]
    : script[g.seq][g.line];
  let seed = Array.from(who + line).reduce(
    (a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0,
    23,
  );
  reading = {
    index: 0,
    wait: 60,
    voice: voiceFor(who),
    filtered: /tubo|gravação/.test(who),
    guide,
    words: [...(guide || ui).querySelectorAll(guide ? "span" : ".phrase span")],
    random: () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  };
  if (!guide)
    ui.querySelector(".phrase").addEventListener("click", finishReading);
  loadVoice();
}
function finishReading() {
  if (!reading || reading.done) return false;
  hush();
  for (const word of reading.words) word.classList.add("said");
  reading.done = true;
  reading.wait = 1150;
  const b = ui.querySelector(".nextLine");
  if (b) b.textContent = "Avançar ›";
  return true;
}
function toggleAuto() {
  autoRead = !autoRead;
  const b = ui.querySelector(".autoRead");
  if (b) b.textContent = autoRead ? "Parar" : "Auto";
  if (reading?.done) reading.wait = 950;
}
function readingTick(dt) {
  const r = reading;
  if (
    !r ||
    (modal && !r.guide) ||
    document.hidden ||
    (!r.guide && mode !== "story") ||
    (r.done && !autoRead)
  )
    return;
  if (
    r.guide &&
    !chatterBuffer &&
    opt.voice &&
    (r.loading = (r.loading || 0) + dt) < 1.5
  )
    return;
  r.wait -= dt * 1000;
  if (r.wait > 0) return;
  if (r.done) {
    if (autoRead && script[g.seq][g.line][4] !== "choice") advance();
    return;
  }
  if (r.index === r.words.length) {
    finishReading();
    return;
  }
  const token = r.words[r.index++],
    word = token.textContent;
  token.classList.add("said");
  const size = word.replace(/[^\p{L}\p{N}]/gu, "").length;
  const span = (148 + Math.min(size, 11) * 32) * (r.voice?.[2] || 1);
  const pause = /[!?…]$/.test(word)
    ? 320
    : /[.]$/.test(word)
      ? 265
      : /[,;:]$/.test(word)
        ? 160
        : 0;
  r.wait += span + pause;
  if (!quiet.matches)
    token.animate(
      [
        { opacity: 0.25, color: "#ffd062" },
        { opacity: 1, color: r.guide ? "#39182a" : "#fff3cd" },
      ],
      Math.min(185, span),
    );
  if (r.index === r.words.length) {
    const button = ui.querySelector(".nextLine");
    if (button) {
      button.textContent = "Avançar ›";
      r.done = true;
      r.wait += 900;
    }
  }
  if (!r.voice || !size) return;
  mouthSound(r, word, span, r.random);
  if (!quiet.matches) {
    const portrait = r.guide ? $("#mentor img") : ui.querySelector(".speaker");
    if (portrait)
      portrait.animate(
        [
          { transform: "none" },
          {
            transform:
              "translateY(-.65cqh) rotate(" +
              (r.index % 2 ? 0.48 : -0.48) +
              "deg)",
            offset: 0.36,
          },
          { transform: "none" },
        ],
        { duration: Math.min(315, span), easing: "ease-in-out" },
      );
    ui.querySelector(".words h2")?.animate(
      [{ filter: "brightness(1.16)" }, { filter: "brightness(1)" }],
      span,
    );
  }
}
