{
const $ = (s, e = document) => e.querySelector(s), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const AC = window.AudioContext || window.webkitAudioContext, RATE = 44100;
let ac, out, impulse;

// JUCE's reverb is Freeverb. This feeds a single click through the same filters, with the app's
// settings (room 0.5, damping 0.5), and the result is used as the reverb's impulse response.
const makeImpulse = ctx => {
  const len = Math.round(ctx.sampleRate * 2.4), buf = ctx.createBuffer(2, len, ctx.sampleRate), k = ctx.sampleRate / 44100;
  for (let ch = 0; ch < 2; ch++) {
    const o = buf.getChannelData(ch), sp = ch * 23;
    for (const t of [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617]) {
      const d = new Float32Array(Math.floor((t + sp) * k)); let i = 0, last = 0;
      for (let n = 0; n < len; n++) { const y = d[i]; last = y * .8 + last * .2; d[i] = (n ? 0 : .015) + last * .84; if (++i === d.length) i = 0; o[n] += y; }
    }
    for (const t of [556, 441, 341, 225]) {
      const d = new Float32Array(Math.floor((t + sp) * k)); let i = 0;
      for (let n = 0; n < len; n++) { const b = d[i], x = o[n]; d[i] = x + b * .5; o[n] = b - x; if (++i === d.length) i = 0; }
    }
  }
  return buf;
};
const audio = () => {
  if (!ac) {
    ac = new AC(); impulse = makeImpulse(ac);
    out = ac.createDynamicsCompressor(); out.threshold.value = -3; out.ratio.value = 20; out.attack.value = .002; out.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
};

// Demo tracks, written in code so there is something to mix straight away.
const f = n => 440 * 2 ** ((n - 69) / 12);
const compose = async ({ bpm, bars, chords, bass, kick, hat, clap, lead, wave }) => {
  const beat = 60 / bpm, dur = bars * 4 * beat, c = new OfflineAudioContext(2, Math.ceil(dur * RATE), RATE);
  const noise = c.createBuffer(1, RATE, RATE), nd = noise.getChannelData(0); let seed = 7; for (let i = 0; i < RATE; i++) { seed = seed * 16807 % 2147483647; nd[i] = seed / 1073741824 - 1; }
  const tone = (t, n, len, vol, type, cut, pan = 0) => {
    const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(), p = c.createStereoPanner();
    o.type = type; o.frequency.value = f(n); l.frequency.value = cut; p.pan.value = pan;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setTargetAtTime(0, t + len * .6, len * .22);
    o.connect(l).connect(g).connect(p).connect(c.destination); o.start(t); o.stop(Math.min(dur, t + len * 2));
  };
  const hit = (t, len, vol, freq, q) => { const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = noise; l.type = 'bandpass'; l.frequency.value = freq; l.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(l).connect(g).connect(c.destination); s.start(t, .1, len); };
  const thump = t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + .13); g.gain.setValueAtTime(.75, t); g.gain.exponentialRampToValueAtTime(.001, t + .32); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .34); };
  for (let b = 0; b < bars; b++) {
    const t0 = b * 4 * beat, ch = chords[Math.floor(b / 2) % chords.length], full = b >= 2 && !(b >= bars / 2 && b < bars / 2 + 2);
    if (full) { kick.forEach(s => thump(t0 + s * beat / 4)); clap.forEach(s => hit(t0 + s * beat / 4, .16, .34, 1700, .8)); }
    if (b >= 1) hat.forEach(s => hit(t0 + s * beat / 4, .05, .16, 8500, 1.2));
    bass.forEach(([s, up, l]) => b >= 2 && tone(t0 + s * beat / 4, ch[0] - 24 + up, l * beat / 4, .3, 'triangle', 700));
    ch.forEach((n, i) => (b % 2 ? [6, 12] : [0, 8]).forEach(s => tone(t0 + s * beat / 4, n, beat * 1.3, .055, wave, 1500, (i - 1) * .4)));
    if (full) lead.forEach(([s, i, l]) => tone(t0 + s * beat / 4, ch[i % ch.length] + 12, l * beat / 4, .06, 'square', 2400, .25));
  }
  return c.startRendering();
};
const four = [0, 4, 8, 12];
const demos = [
  { name: 'night_shift.wav', make: { bpm: 122, bars: 16, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bass: [[2, 0, 2], [6, 0, 2], [10, 12, 2], [14, 0, 2]], kick: four, hat: [2, 6, 10, 14], clap: [4, 12], lead: [[0, 0, 2], [3, 1, 2], [6, 2, 3], [11, 1, 2]], wave: 'sawtooth' } },
  { name: 'last_red.wav', make: { bpm: 96, bars: 12, chords: [[50, 53, 57], [55, 58, 62], [48, 52, 55]], bass: [[0, 0, 3], [7, 0, 2], [10, 7, 3]], kick: [0, 7, 10], hat: [0, 2, 4, 6, 8, 10, 12, 14], clap: [4, 12], lead: [[2, 2, 4], [9, 1, 4]], wave: 'triangle' } },
  { name: 'corniche_drive.wav', make: { bpm: 122, bars: 16, chords: [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], bass: [[0, 0, 2], [4, 0, 1], [6, 12, 2], [8, 0, 2], [14, 7, 2]], kick: four, hat: [0, 2, 3, 6, 8, 10, 11, 14], clap: [4, 12], lead: [[4, 2, 1], [7, 1, 1], [10, 0, 3]], wave: 'sawtooth' } },
  { name: 'just_drums.wav', make: { bpm: 122, bars: 8, chords: [[57]], bass: [], kick: [0, 4, 8, 11, 12], hat: [0, 1, 2, 4, 6, 7, 8, 10, 12, 14, 15], clap: [4, 12], lead: [], wave: 'sine' } }
];

const slider = (el, { min = 0, max = 1, value, set, abs, digits = 7 }) => {
  let v = value, from;
  const put = (x, quiet) => { v = clamp(x, min, max); el.style.setProperty('--v', (v - min) / (max - min)); el.setAttribute('aria-valuenow', v.toFixed(2)); const b = $('output', el); if (b) b.textContent = v.toFixed(digits); if (!quiet) set(v); };
  el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
  const move = e => { if (abs) put(min + abs(e, el) * (max - min)); else put(from.v + ((from.y - e.clientY) + (e.clientX - from.x)) / 160 * (max - min)); };
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); from = { x: e.clientX, y: e.clientY, v }; el.dataset.held = 1; if (abs) move(e); };
  el.onpointermove = e => { if (from) move(e); };
  el.onpointerup = el.onpointercancel = () => { from = null; delete el.dataset.held; };
  el.onkeydown = e => { const s = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); put(v + s * (max - min) / 40); } };
  put(value, true); return { put, get: () => v };
};

class Deck {
  constructor(el, no) {
    Object.assign(this, { el, no, buffer: null, playing: false, pos: 0, speed: 1, gain: 1, loop: false, muted: false, reverb: false, wet: .5 });
    el.innerHTML = `<canvas aria-label="Waveform of deck ${no}"></canvas>
      <div class="posrow"><output>0.0000000</output><div class="pos" aria-label="Position"><i></i><b></b></div></div><p>Position</p>
      <div class="knobs"><div><div class="knob vol" aria-label="Volume"><svg viewBox="0 0 80 80"><path d="M17 65a34 34 0 1 1 46 0"/></svg><i></i><output></output></div><p>Volume</p></div>
      <div><div class="speed" aria-label="Speed"><i></i><output></output></div><p>Speed</p></div>
      <div><div class="knob rev" aria-label="Reverb amount"><svg viewBox="0 0 80 80"><path d="M17 65a34 34 0 1 1 46 0"/></svg><i></i><output></output></div><p>Reverb</p></div>
      <div class="two"><button data-b="loop" aria-pressed="false">LOOP</button><button data-b="mute" aria-pressed="false">MUTE</button></div></div>
      <div class="main"><button data-b="play">PLAY</button><button data-b="pause">PAUSE</button><button data-b="reverb" aria-pressed="false">REVERB</button></div>
      <button data-b="replay">REPLAY</button>`;
    this.cv = $('canvas', el); this.posOut = $('.posrow output', el);
    this.vol = slider($('.vol', el), { value: 1, set: v => { this.gain = v; this.level(); } , digits: 4 });
    slider($('.speed', el), { max: 2, value: 1, set: v => { this.mark(); this.speed = v; if (this.src) this.src.playbackRate.value = v; }, abs: (e, x) => { const r = x.getBoundingClientRect(); return 1 - (e.clientY - r.top) / r.height; } });
    slider($('.rev', el), { value: .5, set: v => { this.wet = v; this.mix(); }, digits: 4 });
    this.posEl = $('.pos', el);
    this.posCtl = slider(this.posEl, { value: 0, set: v => this.seek(v), abs: (e, x) => { const r = x.getBoundingClientRect(); return (e.clientX - r.left) / r.width; } });
    const on = (b, v) => { const x = $(`[data-b=${b}]`, el); x.setAttribute('aria-pressed', v); };
    const act = {
      play: () => this.play(), pause: () => this.pause(), replay: () => { this.seek(0); this.play(); },
      loop: () => { this.loop = !this.loop; on('loop', this.loop); if (this.loop && this.ended) { this.seek(0); this.play(); } },
      mute: () => { this.muted = !this.muted; on('mute', this.muted); if (!this.muted) this.vol.put(1); this.level(); },
      reverb: () => { this.reverb = !this.reverb; on('reverb', this.reverb); this.mix(); }
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) act[b.dataset.b](); });
    el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('drop'); });
    el.addEventListener('dragleave', () => el.classList.remove('drop'));
    el.addEventListener('drop', async e => { e.preventDefault(); el.classList.remove('drop'); const x = e.dataTransfer.files[0]; if (x) { const t = await addFile(x); if (t) this.load(t); } });
    new ResizeObserver(() => this.draw(true)).observe(this.cv);
  }
  wire() {
    if (this.amp) return; const c = audio();
    this.amp = c.createGain(); this.dry = c.createGain(); this.wetG = c.createGain(); this.conv = c.createConvolver(); this.conv.normalize = false; this.conv.buffer = impulse;
    this.mono = c.createGain(); this.mono.channelCount = 1; this.mono.channelCountMode = 'explicit'; this.mono.gain.value = 2;
    this.amp.connect(this.dry).connect(out); this.amp.connect(this.mono).connect(this.conv).connect(this.wetG).connect(out); this.level(); this.mix();
  }
  level() { if (this.amp) this.amp.gain.setTargetAtTime(this.muted ? 0 : this.gain, ac.currentTime, .008); }
  mix() { if (this.amp) { this.dry.gain.setTargetAtTime(this.reverb ? .8 : 1, ac.currentTime, .01); this.wetG.gain.setTargetAtTime(this.reverb ? this.wet * 3 : 0, ac.currentTime, .01); } }
  mark() { if (this.playing) { const n = ac.currentTime; this.pos += (n - this.at) * this.speed; this.at = n; } return this.pos; }
  async load(t) {
    audio(); this.el.classList.add('loading'); say(`Loading ${t.name}…`); let b;
    try { b = await t.buffer(); } catch { say(`${t.name} couldn’t be read as audio.`); }
    this.el.classList.remove('loading'); if (!b) return;
    this.stop(); this.buffer = b; this.pos = 0; this.ended = false; this.peaks = null; this.draw(true); say(`${t.name} is on deck ${this.no}. Press PLAY.`);
  }
  start() {
    const s = this.src = ac.createBufferSource(); s.buffer = this.buffer; s.playbackRate.value = this.speed; s.connect(this.amp); s.start(0, clamp(this.pos, 0, this.buffer.duration)); this.at = ac.currentTime; this.playing = true; this.ended = false;
    s.onended = () => { if (this.src !== s) return; this.playing = false; this.src = null; this.pos = this.buffer.duration; this.ended = true; if (this.loop) { this.pos = 0; this.start(); } };
  }
  stop() { this.mark(); this.playing = false; if (this.src) { const s = this.src; this.src = null; s.onended = null; s.stop(); } }
  play() { if (!this.buffer) { say(`Load a track onto deck ${this.no} first.`); return; } audio(); this.wire(); if (this.ended) { say(`Deck ${this.no} has finished. Press REPLAY to start again.`); return; } if (!this.playing) this.start(); }
  pause() { this.stop(); }
  seek(v) { if (!this.buffer) return; const p = this.playing; this.stop(); this.pos = v * this.buffer.duration; this.ended = false; if (p) { audio(); this.start(); } }
  rel() { return this.buffer ? clamp(this.mark() / this.buffer.duration, 0, 1) : 0; }
  draw(force) {
    const c = this.cv, w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1), r = this.rel();
    if (!this.posEl.dataset.held) this.posCtl.put(r, true); this.posOut.textContent = r.toFixed(7);
    if (!w || (!force && r === this.last)) return; this.last = r;
    if (c.width !== w * d) c.width = w * d; if (c.height !== h * d) c.height = h * d;
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#323e44'; g.fillRect(0, 0, w, h);
    if (!this.buffer) { g.fillStyle = '#ffc0cb'; g.font = '20px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('File not loaded ...', w / 2, h / 2); return; }
    if (!this.peaks || this.peaks.length !== w) { const x = this.buffer.getChannelData(0), s = x.length / w; this.peaks = Array.from({ length: w }, (_, i) => { let a = 0, b = 0; const e = Math.floor((i + 1) * s), j = Math.max(1, Math.floor(s / 220)); for (let n = Math.floor(i * s); n < e; n += j) { if (x[n] < a) a = x[n]; if (x[n] > b) b = x[n]; } return [a, b]; }); }
    g.fillStyle = '#ffc0cb'; this.peaks.forEach(([a, b], i) => g.fillRect(i, h / 2 - b * h / 2, 1, Math.max(1, (b - a) * h / 2)));
    g.strokeStyle = '#90ee90'; g.lineWidth = 1.5; g.strokeRect(r * w, .75, w / 20, h - 1.5);
  }
}

// Playlist
const say = t => $('#status').textContent = t;
let tracks = [], picked = null, db;
const cache = new WeakMap();
const track = (name, get, id) => { const t = { name, id, async buffer() { if (!cache.has(t)) cache.set(t, get()); try { return await cache.get(t); } catch (e) { cache.delete(t); throw e; } } }; return t; };
const store = mode => new Promise((ok, no) => { if (db) return ok(db.transaction('t', mode).objectStore('t')); const r = indexedDB.open('dj-playlist', 1); r.onupgradeneeded = () => r.result.createObjectStore('t', { keyPath: 'id' }); r.onerror = no; r.onsuccess = () => { db = r.result; ok(db.transaction('t', mode).objectStore('t')); }; });
const decode = async blob => audio().decodeAudioData(await blob.arrayBuffer());
const fromFile = (blob, name, id) => track(name, () => decode(blob), id);
const addFile = async file => {
  if (!/^audio|^video/.test(file.type) && !/\.(mp3|wav|ogg|flac|m4a|aac)$/i.test(file.name)) { say('That isn’t an audio file.'); return; }
  const id = 'f' + Date.now() + Math.random(), t = fromFile(file, file.name, id); tracks.push(t); list(); say(`${file.name} added to the playlist.`);
  try { (await store('readwrite')).put({ id, name: file.name, blob: file }); } catch {}
  return t;
};
const list = () => {
  const q = $('#search').value.toLowerCase(), body = $('#tracks'); body.replaceChildren();
  for (const t of tracks.filter(t => t.name.replace(/\.[^.]+$/, '').toLowerCase().includes(q))) {
    const r = document.createElement('div'); r.className = 'tr' + (t === picked ? ' picked' : ''); const n = document.createElement('span'); n.textContent = t.name; r.append(n);
    const btn = (x, a, fn) => { const b = document.createElement('button'); b.textContent = x; b.setAttribute('aria-label', a); b.onclick = e => { e.stopPropagation(); fn(); }; r.append(b); };
    btn('Load 1', `Load ${t.name} on deck 1`, () => decks[0].load(t)); btn('Load 2', `Load ${t.name} on deck 2`, () => decks[1].load(t));
    btn('Delete', `Delete ${t.name}`, async () => { tracks = tracks.filter(x => x !== t); list(); if (t.id) try { (await store('readwrite')).delete(t.id); } catch {} });
    r.onclick = () => { picked = t; list(); }; body.append(r);
  }
  if (!body.children.length) { const p = document.createElement('p'); p.textContent = tracks.length ? 'No tracks match that search.' : 'The playlist is empty. Load a file to begin.'; body.append(p); }
};
const decks = [new Deck($('#d1'), 1), new Deck($('#d2'), 2)];
tracks = demos.map(d => track(d.name, () => compose(d.make)));
$('#search').oninput = list;
const by = s => () => { tracks.sort((a, b) => s * a.name.localeCompare(b.name)); list(); };
$('#az').onclick = by(1); $('#za').onclick = by(-1);
$('#load').onclick = () => $('#pick').click();
$('#pick').onchange = async e => { for (const x of e.target.files) await addFile(x); e.target.value = ''; };
$('#shuffle').onclick = () => { if (tracks.length) decks[Math.random() < .5 ? 0 : 1].load(tracks[Math.floor(Math.random() * tracks.length)]); };
store('readonly').then(s => { const r = s.getAll(); r.onsuccess = () => { r.result.forEach(x => tracks.push(fromFile(x.blob, x.name, x.id))); list(); }; }).catch(() => {});
list();
const tick = () => { decks.forEach(d => d.draw()); requestAnimationFrame(tick); }; tick();
window.djDecks = decks;
// Prepare the demo tracks quietly, one at a time, so loading them is quick.
(async () => { for (const t of tracks.slice(0, 4)) if (!t.id) await t.buffer().catch(() => {}); })();
}
