{
const $ = i => document.getElementById(i); let model;
const bytes = s => Int8Array.from(atob(s), c => c.charCodeAt(0));
const load = async () => {
  const r = await fetch('model.json'); if (!r.ok) throw Error(r.status); const m = await r.json();
  model = { index: new Map(m.words.map((w, i) => [w, i]).filter(x => x[0])), L: m.layers.map(l => ({ d: bytes(l.data), s: l.scale })) };
  $('state').textContent = ''; run();
};
// Each word switches on one of 10,000 inputs, then two layers of 128 units and one output.
const score = ids => {
  const [W1, b1, W2, b2, W3, b3] = model.L, h1 = new Float32Array(128), h2 = new Float32Array(128); let o = b3.d[0] * b3.s;
  for (let j = 0; j < 128; j++) { let v = b1.d[j] * b1.s; for (const i of ids) v += W1.d[i * 128 + j] * W1.s; h1[j] = Math.max(0, v); }
  for (let j = 0; j < 128; j++) { let v = b2.d[j] * b2.s; for (let i = 0; i < 128; i++) v += h1[i] * W2.d[i * 128 + j] * W2.s; h2[j] = Math.max(0, v); }
  for (let i = 0; i < 128; i++) o += h2[i] * W3.d[i] * W3.s; return 1 / (1 + Math.exp(-o));
};
const run = () => {
  if (!model) return; const text = $('text').value, words = text.match(/[\p{L}\p{N}']+|[^\p{L}\p{N}']+/gu) || [], ids = new Set([1]);
  const at = words.map(w => { const k = /[\p{L}\p{N}]/u.test(w) ? model.index.get(w.toLowerCase().replace(/^'+|'+$/g, '')) : undefined; if (k !== undefined) ids.add(k); else if (/[\p{L}\p{N}]/u.test(w)) ids.add(2); return k; });
  const known = new Set(at.filter(x => x !== undefined)), p = score(ids), out = $('marked'); out.replaceChildren();
  if (!known.size) { $('verdict').textContent = 'Write a few English words'; $('meter').style.setProperty('--p', .5); $('sure').textContent = ''; return; }
  $('verdict').textContent = p > .5 ? 'Good review' : 'Bad review'; $('verdict').className = p > .5 ? 'pos' : 'neg'; $('meter').style.setProperty('--p', p); $('sure').textContent = `${Math.round((p > .5 ? p : 1 - p) * 100)}% sure`;
  // A word's pull is how much the score moves when it is taken out.
  const logit = x => Math.log(Math.max(1e-6, x) / Math.max(1e-6, 1 - x)), base = logit(p), pull = new Map(); for (const k of known) { const s = new Set(ids); s.delete(k); pull.set(k, base - logit(score(s))); }
  const top = Math.max(.4, ...[...pull.values()].map(Math.abs));
  words.forEach((w, i) => { const v = pull.get(at[i]); if (v === undefined || Math.abs(v) < top * .12) { out.append(w); return; } const m = document.createElement('mark'); m.className = v > 0 ? 'pos' : 'neg'; m.style.setProperty('--a', Math.round(20 + 65 * Math.abs(v) / top) + '%'); m.textContent = w; out.append(m); });
};
const samples = ['A wonderful film. The acting is superb, the story moved me, and I would happily watch it again.', 'What a waste of two hours. The plot is boring, the jokes are awful and the ending makes no sense.', 'The effects are great and the cast is excellent, but the script is dull and the last hour drags badly.', 'I expected this to be terrible and boring. It was not terrible, and it was never boring.'];
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { $('text').value = samples[b.dataset.s]; run(); });
let t; $('text').oninput = () => { clearTimeout(t); t = setTimeout(run, 120); };
$('text').value = samples[2]; load().catch(() => $('state').textContent = 'The model couldn’t be loaded. Reload the page to try again.');
}
