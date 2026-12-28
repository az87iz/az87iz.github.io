// The original reads a webcam. Here a picture stands in for the camera: a drawn scene, or a photo you choose.
let photo = null;
p5.prototype.createCapture = function () {
  const g = this.createGraphics(160, 120); g.pixelDensity(1); g.size = () => g; g.hide = () => g;
  const paint = () => {
    const c = g.drawingContext;
    if (photo) { const k = Math.max(160 / photo.width, 120 / photo.height), w = photo.width * k, h = photo.height * k; c.drawImage(photo, (160 - w) / 2, (120 - h) / 2, w, h); return; }
    const t = performance.now() / 1000, s = c.createLinearGradient(0, 0, 0, 80); s.addColorStop(0, '#2563b8'); s.addColorStop(1, '#ffb765'); c.fillStyle = s; c.fillRect(0, 0, 160, 120);
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(118, 38 + Math.sin(t / 2) * 6, 13, 0, 7); c.fill();
    [[8, 40, 16], [28, 26, 14], [46, 48, 18], [68, 18, 10], [82, 44, 20], [138, 34, 18]].forEach(([x, y, w], i) => { c.fillStyle = ['#273a5e', '#33507d', '#1f2f4d'][i % 3]; c.fillRect(x, y, w, 90 - y); c.fillStyle = '#ffe28a'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) if ((a * 7 + b * 5 + i) % 3) c.fillRect(x + 3 + a * 5, y + 5 + b * 9, 2, 4); });
    c.fillStyle = '#14787f'; c.fillRect(0, 88, 160, 32); c.fillStyle = '#ffffff50'; for (let i = 0; i < 7; i++) c.fillRect((i * 29 + t * 9) % 175 - 12, 94 + i % 4 * 6, 12, 1);
    c.fillStyle = '#c4161c'; const x = (t * 7) % 190 - 25; c.fillRect(x, 92, 24, 6); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 11, 90); c.lineTo(x + 11, 70); c.lineTo(x + 23, 90); c.fill();
  };
  paint(); setInterval(paint, 60); return g;
};
addEventListener('message', async e => {
  if (e.source !== parent) return; const m = e.data;
  if (m.file) { photo = await createImageBitmap(m.file, { imageOrientation: 'from-image' }); }
  if (m.scene) photo = null;
  if (m.effect !== undefined) currentFaceEffect = m.effect;
  if (m.mode) extensionsMode = !extensionsMode;
  if (m.colour) thresholdColored = !thresholdColored;
});
addEventListener('load', () => { drawHelperText = () => {}; frameRate(12); resizeCanvas(640, 1000); toggleButton.hide(); thresholdButton.hide(); [redSlider, greenSlider, blueSlider, hsvSlider, labSlider].forEach(s => s.position(s.x, s.y - 7)); });
