{
const $ = i => document.getElementById(i), wins = {}, socks = {};
let worker, booted = false, n = 0;

const people = { student4: 'student', Sarah1: 'teacher', admin: 'admin' };
const makeWin = id => {
  const el = $('win-' + id), w = wins[id] = { id, el, hist: [], view: el.querySelector('.view'), addr: el.querySelector('.addr'), n: 0 };
  el.querySelector('.back').onclick = () => { if (w.hist.length > 1) { w.hist.pop(); go(w, { url: w.hist.at(-1) }, true); } };
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(w, { url: b.dataset.go }));
  el.querySelectorAll('[data-as]').forEach(b => b.onclick = () => as(w, b.dataset.as));
  return w;
};
const busy = (w, on) => w.el.classList.toggle('busy', on);
const go = (w, m, back) => { if (!booted) return; w.n = ++n; w.isBack = back; busy(w, true); worker.postMessage({ do: 'page', win: w.id, n: w.n, ...m }); };
const as = (w, user, then) => { if (!booted) return; w.n = ++n; w.hist = []; w.then = then; busy(w, true); worker.postMessage({ do: 'login', win: w.id, n: w.n, user }); };

// The next page loads in a hidden frame, then takes the old one's place, so nothing flashes.
const show = (w, m) => {
  const f = document.createElement('iframe');
  f.title = 'eLearning site'; f.className = 'next'; f.src = 'frame.html'; f.page = m; f.win = w;
  w.view.querySelectorAll('.next').forEach(x => x.remove());
  w.view.append(f);
};
const file = (w, m) => {
  const bytes = Uint8Array.from(atob(m.b64), c => c.charCodeAt(0)), d = $('file');
  $('file-name').textContent = m.file; $('file-size').textContent = `The site sent this file (${bytes.length.toLocaleString()} bytes).`;
  const body = $('file-body'); body.replaceChildren();
  if (m.type.startsWith('image/')) { const i = new Image(); i.src = `data:${m.type};base64,${m.b64}`; i.alt = m.file; body.append(i); }
  else { const p = document.createElement('pre'); p.textContent = /text|json/.test(m.type) ? new TextDecoder().decode(bytes).slice(0, 20000) : 'This file type can’t be previewed here.'; body.append(p); }
  d.showModal();
};
$('file-close').onclick = () => $('file').close();

addEventListener('message', e => {
  const f = [...document.querySelectorAll('.view iframe')].find(x => x.contentWindow === e.source);
  if (!f) return;
  const w = f.win, m = e.data;
  if (m.ready && f.page) { f.contentWindow.postMessage({ html: f.page.html, url: f.page.url }, '*'); f.page = null; }
  else if (m.shown) {
    if (!f.classList.contains('next')) return;
    w.view.querySelectorAll('iframe').forEach(x => { if (x !== f) { for (const k in socks) if (socks[k] === x) { worker.postMessage({ do: 'close', id: k }); delete socks[k]; } x.remove(); } });
    f.classList.remove('next'); busy(w, false);
  }
  else if (m.do === 'page') go(w, { method: m.method, url: m.url, fields: m.fields, files: m.files });
  else if (m.do === 'open') { socks[m.id] = f; worker.postMessage({ do: 'open', win: w.id, id: m.id, url: m.url }); }
  else if (m.do === 'send' || m.do === 'close') worker.postMessage({ do: m.do, id: m.id, text: m.text });
});

const fromWorker = ({ data: m }) => {
  if (m.step) { $('step').textContent = m.step; $('bar').value = m.at; }
  else if (m.failed) { $('step').textContent = 'This browser couldn’t start the site: ' + m.failed; $('bar').hidden = true; $('retry').hidden = false; }
  else if (m.booted) { booted = true; $('step').textContent = 'Signing in'; $('bar').value = 95; as(wins.a, 'student4'); }
  else if (m.ws) socks[m.ws]?.contentWindow?.postMessage({ ws: m.ws, event: m.event, data: m.data }, '*');
  else if (m.page) {
    const w = wins[m.page]; if (!w || m.n !== w.n) return;
    if (m.error) { busy(w, false); console.error(m.error); return; }
    if (m.file) { busy(w, false); file(w, m); return; }
    if (!w.isBack && w.hist.at(-1) !== m.url) w.hist.push(m.url);
    w.isBack = false; w.addr.textContent = 'elearning' + m.url; show(w, m);
    $('boot').hidden = true; document.body.classList.add('on');
    if (w.then) { const u = w.then; w.then = null; go(w, { url: u }); }
  }
};
const start = () => {
  $('start').hidden = true; $('progress').hidden = false; $('retry').hidden = true; $('bar').hidden = false;
  worker?.terminate(); worker = new Worker('worker.js'); worker.onmessage = fromWorker;
  worker.onerror = e => fromWorker({ data: { failed: e.message || 'the background worker was blocked' } });
};
makeWin('a'); makeWin('b');
$('start').onclick = $('retry').onclick = start;
$('chat').onclick = () => {
  $('windows').classList.add('two'); $('win-b').hidden = false; $('one').hidden = false;
  as(wins.a, 'student4', '/chat/Sarah1/'); as(wins.b, 'Sarah1', '/chat/student4/');
  $('windows').scrollIntoView({ block: 'nearest' });
};
$('one').onclick = () => { $('windows').classList.remove('two'); $('win-b').hidden = true; $('one').hidden = true; };
}
