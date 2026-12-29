// The page of the owner, owner.html. The key is only kept in the field of the page; the server checks it every time.
const $ = s => document.querySelector(s), note = $('#note'), table = $('table'), input = $('input'), cell = x => { const d = document.createElement('td'); d.append(x); return d; };
async function go(gone) {
  note.textContent = '...'; const r = await fetch('./api/owner', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ owner: input.value, gone }) }).catch(() => null), d = await r?.json().catch(() => null);
  if (!r?.ok) { note.textContent = r?.status === 403 ? 'Wrong key' : r?.status === 429 ? 'Too many tries today' : r?.status === 503 ? 'The server is not set up yet' : 'The server cannot be reached'; return; }
  note.textContent = `${d.list.length} results`; table.replaceChildren(...d.list.map(q => { const b = document.createElement('button'), tr = document.createElement('tr'); b.type = 'button'; b.textContent = 'Delete player'; b.onclick = () => { if (confirm(`Delete every result of "${q.name}"? This cannot be undone.`)) go(q.id); }; tr.append(...[q.name, q.board, q.kind, `${q.time.toFixed(1)} s`, `${q.score} points`, new Date(q.at).toLocaleString(), b].map(cell)); return tr; }));
}
$('form').onsubmit = e => { e.preventDefault(); go(); };
