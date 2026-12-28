// Runs the Django project in a background thread, so the page stays responsive.
const V = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
const tell = m => postMessage(m);
let py, engine, queue = Promise.resolve();

async function boot() {
  tell({ step: 'Downloading Python', at: 10 });
  const site = fetch('site.json').then(r => { if (!r.ok) throw Error('site.json ' + r.status); return r.json(); });
  importScripts(V + 'pyodide.js');
  py = await loadPyodide({ indexURL: V });
  tell({ step: 'Downloading the database and image libraries', at: 40 });
  await py.loadPackage(['sqlite3', 'tzdata', 'typing-extensions', 'pillow'], { messageCallback() {} });
  tell({ step: 'Unpacking the site', at: 60 });
  py.globals.set('bundle', JSON.stringify(await site));
  py.runPython(`
import json, os, sqlite3, sys
d = json.loads(bundle); del bundle
for k, v in d["files"].items():
    os.makedirs(os.path.dirname("/app/" + k), exist_ok=True)
    with open("/app/" + k, "w", encoding="utf-8") as f: f.write(v)
db = sqlite3.connect("/app/site/db.sqlite3"); db.executescript(d["sql"]); db.commit(); db.close(); del d
os.makedirs("/app/site/media/course_materials", exist_ok=True)
with open("/app/site/media/course_materials/week-1-notes.txt", "w") as f:
    f.write("Week 1: how Django handles a request\\n\\n1. The URL is matched in urls.py\\n2. The view runs and talks to the models\\n3. A template turns the result into a page\\n")
sys.path[:0] = ["/app/site", "/app/packages"]; os.chdir("/app/site")`);
  tell({ step: 'Starting Django', at: 75 });
  await new Promise(r => setTimeout(r));
  engine = py.pyimport('engine');
  tell({ booted: true });
}
const emit = (id, event, data) => tell({ ws: id, event, data });
const jobs = {
  async page(m) {
    const f = py.toPy(m.fields || null), g = py.toPy(m.files || null);
    const r = engine.request(m.win, m.method || 'GET', m.url, f, g);
    tell({ page: m.win, n: m.n, ...r.toJs({ dict_converter: Object.fromEntries }) });
  },
  async login(m) {
    const r = engine.sign_in(m.win, m.user);
    tell({ page: m.win, n: m.n, ...r.toJs({ dict_converter: Object.fromEntries }) });
  },
  open: m => engine.ws_open(m.win, m.id, m.url, emit),
  send: m => engine.ws_send(m.id, m.text),
  close: m => engine.ws_close(m.id)
};
const ready = boot().catch(e => { tell({ failed: String(e && e.message || e) }); throw e; });
onmessage = e => { queue = queue.then(() => ready).then(() => jobs[e.data.do](e.data)).catch(x => tell({ page: e.data.win, n: e.data.n, error: String(x) })); };
