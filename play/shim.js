// Lets the page around a sketch press keys for it (used by the on-screen buttons).
addEventListener('message', e => {
  if (e.source !== parent || !e.data.key) return;
  const { key, code, type } = e.data, ev = new KeyboardEvent(type, { key, bubbles: true });
  Object.defineProperty(ev, 'keyCode', { value: code }); Object.defineProperty(ev, 'which', { value: code });
  dispatchEvent(ev);
});
addEventListener('keydown', e => { if ([32, 37, 38, 39, 40].includes(e.keyCode) && !/INPUT|SELECT/.test(e.target.tagName)) e.preventDefault(); });
