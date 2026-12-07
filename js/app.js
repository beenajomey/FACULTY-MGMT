// Faculty portal runtime. No academic data is hardcoded here; it is all read from JSON.
(() => {
const C = window.SITE_CONFIG, F = C.faculty, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okPath = p => typeof p === 'string' && p && !/^([a-z][a-z0-9+.-]*:|\/|\\)/i.test(p) && !p.split(/[\\/]/).includes('..');
const enc = p => p.split('/').map(encodeURIComponent).join('/');
const getJSON = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} (HTTP ${r.status})`); return r.json(); };
const CATS = { syllabus:'Syllabus', modules:'Modules', assignments:'Assignments', 'lab-materials':'Lab manuals', 'sample-programs':'Sample programs',
  'internal-examinations':'Internal examination papers', 'previous-university-papers':'Previous university papers', references:'Reference materials', 'additional-resources':'Additional resources', presentations:'Presentations' };
const catName = c => CATS[c] || String(c).replace(/-/g,' ').replace(/^./, m => m.toUpperCase());
const ext = f => (f.split('.').pop() || '').toLowerCase();
const TEXT = ['txt','csv','sql','py','c','cpp','java','js'], IMG = ['jpg','jpeg','png','webp'];
const canPreview = e => e==='pdf' || e==='md' || TEXT.includes(e) || IMG.includes(e);
const errBox = m => `<div class="msg error" role="alert">${esc(m)}</div>`;

const root = document.documentElement;
root.style.setProperty('--primary', C.theme.primary); root.style.setProperty('--accent', C.theme.accent);
try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch(e) {}
document.title = C.siteTitle;
const page = document.body.dataset.page;
const nav = [['index.html','Home','home'],['subjects.html','Subjects','subjects'],['archive.html','Academic Archive','archive'],['profile.html','Faculty Profile','profile'],['#contact','Contact','contact']];
$('#shell-header').innerHTML = `<div class="bar"><a class="brand" href="index.html"><img src="${esc(C.college.logo)}" alt="" width="36" height="36"><span>${esc(C.college.short)} <small>${esc(F.name)}</small></span></a>
<button class="icon-btn menu" aria-label="Menu" aria-expanded="false">&#9776;</button>
<nav id="nav">${nav.map(n=>`<a href="${n[0]}" ${n[2]===page||(n[2]==='subjects'&&page==='subject')?'aria-current="page"':''}>${n[1]}</a>`).join('')}<button class="icon-btn" id="theme" aria-label="Toggle dark mode">&#9680;</button></nav></div>
<div class="notice">${esc(C.demoNotice)}</div>`;
$('.menu').onclick = e => { const o = $('#nav').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
$('#theme').onclick = () => { const d = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = d; try { localStorage.setItem('theme', d); } catch(e) {} };
$('#shell-footer').innerHTML = `<div id="contact"><strong>Contact</strong><br>${F.email?`<a href="mailto:${esc(F.email)}">${esc(F.email)}</a><br>`:''}${F.phone?esc(F.phone)+'<br>':''}
<a href="${esc(C.college.website)}" target="_blank" rel="noopener">${esc(C.college.name)}</a></div><p>Individual faculty resource portal. Not the official college website.</p>`;

let _idx; const loadIndex = async () => _idx ||= (await getJSON('materials/academic-index.json')).subjects.filter(s => s.id && okPath(s.path) && s.path.startsWith('materials/'));
const baseOf = s => s.path.endsWith('/') ? s.path : s.path + '/';
const countCache = {};
const matCount = s => countCache[s.id] ||= getJSON(baseOf(s) + 'materials.json').then(d => d.materials.length).catch(() => '?');
const uniq = a => [...new Set(a)].sort();

const card = (s, n) => `<article class="card"><h3>${esc(s.subjectName)}</h3><p class="code">${esc(s.subjectCode)}</p>
  <p>${esc(s.academicYear)} &middot; ${esc(s.branch)} &middot; ${esc(s.semester)}</p><p class="muted">${esc(s.modules||'')}${n} resources</p>
  <a class="btn" href="subject.html?id=${encodeURIComponent(s.id)}">View subject</a></article>`;
async function fillCards(el, list) {
  if (!list.length) { el.innerHTML = '<div class="msg">No subjects match these filters yet.</div>'; return; }
  const counts = await Promise.all(list.map(matCount));
  el.innerHTML = list.map((s,i) => card(s, counts[i])).join('');
}

async function catalogue(archive) {
  const el = $('#app'), all = await loadIndex(), cur = C.currentAcademicYear;
  const pool = all.filter(s => archive ? s.academicYear < cur : true);
  if (!pool.length) { el.innerHTML = `<div class="msg">${archive ? 'No previous academic years are registered yet. Subjects from earlier years appear here automatically.' : 'No subjects registered yet.'}</div>`; return; }
  const years = uniq(pool.map(s=>s.academicYear)).reverse();
  const st = { y: years.includes(cur) ? cur : years[0], b: '', s: '', q: '' };
  el.innerHTML = `<h1>${archive ? 'Academic archive' : 'Subjects'}</h1><div class="filters"><label>Academic year<select id="fy"></select></label><label>Branch<select id="fb"></select></label><label>Semester<select id="fs"></select></label>
  <label>Search<input id="fq" type="search" placeholder="Subject name or code"></label></div><div id="grid" class="grid"></div>`;
  const opt = (a, v, any) => (any ? '<option value="">All</option>' : '') + a.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
  const draw = async () => {
    const byY = pool.filter(s => s.academicYear === st.y);
    const brs = uniq(byY.map(s=>s.branch)); if (!brs.includes(st.b)) st.b = '';
    const byB = byY.filter(s => !st.b || s.branch === st.b);
    const sems = uniq(byB.map(s=>s.semester)); if (!sems.includes(st.s)) st.s = '';
    $('#fy').innerHTML = opt(years, st.y); $('#fb').innerHTML = opt(brs, st.b, 1); $('#fs').innerHTML = opt(sems, st.s, 1);
    const q = st.q.toLowerCase();
    await fillCards($('#grid'), byB.filter(s => (!st.s || s.semester === st.s) && (!q || (s.subjectName + ' ' + s.subjectCode).toLowerCase().includes(q))));
  };
  $('#fy').onchange = e => { st.y = e.target.value; draw(); }; $('#fb').onchange = e => { st.b = e.target.value; draw(); };
  $('#fs').onchange = e => { st.s = e.target.value; draw(); }; $('#fq').oninput = e => { st.q = e.target.value; draw(); };
  draw();
}

async function home() {
  const list = (await loadIndex()).filter(s => s.academicYear === C.currentAcademicYear);
  $('#app').innerHTML = `<section class="hero"><img class="photo" src="${esc(F.photo)}" alt="Portrait of ${esc(F.name)}" width="160" height="160">
  <div><h1>${esc(F.name)}</h1><p>${esc(F.designation)}, ${esc(F.department)}<br>${esc(C.college.name)}</p><p class="lead">${esc(C.welcome)}</p>
  <p><a class="btn" href="subjects.html">Browse learning materials</a> <a class="btn ghost" href="archive.html">Academic archive</a> <a class="btn ghost" href="profile.html">Faculty profile</a></p></div></section>
  <h2>Subjects in ${esc(C.currentAcademicYear)}</h2><div id="grid" class="grid"></div>
  <h2>Areas of expertise</h2><p>${F.expertise.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</p>`;
  await fillCards($('#grid'), list);
}

function profile() {
  const sec = (t, h) => h ? `<section><h2>${t}</h2>${h}</section>` : '';
  const ul = a => a && a.length ? `<ul class="plain">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const tags = a => a && a.length ? `<p>${a.map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</p>` : '';
  const links = Object.entries(F.links||{}).filter(([,v]) => v && /^https?:\/\//.test(v)).map(([k,v]) => `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(k)}</a>`).join(' ');
  $('#app').innerHTML = `<section class="hero"><img class="photo" src="${esc(F.photo)}" alt="Portrait of ${esc(F.name)}" width="160" height="160"><div><h1>${esc(F.name)}</h1><p>${esc(F.designation)}<br>${esc(F.department)}</p></div></section>`
   + sec('About', F.bio && `<p>${esc(F.bio)}</p>`) + sec('Qualifications', ul(F.qualifications)) + sec('Teaching experience', F.experience && `<p>${esc(F.experience)}</p>`)
   + sec('Areas of expertise', tags(F.expertise)) + sec('Research interests', tags(F.research)) + sec('Publications', ul(F.publications))
   + sec('Professional achievements', ul(F.achievements)) + sec('Profile links', links) + sec('Contact', [F.email && `<a href="mailto:${esc(F.email)}">${esc(F.email)}</a>`, F.phone && esc(F.phone)].filter(Boolean).join('<br>'));
}

async function subjectPage() {
  const el = $('#app'), id = new URLSearchParams(location.search).get('id');
  const entry = id && (await loadIndex()).find(s => s.id === id);
  if (!entry) { el.innerHTML = errBox('Subject not found. Check the link, or choose a subject from the Subjects page.'); return; }
  const base = baseOf(entry);
  const [meta, reg] = await Promise.all([getJSON(base + 'subject.json'), getJSON(base + 'materials.json')]);
  const mats = reg.materials.filter(m => okPath(m.file));
  el.innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="subjects.html">${esc(meta.academicYear)}</a> / ${esc(meta.branch)} / ${esc(meta.semester)} / <strong>${esc(meta.subjectName)}</strong></nav>
  <h1>${esc(meta.subjectName)} <small class="code">${esc(meta.subjectCode)}</small></h1><p>${esc(meta.description)}</p>
  <p class="muted">${esc(meta.academicYear)} &middot; ${esc(meta.branch)} &middot; ${esc(meta.semester)} &middot; ${esc(meta.scheme)}</p>
  <label class="search">Search materials<input id="mq" type="search" placeholder="Title or description"></label><div id="out"></div>
  <dialog id="dlg"><div class="dh"><strong id="dt"></strong><a id="dd" class="btn" download>Download</a><button class="btn ghost" id="dc">Close</button></div><div id="db"></div></dialog>`;
  const item = m => { const e = ext(m.file), u = enc(base + m.file); return `<li class="mat"><span class="ext">${esc(e)}</span><div><strong>${esc(m.title)}</strong><br><span class="muted">${esc(catName(m.category))}${m.type?' &middot; '+esc(m.type):''}</span>${m.description?`<br>${esc(m.description)}`:''}</div>
    <span class="acts">${canPreview(e)?`<button class="btn ghost" data-f="${esc(m.file)}" data-t="${esc(m.title)}">Preview</button>`:''}<a class="btn" href="${u}" download>Download</a></span></li>`; };
  const draw = () => {
    const q = $('#mq').value.toLowerCase(), hit = mats.filter(m => !q || (m.title + ' ' + (m.description||'')).toLowerCase().includes(q)), out = [];
    meta.modules.forEach((mod, i) => { const l = hit.filter(m => m.category === 'modules' && m.module === mod.id);
      out.push(`<details ${q||i===0?'open':''}><summary>${esc(mod.name)} <span class="muted">(${l.length})</span></summary>${l.length?`<ul class="plain">${l.map(item).join('')}</ul>`:'<p class="muted pad">No materials added yet.</p>'}</details>`); });
    uniq(hit.filter(m => m.category !== 'modules').map(m => m.category)).forEach(c => { const l = hit.filter(m => m.category === c);
      out.push(`<details ${q?'open':''}><summary>${esc(catName(c))} <span class="muted">(${l.length})</span></summary><ul class="plain">${l.map(item).join('')}</ul></details>`); });
    $('#out').innerHTML = out.join('') || '<div class="msg">No materials match your search.</div>';
  };
  draw(); $('#mq').oninput = draw;
  const dlg = $('#dlg'); $('#dc').onclick = () => dlg.close();
  $('#out').onclick = async e => {
    const b = e.target.closest('button[data-f]'); if (!b) return;
    const f = b.dataset.f, x = ext(f), u = enc(base + f); $('#dt').textContent = b.dataset.t; $('#dd').href = u; $('#db').innerHTML = '<div class="msg" role="status">Loading preview...</div>'; dlg.showModal();
    try {
      if (x === 'pdf') $('#db').innerHTML = `<iframe src="${u}" title="PDF preview"></iframe><p><a href="${u}" target="_blank" rel="noopener">Open in new tab</a></p>`;
      else if (IMG.includes(x)) $('#db').innerHTML = `<img class="pimg" src="${u}" alt="${esc(b.dataset.t)}">`;
      else { const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status); const t = await r.text();
        $('#db').innerHTML = x === 'md' ? md(t) : '<pre></pre>'; if (x !== 'md') $('#db pre').textContent = t; }
    } catch (err) { $('#db').innerHTML = errBox('Could not load this file: ' + err.message + '. Check that it exists and is listed correctly in materials.json.'); }
  };
}
// Small safe Markdown renderer: escape first, then format. Never executes content.
function md(t) {
  const inl = s => esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  let out = '', code = false, list = false;
  for (const ln of t.split(/\r?\n/)) {
    if (ln.startsWith('```')) { if (list) { out += '</ul>'; list = false; } out += code ? '</pre>' : '<pre>'; code = !code; continue; }
    if (code) { out += esc(ln) + '\n'; continue; }
    const h = ln.match(/^(#{1,4})\s+(.*)/), li = ln.match(/^\s*[-*]\s+(.*)/);
    if (li) { out += (list ? '' : '<ul>') + `<li>${inl(li[1])}</li>`; list = true; continue; }
    if (list) { out += '</ul>'; list = false; }
    out += h ? `<h${h[1].length+1}>${inl(h[2])}</h${h[1].length+1}>` : ln.trim() ? `<p>${inl(ln)}</p>` : '';
  }
  return out + (list ? '</ul>' : '') + (code ? '</pre>' : '');
}

const routes = { home, profile, subjects: () => catalogue(false), archive: () => catalogue(true), subject: subjectPage };
(async () => { try { await routes[page](); } catch (e) {
  $('#app').innerHTML = errBox(location.protocol === 'file:' ? 'This site must be opened through a web server (for example VS Code Live Server), not by double-clicking the HTML file.' : 'Could not load content: ' + e.message); } })();
})();
