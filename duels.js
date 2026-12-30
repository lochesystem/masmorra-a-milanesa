// Keep only the current floor and the boss theme decoded. Buffer sources loop
// on the audio clock, independent of rendering, timers and device frame rate.
class DuelTrack {
  constructor(id) {
    this.id = id;
    this.paused = true;
    this.level = 0;
    this.offset = 0;
    this.serial = 0;
  }
  get volume() {
    return this.level;
  }
  set volume(v) {
    this.level = v;
    if (this.output) this.output.gain.setTargetAtTime(v, ac.currentTime, 0.016);
    if (this.fallback) this.fallback.volume = v;
  }
  prepare(index) {
    if (!ac) return;
    const file = "duel" + index + ".mp3";
    if (this.file === file) return;
    this.pause();
    this.fallback = null;
    this.file = file;
    this.offset = 0;
    const url = asset(file);
    this.buffer = fetch(url)
      .then((r) => {
        if (!r.ok) throw Error();
        return r.arrayBuffer();
      })
      .then((bytes) => ac.decodeAudioData(bytes))
      .catch(() => null);
  }
  async play() {
    if (!ac || !this.paused) return;
    this.prepare(this.id === 4 ? 9 : (region()?.chapter || 1) - 1);
    const token = ++this.serial;
    this.paused = false;
    const buffer = await this.buffer;
    if (this.paused || token !== this.serial) return;
    if (!buffer) {
      if (!this.fallback) {
        const a = (this.fallback = new Audio(asset(this.file)));
        a.loop = true;
        a.volume = this.level;
        a.onerror = () => {
          if (a === this.fallback && cur === this.id) music(1);
        };
      }
      return this.fallback.play();
    }
    if (!this.output) {
      this.output = ac.createGain();
      this.output.gain.value = 0;
      this.output.connect(ac.destination);
    }
    const voice = ac.createBufferSource();
    voice.buffer = buffer;
    voice.loop = true;
    voice.connect(this.output);
    this.voice = voice;
    syncHearing();
    this.output.gain.setValueAtTime(0, ac.currentTime);
    this.volume = this.level;
    this.startTime = ac.currentTime - this.offset;
    voice.start(0, this.offset);
  }
  pause() {
    this.serial++;
    this.paused = true;
    this.fallback?.pause();
    if (!this.voice) return;
    this.offset =
      (ac.currentTime - this.startTime) % this.voice.buffer.duration;
    this.voice.stop();
    this.voice.disconnect();
    this.voice = null;
  }
}
function warmDuel() {
  if (!ac || !g?.region || !opt.music) return;
  if (mode === "walk" || mode === "battle" || mode === "meal")
    tracks[2].prepare(region().chapter - 1);
  if (mode === "camp" || ((mode === "battle" || mode === "meal") && g.boss))
    tracks[4].prepare(9);
}
