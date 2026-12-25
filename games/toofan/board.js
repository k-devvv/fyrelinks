// Shared online leaderboard. Only runs where the page names a score service (data-scores on <body>); anywhere else the game keeps your own best rounds only.
const $ = s => document.querySelector(s), fmt = n => Math.round(n).toLocaleString('en-IN');
export function makeBoard(CARS) {
  const api = document.body.dataset.scores; if (!api) return null;
  let ticket = null, last = null, lists = null, view = 'today', sent = 0, name = ''; try { name = localStorage.getItem('tf-name') || ''; } catch { }
  const call = async (path, body) => { const r = await fetch(api + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), signal: AbortSignal.timeout(9000) }); const j = await r.json(); if (!r.ok) throw j.e || 'down'; return j; };
  const row = (r, i) => { const d = document.createElement('div'); d.className = name && r.n.toLowerCase() === name.toLowerCase() ? 'me' : ''; for (const t of [i + 1, r.n, CARS[r.c]?.n || '', fmt(r.s)]) { const s = document.createElement('span'); s.textContent = t; d.append(s); } return d; };
  const note = t => Object.assign(document.createElement('p'), { textContent: t });
  const draw = () => { const L = lists?.[view]; $('#net .bl').replaceChildren(...(!lists ? [note('The online board is not answering. Your own best rounds are still saved on this device.')] : L.length ? L.map(row) : [note('Nobody has posted a round yet. Be the first.')])); for (const b of document.querySelectorAll('#net .sw button')) b.classList.toggle('on', b.dataset.v === view); const t = lists?.today.length ? 'today' : 'all', M = lists?.[t] || []; $('#top').hidden = !M.length; $('#top h2').textContent = t === 'today' ? 'Best today, everyone' : 'Best ever, everyone'; $('#top .bl').replaceChildren(...M.slice(0, 5).map(row)); };
  const load = async () => { try { lists = await call(''); } catch { lists = null; } draw(); };
  const WHY = { name: 'Please pick another name: 2 to 14 letters, at least one letter, no phone numbers or bad words.', early: 'This round could not be checked, so it was not posted.', late: 'This round is too old to post.', used: 'This round is already posted.', ticket: 'This round could not be checked, so it was not posted.', score: 'This round could not be checked, so it was not posted.' };
  const msg = t => { $('#nmsg').textContent = t; }, form = open => { $('#nform').hidden = !open; $('#nas').hidden = open || !name; $('#nas span').textContent = name; };
  const post = async () => { if (!last || sent) return; const mine = last; msg('Posting your round...'); const t = await ticket; if (mine !== last) return; if (!t) { msg('The online board could not be reached, so this round was not posted.'); return; } sent = 1; try { const r = await call('/score', { t, name, ...mine }); if (mine !== last) return; lists = r; name = r.name; try { localStorage.setItem('tf-name', name); } catch { } form(false); msg(r.rank ? `You are number ${r.rank} today.` : 'Not in today\'s top 50 yet. Go closer!'); draw(); } catch (e) { if (mine !== last) return; sent = e === 'name' || !WHY[e] ? 0 : 1; if (e === 'name') { name = ''; form(true); } else $('#nagain').hidden = !!sent; msg(WHY[e] || 'The online board could not be reached. Your round is saved on this device.'); } };
  $('#nform').onsubmit = e => { e.preventDefault(); const v = $('#nname').value.trim(); if (!v) return; name = v; $('#nname').blur(); post(); };
  $('#nas button').onclick = () => { form(true); $('#nname').value = name; $('#nname').focus(); msg(sent ? 'The new name is used from your next round.' : ''); if (sent) $('#nform').onsubmit = keep; };
  const send = $('#nform').onsubmit, keep = e => { e.preventDefault(); const v = $('#nname').value.trim(); if (!v) return; name = v; try { localStorage.setItem('tf-name', v); } catch { } form(false); msg('Your next round will use this name.'); draw(); };
  $('#nagain').onclick = () => { $('#nagain').hidden = true; post(); }; for (const b of document.querySelectorAll('#net .sw button')) b.onclick = () => { view = b.dataset.v; draw(); };
  $('#t3').hidden = false; load();
  return {
    start() { last = null; sent = 0; ticket = call('/start', {}).then(r => r.t, () => null); },
    over(o) { last = o.score > 0 ? { score: Math.round(o.score), car: o.car, gap: Math.max(0, Math.min(999, o.gap)) } : null; $('#nform').onsubmit = send; $('#nagain').hidden = true; msg(''); form(!name); draw(); if (!last) { $('#nform').hidden = true; msg('No points this round, so there is nothing to post.'); } else if (name) post(); },
  };
}
