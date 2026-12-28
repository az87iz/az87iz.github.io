// Scales a fixed-size sketch to the page and wires up its on-screen keys.
{
const box = document.querySelector('.sketch'), f = box.querySelector('iframe'), [w, h, min] = box.dataset.size.split(' ').map(Number);
const fit = () => { const k = Math.max(min || 0, Math.min(1.25, box.clientWidth / w)); f.style.width = w + 'px'; f.style.height = h + 'px'; f.style.transform = `scale(${k})`; box.firstElementChild.style.width = w * k + 'px'; box.style.height = box.firstElementChild.style.height = h * k + 'px'; };
new ResizeObserver(fit).observe(box); fit();
const send = (b, type) => f.contentWindow.postMessage({ key: b.dataset.key, code: +b.dataset.code, type }, '*');
document.querySelectorAll('[data-key]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); send(b, 'keydown'); }; b.onpointerup = b.onpointercancel = () => send(b, 'keyup'); b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); send(b, 'keydown'); setTimeout(() => send(b, 'keyup'), 120); } }; b.oncontextmenu = e => e.preventDefault(); });
f.addEventListener('load', () => f.focus({ preventScroll: true }));
}
