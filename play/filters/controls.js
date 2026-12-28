{
const w = m => document.querySelector('.sketch iframe').contentWindow.postMessage(m, '*');
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => w({ [b.dataset.m]: 1 }));
document.getElementById('photo').onchange = e => { if (e.target.files[0]) w({ file: e.target.files[0] }); e.target.value = ''; };
document.getElementById('effect').onchange = e => w({ effect: +e.target.value });
}
