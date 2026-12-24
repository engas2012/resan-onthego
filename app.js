// RESAN On the go — المرحلة 1: الحسابات، المشاريع، الموقف التنفيذي بالمراحل، التقرير اليومي، المراجعة والاعتماد، إدارة المستخدمين
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nf = (x, d = 2) => (+x || 0).toLocaleString('en-US', { maximumFractionDigits: d });
const money = v => Math.abs(v) >= 1e9 ? nf(v / 1e9, 2) + ' مليار' : Math.abs(v) >= 1e6 ? nf(v / 1e6, 2) + ' مليون' : nf(v, 0);
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const toast = t => { const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => m.classList.remove('on'), 2800); };
const bar = p => `<div class="pct"><div class="bar${p >= 1 ? ' full' : ''}" style="flex:1"><u style="width:${Math.min(Math.max(p, 0), 1) * 100}%"></u></div><span>${Math.round(p * 100)}%</span></div>`;

const ROLE = { site: 'مهندس الموقع', exec: 'مدير التنفيذ', tech: 'المكتب الفني', consultant: 'الاستشاري', owner: 'المالك', finance: 'الماليات', management: 'الإدارة', store: 'أمين المخزن' };
const CAN = {
  items: ['site', 'exec', 'tech', 'consultant', 'finance', 'management'],
  stasks: ['site', 'exec', 'tech', 'management'],
  stasksEd: ['exec', 'management'],
  report: ['site', 'tech'],
  review: ['tech', 'management'],
  log: ['site', 'exec', 'tech', 'management'],
  docs: ['exec', 'tech', 'finance', 'management'],
  tasks: ['tech', 'finance', 'management', 'consultant'],
  store: ['exec', 'tech', 'finance', 'management', 'store'],
  sched: ['exec', 'tech', 'consultant', 'owner', 'finance', 'management', 'store'],
  fullRep: ['exec', 'tech', 'consultant', 'owner', 'finance', 'management', 'store'],
  storeMove: ['tech', 'management', 'store'],
  docsUp: ['site', 'exec', 'tech', 'management'],
  editBoq: ['tech', 'management'],
  ledger: ['finance', 'management'],
  boq: ['exec', 'tech', 'finance', 'management'],
  meet: ['tech', 'finance', 'management'],
  orders: ['tech', 'finance', 'management', 'store'],
  ordersEd: ['tech', 'management', 'store'],
  inv: ['tech', 'finance', 'management', 'owner', 'consultant'],
  invEdit: ['tech', 'finance', 'management'],
  quotes: ['tech', 'finance', 'management', 'consultant', 'owner'],
  acct: ['finance', 'management', 'owner'],
  subs: ['exec', 'tech', 'finance', 'management'],
  ledgerEd: ['finance', 'management'],
  custody: ['site', 'tech', 'store', 'finance', 'management'],
  acctEdit: ['finance', 'management'],
  ded: ['tech', 'finance', 'management'],
  dedDel: ['finance', 'management'],
  quoteEd: ['tech', 'management'],
  quoteRev: ['consultant', 'management'],
};
const FLOORS = { sheraton: { ground: 2, list: [['البدروم السفلي', 'SH-4-04', 'SH-4-06'], ['البدروم العلوي', 'SH-4-07', 'SH-4-08'], ['الأرضي', 'SH-4-09', 'SH-4-10'], ['الأول', 'SH-4-11', 'SH-4-12'], ['الثاني', 'SH-4-14', 'SH-4-15'], ['الثالث', 'SH-4-16', 'SH-4-17'], ['الرابع', 'SH-4-18', 'SH-4-19'], ['الخامس', 'SH-4-20', 'SH-4-21'], ['السطح', null, 'SH-4-22']] } };
const DISC = ['انشائي', 'مباني', 'معماري / تشطيبات', 'كهرباء', 'ميكانيكا / صحي', 'واجهات', 'لاندسكيب', 'عام'];
const ST = { submitted: ['pend', 'بانتظار المراجعة'], approved: ['appr', 'معتمد'], returned: ['ret', 'مرتجع للمهندس'] };


/* ---- طباعة: تظبيط موحد لكل نوافذ الطباعة (مقاس A4 افتراضي، منع التصغير، ألوان الخلفيات، الموبايل) ---- */
const PRINT_FIX = `<meta name="viewport" content="width=device-width,initial-scale=1"><style id="pfix">@page{size:A4;margin:12mm}html{-webkit-text-size-adjust:100%;text-size-adjust:100%}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box}img{max-width:100%;height:auto}
@media print{html,body{width:auto!important;min-width:0!important;max-width:none!important;zoom:1!important;transform:none!important}table{max-width:100%!important}td,th{overflow-wrap:break-word}thead{display:table-header-group}tr,img{break-inside:avoid}.np,.bar,.noprint{display:none!important}}
@media screen and (max-width:700px){body{margin:8px!important;padding:8px!important}}</style>`;
(() => { const _open = window.open.bind(window);
  window.open = (...a) => { const w = _open(...a); if (w && !a[0]) { try { const d = w.document, wr = d.write.bind(d); d.write = h => wr(typeof h === 'string' && /<head[^>]*>/i.test(h) && !/id="pfix"/.test(h) ? h.replace(/<head[^>]*>/i, m => m + PRINT_FIX) : h); } catch {} } return w; }; })();
const S = { bq: { ph: '', b: '', miss: false, q: '', edit: false, pend: new Map() }, sb: null, user: null, profile: null, admin: false, projects: [], roles: {}, names: {}, P: null, open: new Set(), q: '', bsel: '' };
const role = pid => S.admin ? 'management' : S.roles[pid];
const can = (what, pid) => S.admin || CAN[what].includes(role(pid));

/* ---------------- boot & auth ---------------- */
async function boot() {
  const cfg = window.RESAN_CONFIG || {};
  if (window.__SB_MOCK__) S.sb = window.__SB_MOCK__;
  else {
    if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.includes('YOUR-PROJECT')) return fatal('لازم تحط بيانات Supabase في ملف config.js الأول.');
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    S.sb = createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }
  S.sb.auth.onAuthStateChange((ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') return renderSetPassword();
    if (ev === 'SIGNED_OUT') { S.user = null; renderLogin(); }
  });
  const { data } = await S.sb.auth.getSession();
  if (data?.session?.user) await afterLogin(data.session.user); else renderLogin();
}
const LOGO = (cls = '') => `<span class="logo ${cls}"><img class="lg lw" src="logo-light.png" alt="ريسان للمقاولات"><img class="lg lk" src="logo-dark.png" alt="ريسان للمقاولات"></span>`;
const fatal = t => { $('#app').innerHTML = `<div class="login">${LOGO()}<div class="otgl">On the go</div><div class="note">${esc(t)}</div></div>`; };

function renderLogin(msg = '') {
  $('#app').innerHTML = `<form class="login" id="lf">${LOGO()}<div class="otgl">On the go</div><p class="mut" style="margin:-8px 0 0;text-align:center">متابعة مشروعات الغردقة</p>
  ${msg ? `<div class="note">${esc(msg)}</div>` : ''}
  <label>الإيميل<input type="email" id="le" required autocomplete="username"></label>
  <label>الباسورد<input type="password" id="lp" required autocomplete="current-password"></label>
  <button class="p" type="submit">دخول</button><button type="button" id="forgot">نسيت الباسورد</button><p class="mut" style="margin:0;font-size:12px;text-align:center">إصدار 4.44.0</p></form>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault();
    const { data, error } = await S.sb.auth.signInWithPassword({ email: $('#le').value.trim(), password: $('#lp').value });
    if (error) return renderLogin('الإيميل أو الباسورد غلط.');
    await afterLogin(data.user);
  };
  $('#forgot').onclick = async () => {
    const em = $('#le').value.trim(); if (!em) return toast('اكتب الإيميل الأول');
    await S.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
    toast('لو الإيميل متسجل، هيوصلك لينك تغيير الباسورد');
  };
}
function renderSetPassword() {
  $('#app').innerHTML = `<form class="login" id="pf"><h1>باسورد جديد</h1><label>الباسورد الجديد<input type="password" id="np" minlength="8" required></label><button class="p">حفظ</button></form>`;
  $('#pf').onsubmit = async e => { e.preventDefault(); const { error } = await S.sb.auth.updateUser({ password: $('#np').value }); if (error) return toast('مقدرتش أغيّر الباسورد'); toast('اتغيّر الباسورد'); const { data } = await S.sb.auth.getSession(); afterLogin(data.session.user); };
}

async function afterLogin(user) {
  S.user = user;
  const [{ data: prof }, { data: mem }, { data: projs }] = await Promise.all([
    S.sb.from('profiles').select('*').eq('id', user.id).single(),
    S.sb.from('project_members').select('project_id,role').eq('user_id', user.id),
    S.sb.from('projects').select('*').order('sort'),
  ]);
  const { data: um } = await S.sb.from('user_modules').select('module,position').eq('user_id', user.id); S.mods = Object.fromEntries((um || []).map(x => [x.module, x.position]));
  S.profile = prof || { email: user.email }; S.admin = !!prof?.is_admin; S.opsU = !!(prof?.is_admin || prof?.ops || S.mods.ops); S.opsEdit = !!(prof?.is_admin || prof?.ops || ['manager', 'accountant'].includes(S.mods.ops));
  S.studyU = !!(prof?.is_admin || S.mods.study); S.studyEdit = !!(prof?.is_admin || S.mods.study === 'editor');
  S.salesPos = prof?.is_admin ? 'manager' : (S.mods.sales || ''); S.salesU = !!S.salesPos;
  S.roles = Object.fromEntries((mem || []).map(m => [m.project_id, m.role])); S.finAny = S.admin || (mem || []).some(m => ['finance', 'management'].includes(m.role));
  S.projects = projs || [];
  if (!S.projects.length && !S.opsU && !S.studyU && !S.salesU) return fatal('حسابك لسه مش مضاف على أي مشروع. كلّم مدير النظام.');
  if (!S.routed) { addEventListener('hashchange', route); S.routed = true; } route();
}

/* ---------------- layout & routing ---------------- */
const VIEWS = [['status', 'الموقف التنفيذي', null], ['meet', 'تقرير الاجتماع', 'meet'], ['schedule', 'الجدول الزمني', 'sched'], ['stasks', 'مهام الموقع', 'stasks'], ['report', 'تقرير يومي', 'report'], ['review', 'مراجعة التقارير', 'review'], ['log', 'سجل التقارير', 'log'], ['tasks', 'مهام المكتب الفني', 'tasks'], ['boq', 'المقايسة والتكلفة', 'boq'], ['quotes', 'عروض الأسعار', 'quotes'], ['orders', 'الطلبيات', 'orders'], ['subs', 'عقود المقاولين', 'subs'], ['acct', 'ملخص الحسابات', 'acct'], ['phfin', 'حساب المراحل', 'ledger'], ['ledger', 'القيود والمصروفات', 'ledgerEd'], ['custody', 'العهدة', 'custody'], ['inv', 'المستخلصات', 'inv'], ['ded', 'الخصومات المعلقة', 'ded'], ['store', 'المخزن', 'store'], ['docs', 'المستندات', 'docs']];
const NAVG = [['متابعة المشروع', '📊', ['status', 'meet', 'schedule', 'stasks']], ['التقارير اليومية', '📝', ['report', 'review', 'log']], ['المكتب الفني والتسعير', '📐', ['tasks', 'boq', 'quotes', 'orders', 'subs']], ['المخزن والمستندات', '📦', ['store', 'docs']]];
const NAVK = ['track', 'reports', 'tech', 'store'];
const secOf = v => NAVK[NAVG.findIndex(g => g[2].includes(v))] || 'track';
// المشروعات اللي المستخدم يقدر يفتح فيها شاشة معيّنة
const viewPids = v => { const d = VIEWS.find(x => x[0] === v); return S.projects.filter(p => !d?.[2] || can(d[2], p.id)).map(p => p.id); };
const secViews = k => { const g = NAVG[NAVK.indexOf(k)]; return g ? g[2].filter(v => viewPids(v).length) : []; };
function secNav(cur) { return `<div class="ngrp">${NAVG.map((g, i) => [g, NAVK[i]]).filter(([, k]) => secViews(k).length).map(([g, k]) => `<a href="#c/${k}" class="${k === cur ? 'on' : ''}"><i>${g[1]}</i>${g[0]}</a>`).join('')}<a href="#home" class="${cur ? '' : 'on'}"><i>🏗️</i>المشروعات</a></div>`; }
const FINV = ['acct', 'phfin', 'ledger', 'inv', 'ded'], FINC = { acct: 'acct', phfin: 'ledger', ledger: 'ledgerEd', inv: 'inv', ded: 'ded' };
const finOn = () => finPids().length > 0 || S.projects.some(p => can('custody', p.id));
const FINCO = () => [['fin', 'ملخص المشروعات', finPids().length > 0], ['fin/bank', 'البنك والخزينة', S.finAny], ['fin/ga', 'المصروفات الإدارية', S.finAny], ['fin/custody', 'العهد', S.projects.some(p => can('custody', p.id))], ['fin/people', 'حسابات الأفراد', S.admin]].filter(x => x[2]);
const FINT = { fin: 'كل المشروعات', 'fin/bank': 'البنك والخزينة', 'fin/ga': 'المصروفات الإدارية والعمومية', 'fin/custody': 'العهد والتصفيات', 'fin/people': 'حسابات الأفراد' };
const finViews = pid => FINV.filter(v => can(FINC[v], pid)), finPids = () => S.projects.filter(p => finViews(p.id).length).map(p => p.id);
function finNav(pid, view) {
  const lab = Object.fromEntries(VIEWS.map(v => [v[0], v[1]])), PS = finPids(), bn = id => (S.bn || {})[id] || 0, CO = FINCO();
  const pl = p => { const vs = finViews(p); return vs.includes(view) ? view : vs[0]; };
  return `<div class="ngrp"><a href="#${CO[0]?.[0] || 'fin'}" class="${pid ? '' : 'on'}"><i>🏢</i>الشركة</a>${PS.map(p => `<a href="#p/${p}/${pl(p)}" class="${p === pid ? 'on' : ''}"><i>🏗️</i>${esc(S.projects.find(x => x.id === p).name)}</a>`).join('')}</div>${pid ? `<div class="nsub">${finViews(pid).map(v => `<a href="#p/${pid}/${v}" class="${v === view ? 'on' : ''}">${lab[v]}</a>`).join('')}</div>` : CO.length > 1 ? `<div class="nsub">${CO.map(([h, l]) => `<a href="#${h}" class="${h === view ? 'on' : ''}">${l}${h === 'fin/custody' ? ` <span class="badge" id="custN"${bn('custN') ? '' : ' hidden'}>${bn('custN') || ''}</span>` : ''}</a>`).join('')}</div>` : ''}`;
}
const BADGE = { stasks: 'stkN', review: 'pendN', tasks: 'taskN', quotes: 'quoteN', custody: 'custN' };
function projNav(pid, view) {
  const vis = VIEWS.filter(v => !v[2] || can(v[2], pid)), lab = Object.fromEntries(vis.map(v => [v[0], v[1]]));
  const G = NAVG.map(([t, ic, vs]) => [t, ic, vs.filter(v => v in lab)]).filter(g => g[2].length), cur = G.find(g => g[2].includes(view)) || G[0];
  const bn = id => (S.bn || {})[id] || 0, bd = (n, x) => `<span class="badge"${x}${n ? '' : ' hidden'}>${n > 999 ? '999+' : n || ''}</span>`;
  const a = (v, l, cls = '') => `<a href="#p/${pid}/${v}" class="${cls}">${l}${BADGE[v] ? ' ' + bd(bn(BADGE[v]), ` id="${BADGE[v]}"`) : ''}</a>`;
  return `<div class="ngrp">${G.map(g => g[2].length === 1 ? a(g[2][0], `<i>${g[1]}</i>${g[0]}`, g === cur ? 'on' : '') : `<a href="#p/${pid}/${g === cur && g[2].includes(view) ? view : g[2][0]}" class="${g === cur ? 'on' : ''}"><i>${g[1]}</i>${g[0]}${g[2].some(v => BADGE[v]) ? ' ' + bd(g[2].reduce((t, v) => t + bn(BADGE[v]), 0), ` data-gb="${g[2].filter(v => BADGE[v]).join(' ')}"`) : ''}</a>`).join('')}</div>${cur && cur[2].length > 1 ? `<div class="nsub">${cur[2].map(v => a(v, lab[v], v === view ? 'on' : '')).join('')}</div>` : ''}`;
}
const setBadge = (id, n) => { (S.bn ||= {})[id] = n; const b = document.getElementById(id); if (b) { b.hidden = !n; b.textContent = n > 999 ? '999+' : n; }
  document.querySelectorAll('[data-gb]').forEach(g => { const t = g.dataset.gb.split(' ').reduce((a, v) => a + (S.bn[BADGE[v]] || 0), 0); g.hidden = !t; g.textContent = t > 999 ? '999+' : t; }); };
function shell(pid, view) {
  const p = pid && S.projects.find(x => x.id === pid), fin = /^fin(\/|$)/.test(view) || (p && FINV.includes(view)), sec = !p && /^c\//.test(view) ? view.slice(2) : '', con = !p && view === 'home';
  return `<header><div class="hbar"><a class="brandlink" href="${hubOn() ? '#start' : '#home'}" title="الصفحة الرئيسية">${LOGO()}<span class="otg">On the go</span></a>
  <div class="who2"><a class="bell${view === 'alerts' ? ' on' : ''}" href="#alerts" title="التنبيهات"><svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span class="badge" id="bellN" hidden></span></a><a class="homeb${!p && (view === 'start' || (!hubOn() && !(['admin', 'staff', 'alerts', 'hr', 'ops', 'study', 'sales'].includes(view) || /^fin/.test(view)))) ? ' on' : ''}" href="${hubOn() ? '#start' : '#home'}"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-6h3v6h5V9.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>الرئيسية</a>${p ? `<span class="roleTag">${ROLE[role(pid)] || ''}</span>` : ''}<span class="uname">${esc(S.profile.full_name || S.profile.email)}</span>${S.admin ? '<a href="#admin" class="adm">المستخدمين</a>' : ''}<button id="out">خروج</button></div></div>
  ${fin ? `<div class="ptitle">${modCrumb('fin')}<h1>الحسابات – ${p ? esc(p.name) : FINT[view] || ''}</h1>${p ? `<p>${esc(p.place || '')} · المالك: ${esc(p.owner_name)}</p>` : ''}</div>` : p ? `<div class="ptitle">${modCrumb('home')}${NAVG.some(g => g[2].includes(view)) ? ` <span class="crumb">›</span> <a class="crumb" href="#c/${secOf(view)}">${esc(NAVG[NAVK.indexOf(secOf(view))][0])}</a>` : ''}<h1>${S.projects.length > 1 ? `<select class="pswitch" data-view="${view}" aria-label="تغيير المشروع">${S.projects.map(x => `<option value="${x.id}"${x.id === pid ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select> – ${esc(p.place)}` : esc(p.name + ' – ' + p.place)}</h1><p>المالك: ${esc(p.owner_name)} · المقاول العام: ${esc(p.contractor_name)} · الاستشاري: ${esc(p.consultant_name)}</p></div>` : `<div class="ptitle">${modCrumb(view)}${sec && !hubOn() ? `<a class="crumb" href="#home">Construction</a>` : ''}<h1>${sec ? esc(NAVG[NAVK.indexOf(sec)]?.[0] || '') : esc(MODT[modOf(view)] || 'متابعة مشروعات الغردقة')}</h1></div>`}
  <nav class="${p || fin || sec || con ? 'pnav' : ''}">${fin ? finNav(p ? pid : null, view) : p ? projNav(pid, view) : sec || con ? secNav(sec) : ''}</nav></header><main id="main"><p class="mut">جاري التحميل…</p></main>`;
}
async function route() {
  document.querySelector('.selbar')?.remove();
  const h = location.hash.slice(1) || (hubOn() ? 'start' : myMods()[0] || 'home'), m = h.match(/^p\/([a-z0-9_-]+)\/([a-z]+)$/);
  if (m && m[2] === 'custody') { location.hash = '#fin/custody'; return; }
  if (m && S.projects.some(p => p.id === m[1])) {
    const [, pid, view] = m;
    $('#app').innerHTML = shell(pid, view); bindOut(); document.querySelectorAll('nav.pnav a.on').forEach(a => a.scrollIntoView({ block: 'nearest', inline: 'center' }));
    if (!S.P || S.P.id !== pid) { S.P = { id: pid }; S.open.clear(); S.q = ''; S.bsel = ''; S.bq = { ph: '', b: '', miss: false, q: '', edit: false, pend: new Map() }; }
    await loadProject(pid); asstMount(pid);
    if (view === 'report' && can('report', pid)) { renderReport(); return rpTasksMount(); }
    if (view === 'review' && can('review', pid)) return renderReview();
    if (view === 'log' && can('log', pid)) return renderLog();
    if (view === 'boq' && can('boq', pid)) return renderBoq();
    if (view === 'meet' && can('meet', pid)) return renderMeet();
    if (view === 'orders' && can('orders', pid)) return renderOrders();
    if (view === 'schedule' && can('sched', pid)) return renderSchedule();
    if (view === 'docs' && can('docs', pid)) return renderDocs();
    if (view === 'quotes' && can('quotes', pid)) return renderQuotes();
    if (view === 'acct' && can('acct', pid)) return renderAcct();
    if (view === 'phfin' && can('ledger', pid)) return renderPhFin();
    if (view === 'subs' && can('subs', pid)) return renderSubs();
    if (view === 'ledger' && can('ledgerEd', pid)) return renderLedger();
    if (view === 'tasks' && can('tasks', pid)) return renderTasks();
    if (view === 'stasks' && can('stasks', pid)) return renderSiteTasks(false);
    if (view === 'store' && can('store', pid)) return renderStore();
    if (view === 'inv' && can('inv', pid)) return renderInv();
    if (view === 'ded' && can('ded', pid)) return renderDed();
    return role(pid) === 'owner' || (S.ownerView && S.ownerView === pid) ? renderOwner() : (S.ownerView = false, renderStatus());
  }
  $('#app').innerHTML = shell(null, h); bindOut();
  if (h === 'admin' && S.admin) return renderAdmin();
  if ((h === 'staff' || h === 'hr') && S.admin) return renderStaff();
  if (h === 'ops' && S.opsU) return renderOps();
  if (h === 'study' && S.studyU) return renderStudy();
  if (h === 'sales' && S.salesU) return renderSales();
  if (h === 'start' && hubOn()) return renderHub();
  if (h === 'alerts') return renderAlerts();
  if (h === 'tasks' && viewPids('stasks').length) return renderSiteTasks(true);
  if (h === 'vendors' && vendOn()) return renderVendors();
  if (/^c\//.test(h) && S.projects.length) return renderSection(h.slice(2));
  if (h === 'fin' && finPids().length) return renderFinAll();
  if (h === 'fin' && finOn()) { location.hash = '#fin/custody'; return; }
  if (h === 'fin/bank' && S.finAny) return renderBank();
  if (h === 'fin/ga' && S.finAny) return renderGA();
  if (h === 'fin/custody' && finOn()) return renderCustody();
  if (h === 'fin/people' && S.admin) return renderPeople();
  if (!S.projects.length && S.opsU) { location.hash = '#ops'; return; }
  if (!S.projects.length && S.studyU) { location.hash = '#study'; return; }
  if (!S.projects.length && S.salesU) { location.hash = '#sales'; return; }
  renderHome();
}
document.addEventListener('change', e => { const t = e.target.closest?.('select.pswitch'); if (!t) return; const v = t.dataset.view; location.hash = `#p/${t.value}/${viewPids(v).includes(t.value) ? v : 'status'}`; });
const bindOut = () => { $('#out').onclick = () => S.sb.auth.signOut(); updateBell(); };

/* ---------------- data ---------------- */
const allRows = async mk => { let out = [], k = 0; for (;;) { const { data, error } = await mk().range(k, k + 999); if (error) return { data: out, error }; out = out.concat(data || []); if (!data || data.length < 1000) return { data: out }; k += 1000; } };
/* اختصار الشرح الطويل: أول جملة ظاهرة والباقي في «ℹ️ التفاصيل» */
function tidyMain() { const m = document.getElementById('main'); if (!m) return;
  m.querySelectorAll('p.mut:not([data-t]), p.lead-x:not([data-t])').forEach(p => { p.dataset.t = 1; if (p.closest('table,details,.note,.card .stk,form .phset,.login')) return; const t = p.innerText.trim(); if (t.length < 125 || p.querySelector('input,select,button,a')) return;
    const m1 = /^(.{20,115}?[.:؛])\s+(.+)$/s.exec(t), lead = m1 ? m1[1] : '', rest = m1 ? m1[2] : t;
    const d = document.createElement('details'); d.className = 'why'; d.innerHTML = `<summary>${lead ? '' : 'ℹ️ '}${lead ? esc(lead) + ' <i>التفاصيل ▾</i>' : 'شرح الصفحة وطريقة الحساب'}</summary><div>${esc(rest)}</div>`; p.replaceWith(d); });
  m.querySelectorAll('table.bq td .mut:not([data-t])').forEach(x => { x.dataset.t = 1; if (x.innerText.length > 70) { x.classList.add('clamp'); x.title = 'اضغط لعرض الملاحظة كاملة'; x.onclick = e => { e.stopPropagation(); x.classList.toggle('open'); }; } }); }
document.addEventListener('click', e => document.querySelectorAll('details.more[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; }));
new MutationObserver(() => { clearTimeout(tidyMain.t); tidyMain.t = setTimeout(tidyMain, 30); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
async function loadProject(pid) {
  const P = S.P, wantItems = can('items', pid), wantReports = can('log', pid);
  const jobs = [S.sb.rpc('phase_progress', { p_project: pid }), S.sb.from('phases').select('*').eq('project_id', pid).order('n')];
  // كل الصفوف على صفحات (Supabase بيرجّع 1000 صف بس في الطلب الواحد)
  jobs.push(wantItems ? allRows(() => S.sb.from('boq_progress').select('*').eq('project_id', pid).order('sort').order('id')) : Promise.resolve({ data: [] }));
  jobs.push(wantItems ? allRows(() => S.sb.from('boq_rates').select('item_id,rate,contract_amount,rate_source,rate_doc_id,rate_quote_id,rate_updated_at,boq_items!inner(project_id)').eq('boq_items.project_id', pid).order('item_id')) : Promise.resolve({ data: [] }));
  jobs.push(wantReports ? S.sb.from('daily_reports').select('*').eq('project_id', pid).order('report_date', { ascending: false }).limit(400) : Promise.resolve({ data: [] }));
  const [pp, ph, it, rt, rp] = await Promise.all(jobs);
  P.phaseProg = pp.data || []; P.phases = ph.data || [];
  const rates = Object.fromEntries((rt.data || []).map(r => [r.item_id, +r.rate])), camts = Object.fromEntries((rt.data || []).map(r => [r.item_id, +r.contract_amount || 0])), rmeta = Object.fromEntries((rt.data || []).map(r => [r.item_id, r]));
  P.showRates = ['tech', 'finance', 'management', 'exec'].includes(role(pid));
  P.items = (it.data || []).map(i => { const q = +i.qty || 0, ex = +i.executed || 0, rate = rates[i.id] || 0; const fq = +i.form_qty || 0, rq = +i.rebar_qty || 0; const pct = q > 0 ? (i.staged ? stFrac(q, ex, fq, rq) : ex / q) : (i.pct_override != null ? +i.pct_override : 0); const camt = camts[i.id] || 0, rm = rmeta[i.id] || {}; return { ...i, fq, rq, reprice: !!i.reprice || !!i.price_need, ex, rate, camt, rsrc: rm.rate_source, rdoc: rm.rate_doc_id, rqid: rm.rate_quote_id, rdate: rm.rate_updated_at, crate: q > 0 ? camt / q : camt, pct: Math.max(0, pct), rem: q - ex, val: q * rate, w: q * rate, known: q > 0 || i.pct_override != null }; });
  P.reports = rp.data || [];
  P.vendors = can('boq', pid) || can('tasks', pid) ? ((await S.sb.from('vendors').select('*').order('trade').order('name')).data || []) : [];
  P.guide = can('boq', pid) || can('tasks', pid) ? ((await S.sb.from('price_guide').select('*').order('sort')).data || []) : [];
  P.docs = can('docs', pid) || can('log', pid) ? ((await (can('docs', pid) ? S.sb.from('documents').select('*') : S.sb.from('documents').select('*').eq('kind', 'report')).eq('project_id', pid).order('doc_date', { ascending: false }).order('created_at', { ascending: false })).data || []) : [];
  P.proj = S.projects.find(x => x.id === pid);
  const ids = [...new Set([...P.reports.flatMap(r => [r.created_by, r.reviewed_by]), ...P.docs.map(d => d.uploaded_by)].filter(x => x && !(x in S.names)))];
  if (ids.length) { const { data } = await S.sb.from('profiles').select('id,full_name,email').in('id', ids); (data || []).forEach(u => S.names[u.id] = u.full_name || u.email); }
  setBadge('pendN', can('review', pid) ? P.reports.filter(r => r.status === 'submitted').length : 0);
  if (can('quotes', pid)) { const [qq, qi] = await Promise.all([S.sb.from('quotes').select('*').eq('project_id', pid).order('created_at'), S.sb.rpc('quote_items', { p_project: pid })]); P.quotes = qq.data || []; P.qitems = qi.data || [];
    if (!can('docs', pid)) { const qd = P.quotes.map(q => q.doc_id).filter(Boolean); if (qd.length) { const { data } = await S.sb.from('documents').select('*').in('id', qd); P.docs = [...P.docs, ...(data || [])]; } } } else { P.quotes = []; P.qitems = []; }
  setBadge('quoteN', can('quoteRev', pid) && role(pid) === 'consultant' ? P.quotes.filter(q => q.status === 'submitted').length : can('quoteEd', pid) ? P.quotes.filter(q => q.status === 'rejected' && q.adopted).length : 0);
  P.check = can('tasks', pid) ? ((await S.sb.from('phase_checklist').select('*').eq('project_id', pid).order('phase_n').order('sort').order('created_at')).data || []) : [];
  if (can('ledgerEd', pid)) S.sb.from('ledger_entries').select('id', { count: 'exact', head: true }).eq('project_id', pid).eq('status', 'submitted').then(r => setBadge('custN', r.count || 0)); else if (can('custody', pid)) S.sb.from('ledger_entries').select('id', { count: 'exact', head: true }).eq('project_id', pid).eq('custody_user', S.user.id).eq('status', 'rejected').then(r => setBadge('custN', r.count || 0));
  if (can('stasks', pid)) { const q = S.sb.from('site_tasks').select('id', { count: 'exact', head: true }).eq('project_id', pid).not('status', 'in', '(done,cancelled)'); (can('stasksEd', pid) ? q.or(`due_date.lt.${today()},proposed_due.not.is.null`) : q.eq('assignee', S.user.id)).then(r => setBadge('stkN', r.count || 0)); }
  setBadge('taskN', can('tasks', pid) ? P.items.filter(lacks).length + P.check.filter(c => c.status !== 'approved').length : 0);
}
const overall = list => { const W = list.reduce((s, x) => s + (+x.weight || 0), 0); return W ? list.reduce((s, x) => s + (+x.pct || 0) * (+x.weight || 0), 0) / W : 0; };
// مراحل الخرسانة المسلحة: النجارة والحدادة ليهم نسبة من البند مش الصب بس
const STG = { form: 'نجارة', rebar: 'حدادة', pour: 'صب' };
const stW = () => { const w = S.P?.proj?.stage_weights || {}; return { form: +w.form || 0.3, rebar: +w.rebar || 0.3, pour: +w.pour || 0.4 }; };
const stFrac = (q, ex, fq, rq) => { const w = stW(), c = x => Math.min(Math.max(x, 0) / q, 1); return w.form * c(Math.max(fq, ex)) + w.rebar * c(Math.max(rq, ex)) + w.pour * c(ex); };
const stLine = r => r.staged && +r.qty > 0 ? `<div class="stg">${['form', 'rebar', 'pour'].map(k => { const v = k === 'pour' ? r.ex : Math.max(k === 'form' ? r.fq : r.rq, r.ex); return `<span>${STG[k]} <b>${Math.round(Math.min(v / +r.qty, 1) * 100)}%</b></span>`; }).join('')}<span class="mut">(أوزان ${Math.round(stW().form * 100)}/${Math.round(stW().rebar * 100)}/${Math.round(stW().pour * 100)})</span></div>` : '';
const heldOut = r => r.on_hold && !(+r.ex > 0 || +r.fq > 0 || +r.rq > 0);
const groupPct = rows0 => { const rows = rows0.filter(r => !heldOut(r)), v = rows.filter(r => r.w > 0), avg = v.length ? v.reduce((s, r) => s + r.w, 0) / v.length : 1; let a = 0, b = 0; rows.forEach(r => { const w = r.w > 0 ? r.w : avg; a += w * Math.min(r.pct, 1); b += w; }); return b ? a / b : 0; };

/* ---------------- home ---------------- */
/* ---------------- main hub: Construction / HR / Operations ---------------- */
const myMods = () => [S.projects.length && 'home', finOn() && 'fin', S.opsU && 'ops', S.salesU && 'sales', S.studyU && 'study', S.admin && 'hr'].filter(Boolean);
const hubOn = () => myMods().length > 1;
const modOf = v => v === 'start' ? 'start' : ['hr', 'staff'].includes(v) ? 'hr' : v === 'ops' ? 'ops' : v === 'sales' ? 'sales' : v === 'study' ? 'study' : /^fin(\/|$)/.test(v) || FINV.includes(v) || v === 'custody' ? 'fin' : ['admin', 'alerts'].includes(v) ? 'start' : 'home';
const MODT = { start: 'RESAN On the go', home: 'Construction – مشروعات المقاولات', hr: 'HR – الموارد البشرية', ops: 'إدارة التشغيل – المولات', sales: 'Sales – المبيعات', study: 'دراسة المشروعات – دراسات الجدوى', fin: 'Finance – الحسابات' };
const MODN = { home: 'Construction', fin: 'الحسابات', hr: 'HR', ops: 'إدارة التشغيل', sales: 'المبيعات', study: 'دراسة المشروعات' };
const modCrumb = v => { const m = modOf(v); return hubOn() && MODN[m] ? `<a class="crumb" href="#start">الرئيسية</a> <span class="crumb">›</span> <a class="crumb" href="${m === 'home' ? '#home' : '#' + m}">${MODN[m]}</a>` : ''; };
async function renderHub() {
  const [pp, st] = await Promise.all([Promise.all(S.projects.map(p => S.sb.rpc('phase_progress', { p_project: p.id }).then(r => ({ p, ov: overall(r.data || []) })))), S.admin ? S.sb.from('staff').select('id,active') : Promise.resolve({ data: [] })]);
  const staffN = (st.data || []).filter(x => x.active !== false).length;
  const [om, ou, ol, oc, op] = await Promise.all(['malls', 'mall_units', 'leases', 'lease_charges', 'lease_payments'].map(t => S.sb.from(t).select('*')));
  const OU = ou.data || [], ops = { malls: (om.data || []).length, units: OU.length, occ: OU.length ? Math.round(OU.filter(x => x.status === 'leased').length / OU.length * 100) : 0, arr: (ol.data || []).reduce((s, x) => s + Math.max(leaseBal(x, oc.data || [], op.data || []).bal, 0), 0) };
  const tile = (href, cls, ico, en, ar, body, foot) => `<a class="hubt ${cls}" href="${href}"><div class="hico">${ico}</div><div class="hen">${en}</div><div class="har">${ar}</div><div class="hbody">${body}</div><div class="hfoot">${foot} ←</div></a>`;
  const crane = '<svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M14 58V14l6-6 6 6v44M8 58h28M20 14h38M26 14l26 0M46 14v14M42 28h8v6h-8zM20 22l6 6M26 22l-6 6M20 34l6 6M26 34l-6 6"/></svg>';
  const ppl = '<svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="22" r="8"/><circle cx="44" cy="24" r="6"/><path d="M8 52c0-9 7-16 16-16s16 7 16 16M38 38c8-2 18 3 18 14"/></svg>';
  const mall = '<svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M6 26 12 10h40l6 16zM10 26v30h44V26M6 26h52M22 56V40h20v16M16 32h6M42 32h6"/></svg>';
  let sal = null; if (S.salesU) { try { sal = await (await import('./sales.js')).hubSummary(S.sb); } catch {} }
  const tag = '<svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M34 6h20a4 4 0 0 1 4 4v20L30 58 6 34z"/><circle cx="45" cy="19" r="4"/><path d="M22 34l8 8M18 42l4 4"/></svg>';
  let studies = []; if (S.studyU) { const r = await S.sb.from('feasibility_studies').select('name,net_profit,updated_at').order('updated_at', { ascending: false }).limit(3); studies = r.data || []; }
  const calc = '<svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="12" y="6" width="40" height="52" rx="5"/><rect x="18" y="12" width="28" height="10" rx="2"/><path d="M20 32h4M30 32h4M40 32h4M20 41h4M30 41h4M40 41v10M20 50h4M30 50h4"/></svg>';
  const coin = '<svg viewBox="0 0 64 64" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="6" y="14" width="52" height="36" rx="5"/><circle cx="32" cy="32" r="8"/><path d="M14 22h6M44 42h6"/></svg>';
  const rvP = S.projects.filter(p => can('ledgerEd', p.id)).map(p => p.id), finRev = rvP.length ? ((await S.sb.from('ledger_entries').select('id', { count: 'exact', head: true }).in('project_id', rvP).eq('status', 'submitted')).count || 0) : 0;
  $('#main').innerHTML = `<div class="hubhi"><b>أهلاً ${esc((S.profile.full_name || '').split(' ')[0] || '')}</b><span class="mut">اختار القسم</span></div><div class="hubg">
    ${!S.projects.length ? '' : tile('#home', 'c1', crane, 'Construction', 'مشروعات المقاولات', `${pp.map(x => `<div class="hrow"><span>${esc(x.p.name)}</span><div class="bar"><u style="width:${Math.round(x.ov * 100)}%"></u></div><em>${Math.round(x.ov * 100)}%</em></div>`).join('')}`, `${S.projects.length} مشروع`)}
    ${!finOn() ? '' : tile(finPids().length ? '#fin' : '#fin/custody', 'c5', coin, 'Finance', 'الحسابات', `<div class="mut">المستخلصات والدفعات والقيود والعهد لكل المشروعات من مكان واحد.</div>${finRev ? `<div class="hbig">${finRev}</div><div class="mut">قيد / تصفية عهدة مستنية المراجعة</div>` : ''}`, finPids().length ? `${finPids().length} مشروع` : 'عهدتي')}
    ${!S.salesU ? '' : tile('#sales', 'c6', tag, 'Sales', 'المبيعات', sal && sal.units ? `<div class="hbig">${sal.avail}</div><div class="mut">وحدة متاحة من ${sal.units} · مباع ${sal.sold}${sal.value ? ` · مبيعات ${money(sal.value)}` : ''}${sal.pend && S.salesPos === 'manager' ? ` · ${sal.pend} حجز مستني اعتماد` : ''}</div>` : '<div class="mut">الإنفنتوري وقائمة الأسعار والعملاء والحجز والتحصيل.</div>', 'الإنفنتوري والعملاء والحجوزات')}
    ${!S.studyU ? '' : tile('#study', 'c4', calc, 'Feasibility', 'دراسة المشروعات', studies.length ? studies.map(x => `<div class="hrow hst"><span>${esc(x.name)}</span><em>${money(+x.net_profit || 0)}</em></div>`).join('') : '<div class="mut">حاسبة دراسات الجدوى: الأرض والأدوار والتكلفة وسعر البيع ← تقرير جاهز.</div>', studies.length ? 'كل الدراسات' : 'ابدأ أول دراسة')}
    ${!S.admin ? '' : tile('#hr', 'c2', ppl, 'HR', 'الموارد البشرية', `<div class="hbig">${staffN}</div><div class="mut">فرد في فريق العمل · الحضور ومواعيد الوصول</div>`, 'فريق العمل والإجازات')}
    ${!S.opsU ? '' : tile('#ops', 'c3', mall, 'Operations', 'إدارة التشغيل', ops.units ? `<div class="hbig">${ops.occ}%</div><div class="mut">إشغال ${ops.units} وحدة في ${ops.malls} مول${ops.arr ? ` · متأخرات ${nf(ops.arr, 0)}` : ''}</div>` : '<div class="mut">المولات والوحدات والعقود والتحصيل.</div>', ops.units ? 'الوحدات والعقود والتحصيل' : 'ابدأ بإضافة المولات')}
  </div>`;
}
/* ---------------- Sales (lazy module) ---------------- */
async function renderSales() {
  try { const m = await import('./sales.js'); S.salesState ||= {}; await m.mount($('#main'), { sb: S.sb, toast, esc, uid: S.user.id, name: S.profile.full_name || S.profile.email, pos: S.salesPos, state: S.salesState }); }
  catch (e) { $('#main').innerHTML = `<div class="note">مقدرتش أفتح قسم المبيعات: ${esc(e.message)}</div>`; }
}
/* ---------------- Feasibility studies (lazy module) ---------------- */
async function renderStudy() {
  try { const m = await import('./study.js'); await m.mount($('#main'), { sb: S.sb, toast, esc, canEdit: S.studyEdit }); }
  catch (e) { $('#main').innerHTML = `<div class="note">مقدرتش أفتح قسم الدراسات: ${esc(e.message)}</div>`; }
}
/* ---------------- Operations: malls / units / leases / collection ---------------- */
const USTAT = { leased: ['مؤجرة', '#1d7a4f'], vacant: ['فاضية', '#b3261e'], fitout: ['تحت التجهيز', '#c98a12'], owner: ['استخدام المالك', '#5b6b7a'] };
const CHK = { rent: 'إيجار', service: 'خدمات', deposit: 'تأمين', other: 'أخرى' }, PEV = { 1: 'شهري', 3: 'ربع سنوي', 6: 'نص سنوي', 12: 'سنوي' };
const addM = (d, m) => { const x = new Date(d + 'T12:00:00Z'), day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + m); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return x.toISOString().slice(0, 10); };
const monthsBetween = (a, b) => { const x = new Date(a + 'T12:00:00Z'), y = new Date(b + 'T12:00:00Z'); return (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth() - (y.getUTCDate() < x.getUTCDate() ? 1 : 0); };
const areaIn = u => (+u.area || 0) + (u.duplex ? +u.area2 || 0 : 0);
const areaTxt = u => { const p = []; if (u.duplex) { if (u.area) p.push(`${u.floor ? esc(u.floor) + ' ' : ''}${nf(u.area)}`); if (u.area2) p.push(`${u.floor2 ? esc(u.floor2) + ' ' : ''}${nf(u.area2)}`); } else if (u.area) p.push(nf(u.area));
  let t = p.length ? p.join(' + ') + ' م2' + (u.duplex && p.length > 1 ? ` (${nf(areaIn(u))})` : '') : ''; if (u.area_out) t += (t ? ' + ' : '') + nf(u.area_out) + ' م2 خارجي'; return (u.duplex ? 'دوبلكس · ' : '') + t; };
const daysTo = d => Math.round((TD(d) - TD(today())) / 864e5);
function genCharges(L) {
  const rows = [], lim = L.ended_on || L.end_date; if (+L.deposit > 0) rows.push({ lease_id: L.id, due_date: L.start_date, kind: 'deposit', amount: +L.deposit, note: 'تأمين' });
  for (let d = L.start_date, k = 0; d <= lim && k < 600; d = addM(L.start_date, (++k) * L.pay_every)) {
    const f = Math.pow(1 + (+L.escalation_pct || 0) / 100, Math.floor(monthsBetween(L.start_date, d) / Math.max(+L.escalation_every || 12, 1))), pe = addM(L.start_date, (k + 1) * L.pay_every); const to = DS(Math.min(TD(pe) - 864e5, TD(lim)));
    rows.push({ lease_id: L.id, due_date: d, kind: 'rent', amount: Math.round(L.rent * f * L.pay_every * 100) / 100, period_from: d, period_to: to });
    if (+L.service_fee > 0) rows.push({ lease_id: L.id, due_date: d, kind: 'service', amount: Math.round(L.service_fee * L.pay_every * 100) / 100, period_from: d, period_to: to });
  }
  return rows;
}
const curRent = (L, C) => { const r = C.filter(c => c.lease_id === L.id && c.kind === 'rent' && c.due_date <= today()).sort((a, b) => b.due_date.localeCompare(a.due_date))[0] || C.find(c => c.lease_id === L.id && c.kind === 'rent'); return r ? r.amount / L.pay_every : +L.rent; };
function leaseBal(L, C, Pm) {
  const ch = C.filter(c => c.lease_id === L.id).sort((a, b) => a.due_date.localeCompare(b.due_date)), paid = Pm.filter(p => p.lease_id === L.id).reduce((s, p) => s + +p.amount, 0);
  const due = ch.filter(c => c.due_date <= today()).reduce((s, c) => s + +c.amount, 0); let cum = 0, oldest = null;
  for (const c of ch) { cum += +c.amount; if (c.due_date > today()) break; if (cum > paid + 0.5) { oldest = c.due_date; break; } }
  return { due, paid, bal: due - paid, oldest, late: oldest ? -daysTo(oldest) : 0, total: ch.reduce((s, c) => s + +c.amount, 0) };
}
async function renderOps() {
  const O = S.ops ||= { tab: 'dash', mall: '' };
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const q = t => S.sb.from(t).select('*'), [m, u, t, l, c, p, ow, os, ld] = await Promise.all([q('malls').order('sort'), q('mall_units').order('sort').order('code'), q('tenants').order('name'), q('leases').order('start_date'), q('lease_charges').order('due_date'), q('lease_payments').order('pay_date'), q('unit_owners').order('name'), q('unit_ownership'), q('leads').order('created_at')]);
  const err = [m, u, t, l, c, p, ow, os, ld].find(x => x.error); if (err) return $('#main').innerHTML = `<div class="note">${esc(err.error.message)}</div>`;
  Object.assign(O, { M: m.data, U: u.data, T: t.data, L: l.data, C: c.data, P: p.data, W: ow.data, WS: os.data, LD: ld.data }); drawOps();
}
function drawOps() {
  document.body.classList.toggle('opsro', !S.opsEdit);
  const O = S.ops, { M, T, C, P } = O, inM = x => !O.mall || x.mall_id === O.mall, U = O.U.filter(inM), uOf = id => O.U.find(x => x.id === id), tOf = id => T.find(x => x.id === id), mOf = id => M.find(x => x.id === id);
  const L = O.L.filter(x => U.some(y => y.id === x.unit_id)), act = L.filter(x => x.status === 'active'), lOfU = id => act.find(x => x.unit_id === id);
  const B = Object.fromEntries(L.map(x => [x.id, leaseBal(x, C, P)]));
  if (!M.length && !S.opsEdit) { $('#main').innerHTML = '<div class="note">لسه مفيش مولات متسجلة.</div>'; return; }
  if (!M.length) { $('#main').innerHTML = `<div class="card" style="max-width:560px"><h3 style="margin-top:0">ابدأ بإضافة أول مول</h3><form id="mF" class="grid"><label class="wide">اسم المول<input name="name" required></label><label class="wide">المكان<input name="place"></label><div class="acts" style="margin:0"><button class="p">إضافة</button></div></form></div>`; return bindOpsMall(); }
  const area = U.reduce((s, x) => s + areaIn(x), 0), leasedU = U.filter(x => x.status === 'leased'), leasedA = leasedU.reduce((s, x) => s + areaIn(x), 0), roll = act.reduce((s, x) => s + curRent(x, C) + (+x.service_fee || 0), 0);
  const arr = act.concat(L.filter(x => x.status === 'ended')).filter(x => B[x.id].bal > 0.5), arrT = arr.reduce((s, x) => s + B[x.id].bal, 0), ending = act.filter(x => daysTo(x.end_date) <= 90).sort((a, b) => a.end_date.localeCompare(b.end_date));
  const tabs = [['dash', '📊 لوحة الأداء'], ['units', `🏬 الوحدات (${U.length})`], ['leases', `📝 العقود (${act.length})`], ['coll', `💰 التحصيل${arr.length ? ` (${arr.length})` : ''}`], ['clients', `👥 العملاء (${O.W.length + T.length + O.LD.filter(x => !['won', 'lost'].includes(x.status)).length})`], ['wait', `⏳ قائمة الانتظار (${O.LD.filter(x => ['waiting', 'contacted', 'offered'].includes(x.status)).length})`]];
  const unitTile = x => { const ls = lOfU(x.id), b = ls && B[ls.id], st = USTAT[x.status]; return `<button type="button" class="utile${O.selMode ? ' selm' : ''}${O.sel?.has('u:' + x.id) ? ' sel' : ''}" data-unit="${x.id}" style="--c:${st[1]}">${O.selMode ? `<i class="ck">${O.sel.has('u:' + x.id) ? '✓' : ''}</i>` : ''}<div class="uh"><b>${esc(x.code)}</b><span>${st[0]}</span></div><div class="mut" style="font-size:12px">${x.duplex ? '' : esc(x.floor || '')}${areaTxt(x) ? (x.duplex ? '' : ' · ') + areaTxt(x) : ''}${x.activity ? ' · ' + esc(x.activity) : ''}</div>${ownersOf(x.id).length ? `<div class="uown">👤 ${ownersOf(x.id).map(o => esc(o.name)).join('، ')}</div>` : ''}${ls ? `<div class="ut">${esc(tOf(ls.tenant_id)?.name || '')}</div><div class="mut" style="font-size:12px">${nf(curRent(ls, C), 0)} ج/شهر · لحد ${fmtD(ls.end_date)}</div>${b.bal > 0.5 ? `<div class="ubad">متأخرات ${nf(b.bal, 0)}</div>` : '<div class="uok">✓ منتظم</div>'}` : ''}${!ls && ['vacant', 'fitout'].includes(x.status) && waitFor(x).length ? `<div class="uwait">⏳ ${waitFor(x).length} في الانتظار</div>` : ''}</button>`; };
  let body = '';
  if (O.tab === 'dash') body = `<div class="kpis"><div class="kpi"><b>${U.length ? Math.round(leasedU.length / U.length * 100) : 0}%</b><span>نسبة الإشغال (${leasedU.length}/${U.length} وحدة)${area ? ` · ${Math.round(leasedA / area * 100)}% من المساحة الداخلية` : ''}</span></div><div class="kpi k-ok"><b>${nf(roll, 0)}</b><span>الإيراد الشهري الحالي (إيجار + خدمات)</span></div><div class="kpi${arrT > 0 ? ' k-bad' : ''}"><b>${nf(arrT, 0)}</b><span>متأخرات على ${arr.length} عقد</span></div><div class="kpi${ending.length ? ' k-warn' : ''}"><b>${ending.length}</b><span>عقود بتخلص خلال 90 يوم</span></div></div>
    <div class="two2"><div class="card"><b>أكبر المتأخرات</b>${arr.length ? `<table class="whyt"><tbody>${arr.sort((a, b) => B[b.id].bal - B[a.id].bal).slice(0, 8).map(x => `<tr class="pick" data-lease="${x.id}"><td><b>${esc(uOf(x.unit_id)?.code)}</b> ${esc(tOf(x.tenant_id)?.name || '')}</td><td class="n">${B[x.id].late} يوم</td><td class="n" style="color:var(--bad)"><b>${nf(B[x.id].bal, 0)}</b></td></tr>`).join('')}</tbody></table>` : '<p class="mut">✓ مفيش متأخرات.</p>'}</div>
    <div class="card"><b>عقود قربت تخلص</b>${ending.length ? `<table class="whyt"><tbody>${ending.slice(0, 8).map(x => `<tr class="pick" data-lease="${x.id}"><td><b>${esc(uOf(x.unit_id)?.code)}</b> ${esc(tOf(x.tenant_id)?.name || '')}</td><td>${fmtD(x.end_date)}</td><td class="n" style="color:${daysTo(x.end_date) < 0 ? 'var(--bad)' : 'var(--warn)'}">${daysTo(x.end_date) < 0 ? 'خلص من ' + -daysTo(x.end_date) + ' يوم' : 'باقي ' + daysTo(x.end_date) + ' يوم'}</td></tr>`).join('')}</tbody></table>` : '<p class="mut">مفيش عقود بتخلص قريب.</p>'}</div></div>
    <div class="card" style="margin-top:12px"><b>حالة الوحدات</b><div class="ustrip">${Object.entries(USTAT).map(([k, [l, c]]) => { const n = U.filter(x => x.status === k).length; return n ? `<div style="flex:${n};background:${c}" title="${l}: ${n}">${l} ${n}</div>` : ''; }).join('')}</div></div>`;
  else if (O.tab === 'units') { const fl = [...new Set(U.map(x => x.floor || '—'))];
    body = `<div class="acts" style="margin-top:0"><button id="uAdd" class="p">+ وحدة</button><label class="btn" style="margin:0">⬆ استيراد وحدات من إكسل<input id="uImp" type="file" accept=".xlsx,.xls,.csv" hidden></label><button type="button" id="selT" class="${O.selMode ? 'p' : ''}">${O.selMode ? 'إنهاء التحديد' : '☑ تحديد متعدد'}</button>${!O.mall && M.length > 1 ? '<span class="mut">اختار المول من فوق عشان تضيف وحدات</span>' : ''}</div>
      ${U.length ? fl.map(f => `<div class="tsub">${esc(f)} <span class="mut">(${U.filter(x => (x.floor || '—') === f).length})</span>${O.selMode ? ` <a href="#" data-selall="${esc(f)}">تحديد الدور</a>` : ''}</div><div class="ugrid">${U.filter(x => (x.floor || '—') === f).map(unitTile).join('')}</div>`).join('') : '<p class="mut">لسه مفيش وحدات. ضيفها واحدة واحدة أو ارفع شيت إكسل فيه أعمدة: الوحدة، الدور، المساحة الداخلية، المساحة الخارجية، النوع، النشاط.</p>'}`; }
  else if (O.tab === 'leases') body = `<div class="acts" style="margin-top:0"><button id="lAdd" class="p">+ عقد جديد</button></div>${L.length ? `<div class="scroll"><table class="stack"><thead><tr><th>الوحدة</th><th>المستأجر</th><th>المدة</th><th class="n">الإيجار الشهري الحالي</th><th>السداد</th><th class="n">المستحق لحد النهارده</th><th class="n">المدفوع</th><th class="n">الرصيد</th></tr></thead><tbody>${[...L].sort((a, b) => (a.status === 'active' ? 0 : 1) - (b.status === 'active' ? 0 : 1) || a.end_date.localeCompare(b.end_date)).map(x => { const b = B[x.id], dt = daysTo(x.end_date);
      return `<tr class="pick${x.status === 'ended' ? ' mutr' : ''}" data-lease="${x.id}"><td data-l="الوحدة"><b>${esc(uOf(x.unit_id)?.code)}</b>${!O.mall ? ` <span class="tag">${esc(mOf(uOf(x.unit_id)?.mall_id)?.name || '')}</span>` : ''}</td><td data-l="المستأجر">${esc(tOf(x.tenant_id)?.name || '')}</td><td data-l="المدة">${fmtD(x.start_date)} ← ${fmtD(x.end_date)}${x.status === 'ended' ? ' <span class="tag">منتهي</span>' : dt <= 90 ? ` <span class="tag" style="color:var(--warn)">${dt < 0 ? 'خلص' : 'باقي ' + dt + ' يوم'}</span>` : ''}</td><td class="n" data-l="الإيجار">${nf(curRent(x, C), 0)}</td><td data-l="السداد">${PEV[x.pay_every]}${+x.escalation_pct ? ` · زيادة ${x.escalation_pct}%` : ''}</td><td class="n" data-l="المستحق">${nf(b.due, 0)}</td><td class="n" data-l="المدفوع">${nf(b.paid, 0)}</td><td class="n" data-l="الرصيد"><b style="color:${b.bal > 0.5 ? 'var(--bad)' : 'var(--ok)'}">${nf(b.bal, 0)}</b></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="mut">لسه مفيش عقود.</p>'}`;
  else if (O.tab === 'clients') body = clientsPane(U, B);
  else if (O.tab === 'wait') body = waitPane();
  else if (O.tab === 'owners') body = ownersPane(U, B);
  else if (O.tab === 'tenants') body = tenantsPane(B);
  else body = arr.length ? `<div class="vlist">${arr.sort((a, b) => B[b.id].late - B[a.id].late).map(x => { const b = B[x.id], tn = tOf(x.tenant_id), un = uOf(x.unit_id);
      const msg = encodeURIComponent(`السلام عليكم ${tn?.name || ''}،\nنفيدكم بوجود مستحقات على وحدة ${un?.code || ''} بـ${mOf(un?.mall_id)?.name || ''} بقيمة ${nf(b.bal, 0)} جنيه، مستحقة من ${fmtD(b.oldest)}.\nبرجاء السداد في أقرب وقت. شكراً.`);
      const wa = tn?.phone ? (d => d.startsWith('0') ? '20' + d.slice(1) : d)(String(tn.phone).replace(/\D/g, '')) : '';
      return `<div class="vrow"><div style="flex:1;min-width:0"><b>${esc(un?.code)} – ${esc(tn?.name || '')}</b>${!O.mall ? ` <span class="tag">${esc(mOf(un?.mall_id)?.name || '')}</span>` : ''}<div class="mut" style="font-size:12px">متأخر من ${fmtD(b.oldest)} (${b.late} يوم) · مستحق ${nf(b.due, 0)} · مدفوع ${nf(b.paid, 0)}</div></div><b style="color:var(--bad);font-size:18px">${nf(b.bal, 0)}</b><div class="vacts"><button type="button" class="p" data-pay="${x.id}">تسجيل دفعة</button>${wa ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${msg}">واتساب تذكير</a>` : ''}<button type="button" data-lease="${x.id}">كشف حساب</button></div></div>`; }).join('')}</div>` : '<div class="note">✓ مفيش متأخرات – كل العقود منتظمة.</div>';
  $('#main').innerHTML = `<div class="sttabs" style="margin-top:0"><div class="seg"><button type="button" data-mall="" class="${!O.mall ? 'on' : ''}">كل المولات</button>${M.map(x => `<button type="button" data-mall="${x.id}" class="${O.mall === x.id ? 'on' : ''}">${esc(x.name)}</button>`).join('')}<button type="button" id="mAdd">+ مول</button></div></div>
  ${O.mall ? `<p class="mut" style="margin:6px 0 0">${esc(mOf(O.mall)?.place || '')} · <a href="#" id="mEd">تعديل بيانات المول</a></p>` : ''}
  <div class="sttabs"><div class="seg">${tabs.map(([k, l]) => `<button type="button" data-otab="${k}" class="${O.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div><div style="margin-top:12px">${body}</div>`;
  document.querySelectorAll('[data-mall]').forEach(b => b.onclick = () => { O.mall = b.dataset.mall; drawOps(); });
  document.querySelectorAll('[data-otab]').forEach(b => b.onclick = () => { O.tab = b.dataset.otab; O.selMode = false; O.sel = new Set(); drawOps(); });
  O.sel ||= new Set(); selBar();
  $('#mAdd').onclick = () => mallEdit(null); $('#mEd') && ($('#mEd').onclick = e => { e.preventDefault(); mallEdit(mOf(O.mall)); });
  $('#uAdd') && ($('#uAdd').onclick = () => { if (!O.mall && M.length > 1) return toast('اختار المول الأول'); unitEdit({ mall_id: O.mall || M[0].id, status: 'vacant' }); });
  $('#lAdd') && ($('#lAdd').onclick = () => leaseEdit({}));
  $('#uImp') && ($('#uImp').onchange = e => { const f = e.target.files[0]; e.target.value = ''; importUnits(f, O.mall); });
  $('#main').onclick = e => {
    if (e.target.closest('#selT')) { O.selMode = !O.selMode; O.sel = new Set(); return drawOps(); }
    const sa = e.target.closest('[data-selall]'); if (sa) { e.preventDefault(); const L = U.filter(x => (x.floor || '—') === sa.dataset.selall), all = L.every(x => O.sel.has('u:' + x.id)); L.forEach(x => all ? O.sel.delete('u:' + x.id) : O.sel.add('u:' + x.id)); return drawOps(); }
    const sv = e.target.closest('[data-selvis]'); if (sv) { e.preventDefault(); const K = sv.dataset.selvis.split(','), all = K.every(k => O.sel.has(k)); K.forEach(k => all ? O.sel.delete(k) : O.sel.add(k)); return drawOps(); }
    const pk = e.target.closest('[data-pick]'); if (pk) { const k = pk.dataset.pick; O.sel.has(k) ? O.sel.delete(k) : O.sel.add(k); return drawOps(); }
    if (O.selMode && e.target.closest('[data-unit]')) { const k = 'u:' + e.target.closest('[data-unit]').dataset.unit; O.sel.has(k) ? O.sel.delete(k) : O.sel.add(k); return drawOps(); }
    const un = e.target.closest('[data-unit]'), ls = e.target.closest('[data-lease]'), py = e.target.closest('[data-pay]');
    const ow = e.target.closest('[data-owner]'), tn = e.target.closest('[data-tenant]');
    if (e.target.closest('#owAdd')) return ownerEdit({}); if (e.target.closest('#tnAdd')) return tenantEdit({});
    const ca = e.target.closest('[data-cadd]'); if (ca) { const k = ca.dataset.cadd; return k === 'owner' ? ownerEdit({}) : k === 'tenant' ? tenantEdit({}) : leadEdit({ kind: k }); }
    const cf = e.target.closest('[data-cf]'); if (cf) { O.cf = cf.dataset.cf; return drawOps(); } const ld = e.target.closest('[data-lead]'); if (ld) return leadView(ld.dataset.lead);
    if (ow) return ownerView(ow.dataset.owner); if (tn) return tenantView(tn.dataset.tenant);
    if (py) return payEdit(py.dataset.pay); if (ls) return leaseView(ls.dataset.lease); if (un) return unitEdit(O.U.find(x => x.id === un.dataset.unit)); };
  $('#owImp') && ($('#owImp').onchange = e => importOwners(e.target.files[0]));
  $('#owQ') && ($('#owQ').onchange = e => { O.oq = e.target.value.trim(); drawOps(); }); $('#tnQ') && ($('#tnQ').onchange = e => { O.tq = e.target.value.trim(); drawOps(); }); $('#clQ') && ($('#clQ').onchange = e => { O.cq = e.target.value.trim(); drawOps(); });
}
function bindOpsMall() { const f = $('#mF'); if (f) f.onsubmit = async e => { e.preventDefault(); const { error } = await S.sb.from('malls').insert({ name: f.name.value.trim(), place: f.place.value.trim() || null }); if (error) return toast(error.message); renderOps(); }; }
function odlg(html, wide) { const d = document.createElement('dialog'); d.className = 'adlg' + (wide ? ' wide' : ''); d.innerHTML = html; document.body.append(d); d.showModal(); const close = () => { d.close(); d.remove(); }; d.addEventListener('click', e => { if (e.target === d || e.target.closest('.dx')) close(); }); return { d, close }; }
function mallEdit(m) {
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">${m ? 'تعديل المول' : 'مول جديد'}</h3><button type="button" class="dx">✕</button></div><div class="grid"><label class="wide">الاسم<input name="name" required value="${esc(m?.name || '')}"></label><label class="wide">المكان<input name="place" value="${esc(m?.place || '')}"></label><label class="wide">ملاحظات<input name="notes" value="${esc(m?.notes || '')}"></label></div><div class="acts"><button class="p">حفظ</button></div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, row = { name: f.name.value.trim(), place: f.place.value.trim() || null, notes: f.notes.value.trim() || null };
    const { error } = m ? await S.sb.from('malls').update(row).eq('id', m.id) : await S.sb.from('malls').insert({ ...row, sort: S.ops.M.length }); if (error) return toast(error.message); close(); renderOps(); };
}
function unitEdit(u) {
  const O = S.ops, ls = u.id && O.L.filter(x => x.unit_id === u.id).sort((a, b) => b.start_date.localeCompare(a.start_date)), cur = ls && ls.find(x => x.status === 'active');
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">${u.id ? 'وحدة ' + esc(u.code) : 'وحدة جديدة'}</h3><button type="button" class="dx">✕</button></div><div class="grid">
    <label>رقم الوحدة<input name="code" required value="${esc(u.code || '')}"></label><label>الدور<input name="floor" list="flL" value="${esc(u.floor || '')}"><datalist id="flL">${[...new Set(O.U.map(x => x.floor).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label>المساحة الداخلية م2<span class="dxl" ${u.duplex ? '' : 'hidden'}> (الدور الأساسي)</span><input name="area" type="number" step="any" value="${u.area ?? ''}"></label>
    <label class="wide chk"><input type="checkbox" name="duplex"${u.duplex ? ' checked' : ''}> دوبلكس – الوحدة على دورين</label>
    <label class="dx2" ${u.duplex ? '' : 'hidden'}>الدور التاني<input name="floor2" list="flL" value="${esc(u.floor2 || '')}"></label><label class="dx2" ${u.duplex ? '' : 'hidden'}>مساحة الدور التاني م2<input name="area2" type="number" step="any" value="${u.area2 ?? ''}"></label>
    <label class="wide chk"><input type="checkbox" name="hasout"${u.area_out ? ' checked' : ''}> ليها مساحة خارجية (تراس / سيتنج / واجهة)</label><label class="ox2" ${u.area_out ? '' : 'hidden'}>المساحة الخارجية م2<input name="area_out" type="number" step="any" value="${u.area_out ?? ''}"></label><label>نوع الوحدة<input name="utype" list="utL" value="${esc(u.utype || '')}"><datalist id="utL">${utypes().map(x => `<option value="${esc(x)}">`).join('')}</datalist></label><label>النشاط<input name="activity" value="${esc(u.activity || '')}"></label>
    <label>الحالة<select name="status">${Object.entries(USTAT).map(([k, [l]]) => `<option value="${k}"${u.status === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label class="wide">ملاحظات<input name="notes" value="${esc(u.notes || '')}"></label></div>
    <div class="acts"><button class="p">حفظ</button>${u.id ? (cur ? `<button type="button" data-open="${cur.id}">فتح العقد الحالي</button>` : '<button type="button" id="uNewL">+ عقد للوحدة</button>') : ''}${u.id && !(ls || []).length ? '<button type="button" class="danger" id="uDel">حذف</button>' : ''}</div>
    ${u.id ? `<h4>الملاك</h4>${ownersOf(u.id).length ? `<div class="vlist">${ownersOf(u.id).map(o => `<div class="vrow pick" data-vo="${o.id}"><b style="flex:1">${esc(o.name)}</b><span class="mut">${o.link.share_pct != 100 ? nf(o.link.share_pct) + '% · ' : ''}${o.phone ? esc(o.phone) : ''}${o.link.since ? ' · من ' + fmtD(o.link.since) : ''}</span></div>`).join('')}</div>` : '<p class="mut" style="margin:0">الوحدة ملك الشركة (مفيش مالك مسجل).</p>'}<div class="acts" style="margin-top:6px"><button type="button" id="uOwn">+ ربط مالك</button></div>` : ''}
    ${u.id && ['vacant', 'fitout'].includes(u.status) ? `<h4>قائمة الانتظار المناسبة للوحدة (${waitFor(u).length})</h4>${waitFor(u).length ? `<div class="vlist">${waitFor(u).map((x, k) => `<div class="vrow pick" data-vl="${x.id}"><span class="qn">${k + 1}</span><b style="flex:1">${esc(x.name)}</b><span class="mut" style="font-size:12px">${LK[x.kind]} · ${esc(x.utype || 'أي نوع')}${x.budget ? ' · ميزانية ' + nf(x.budget, 0) : ''} · من ${fmtD((x.created_at || today()).slice(0, 10))}</span></div>`).join('')}</div>` : '<p class="mut" style="margin:0">مفيش طلبات مطابقة.</p>'}` : ''}
    ${(ls || []).length ? `<h4>العقود</h4><div class="vlist">${ls.map(x => `<div class="vrow pick" data-open="${x.id}"><b style="flex:1">${esc(O.T.find(t => t.id === x.tenant_id)?.name || '')}</b><span class="mut">${fmtD(x.start_date)} ← ${fmtD(x.end_date)}</span>${x.status === 'ended' ? '<span class="tag">منتهي</span>' : ''}</div>`).join('')}</div>` : ''}</form>`);
  { const f = d.querySelector('form'), sy = () => { d.querySelectorAll('.dx2').forEach(x => x.hidden = !f.duplex.checked); d.querySelector('.dxl').hidden = !f.duplex.checked; d.querySelector('.ox2').hidden = !f.hasout.checked; }; f.duplex.onchange = f.hasout.onchange = sy; }
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, row = { mall_id: u.mall_id, code: f.code.value.trim(), floor: f.floor.value.trim() || null, area: f.area.value === '' ? null : +f.area.value, area_out: f.hasout.checked && f.area_out.value !== '' ? +f.area_out.value : null, duplex: f.duplex.checked, floor2: f.duplex.checked ? f.floor2.value.trim() || null : null, area2: f.duplex.checked && f.area2.value !== '' ? +f.area2.value : null, activity: f.activity.value.trim() || null, utype: f.utype.value.trim() || null, status: f.status.value, notes: f.notes.value.trim() || null };
    const { error } = u.id ? await S.sb.from('mall_units').update(row).eq('id', u.id) : await S.sb.from('mall_units').insert({ ...row, sort: O.U.length }); if (error) return toast(error.message.includes('duplicate') ? 'رقم الوحدة ده موجود في المول' : error.message); close(); renderOps(); };
  d.addEventListener('click', async e => { const o = e.target.closest('[data-open]'); if (o) { close(); return leaseView(o.dataset.open); } if (e.target.id === 'uNewL') { close(); return leaseEdit({ unit_id: u.id }); }
    const vo = e.target.closest('[data-vo]'); if (vo) { close(); return ownerView(vo.dataset.vo); } const vl = e.target.closest('[data-vl]'); if (vl) { close(); return leadView(vl.dataset.vl); } if (e.target.id === 'uOwn') { close(); return linkOwner({ unit_id: u.id }); }
    if (e.target.id === 'uDel') { if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('mall_units').delete().eq('id', u.id); if (error) return toast(error.message); close(); renderOps(); } });
}
function leaseEdit(L) {
  const O = S.ops, mOf = id => O.M.find(x => x.id === id)?.name || '', t = L.tenant_id && O.T.find(x => x.id === L.tenant_id);
  const uo = O.U.filter(x => !O.mall || x.mall_id === O.mall).map(x => `<option value="${x.id}"${x.id === L.unit_id ? ' selected' : ''}>${esc(x.code)}${O.M.length > 1 ? ' – ' + esc(mOf(x.mall_id)) : ''}${x.status === 'leased' && x.id !== L.unit_id ? ' (مؤجرة)' : ''}</option>`).join('');
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">${L.id ? 'تعديل العقد' : 'عقد إيجار جديد'}</h3><button type="button" class="dx">✕</button></div><div class="grid">
    <label>الوحدة<select name="unit" required>${uo}</select></label><label>المستأجر<input name="tn" required list="tnL" value="${esc(t?.name || '')}"><datalist id="tnL">${O.T.map(x => `<option value="${esc(x.name)}">`).join('')}</datalist></label><label>تليفون المستأجر<input name="tp" dir="ltr" value="${esc(t?.phone || '')}"></label>
    <label>بداية العقد<input name="sd" type="date" required value="${L.start_date || today()}"></label><label>نهاية العقد<input name="ed" type="date" required value="${L.end_date || DS(TD(addM(today(), 12)) - 864e5)}"></label>
    <label>الإيجار الشهري<input name="rent" type="number" step="any" required value="${L.rent ?? ''}"></label><label>السداد<select name="pe">${Object.entries(PEV).map(([k, l]) => `<option value="${k}"${+L.pay_every === +k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label>الزيادة السنوية %<input name="esc" type="number" step="any" value="${L.escalation_pct ?? 0}"></label><label>الزيادة كل (شهر)<input name="every" type="number" value="${L.escalation_every ?? 12}"></label>
    <label>مصاريف خدمات شهرية<input name="svc" type="number" step="any" value="${L.service_fee ?? 0}"></label><label>التأمين<input name="dep" type="number" step="any" value="${L.deposit ?? 0}"></label><label class="wide">ملاحظات<input name="notes" value="${esc(L.notes || '')}"></label></div>
    <p class="mut" style="font-size:12px">الأقساط المستحقة بتتولد لوحدها من شروط العقد (الإيجار بالزيادة + الخدمات + التأمين). تعديل الشروط بيعيد توليد الأقساط، والمدفوعات مش بتتأثر.</p><div class="acts"><button class="p">حفظ</button></div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, b = e.submitter || f.querySelector('.p'); b.disabled = true;
    try {
      let tn = O.T.find(x => x.name === f.tn.value.trim());
      if (!tn) { const r = await S.sb.from('tenants').insert({ name: f.tn.value.trim(), phone: f.tp.value.trim() || null }).select().single(); if (r.error) throw r.error; tn = r.data; }
      else if (f.tp.value.trim() && f.tp.value.trim() !== tn.phone) await S.sb.from('tenants').update({ phone: f.tp.value.trim() }).eq('id', tn.id);
      const row = { unit_id: f.unit.value, tenant_id: tn.id, start_date: f.sd.value, end_date: f.ed.value, rent: +f.rent.value, pay_every: +f.pe.value, escalation_pct: +f.esc.value || 0, escalation_every: +f.every.value || 12, service_fee: +f.svc.value || 0, deposit: +f.dep.value || 0, notes: f.notes.value.trim() || null };
      if (row.end_date < row.start_date) throw new Error('نهاية العقد قبل بدايته');
      const r = L.id ? await S.sb.from('leases').update(row).eq('id', L.id).select().single() : await S.sb.from('leases').insert({ ...row, status: 'active' }).select().single(); if (r.error) throw r.error;
      await regenCharges(r.data); if (!L.id) await S.sb.from('mall_units').update({ status: 'leased' }).eq('id', row.unit_id);
      toast('اتحفظ العقد'); close(); await renderOps(); leaseView(r.data.id);
    } catch (er) { b.disabled = false; toast(er.message); } };
}
async function regenCharges(L) { const r1 = await S.sb.from('lease_charges').delete().eq('lease_id', L.id).in('kind', ['rent', 'service', 'deposit']); if (r1.error) throw r1.error; const rows = genCharges(L); for (let k = 0; k < rows.length; k += 300) { const r = await S.sb.from('lease_charges').insert(rows.slice(k, k + 300)); if (r.error) throw r.error; } }
function leaseView(id) {
  const O = S.ops, L = O.L.find(x => x.id === id); if (!L) return; const u = O.U.find(x => x.id === L.unit_id), t = O.T.find(x => x.id === L.tenant_id), m = O.M.find(x => x.id === u?.mall_id), b = leaseBal(L, O.C, O.P);
  const rows = [...O.C.filter(c => c.lease_id === id).map(c => ({ d: c.due_date, t: 'c', c })), ...O.P.filter(p => p.lease_id === id).map(p => ({ d: p.pay_date, t: 'p', p }))].sort((a, b) => a.d.localeCompare(b.d) || (a.t === 'c' ? -1 : 1));
  let run = 0; const st = rows.filter(r => r.t === 'p' || r.d <= addM(today(), 3)).map(r => { if (r.t === 'c') run += +r.c.amount; else run -= +r.p.amount; const fut = r.t === 'c' && r.d > today();
    return `<tr class="${fut ? 'mutr' : ''}"><td>${fmtD(r.d)}</td><td>${r.t === 'c' ? `${CHK[r.c.kind]}${r.c.period_from ? ` <span class="mut" style="font-size:12px">${fmtD(r.c.period_from)} – ${fmtD(r.c.period_to)}</span>` : ''}${r.c.note && r.c.kind === 'other' ? ' – ' + esc(r.c.note) : ''}${fut ? ' <span class="tag">لسه</span>' : ''}` : `<b style="color:var(--ok)">دفعة</b> ${esc([r.p.method, r.p.ref, r.p.notes].filter(Boolean).join(' · '))} <button type="button" class="danger xs" data-pdel="${r.p.id}">✕</button>`}</td><td class="n">${r.t === 'c' ? nf(r.c.amount, 0) : ''}</td><td class="n" style="color:var(--ok)">${r.t === 'p' ? nf(r.p.amount, 0) : ''}</td><td class="n">${fut ? '' : nf(run, 0)}</td></tr>`; }).join('');
  const { d, close } = odlg(`<div class="dh"><div><h3 style="margin:0">${esc(u?.code || '')} – <a href="#" data-gotn="${t?.id}">${esc(t?.name || '')}</a></h3>${ownersOf(L.unit_id).length ? `<div class="mut" style="font-size:12px">المالك: ${ownersOf(L.unit_id).map(o => esc(o.name)).join('، ')}</div>` : ''}<div class="mut" style="font-size:13px">${esc(m?.name || '')} · ${fmtD(L.start_date)} ← ${fmtD(L.end_date)} · ${PEV[L.pay_every]} · الإيجار الحالي ${nf(curRent(L, O.C), 0)} ج/شهر${+L.escalation_pct ? ` · زيادة ${L.escalation_pct}% كل ${L.escalation_every} شهر` : ''}${L.status === 'ended' ? ' · <b>منتهي ' + fmtD(L.ended_on) + '</b>' : ''}</div></div><button type="button" class="dx">✕</button></div>
    <div class="why-f"><div><span>المستحق لحد النهارده</span><b>${nf(b.due, 0)}</b></div><i>−</i><div><span>المدفوع</span><b>${nf(b.paid, 0)}</b></div><i>=</i><div class="${b.bal > 0.5 ? 'bad' : 'ok'}"><span>${b.bal > 0.5 ? 'متأخرات' : b.bal < -0.5 ? 'رصيد مقدم' : 'منتظم'}</span><b>${nf(Math.abs(b.bal), 0)}</b></div>${b.oldest ? `<div><span>متأخر من</span><b style="font-size:15px">${fmtD(b.oldest)}</b></div>` : ''}</div>
    <div class="acts"><button type="button" class="p" data-pay="${id}">+ تسجيل دفعة</button><button type="button" id="lOther">+ مستحق إضافي</button><button type="button" id="lEdit">تعديل العقد</button>${L.status === 'active' ? '<button type="button" id="lEnd">إنهاء العقد</button>' : ''}<button type="button" id="lPrint">🖨 كشف حساب</button></div>
    <h4>كشف الحساب</h4><div class="scroll" style="max-height:50vh;overflow:auto"><table class="whyt"><thead><tr><th>التاريخ</th><th>البيان</th><th class="n">مستحق</th><th class="n">مدفوع</th><th class="n">الرصيد</th></tr></thead><tbody>${st || '<tr><td colspan="5" class="mut">–</td></tr>'}</tbody></table></div><p class="mut" style="font-size:12px">ظاهر المستحقات لحد 3 شهور قدام. إجمالي قيمة العقد ${nf(b.total, 0)}.</p>`, true);
  d.addEventListener('click', async e => {
    if (e.target.closest('[data-pay]')) { close(); return payEdit(id); }
    const gt = e.target.closest('[data-gotn]'); if (gt) { e.preventDefault(); close(); return tenantView(gt.dataset.gotn); }
    if (e.target.id === 'lEdit') { close(); return leaseEdit(L); }
    if (e.target.id === 'lPrint') return printStatement(L, u, t, m, rows, b);
    if (e.target.id === 'lOther') { const a = prompt('قيمة المستحق الإضافي (مثلاً غرامة أو كهرباء)'); if (!a) return; const n = prompt('البيان', 'كهرباء'); const r = await S.sb.from('lease_charges').insert({ lease_id: id, due_date: today(), kind: 'other', amount: +a, note: n || null }); if (r.error) return toast(r.error.message); close(); await renderOps(); return leaseView(id); }
    if (e.target.id === 'lEnd') { const dt = prompt('تاريخ إنهاء العقد (YYYY-MM-DD)', today()); if (!dt) return; const r = await S.sb.from('leases').update({ status: 'ended', ended_on: dt }).eq('id', id).select().single(); if (r.error) return toast(r.error.message); try { await regenCharges(r.data); } catch (er) { return toast(er.message); } await S.sb.from('mall_units').update({ status: 'vacant' }).eq('id', L.unit_id); toast('اتنهى العقد والوحدة بقت فاضية'); close(); return renderOps(); }
    const pd = e.target.closest('[data-pdel]'); if (pd) { if (pd.dataset.sure !== '1') { pd.dataset.sure = '1'; pd.textContent = 'متأكد؟'; return; } const r = await S.sb.from('lease_payments').delete().eq('id', pd.dataset.pdel); if (r.error) return toast(r.error.message); close(); await renderOps(); leaseView(id); }
  });
}
function payEdit(id) {
  const O = S.ops, L = O.L.find(x => x.id === id), b = leaseBal(L, O.C, O.P), u = O.U.find(x => x.id === L.unit_id);
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">دفعة – ${esc(u?.code || '')} ${esc(O.T.find(x => x.id === L.tenant_id)?.name || '')}</h3><button type="button" class="dx">✕</button></div><div class="grid">
    <label>المبلغ<input name="a" type="number" step="any" required value="${b.bal > 0 ? Math.round(b.bal) : ''}"></label><label>التاريخ<input name="d" type="date" value="${today()}"></label>
    <label>الطريقة<select name="m"><option>تحويل بنكي</option><option>كاش</option><option>شيك</option><option>انستاباي</option></select></label><label>رقم الإيصال / الشيك<input name="r"></label><label class="wide">ملاحظات<input name="n"></label></div><div class="acts"><button class="p">تسجيل</button></div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target; const r = await S.sb.from('lease_payments').insert({ lease_id: id, amount: +f.a.value, pay_date: f.d.value || today(), method: f.m.value, ref: f.r.value.trim() || null, notes: f.n.value.trim() || null });
    if (r.error) return toast(r.error.message); toast('اتسجلت الدفعة'); close(); await renderOps(); leaseView(id); };
}
function printStatement(L, u, t, m, rows, b) {
  let run = 0; const tr = rows.filter(r => r.t === 'p' || r.d <= today()).map(r => { if (r.t === 'c') run += +r.c.amount; else run -= +r.p.amount; return `<tr><td>${fmtD(r.d)}</td><td>${r.t === 'c' ? CHK[r.c.kind] + (r.c.period_from ? ` (${fmtD(r.c.period_from)} – ${fmtD(r.c.period_to)})` : '') + (r.c.kind === 'other' && r.c.note ? ' – ' + esc(r.c.note) : '') : 'دفعة ' + esc([r.p.method, r.p.ref].filter(Boolean).join(' – '))}</td><td>${r.t === 'c' ? nf(r.c.amount, 0) : ''}</td><td>${r.t === 'p' ? nf(r.p.amount, 0) : ''}</td><td>${nf(run, 0)}</td></tr>`; }).join('');
  const w = window.open('', '_blank'); if (!w) return toast('اسمح بالنوافذ المنبثقة');
  w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>كشف حساب ${esc(u?.code || '')}</title><base href="${location.href.split('#')[0]}"><style>@page{size:A4;margin:14mm}body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;font-size:13px;color:#111}.top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #f26b1d;padding-bottom:8px}.logo .lk{display:none}.logo img{height:48px}table{width:100%;border-collapse:collapse;margin-top:12px}th{background:#1b1c1e;color:#fff;padding:6px}td{border-bottom:1px solid #ddd;padding:5px;text-align:center}td:nth-child(2){text-align:right}.tot{margin-top:12px;font-size:16px;font-weight:700}</style></head><body>
  <div class="top"><div><h2 style="margin:0">كشف حساب مستأجر</h2><div>${esc(m?.name || '')} – وحدة ${esc(u?.code || '')}</div><div>المستأجر: <b>${esc(t?.name || '')}</b> · العقد ${fmtD(L.start_date)} – ${fmtD(L.end_date)}</div><div>حتى ${fmtD(today())}</div></div>${LOGO()}</div>
  <table><thead><tr><th>التاريخ</th><th>البيان</th><th>مستحق</th><th>مدفوع</th><th>الرصيد</th></tr></thead><tbody>${tr}</tbody></table>
  <div class="tot">${b.bal > 0.5 ? `المستحق على المستأجر: <span style="color:#b3261e">${nf(b.bal, 0)} جنيه</span>` : 'لا توجد مستحقات متأخرة'}</div><script>window.onload=()=>setTimeout(()=>print(),400)<\/script></body></html>`); w.document.close();
}
/* bulk select: units & clients */
function selBar() {
  const O = S.ops; document.querySelector('.selbar')?.remove(); if (!O.selMode || !O.sel.size) return;
  const K = [...O.sel], units = K.filter(k => k.startsWith('u:')).length, leads = K.filter(k => /^(rent|buy):/.test(k)).length, others = K.length - units;
  const bar = document.createElement('div'); bar.className = 'selbar';
  bar.innerHTML = `<b>${K.length} محدد</b>${units ? '<button type="button" id="bEd" class="p">تعديل جماعي</button>' : ''}${leads ? '<button type="button" id="bSt">تغيير حالة الطلبات</button>' : ''}<button type="button" id="bDel" class="danger">حذف</button><button type="button" id="bClr">إلغاء التحديد</button>`;
  document.body.append(bar);
  bar.querySelector('#bClr').onclick = () => { O.sel = new Set(); drawOps(); };
  bar.querySelector('#bEd') && (bar.querySelector('#bEd').onclick = bulkUnitEdit);
  bar.querySelector('#bSt') && (bar.querySelector('#bSt').onclick = bulkLeadStatus);
  bar.querySelector('#bDel').onclick = bulkDelete;
}
function bulkUnitEdit() {
  const O = S.ops, ids = [...O.sel].filter(k => k.startsWith('u:')).map(k => k.slice(2));
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">تعديل ${ids.length} وحدة مرة واحدة</h3><button type="button" class="dx">✕</button></div><p class="mut" style="font-size:13px;margin-top:0">املا بس الخانات اللي عاوز تغيّرها – الفاضي بيفضل زي ما هو في كل وحدة.</p><div class="grid">
    <label>الدور<input name="floor" list="flLb"><datalist id="flLb">${[...new Set(O.U.map(x => x.floor).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label>نوع الوحدة<input name="utype" list="utLb"><datalist id="utLb">${utypes().map(x => `<option value="${esc(x)}">`).join('')}</datalist></label><label>النشاط<input name="activity"></label>
    <label>الحالة<select name="status"><option value="">— زي ما هي —</option>${Object.entries(USTAT).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
    <label>المساحة الداخلية م2<input name="area" type="number" step="any"></label><label>المساحة الخارجية م2<input name="area_out" type="number" step="any"></label>
    ${O.M.length > 1 ? `<label>نقل لمول<select name="mall"><option value="">— زي ما هي —</option>${O.M.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label>` : ''}<label class="wide">ملاحظات<input name="notes"></label></div>
    <div class="acts"><button class="p">تطبيق على ${ids.length} وحدة</button></div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, row = {};
    ['floor', 'utype', 'activity', 'notes'].forEach(k => { if (f[k].value.trim()) row[k] = f[k].value.trim(); }); ['area', 'area_out'].forEach(k => { if (f[k].value !== '') row[k] = +f[k].value; });
    if (f.status.value) row.status = f.status.value; if (f.mall && f.mall.value) row.mall_id = f.mall.value;
    if (!Object.keys(row).length) return toast('مفيش حاجة اتغيرت'); const { error } = await S.sb.from('mall_units').update(row).in('id', ids);
    if (error) return toast(error.message.includes('duplicate') ? 'فيه رقم وحدة متكرر في المول اللي بتنقل له' : error.message); toast(`✓ اتعدلت ${ids.length} وحدة`); close(); O.sel = new Set(); renderOps(); };
}
function bulkLeadStatus() {
  const O = S.ops, ids = [...O.sel].filter(k => /^(rent|buy):/.test(k)).map(k => k.split(':')[1]);
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">حالة ${ids.length} طلب</h3><button type="button" class="dx">✕</button></div><div class="grid"><label class="wide">الحالة الجديدة<select name="st">${Object.entries(LST).map(([k, [, t]]) => `<option value="${k}">${t}</option>`).join('')}</select></label></div><div class="acts"><button class="p">تطبيق</button></div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const { error } = await S.sb.from('leads').update({ status: e.target.st.value, updated_at: new Date().toISOString() }).in('id', ids); if (error) return toast(error.message); toast('✓ اتحدثت الحالة'); close(); O.sel = new Set(); renderOps(); };
}
async function bulkDelete() {
  const O = S.ops, K = [...O.sel], g = p => K.filter(k => k.startsWith(p + ':')).map(k => k.split(':')[1]);
  const U = g('u'), W = g('owner'), Tn = g('tenant'), Ld = [...g('rent'), ...g('buy')];
  const uBlock = U.filter(id => O.L.some(l => l.unit_id === id)), tBlock = Tn.filter(id => O.L.some(l => l.tenant_id === id));
  const U2 = U.filter(id => !uBlock.includes(id)), T2 = Tn.filter(id => !tBlock.includes(id)), total = U2.length + W.length + T2.length + Ld.length;
  const { d, close } = odlg(`<div class="dh"><h3 style="margin:0">حذف ${total} عنصر</h3><button type="button" class="dx">✕</button></div>
    <ul style="margin:6px 0;padding-inline-start:18px">${U2.length ? `<li>${U2.length} وحدة</li>` : ''}${W.length ? `<li>${W.length} مالك (وربطهم بالوحدات)</li>` : ''}${T2.length ? `<li>${T2.length} مستأجر</li>` : ''}${Ld.length ? `<li>${Ld.length} طلب إيجار/شراء</li>` : ''}</ul>
    ${uBlock.length || tBlock.length ? `<div class="note">مش هيتمسح – عليهم عقود (امسح العقود أو أنهيها الأول): ${[...uBlock.map(id => O.U.find(u => u.id === id)?.code), ...tBlock.map(id => O.T.find(t => t.id === id)?.name)].map(esc).join('، ')}</div>` : ''}
    <p style="color:var(--bad)">الحذف نهائي ومش هيترجع.</p><div class="acts">${total ? `<button type="button" class="danger" id="bGo">حذف ${total} نهائياً</button>` : ''}<button type="button" class="dx">إلغاء</button></div>`);
  d.querySelector('#bGo') && (d.querySelector('#bGo').onclick = async () => { const errs = [];
    for (const [t, ids] of [['leads', Ld], ['unit_owners', W], ['tenants', T2], ['mall_units', U2]]) if (ids.length) { const { error } = await S.sb.from(t).delete().in('id', ids); if (error) errs.push(error.message); }
    if (errs.length) toast('حصلت مشكلة: ' + errs[0]); else toast(`✓ اتمسح ${total} عنصر`); close(); O.sel = new Set(); O.selMode = false; renderOps(); });
}
/* clients (CRM): owners, tenants, rent/buy prospects + waiting list by unit type */
const LK = { rent: 'طالب إيجار', buy: 'طالب شراء' }, LST = { waiting: ['pend', 'في الانتظار'], contacted: ['run', 'اتواصلنا'], offered: ['run', 'اتعرض عليه وحدة'], won: ['appr', 'اتعاقد'], lost: ['ret', 'مش مهتم'] };
const CTYPE = { owner: ['مالك', '#7a4fb3'], tenant: ['مستأجر', '#1d7a4f'], rent: ['طالب إيجار', '#c98a12'], buy: ['طالب شراء', '#2e6f9e'] };
const utypes = () => [...new Set(['محل تجاري', 'مكتب إداري', 'عيادة', 'مطعم / كافيه', 'فود كورت', 'كشك', 'مخزن', 'بنك / خدمات', ...(S.ops?.U || []).map(u => u.utype), ...(S.ops?.LD || []).map(l => l.utype)].filter(Boolean))];
function leadFits(l, u) {
  if (l.unit_id) return l.unit_id === u.id;
  if (l.mall_id && l.mall_id !== u.mall_id) return false; if (l.utype && u.utype && l.utype !== u.utype) return false; if (l.floor && u.floor && l.floor !== u.floor && l.floor !== u.floor2) return false;
  if (l.area_min && areaIn(u) && areaIn(u) < +l.area_min) return false; if (l.area_max && areaIn(u) && areaIn(u) > +l.area_max) return false; return true;
}
const unitFree = (u, kind) => kind === 'buy' ? !ownersOf(u.id).length && u.status !== 'owner' : ['vacant', 'fitout'].includes(u.status) && !S.ops.L.some(x => x.unit_id === u.id && x.status === 'active');
const openLead = l => ['waiting', 'contacted', 'offered'].includes(l.status);
const waitFor = u => (S.ops.LD || []).filter(l => openLead(l) && unitFree(u, l.kind) && leadFits(l, u));
const matchUnits = l => S.ops.U.filter(u => unitFree(u, l.kind) && leadFits(l, u));
function clientsPane(U, B) {
  const O = S.ops, f = O.cf || 'all', q = O.cq || '', act = O.L.filter(x => x.status === 'active');
  const rows = [
    ...O.W.map(o => ({ t: 'owner', id: o.id, name: o.name, phone: o.phone, sub: unitsOfOwner(o.id).map(u => u.code).join('، ') || 'مش مربوط بوحدة', att: 'data-owner' })),
    ...O.T.map(t => { const ls = act.filter(l => l.tenant_id === t.id), bal = O.L.filter(l => l.tenant_id === t.id).reduce((s, l) => s + leaseBal(l, O.C, O.P).bal, 0); return { t: 'tenant', id: t.id, name: t.name, phone: t.phone, sub: (ls.map(l => O.U.find(u => u.id === l.unit_id)?.code).join('، ') || 'مفيش عقد ساري') + (bal > 0.5 ? ` · <b style="color:var(--bad)">متأخرات ${nf(bal, 0)}</b>` : ''), att: 'data-tenant' }; }),
    ...O.LD.map(l => ({ t: l.kind, id: l.id, name: l.name, phone: l.phone, sub: `${l.unit_id ? 'وحدة ' + esc(O.U.find(u => u.id === l.unit_id)?.code || '') : esc(l.utype || 'أي نوع')}${l.area_min || l.area_max ? ` · ${l.area_min || 0}–${l.area_max || '∞'} م2` : ''}${l.budget ? ' · ' + nf(l.budget, 0) + (l.kind === 'rent' ? ' ج/شهر' : ' ج') : ''} · <span class="st ${LST[l.status][0]}">${LST[l.status][1]}</span>${openLead(l) && matchUnits(l).length ? ` · <b style="color:var(--ok)">${matchUnits(l).length} وحدة مناسبة متاحة</b>` : ''}`, att: 'data-lead', closed: !openLead(l) }))
  ].filter(r => (f === 'all' ? !r.closed : f === 'closed' ? r.closed : r.t === f && !r.closed) && (!q || (r.name + ' ' + (r.phone || '') + ' ' + r.sub).includes(q)));
  const cnt = k => k === 'all' ? null : k === 'closed' ? O.LD.filter(l => !openLead(l)).length : k === 'owner' ? O.W.length : k === 'tenant' ? O.T.length : O.LD.filter(l => l.kind === k && openLead(l)).length;
  return `<div class="filters" style="margin-top:0"><input id="clQ" type="search" placeholder="بحث بالاسم أو التليفون أو الوحدة" value="${esc(q)}"><div class="addm"><button type="button" class="p">+ عميل</button><div class="addmenu">${Object.entries(CTYPE).map(([k, [l, c]]) => `<button type="button" data-cadd="${k}"><i style="background:${c}"></i>${l}</button>`).join('')}</div></div><label class="btn" style="margin:0">⬆ استيراد ملاك<input id="owImp" type="file" accept=".xlsx,.xls,.csv" hidden></label><button type="button" id="selT" class="${O.selMode ? 'p' : ''}">${O.selMode ? 'إنهاء التحديد' : '☑ تحديد متعدد'}</button></div>
  <div class="cfilt">${[['all', 'الكل'], ...Object.entries(CTYPE).map(([k, [l]]) => [k, l]), ['closed', 'طلبات مقفولة']].map(([k, l]) => `<button type="button" data-cf="${k}" class="${f === k ? 'on' : ''}"${CTYPE[k] ? ` style="--c:${CTYPE[k][1]}"` : ''}>${l}${cnt(k) != null ? ` <small>${cnt(k)}</small>` : ''}</button>`).join('')}</div>
  ${O.selMode && rows.length ? `<p style="margin:0 0 6px"><a href="#" data-selvis="${rows.map(r => r.t + ':' + r.id).join(',')}">تحديد كل الظاهر (${rows.length})</a></p>` : ''}${rows.length ? `<div class="vlist">${rows.map(r => `<button type="button" class="vrow crow${O.sel?.has(r.t + ':' + r.id) ? ' sel' : ''}" ${O.selMode ? `data-pick="${r.t}:${r.id}"` : `${r.att}="${r.id}"`} style="--c:${CTYPE[r.t][1]}">${O.selMode ? `<i class="ck">${O.sel.has(r.t + ':' + r.id) ? '✓' : ''}</i>` : ''}<span class="ctag">${CTYPE[r.t][0]}</span><div style="flex:1;min-width:0;text-align:right"><b>${esc(r.name)}</b> <span class="mut" style="font-size:12px" dir="ltr">${esc(r.phone || '')}</span><div class="mut" style="font-size:12px">${r.sub}</div></div></button>`).join('')}</div>` : '<p class="mut">مفيش عملاء بالفلتر ده.</p>'}`;
}
function waitPane() {
  const O = S.ops, open = O.LD.filter(openLead), groups = {};
  open.forEach(l => { const k = l.kind + '|' + (l.unit_id ? 'وحدة محددة: ' + (O.U.find(u => u.id === l.unit_id)?.code || '') : l.utype || 'أي نوع'); (groups[k] ||= []).push(l); });
  const keys = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length);
  return `<div class="acts" style="margin-top:0"><button type="button" class="p" data-cadd="rent">+ طلب إيجار</button><button type="button" data-cadd="buy">+ طلب شراء</button></div>
  <p class="mut">الطلبات مترتبة بأسبقية التسجيل جوه كل نوع وحدة. أول ما وحدة مطابقة تفضى أو تتسجل، بتظهر جنب الطلب وعلى كارت الوحدة.</p>
  ${keys.length ? keys.map(k => { const [kind, ty] = k.split('|'), L = groups[k], free = O.U.filter(u => unitFree(u, kind) && L.some(l => leadFits(l, u)));
    return `<div class="card wgrp" style="--c:${CTYPE[kind][1]}"><div class="wgh"><span class="ctag">${LK[kind]}</span><b>${esc(ty)}</b><span class="mut">${L.length} في الانتظار</span>${free.length ? `<span class="wfree">✓ ${free.length} وحدة متاحة: ${free.slice(0, 6).map(u => esc(u.code)).join('، ')}</span>` : '<span class="mut" style="font-size:12px">مفيش وحدة متاحة دلوقتي</span>'}</div>
      <div class="vlist">${L.map((l, i) => `<button type="button" class="vrow crow" data-lead="${l.id}" style="--c:${CTYPE[kind][1]}"><span class="qn">${i + 1}</span><div style="flex:1;min-width:0;text-align:right"><b>${esc(l.name)}</b> <span class="mut" style="font-size:12px" dir="ltr">${esc(l.phone || '')}</span><div class="mut" style="font-size:12px">${l.activity ? esc(l.activity) + ' · ' : ''}${l.area_min || l.area_max ? `${l.area_min || 0}–${l.area_max || '∞'} م2 · ` : ''}${l.budget ? nf(l.budget, 0) + ' · ' : ''}من ${fmtD((l.created_at || today()).slice(0, 10))} · <span class="st ${LST[l.status][0]}">${LST[l.status][1]}</span>${matchUnits(l).length ? ` · <b style="color:var(--ok)">${matchUnits(l).length} مناسبة</b>` : ''}</div></div></button>`).join('')}</div></div>`; }).join('') : '<div class="note">مفيش طلبات في الانتظار.</div>'}`;
}
function leadEdit(l) {
  const O = S.ops, kind = l.kind || 'rent';
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">${l.id ? 'تعديل الطلب' : 'طلب ' + (kind === 'rent' ? 'إيجار' : 'شراء') + ' جديد'}</h3><button type="button" class="dx">✕</button></div><div class="grid">
    <label>نوع الطلب<select name="kind"><option value="rent"${kind === 'rent' ? ' selected' : ''}>طالب إيجار</option><option value="buy"${kind === 'buy' ? ' selected' : ''}>طالب شراء</option></select></label>
    <label>فرد / شركة<select name="party"><option value="person"${l.party !== 'company' ? ' selected' : ''}>فرد</option><option value="company"${l.party === 'company' ? ' selected' : ''}>شركة</option></select></label>
    <label class="wide">الاسم<input name="name" required value="${esc(l.name || '')}"></label><label>تليفون<input name="phone" dir="ltr" value="${esc(l.phone || '')}"></label><label>تليفون 2<input name="phone2" dir="ltr" value="${esc(l.phone2 || '')}"></label>
    <label>الإيميل<input name="email" dir="ltr" value="${esc(l.email || '')}"></label><label>النشاط المطلوب<input name="activity" value="${esc(l.activity || '')}"></label>
    <div class="wide mut" style="font-size:13px;margin-top:4px"><b>الوحدة المطلوبة</b> – حدد وحدة بعينها أو المواصفات</div>
    <label>المول<select name="mall"><option value="">أي مول</option>${O.M.map(m => `<option value="${m.id}"${l.mall_id === m.id ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
    <label>نوع الوحدة<input name="utype" list="utL2" value="${esc(l.utype || '')}"><datalist id="utL2">${utypes().map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label>الدور<input name="floor" list="flL2" value="${esc(l.floor || '')}"><datalist id="flL2">${[...new Set(O.U.map(x => x.floor).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label>المساحة الداخلية من (م2)<input name="amin" type="number" step="any" value="${l.area_min ?? ''}"></label><label>إلى (م2)<input name="amax" type="number" step="any" value="${l.area_max ?? ''}"></label>
    <label>الميزانية<input name="budget" type="number" step="any" placeholder="إيجار شهري أو سعر شراء" value="${l.budget ?? ''}"></label>
    <label>أو وحدة محددة<select name="unit"><option value="">—</option>${O.U.map(u => `<option value="${u.id}"${l.unit_id === u.id ? ' selected' : ''}>${esc(u.code)}${O.M.length > 1 ? ' – ' + esc(O.M.find(m => m.id === u.mall_id)?.name || '') : ''}</option>`).join('')}</select></label>
    <label>الحالة<select name="status">${Object.entries(LST).map(([k, [, t]]) => `<option value="${k}"${(l.status || 'waiting') === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label>المصدر<input name="source" list="srcL" value="${esc(l.source || '')}"><datalist id="srcL"><option value="زيارة"><option value="تليفون"><option value="فيسبوك"><option value="سمسار"><option value="ترشيح"></datalist></label>
    <label class="wide">ملاحظات<input name="notes" value="${esc(l.notes || '')}"></label></div><div class="acts"><button class="p">حفظ</button>${l.id ? '<button type="button" class="danger" id="pDel">حذف</button>' : ''}</div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, n = k => f[k].value === '' ? null : +f[k].value, t = k => f[k].value.trim() || null;
    const row = { kind: f.kind.value, party: f.party.value, name: f.name.value.trim(), phone: t('phone'), phone2: t('phone2'), email: t('email'), activity: t('activity'), mall_id: f.mall.value || null, utype: t('utype'), floor: t('floor'), area_min: n('amin'), area_max: n('amax'), budget: n('budget'), unit_id: f.unit.value || null, status: f.status.value, source: t('source'), notes: t('notes'), updated_at: new Date().toISOString() };
    const r = l.id ? await S.sb.from('leads').update(row).eq('id', l.id).select().single() : await S.sb.from('leads').insert(row).select().single(); if (r.error) return toast(r.error.message); toast('اتحفظ'); close(); await renderOps(); leadView(r.data.id); };
  d.addEventListener('click', async e => { if (e.target.id !== 'pDel') return; if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'متأكد؟'; return; } const r = await S.sb.from('leads').delete().eq('id', l.id); if (r.error) return toast(r.error.message); close(); renderOps(); });
}
function leadView(id) {
  const O = S.ops, l = O.LD.find(x => x.id === id); if (!l) return; const mu = openLead(l) ? matchUnits(l) : [], mOf = mid => O.M.find(m => m.id === mid)?.name || '';
  const pos = openLead(l) ? O.LD.filter(x => openLead(x) && x.kind === l.kind && (x.unit_id || x.utype || '') === (l.unit_id || l.utype || '') && (x.created_at || '') <= (l.created_at || '~')).length : 0;
  const msg = u => encodeURIComponent(`السلام عليكم ${l.name}،\nمتاح حالياً وحدة ${u.code} بـ${mOf(u.mall_id)}${u.floor ? ' – ' + u.floor : ''}${areaTxt(u) ? ' بمساحة ' + areaTxt(u) : ''}${u.utype ? ' (' + u.utype + ')' : ''} مناسبة لطلبك ${l.kind === 'rent' ? 'للإيجار' : 'للشراء'}.\nتحب نحدد ميعاد معاينة؟`);
  const { d, close } = odlg(`<div class="dh"><div><h3 style="margin:0">${esc(l.name)} <span class="ctag" style="--c:${CTYPE[l.kind][1]}">${LK[l.kind]}</span></h3><div class="mut" style="font-size:13px"><span class="st ${LST[l.status][0]}">${LST[l.status][1]}</span>${pos ? ` · رقم ${pos} في قائمة الانتظار` : ''} · مسجل ${fmtD((l.created_at || today()).slice(0, 10))}${l.source ? ' · ' + esc(l.source) : ''}</div></div><button type="button" class="dx">✕</button></div>
    ${partyInfo(l, [['phone', 'تليفون'], ['phone2', 'تليفون 2'], ['email', 'الإيميل'], ['activity', 'النشاط']])}
    <div class="pinfo"><div><span>المطلوب</span><b>${l.unit_id ? 'وحدة ' + esc(O.U.find(u => u.id === l.unit_id)?.code || '') : esc(l.utype || 'أي نوع')}${l.mall_id ? ' – ' + esc(mOf(l.mall_id)) : ''}${l.floor ? ' – ' + esc(l.floor) : ''}</b></div>${l.area_min || l.area_max ? `<div><span>المساحة</span><b>${l.area_min || 0} – ${l.area_max || '∞'} م2</b></div>` : ''}${l.budget ? `<div><span>الميزانية</span><b>${nf(l.budget, 0)} ${l.kind === 'rent' ? 'ج/شهر' : 'ج'}</b></div>` : ''}${l.notes ? `<div><span>ملاحظات</span><b>${esc(l.notes)}</b></div>` : ''}</div>
    <div class="acts"><button type="button" id="lEd">تعديل</button>${Object.entries(LST).filter(([k]) => k !== l.status).map(([k, [, t]]) => `<button type="button" class="xs" data-lst="${k}">${t}</button>`).join('')}</div>
    ${openLead(l) ? `<h4>وحدات متاحة مناسبة (${mu.length})</h4>${mu.length ? `<div class="vlist">${mu.map(u => `<div class="vrow"><div style="flex:1"><b>${esc(u.code)}</b> <span class="mut" style="font-size:12px">${esc(mOf(u.mall_id))} · ${esc(u.floor || '')}${areaTxt(u) ? ' · ' + areaTxt(u) : ''}${u.utype ? ' · ' + esc(u.utype) : ''}</span></div><div class="vacts">${l.phone ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${waNum(l.phone)}?text=${msg(u)}">عرض واتساب</a>` : ''}<button type="button" class="p" data-conv="${u.id}">${l.kind === 'rent' ? 'عقد إيجار' : 'تسجيل البيع'}</button></div></div>`).join('')}</div>` : '<p class="mut">مفيش وحدات مناسبة متاحة دلوقتي – الطلب هيفضل في قائمة الانتظار.</p>'}` : ''}
    ${l.tenant_id || l.owner_id ? `<p>اتحوّل لـ <a href="#" data-gocl="${l.tenant_id ? 't' : 'o'}">${l.tenant_id ? 'مستأجر' : 'مالك'}</a></p>` : ''}`, true);
  d.addEventListener('click', async e => {
    if (e.target.id === 'lEd') { close(); return leadEdit(l); }
    const st = e.target.closest('[data-lst]'); if (st) { const r = await S.sb.from('leads').update({ status: st.dataset.lst, updated_at: new Date().toISOString() }).eq('id', id); if (r.error) return toast(r.error.message); close(); await renderOps(); return leadView(id); }
    const g = e.target.closest('[data-gocl]'); if (g) { e.preventDefault(); close(); return g.dataset.gocl === 't' ? tenantView(l.tenant_id) : ownerView(l.owner_id); }
    const cv = e.target.closest('[data-conv]'); if (cv) { const info = { name: l.name, kind: l.party, phone: l.phone, phone2: l.phone2, email: l.email, notes: l.notes };
      if (l.kind === 'rent') { let t = l.tenant_id && O.T.find(x => x.id === l.tenant_id); if (!t) { const r = await S.sb.from('tenants').insert({ ...info, activity: l.activity }).select().single(); if (r.error) return toast(r.error.message); t = r.data; }
        await S.sb.from('leads').update({ tenant_id: t.id, status: 'won', unit_id: cv.dataset.conv, updated_at: new Date().toISOString() }).eq('id', id); close(); await renderOps(); return leaseEdit({ unit_id: cv.dataset.conv, tenant_id: t.id, rent: l.budget || '' }); }
      let o = l.owner_id && O.W.find(x => x.id === l.owner_id); if (!o) { const r = await S.sb.from('unit_owners').insert(info).select().single(); if (r.error) return toast(r.error.message); o = r.data; }
      await S.sb.from('leads').update({ owner_id: o.id, status: 'won', unit_id: cv.dataset.conv, updated_at: new Date().toISOString() }).eq('id', id); close(); await renderOps(); return linkOwner({ owner_id: o.id, unit_id: cv.dataset.conv, price: l.budget, since: today() }); }
  });
}
/* owners & tenants registers */
const ownersOf = uid => { const O = S.ops; return (O.WS || []).filter(x => x.unit_id === uid && x.active !== false).map(l => ({ ...(O.W.find(w => w.id === l.owner_id) || {}), link: l })).filter(x => x.id); };
const unitsOfOwner = oid => { const O = S.ops; return (O.WS || []).filter(x => x.owner_id === oid && x.active !== false).map(l => ({ ...(O.U.find(u => u.id === l.unit_id) || {}), link: l })).filter(x => x.id); };
const waNum = ph => { let d = String(ph || '').replace(/\D/g, ''); if (d.startsWith('0020')) d = d.slice(2); else if (d.startsWith('0')) d = '20' + d.slice(1); return d; };
function ownersPane(U, B) {
  const O = S.ops, inMall = o => !O.mall || unitsOfOwner(o.id).some(u => u.mall_id === O.mall) || !unitsOfOwner(o.id).length;
  const L = O.W.filter(inMall).filter(o => !O.oq || (o.name + ' ' + (o.phone || '') + ' ' + unitsOfOwner(o.id).map(u => u.code).join(' ')).includes(O.oq));
  const act = O.L.filter(x => x.status === 'active');
  return `<div class="filters" style="margin-top:0"><input id="owQ" type="search" placeholder="بحث بالاسم أو التليفون أو رقم الوحدة" value="${esc(O.oq || '')}"><button type="button" class="p" id="owAdd">+ مالك</button><label class="btn" style="margin:0">⬆ استيراد ملاك من إكسل<input id="owImp" type="file" accept=".xlsx,.xls,.csv" hidden></label></div>
  ${L.length ? `<div class="vgrid">${L.map(o => { const us = unitsOfOwner(o.id), ls = us.map(u => act.find(x => x.unit_id === u.id)).filter(Boolean), rent = ls.reduce((s, x) => s + curRent(x, O.C) * (us.find(u => u.id === x.unit_id).link.share_pct / 100), 0), ar = ls.reduce((s, x) => s + Math.max(B[x.id]?.bal || 0, 0), 0);
    return `<button type="button" class="vcard ocard2" data-owner="${o.id}"><div style="display:flex;gap:6px"><b style="flex:1">${esc(o.name)}</b><span class="tag">${o.kind === 'company' ? 'شركة' : 'فرد'}</span></div><div class="mut" style="font-size:12px" dir="auto">${esc(o.phone || 'بدون تليفون')}</div>
      <div style="font-size:13px">${us.length ? `${us.length} وحدة: ${us.slice(0, 6).map(u => `<span class="chip3">${esc(u.code)}</span>`).join('')}${us.length > 6 ? ' …' : ''}` : '<span class="mut">مش مربوط بوحدات</span>'}</div>
      ${us.length ? `<div class="mut" style="font-size:12px">مؤجر ${ls.length}/${us.length} · إيجار ${nf(rent, 0)} ج/شهر${ar > 0.5 ? ` · <b style="color:var(--bad)">متأخرات ${nf(ar, 0)}</b>` : ''}</div>` : ''}</button>`; }).join('')}</div>` : '<p class="mut">لسه مفيش ملاك مسجلين. ضيفهم واحد واحد أو ارفع شيت فيه: اسم المالك، التليفون، رقم الوحدة (والمول والنسبة لو موجودين).</p>'}`;
}
function tenantsPane(B) {
  const O = S.ops, L = O.T.filter(t => !O.tq || (t.name + ' ' + (t.phone || '') + ' ' + (t.activity || '')).includes(O.tq)).filter(t => !O.mall || O.L.some(l => l.tenant_id === t.id && O.U.find(u => u.id === l.unit_id)?.mall_id === O.mall) || !O.L.some(l => l.tenant_id === t.id));
  return `<div class="filters" style="margin-top:0"><input id="tnQ" type="search" placeholder="بحث بالاسم أو التليفون أو النشاط" value="${esc(O.tq || '')}"><button type="button" class="p" id="tnAdd">+ مستأجر</button></div>
  ${L.length ? `<div class="vgrid">${L.map(t => { const ls = O.L.filter(l => l.tenant_id === t.id), ac = ls.filter(l => l.status === 'active'), bal = ls.reduce((s, l) => s + (B[l.id]?.bal ?? leaseBal(l, O.C, O.P).bal), 0);
    return `<button type="button" class="vcard ocard2" data-tenant="${t.id}"><div style="display:flex;gap:6px"><b style="flex:1">${esc(t.name)}</b><span class="tag">${t.kind === 'person' ? 'فرد' : 'شركة'}</span></div><div class="mut" style="font-size:12px" dir="auto">${esc([t.phone, t.activity].filter(Boolean).join(' · ') || '—')}</div>
      <div style="font-size:13px">${ac.length ? ac.map(l => `<span class="chip3">${esc(O.U.find(u => u.id === l.unit_id)?.code || '')}</span>`).join('') : `<span class="mut">${ls.length ? 'عقوده منتهية' : 'مفيش عقود'}</span>`}</div>
      <div style="font-size:12px;color:${bal > 0.5 ? 'var(--bad)' : 'var(--ok)'}">${bal > 0.5 ? 'متأخرات ' + nf(bal, 0) : bal < -0.5 ? 'رصيد مقدم ' + nf(-bal, 0) : '✓ منتظم'}</div></button>`; }).join('')}</div>` : '<p class="mut">مفيش مستأجرين. المستأجر بيتسجل لوحده لما تعمل عقد، أو ضيفه من هنا.</p>'}`;
}
const PFIELDS = [['name', 'الاسم', 1], ['kind', 'النوع'], ['phone', 'تليفون'], ['phone2', 'تليفون 2'], ['email', 'الإيميل'], ['national_id', 'الرقم القومي'], ['address', 'العنوان', 1], ['notes', 'ملاحظات', 1]];
const TFIELDS = [['name', 'الاسم / الشركة', 1], ['kind', 'النوع'], ['contact', 'المسؤول'], ['phone', 'تليفون'], ['phone2', 'تليفون 2'], ['email', 'الإيميل'], ['activity', 'النشاط'], ['commercial_reg', 'السجل التجاري'], ['tax_no', 'البطاقة الضريبية'], ['national_id', 'الرقم القومي'], ['address', 'العنوان', 1], ['notes', 'ملاحظات', 1]];
function partyForm(F, x, title) {
  return `<form><div class="dh"><h3 style="margin:0">${title}</h3><button type="button" class="dx">✕</button></div><div class="grid">${F.map(([k, l, w]) => k === 'kind' ? `<label>${l}<select name="kind"><option value="person"${x.kind === 'person' ? ' selected' : ''}>فرد</option><option value="company"${x.kind === 'company' ? ' selected' : ''}>شركة</option></select></label>` : `<label${w ? ' class="wide"' : ''}>${l}<input name="${k}"${k === 'name' ? ' required' : ''}${/phone|email|national|tax|commercial/.test(k) ? ' dir="ltr"' : ''} value="${esc(x[k] || '')}"></label>`).join('')}</div><div class="acts"><button class="p">حفظ</button>${x.id ? '<button type="button" class="danger" id="pDel">حذف</button>' : ''}</div></form>`;
}
function partySave(d, F, table, x, close, after) {
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, row = {}; F.forEach(([k]) => row[k] = f[k].value.trim() || null); if (!row.kind) row.kind = table === 'tenants' ? 'company' : 'person';
    const r = x.id ? await S.sb.from(table).update(row).eq('id', x.id).select().single() : await S.sb.from(table).insert(row).select().single(); if (r.error) return toast(r.error.message); toast('اتحفظ'); close(); await renderOps(); after && after(r.data); };
  d.addEventListener('click', async e => { if (e.target.id !== 'pDel') return; if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'متأكد؟ هيتمسح نهائي'; return; }
    const r = await S.sb.from(table).delete().eq('id', x.id); if (r.error) return toast(r.error.message.includes('foreign') ? 'مينفعش يتمسح – مربوط بعقود' : r.error.message); close(); renderOps(); });
}
function ownerEdit(o) { const { d, close } = odlg(partyForm(PFIELDS, { kind: 'person', ...o }, o.id ? 'تعديل بيانات المالك' : 'مالك جديد')); partySave(d, PFIELDS, 'unit_owners', o, close, r => ownerView(r.id)); }
function tenantEdit(t) { const { d, close } = odlg(partyForm(TFIELDS, { kind: 'company', ...t }, t.id ? 'تعديل بيانات المستأجر' : 'مستأجر جديد')); partySave(d, TFIELDS, 'tenants', t, close, r => tenantView(r.id)); }
const partyInfo = (x, F) => `<div class="pinfo">${F.filter(([k]) => !['name', 'kind'].includes(k) && x[k]).map(([k, l]) => `<div><span>${l}</span><b dir="auto">${/^phone/.test(k) ? `<a href="tel:${esc(x[k])}">${esc(x[k])}</a> <a target="_blank" rel="noopener" href="https://wa.me/${waNum(x[k])}" title="واتساب">💬</a>` : k === 'email' ? `<a href="mailto:${esc(x[k])}">${esc(x[k])}</a>` : esc(x[k])}</b></div>`).join('') || '<span class="mut">مفيش بيانات إضافية</span>'}</div>`;
function ownerView(id) {
  const O = S.ops, o = O.W.find(x => x.id === id); if (!o) return; const us = unitsOfOwner(id), mOf = mid => O.M.find(m => m.id === mid)?.name || '';
  const rows = us.map(u => { const l = O.L.find(x => x.unit_id === u.id && x.status === 'active'), t = l && O.T.find(x => x.id === l.tenant_id), b = l && leaseBal(l, O.C, O.P);
    return `<tr><td><a href="#" data-gu="${u.id}"><b>${esc(u.code)}</b></a> <span class="mut" style="font-size:12px">${esc(mOf(u.mall_id))} · ${esc(u.floor || '')}${areaTxt(u) ? ' · ' + areaTxt(u) : ''}</span></td><td class="n">${nf(u.link.share_pct)}%</td><td>${l ? `<a href="#" data-gl="${l.id}">${esc(t?.name || '')}</a><div class="mut" style="font-size:12px">لحد ${fmtD(l.end_date)}</div>` : `<span style="color:${USTAT[u.status][1]}">${USTAT[u.status][0]}</span>`}</td><td class="n">${l ? nf(curRent(l, O.C), 0) : '–'}</td><td class="n" style="color:${b && b.bal > 0.5 ? 'var(--bad)' : 'inherit'}">${b ? nf(b.bal, 0) : '–'}</td><td class="mut" style="font-size:12px">${[u.link.contract_no && 'عقد ' + esc(u.link.contract_no), u.link.since && fmtD(u.link.since), u.link.price && nf(u.link.price, 0) + ' ج'].filter(Boolean).join(' · ')}</td><td><button type="button" class="xs" data-ul="${u.link.id}">تعديل</button></td></tr>`; }).join('');
  const { d, close } = odlg(`<div class="dh"><div><h3 style="margin:0">${esc(o.name)} <span class="tag">${o.kind === 'company' ? 'شركة' : 'فرد'} · مالك</span></h3></div><button type="button" class="dx">✕</button></div>${partyInfo(o, PFIELDS)}
    <div class="acts"><button type="button" id="oEd">تعديل البيانات</button><button type="button" class="p" id="oLink">+ ربط وحدة</button></div>
    <h4>الوحدات (${us.length})</h4>${us.length ? `<div class="scroll"><table class="whyt"><thead><tr><th>الوحدة</th><th class="n">النسبة</th><th>المستأجر الحالي</th><th class="n">الإيجار/شهر</th><th class="n">متأخرات</th><th>الشراء</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="mut">مش مربوط بوحدات لسه.</p>'}`, true);
  d.addEventListener('click', e => { const gu = e.target.closest('[data-gu]'), gl = e.target.closest('[data-gl]'), ul = e.target.closest('[data-ul]');
    if (e.target.id === 'oEd') { close(); return ownerEdit(o); } if (e.target.id === 'oLink') { close(); return linkOwner({ owner_id: id }); }
    if (gu) { e.preventDefault(); close(); return unitEdit(O.U.find(x => x.id === gu.dataset.gu)); } if (gl) { e.preventDefault(); close(); return leaseView(gl.dataset.gl); }
    if (ul) { close(); return linkOwner(O.WS.find(x => x.id === ul.dataset.ul)); } });
}
function tenantView(id) {
  const O = S.ops, t = O.T.find(x => x.id === id); if (!t) return; const ls = O.L.filter(l => l.tenant_id === id).sort((a, b) => b.start_date.localeCompare(a.start_date));
  const tot = ls.reduce((s, l) => s + leaseBal(l, O.C, O.P).bal, 0);
  const { d, close } = odlg(`<div class="dh"><div><h3 style="margin:0">${esc(t.name)} <span class="tag">${t.kind === 'person' ? 'فرد' : 'شركة'} · مستأجر</span></h3></div><button type="button" class="dx">✕</button></div>${partyInfo(t, TFIELDS)}
    <div class="acts"><button type="button" id="tEd">تعديل البيانات</button><button type="button" class="p" id="tNew">+ عقد جديد</button></div>
    <h4>العقود (${ls.length}) · ${tot > 0.5 ? `<span style="color:var(--bad)">إجمالي المتأخرات ${nf(tot, 0)}</span>` : '<span style="color:var(--ok)">منتظم</span>'}</h4>${ls.length ? `<div class="vlist">${ls.map(l => { const u = O.U.find(x => x.id === l.unit_id), b = leaseBal(l, O.C, O.P), ow = ownersOf(l.unit_id);
      return `<div class="vrow pick" data-gl="${l.id}"><div style="flex:1"><b>${esc(u?.code || '')}</b> <span class="mut" style="font-size:12px">${esc(O.M.find(m => m.id === u?.mall_id)?.name || '')}${ow.length ? ' · المالك ' + ow.map(x => esc(x.name)).join('، ') : ''}</span><div class="mut" style="font-size:12px">${fmtD(l.start_date)} ← ${fmtD(l.end_date)} · ${nf(curRent(l, O.C), 0)} ج/شهر${l.status === 'ended' ? ' · منتهي' : ''}</div></div><b style="color:${b.bal > 0.5 ? 'var(--bad)' : 'var(--ok)'}">${nf(b.bal, 0)}</b></div>`; }).join('')}</div>` : '<p class="mut">مفيش عقود.</p>'}`, true);
  d.addEventListener('click', e => { const gl = e.target.closest('[data-gl]'); if (e.target.id === 'tEd') { close(); return tenantEdit(t); } if (e.target.id === 'tNew') { close(); return leaseEdit({ tenant_id: id }); } if (gl) { close(); return leaseView(gl.dataset.gl); } });
}
function linkOwner(k) {
  const O = S.ops, mOf = mid => O.M.find(m => m.id === mid)?.name || '';
  const { d, close } = odlg(`<form><div class="dh"><h3 style="margin:0">${k.id ? 'تعديل ملكية' : 'ربط مالك بوحدة'}</h3><button type="button" class="dx">✕</button></div><div class="grid">
    <label>المالك<select name="o" required>${O.W.map(o => `<option value="${o.id}"${o.id === k.owner_id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select></label>
    <label>الوحدة<select name="u" required>${O.U.map(u => `<option value="${u.id}"${u.id === k.unit_id ? ' selected' : ''}>${esc(u.code)}${O.M.length > 1 ? ' – ' + esc(mOf(u.mall_id)) : ''}</option>`).join('')}</select></label>
    <label>نسبة الملكية %<input name="sh" type="number" step="any" value="${k.share_pct ?? 100}"></label><label>تاريخ الشراء / التملك<input name="since" type="date" value="${k.since || ''}"></label>
    <label>رقم العقد<input name="cn" value="${esc(k.contract_no || '')}"></label><label>سعر الشراء<input name="pr" type="number" step="any" value="${k.price ?? ''}"></label><label class="wide">ملاحظات<input name="nt" value="${esc(k.notes || '')}"></label></div>
    ${O.W.length ? '' : '<p class="mut">لازم تضيف المالك الأول من تبويب الملاك.</p>'}<div class="acts"><button class="p">حفظ</button>${k.id ? '<button type="button" class="danger" id="kDel">فك الربط</button>' : ''}</div></form>`);
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, row = { owner_id: f.o.value, unit_id: f.u.value, share_pct: +f.sh.value || 100, since: f.since.value || null, contract_no: f.cn.value.trim() || null, price: f.pr.value === '' ? null : +f.pr.value, notes: f.nt.value.trim() || null, active: true };
    const r = k.id ? await S.sb.from('unit_ownership').update(row).eq('id', k.id) : await S.sb.from('unit_ownership').insert(row); if (r.error) return toast(r.error.message.includes('duplicate') ? 'المالك ده مربوط بالوحدة دي قبل كده' : r.error.message); toast('اتحفظ'); close(); await renderOps(); ownerView(row.owner_id); };
  d.addEventListener('click', async e => { if (e.target.id !== 'kDel') return; if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'متأكد؟'; return; } const r = await S.sb.from('unit_ownership').delete().eq('id', k.id); if (r.error) return toast(r.error.message); close(); await renderOps(); ownerView(k.owner_id); });
}
async function importOwners(file) {
  if (!file) return; if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش'); const O = S.ops;
  const wb = XLSX.read(await file.arrayBuffer()), A = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }), T = v => String(v ?? '').trim();
  const hi = A.findIndex(r => r.some(x => /مالك|اسم|owner|name/i.test(T(x)))); if (hi < 0) return toast('مش لاقي عمود اسم المالك');
  const H = A[hi].map(T), c = re => H.findIndex(x => re.test(x)), cn = c(/مالك|اسم|owner|name/i), cp = c(/تليفون|موبايل|هاتف|phone|mobile/i), cu = c(/وحد|unit/i), cm = c(/مول|mall/i), cs = c(/نسب|share/i), ci = c(/قومي|national/i), ce = c(/ميل|email/i);
  let nO = 0, nL = 0, miss = [];
  for (const r of A.slice(hi + 1)) { const name = T(r[cn]); if (!name) continue;
    let o = O.W.find(x => x.name === name); if (!o) { const res = await S.sb.from('unit_owners').insert({ name, phone: cp >= 0 ? T(r[cp]) || null : null, national_id: ci >= 0 ? T(r[ci]) || null : null, email: ce >= 0 ? T(r[ce]) || null : null }).select().single(); if (res.error) return toast(res.error.message); o = res.data; O.W.push(o); nO++; }
    if (cu < 0) continue; for (const code of T(r[cu]).split(/[،,+&/]/).map(x => x.trim()).filter(Boolean)) {
      const mall = cm >= 0 ? O.M.find(m => m.name === T(r[cm]) || T(r[cm]).includes(m.name)) : null, u = O.U.find(x => x.code === code && (!mall || x.mall_id === mall.id) && (mall || !O.mall || x.mall_id === O.mall));
      if (!u) { miss.push(code); continue; } const res = await S.sb.from('unit_ownership').upsert({ unit_id: u.id, owner_id: o.id, share_pct: cs >= 0 && T(r[cs]) ? +T(r[cs]).replace('%', '') || 100 : 100, active: true }, { onConflict: 'unit_id,owner_id' }); if (!res.error) nL++; } }
  toast(`اتضاف ${nO} مالك و${nL} ربط بوحدات${miss.length ? ` · وحدات مش موجودة: ${[...new Set(miss)].slice(0, 8).join('، ')}` : ''}`); renderOps();
}
async function importUnits(file, mall) {
  if (!file) return; if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش – حدّث الصفحة وجرب تاني');
  let wb; try { wb = XLSX.read(await file.arrayBuffer()); } catch (er) { return toast('مش قادر أقرا الملف: ' + er.message); }
  const O = S.ops, T = v => String(v ?? '').trim(), CODE = v => T(v).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\s+/g, ' ').toUpperCase(), N = v => { if (typeof v === 'number') return v > 0 ? v : null; const m = String(v ?? '').replace(/,/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).match(/\d+(\.\d+)?/); return m && +m[0] > 0 ? +m[0] : null; };
  const F = [['code', 'رقم الوحدة', /رقم الوحد|كود|الوحدة|وحده|^وحدة|unit|code|shop/i, 1], ['floor', 'الدور', /^الدور$|^دور|floor|level/i], ['area', 'المساحة الداخلية', /داخل|^المساحة$|^مساحة$|^المساحه$|area|m2|م2/i], ['area_out', 'المساحة الخارجية', /خارج|تراس|outdoor|terrace/i],
    ['utype', 'نوع الوحدة', /نوع|type|category/i], ['activity', 'النشاط', /نشاط|activity|use/i], ['status', 'الحالة', /حال|status/i], ['duplex', 'دوبلكس', /دوبلكس|duplex/i], ['floor2', 'الدور التاني', /^(ال)?دور (ال)?(ثاني|تاني)|floor ?2/i], ['area2', 'مساحة الدور التاني', /مساحة الدور|area ?2/i], ['notes', 'ملاحظات', /ملاحظ|notes|remark/i]];
  const d = document.createElement('dialog'); d.className = 'adlg wide'; document.body.append(d); d.showModal(); const close = () => { d.close(); d.remove(); };
  let sn = wb.SheetNames.find(n => { const A = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' }); return A.some(r => r.some(x => F[0][2].test(T(x)))); }) || wb.SheetNames[0], hi = -1, map = {};
  const draw = () => {
    const A = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '', raw: true });
    if (hi < 0) { hi = A.slice(0, 30).findIndex(r => r.filter(x => T(x)).length >= 2 && r.some(x => F[0][2].test(T(x)))); if (hi < 0) hi = A.findIndex(r => r.filter(x => T(x)).length >= 2); map = {}; const H = (A[hi] || []).map(T); F.forEach(([k, , re]) => { const i = H.findIndex((h, j) => h && re.test(h) && !Object.values(map).includes(j)); if (i >= 0) map[k] = i; }); }
    const H = (A[hi] || []).map(T), rows = A.slice(hi + 1).filter(r => map.code != null && T(r[map.code]));
    const seen = new Set(), dup = new Set(); rows.forEach(r => { const c = CODE(r[map.code]); if (seen.has(c)) dup.add(c); seen.add(c); });
    const colSel = k => `<select data-map="${k}"><option value="">—</option>${H.map((h, i) => `<option value="${i}"${map[k] === i ? ' selected' : ''}>${esc(h || 'عمود ' + (i + 1))}</option>`).join('')}</select>`;
    d.innerHTML = `<div class="dh"><div><h3 style="margin:0">استيراد وحدات</h3><div class="mut" style="font-size:12px">${esc(file.name)}</div></div><button type="button" class="dx">✕</button></div>
    <div class="grid"><label>المول<select id="imM">${O.M.length > 1 ? '<option value="">— اختار المول —</option>' : ''}${O.M.map(m => `<option value="${m.id}"${(mall || (O.M.length === 1 && O.M[0].id)) === m.id ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
      ${wb.SheetNames.length > 1 ? `<label>الشيت<select id="imS">${wb.SheetNames.map(n => `<option${n === sn ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>` : ''}<label>صف العناوين<input id="imH" type="number" min="1" value="${hi + 1}"></label></div>
    <h4>ربط الأعمدة</h4><div class="grid">${F.map(([k, l, , req]) => `<label>${l}${req ? ' *' : ''}${colSel(k)}</label>`).join('')}</div>
    ${map.code == null ? '<div class="note">حدد عمود رقم الوحدة.</div>' : `<p style="margin:8px 0"><b>${seen.size}</b> وحدة في الملف${dup.size ? ` · <span style="color:var(--bad)">أرقام مكررة: ${[...dup].slice(0, 10).map(esc).join('، ')} (هيتاخد آخر سطر)</span>` : ''}</p>
    <div class="scroll" style="max-height:34vh;overflow:auto"><table class="whyt"><thead><tr>${F.filter(([k]) => map[k] != null).map(([, l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, 12).map(r => `<tr>${F.filter(([k]) => map[k] != null).map(([k]) => `<td>${esc(T(r[map[k]]))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length > 12 ? `<p class="mut" style="font-size:12px">ظاهر أول 12 من ${rows.length}</p>` : ''}`}
    <p class="mut" style="font-size:12px">الوحدات الموجودة بنفس الرقم في نفس المول بتتحدث بياناتها، والجديدة بتتضاف. الحالة لو مش موجودة بتبقى "فاضية".</p>
    <div class="acts"><button type="button" class="p" id="imGo"${map.code == null || !rows.length ? ' disabled' : ''}>استيراد ${seen.size} وحدة</button></div>`;
    d.querySelectorAll('[data-map]').forEach(x => x.onchange = () => { map[x.dataset.map] = x.value === '' ? undefined : +x.value; if (x.value === '') delete map[x.dataset.map]; mall = d.querySelector('#imM').value; draw(); });
    d.querySelector('#imS') && (d.querySelector('#imS').onchange = e => { sn = e.target.value; hi = -1; mall = d.querySelector('#imM').value; draw(); });
    d.querySelector('#imH').onchange = e => { hi = Math.max(0, +e.target.value - 1); const H2 = (A[hi] || []).map(T); map = {}; F.forEach(([k, , re]) => { const i = H2.findIndex((h, j) => h && re.test(h) && !Object.values(map).includes(j)); if (i >= 0) map[k] = i; }); mall = d.querySelector('#imM').value; draw(); };
    d.querySelector('#imM').onchange = e => { mall = e.target.value; };
    d.querySelector('#imGo').onclick = async () => { const mid = d.querySelector('#imM').value; if (!mid) return toast('اختار المول'); const b = d.querySelector('#imGo'); b.disabled = true;
      const g = (r, k) => map[k] != null ? r[map[k]] : '', stOf = v => /مؤجر|leased|rented/i.test(v) ? 'leased' : /تجهيز|fit/i.test(v) ? 'fitout' : /مالك|owner/i.test(v) ? 'owner' : 'vacant';
      const by = new Map(); rows.forEach((r, k) => { const dx = map.duplex != null && /نعم|اه|yes|true|^1$|✓|دوبلكس/i.test(T(g(r, 'duplex')));
        by.set(CODE(g(r, 'code')), { mall_id: mid, code: CODE(g(r, 'code')), floor: T(g(r, 'floor')) || null, area: N(g(r, 'area')), area_out: N(g(r, 'area_out')), utype: T(g(r, 'utype')) || null, activity: T(g(r, 'activity')) || null, status: map.status != null ? stOf(T(g(r, 'status'))) : 'vacant', duplex: dx, floor2: dx ? T(g(r, 'floor2')) || null : null, area2: dx ? N(g(r, 'area2')) : null, notes: T(g(r, 'notes')) || null, sort: k }); });
      const { data: cur } = await S.sb.from('mall_units').select('id,code,status').eq('mall_id', mid), exist = new Map((cur || []).map(u => [CODE(u.code), u]));
      const L = [...by.values()], ins = L.filter(x => !exist.has(x.code)), upd = L.filter(x => exist.has(x.code));
      let nI = 0, nU = 0, errs = [];
      for (let k = 0; k < ins.length; k += 200) { const { error } = await S.sb.from('mall_units').insert(ins.slice(k, k + 200)); if (error) { errs.push(error.message); break; } nI += Math.min(200, ins.length - k); }
      for (const x of upd) { const e = exist.get(x.code), row = { ...x }; delete row.mall_id; delete row.sort; row.code = e.code; if (map.status == null) delete row.status; const { error } = await S.sb.from('mall_units').update(row).eq('id', e.id); if (error) { errs.push(x.code + ': ' + error.message); if (errs.length > 3) break; } else nU++; }
      if (errs.length) { b.disabled = false; d.querySelector('.acts').insertAdjacentHTML('beforebegin', `<div class="note" style="color:var(--bad)">اتضاف ${nI} واتحدث ${nU}، وحصلت مشكلة: ${esc(errs.join(' | '))}</div>`); return; }
      toast(`✓ اتضاف ${nI} وحدة جديدة واتحدث ${nU}`); close(); S.ops.mall = mid; renderOps(); };
    d.querySelector('.dx').onclick = close;
  };
  draw();
}

function renderSection(k) {
  const vs = secViews(k), lab = Object.fromEntries(VIEWS.map(v => [v[0], v[1]])), ic = { status: '📊', meet: '🗓️', schedule: '📅', report: '✍️', review: '✅', log: '🗂️', tasks: '📋', boq: '📐', quotes: '💬', orders: '🚚', subs: '🤝', store: '📦', docs: '📁' };
  if (!vs.length) { location.hash = '#home'; return; }
  $('#main').innerHTML = `<p class="mut" style="margin-top:0">اختار الفرع وبعدين المشروع.</p><div class="secv">${vs.map(v => `<div class="card secc"><div class="sch"><span class="sti">${ic[v] || '•'}</span><b>${esc(lab[v])}</b></div><div class="secp">${viewPids(v).map(id => { const p = S.projects.find(x => x.id === id); return `<a class="btn" href="#p/${id}/${v}">${esc(p.name)}<small>${esc(p.place || '')}</small></a>`; }).join('')}</div></div>`).join('')}</div>`;
}
async function renderHome() {
  const cards = await Promise.all(S.projects.map(async p => { const [a, w, u] = await Promise.all([S.sb.rpc('phase_progress', { p_project: p.id }), S.sb.rpc('active_work', { p_project: p.id, p_limit: 8 }), S.sb.rpc('site_updates', { p_project: p.id, p_n: 2 })]); return { p, list: a.data || [], work: w.data || [], upd: u.data || [] }; }));
  const secs = NAVG.map((g, i) => [g, NAVK[i]]).filter(([, k]) => secViews(k).length), lab = Object.fromEntries(VIEWS.map(v => [v[0], v[1]]));
  $('#main').innerHTML = `<h2>الأقسام</h2><div class="secg">${secs.map(([g, k]) => `<a class="sect" href="#c/${k}"><div class="sti">${g[1]}</div><div><b>${esc(g[0])}</b><div class="mut">${secViews(k).map(v => esc(lab[v])).join(' · ')}</div></div><span class="sgo">←</span></a>`).join('')}${vendOn() ? `<a class="sect" href="#vendors"><div class="sti">🏢</div><div><b>سجل الموردين والمقاولين</b><div class="mut">بيانات التواصل · الشخص المسئول · العقود وأوامر التوريد</div></div><span class="sgo">←</span></a>` : ''}</div>
  <h2>المشروعات <span class="mut" style="font-size:13px;font-weight:400">اختصار للدخول على مشروع</span></h2><div class="pgrid">${cards.map(({ p, list, work, upd }) => `<article class="pc"><div class="row2"><div><h2>${esc(p.name)}</h2><div class="mut">${esc(p.place)}${p.land ? ' · أرض ' + esc(p.land) : ''} · <span class="roleTag">${ROLE[role(p.id)] || ''}</span></div></div><div class="pbig">${list.length ? Math.round(overall(list) * 100) + '%' : '–'}</div></div>
  <dl class="who"><dt>المالك</dt><dd>${esc(p.owner_name)}</dd><dt>المقاول العام</dt><dd>${esc(p.contractor_name)}</dd><dt>الاستشاري</dt><dd>${esc(p.consultant_name)}</dd></dl>
  <div class="mbars">${list.map(x => `<div><span>${x.n}. ${esc(x.name)}</span><div class="bar${x.pct >= 1 ? ' full' : ''}"><u style="width:${Math.min(x.pct, 1) * 100}%"></u></div><em>${Math.round(x.pct * 100)}%</em></div>`).join('')}</div>
  ${liveWork(p, work, upd)}
  <div class="acts" style="margin-top:0"><a class="btn p" href="#p/${p.id}/status">فتح المشروع</a>${can('report', p.id) ? `<a class="btn" href="#p/${p.id}/report">تقرير يومي</a>` : ''}${can('review', p.id) ? `<a class="btn" href="#p/${p.id}/review">المراجعة</a>` : ''}${can('fullRep', p.id) ? `<button type="button" data-rep="${p.id}">📄 تقرير شامل</button>` : ''}</div></article>`).join('')}</div>`;
  $('#main').onclick = e => { const rp = e.target.closest('[data-rep]'); if (rp && can('fullRep', rp.dataset.rep)) return projectReport(rp.dataset.rep, rp); const t = e.target.closest('[data-lt]'); if (!t) return; const box = t.closest('.live'); box.querySelectorAll('[data-lt]').forEach(b => b.classList.toggle('on', b === t)); box.querySelectorAll('[data-lp]').forEach(x => x.hidden = x.dataset.lp !== t.dataset.lt); };
}
const CRANE = `<svg class="crane" viewBox="0 0 64 56" aria-hidden="true"><path d="M10 54V8M4 54h14M10 8l44 0M10 8 22 2l32 6M10 18l12-10M18 8v0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><g class="trolley"><rect x="36" y="6" width="8" height="5" rx="1" fill="currentColor"/><line class="cable" x1="40" y1="11" x2="40" y2="30" stroke="currentColor" stroke-width="1.4"/><g class="hook"><rect x="35" y="30" width="10" height="8" rx="1.5" fill="var(--acc)"/></g></g></svg>`;
function liveWork(p, work, upd) {
  const [cur, prev] = upd, acts = (cur?.acts || []).filter(a => a.work), key = a => (a.building || '') + '|' + (a.work || '').replace(/^جاري\s+/, '').trim();
  const pm = Object.fromEntries((prev?.acts || []).map(a => [key(a), +a.progress || 0]));
  const days = cur ? Math.round((Date.parse(today()) - Date.parse(cur.report_date)) / 864e5) : null;
  const ago = days == null ? '' : days <= 0 ? 'النهارده' : days === 1 ? 'امبارح' : `من ${days} يوم`;
  if (!acts.length && !work.length) return `<div class="live idle"><div class="lh">${CRANE}<div><b>جاري التنفيذ</b><span class="mut">مفيش تقارير معتمدة لسه</span></div></div></div>`;
  const fresh = days != null && days <= 10;
  const actHtml = acts.map(a => { const has = a.progress != null && a.progress !== '', pr = Math.max(0, Math.min(+a.progress || 0, 100)), d = has ? pr - (pm[key(a)] ?? pr) : 0;
    return `<li><div class="lt">${a.building ? `<span class="chip">${esc(a.building)}</span>` : ''}<span class="lw">${esc(a.work)}</span>${d > 0 ? `<span class="up">+${d}%</span>` : ''}</div>${has ? `<div class="lbar${pr >= 100 ? ' done' : ''}"><u style="--w:${pr}%"></u></div><em>${pr}%</em>` : '<div class="lbar ind"><u></u></div><em class="mut">جاري</em>'}</li>`; }).join('');
  const itemHtml = work.map(w => { const pc = Math.round(+w.pct * 100);
    return `<li><a class="lt" href="#p/${p.id}/status" title="${esc(w.name)}">${w.building ? `<span class="chip">${esc(w.building)}</span>` : ''}<span class="lw">${esc(w.code)} · ${esc(w.name.length > 46 ? w.name.slice(0, 46) + '…' : w.name)}</span>${+w.recent_qty > 0 ? `<span class="up">+${nf(w.recent_qty, 1)} ${esc(w.unit || '')}</span>` : ''}</a><div class="lbar"><u style="--w:${pc}%"></u></div><em>${pc}%</em></li>`; }).join('');
  return `<div class="live${fresh ? '' : ' stale'}"><div class="lh">${CRANE}<div><b><i class="dot"></i>جاري التنفيذ الآن</b><span class="mut">${cur ? `آخر تقرير معتمد ${ago} · ${fmtD(cur.report_date)}${cur.labor ? ` · ${cur.labor} عامل` : ''}` : 'من بنود المقايسة'}</span></div>
  ${acts.length && work.length ? `<div class="seg sm"><button type="button" data-lt="a" class="on">من الموقع (${acts.length})</button><button type="button" data-lt="i">بنود المقايسة (${work.length})</button></div>` : ''}</div>
  ${acts.length ? `<ul data-lp="a">${actHtml}</ul>` : ''}${work.length ? `<ul data-lp="i"${acts.length ? ' hidden' : ''}>${itemHtml}</ul>` : ''}</div>`;
}

/* ---------------- status ---------------- */
function renderStatus() {
  const P = S.P, pid = P.id, proj = P.proj, multi = (proj.buildings || []).length > 1, ed = can('editBoq', pid), showItems = can('items', pid);
  const rows = S.bsel ? P.items.filter(r => r.building === S.bsel) : P.items;
  const list = P.phaseProg, ov = overall(list), cur = (list.find(x => x.pct > 0 && x.pct < 1) || list.find(x => x.pct < 1) || {}).n;
  const val = rows.reduce((s, r) => s + r.val, 0), exv = rows.reduce((s, r) => s + Math.min(r.ex, +r.qty || 0) * r.rate, 0), miss = rows.filter(r => /ينقص/.test(r.qty_status || '')).length;
  const conc = rows.filter(r => /م3|م³/.test(r.unit || '') && /خرسان|اساس|أساس|اعمد|أعمد|حوائط|اسقف|أسقف|دك/.test(r.group_name + r.name)).reduce((s, r) => s + (r.qty > 0 ? Math.min(r.ex, r.qty) : r.ex), 0);
  const kp = [];
  if (P.showRates) kp.push([money(val), 'قيمة البنود المسعّرة (ج.م)'], [money(exv), 'قيمة المنفذ من البنود المسعّرة']);
  if (showItems) kp.push([nf(conc, 1) + ' م3', 'خرسانة منفذة حسب الموقف'], [miss + ' بند', 'ناقصها مستند']);
  const fl = FLOORS[pid];
  let pic = '';
  if (showItems && fl) { const byC = c => c && P.items.find(r => r.id === c), fp = r => r ? Math.min(r.pct, 1) : 0;
    pic = fl.list.slice().reverse().map(([f, c, s], k) => { const i = fl.list.length - 1 - k, cp = fp(byC(c)), sp = fp(byC(s)); return `<div class="fl"><span>${esc(f)}</span><div class="bx"><div class="cols">${c ? Array.from({ length: 6 }, () => `<i><u style="height:${cp * 100}%"></u></i>`).join('') : ''}</div><div class="slab"><u style="width:${sp * 100}%"></u></div></div><em>${c ? 'أعمدة ' + Math.round(cp * 100) + '% · ' : ''}سقف ${Math.round(sp * 100)}%</em></div>${i === fl.ground ? '<div class="ground">منسوب الأرض</div>' : ''}`; }).join('') + `<div class="leg"><span><i style="background:var(--acc)"></i>الأعمدة والحوائط</span><span><i style="background:var(--ink)"></i>السقف</span><span><i style="background:var(--conc)"></i>لم يُنفّذ</span></div>`; }
  else if (showItems && multi) pic = `<div class="mut" style="margin-bottom:6px">مباني المشروع – اضغط على مبنى لعرض بنوده</div><div class="plan">${proj.buildings.map(b => { const v = groupPct(P.items.filter(r => r.building === b)); return `<button type="button" class="blk${b === S.bsel ? ' on' : ''}" data-b="${esc(b)}"><u style="height:${v * 100}%"></u><b>${esc(b)}</b><span>${Math.round(v * 100)}%</span></button>`; }).join('')}</div>`;
  else pic = `<div class="mbars">${list.map(x => `<div><span>${x.n}. ${esc(x.name)}</span><div class="bar${x.pct >= 1 ? ' full' : ''}"><u style="width:${Math.min(x.pct, 1) * 100}%"></u></div><em>${Math.round(x.pct * 100)}%</em></div>`).join('')}</div>`;
  const q = S.q.trim();
  const ledger = !showItems ? '' : list.map(x => {
    const L = rows.filter(r => r.phase_n === x.n), groups = [...new Set(L.map(r => r.group_name))].map(g => ({ name: g, rows: L.filter(r => r.group_name === g) }))
      .map(g => ({ ...g, pct: groupPct(g.rows), shown: q ? g.rows.filter(r => (r.code + ' ' + r.name + ' ' + (r.description || '')).includes(q)) : g.rows })).filter(g => g.shown.length);
    if (q && !groups.length) return ''; const ko = 'p' + x.n, isOpen = q || S.open.has(ko);
    return `<details class="ph" data-k="${ko}"${isOpen ? ' open' : ''}><summary><span class="num">${x.n}</span><div><div class="phn">${esc(x.name)}</div><div class="phm">${x.items} بند · وزن ${Math.round(x.weight * 1000) / 10}%${x.missing ? ` · <span class="tag">${x.missing} ناقص مستند</span>` : ''}${x.manual ? ' · <span class="tag">نسبة يدوية</span>' : ''}${qChipPh(x.n)}${can('tasks', pid) ? ' ' + readyChips(x.n, true) : ''}</div></div>${bar(x.pct)}</summary><div class="phb">
    ${ed ? `<div class="phset" data-ph="${x.n}"><label>وزن المرحلة %<input type="number" step="any" data-pf="weight" value="${Math.round(x.weight * 10000) / 100}"></label><label>نسبة يدوية %<input type="number" step="any" data-pf="manual" value="${x.manual ? Math.round(x.pct * 1000) / 10 : ''}" placeholder="${x.auto_pct != null ? 'محسوبة: ' + Math.round(x.auto_pct * 100) : '—'}"></label><label>المخطط حتى اليوم %<input type="number" step="any" data-pf="planned" value="${x.planned_pct ?? ''}"></label><label title="${esc(S.P.phases.find(p => p.n === x.n)?.budget_rev_src || '')}">الميزانية التقديرية ج<input type="number" step="any" data-pf="brev" value="${S.P.phases.find(p => p.n === x.n)?.budget_rev ?? ''}"></label><button data-savewph="${x.n}">حفظ</button></div>` : ''}
    ${groups.map(g => { const kg = ko + '|' + g.name, go = q || S.open.has(kg); return `<details class="gp" data-k="${esc(kg)}"${go ? ' open' : ''}><summary><span>${esc(g.name)} <span class="mut">(${g.rows.length})</span></span>${bar(g.pct)}</summary>${go ? itemTable(g.shown, multi, false) : ''}</details>`; }).join('') || '<p class="mut">مفيش بنود في المرحلة دي.</p>'}</div></details>`;
  }).join('');
  $('#main').innerHTML = `${ed || S.admin ? '<div class="acts" style="justify-content:flex-end;margin:0 0 8px"><button type="button" id="ownV">👁 تقرير المالك</button></div>' : ''}<div class="top"><div><h2>الموقف التنفيذي${S.bsel ? ' – ' + esc(S.bsel) : ''}</h2><div class="big">${list.length ? Math.round(ov * 100) + '%' : '–'}</div><div class="mut">نسبة الإنجاز الكلية = مجموع (نسبة كل مرحلة × وزنها)</div><div class="kp">${kp.map(k => `<div class="k"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div></div><div class="sec">${pic}</div></div>
  <div class="strip">${list.map(x => `<button type="button" class="pcell${x.n === cur ? ' cur' : ''}" data-goph="${x.n}"><i>المرحلة ${x.n} · وزن ${Math.round(x.weight * 1000) / 10}%</i><b>${esc(x.name)}</b><span>${Math.round(x.pct * 100)}%</span><div class="fill"><u style="width:${Math.min(x.pct, 1) * 100}%"></u></div></button>`).join('')}</div>
  ${showItems ? `<div class="acts">${multi ? `<select id="bFilter" style="max-width:240px"><option value="">كل المباني</option>${proj.buildings.map(b => `<option${b === S.bsel ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}<input id="iSearch" type="search" placeholder="بحث في البنود أو الكود" value="${esc(S.q)}" style="max-width:260px"><button id="xls" class="p">تحميل الموقف Excel</button></div>
  <h3>المراحل والبنود</h3><p class="mut" style="margin-top:-6px">نسبة البند = المنفذ ÷ الكمية. المجموعة والمرحلة متوسط مرجّح بقيمة البنود، والبند اللي لسه ماتسعّرش بيتحسب بمتوسط قيمة بنود مرحلته.</p><div id="ledger">${ledger}</div>` : ''}`;
  bindStatus(); $('#ownV') && ($('#ownV').onclick = () => { S.ownerView = S.P.id; renderOwner(); });
}
const floorPic = () => { const P = S.P, fl = FLOORS[P.id]; if (!fl || !(P.items || []).length) return ''; const byC = c => c && P.items.find(r => r.id === c), fp = r => r ? Math.min(r.pct, 1) : 0;
  return fl.list.slice().reverse().map(([f, c, s], k) => { const i = fl.list.length - 1 - k, cp = fp(byC(c)), sp = fp(byC(s)); return `<div class="fl"><span>${esc(f)}</span><div class="bx"><div class="cols">${c ? Array.from({ length: 6 }, () => `<i><u style="height:${cp * 100}%"></u></i>`).join('') : ''}</div><div class="slab"><u style="width:${sp * 100}%"></u></div></div><em>${sp >= 1 && (!c || cp >= 1) ? '✓ خلص' : cp > 0 || sp > 0 ? 'جاري' : 'لسه'}</em></div>${i === fl.ground ? '<div class="ground">منسوب الأرض</div>' : ''}`; }).join(''); };
async function renderOwner() {
  const P = S.P, pid = P.id, proj = P.proj, L = P.phaseProg, ov = overall(L), W = L.reduce((t, x) => t + (+x.weight || 0), 0) || 1, hasPl = L.some(x => x.planned_pct != null), pl = hasPl ? L.reduce((t, x) => t + (+x.planned_pct || 0) / 100 * (+x.weight || 0), 0) / W : null;
  const done = L.filter(x => x.pct >= .995), cur = L.filter(x => x.pct > 0 && x.pct < .995), next = L.find(x => x.pct === 0 || !x.pct);
  const gap = pl == null ? null : ov - pl, stt = gap == null ? '' : gap >= -.02 ? ['ok', gap > .02 ? 'متقدمين عن الخطة' : 'ماشيين حسب الخطة'] : gap >= -.08 ? ['warn', 'متأخرين شوية عن الخطة'] : ['bad', 'متأخرين عن الخطة'];
  const ring = p => { const r = 54, c = 2 * Math.PI * r; return `<svg viewBox="0 0 130 130" class="oring"><circle cx="65" cy="65" r="${r}" class="bg"/><circle cx="65" cy="65" r="${r}" class="fg" stroke-dasharray="${c * Math.min(p, 1)} ${c}"/><text x="65" y="62">${Math.round(p * 100)}%</text><text x="65" y="84" class="s">نسبة الإنجاز</text></svg>`; };
  let fin = '';
  if (can('acct', pid)) { const [iv, py] = await Promise.all([S.sb.from('owner_invoices').select('*').eq('project_id', pid).neq('status', 'draft'), S.sb.from('owner_payments').select('*').eq('project_id', pid)]); const I = iv.data || [], Y = py.data || [], got = y => y.status === 'received', sum = (A, f) => A.reduce((t, x) => t + (+f(x) || 0), 0);
    if (I.length || Y.length) { const R = I.map(i => { const q = invPay(i), LP = Y.filter(y => y.kind === 'invoice' && y.invoice_id === i.id), paid = sum(LP.filter(got), y => y.amount), as = !LP.length && i.status === 'paid'; return { gross: q.works + q.fee, rem: as ? 0 : Math.max(q.net - paid, 0), ded: q.ded }; }), adv = sum(Y.filter(y => y.kind === 'advance' && got(y)), y => y.amount), recv = sum(Y.filter(got), y => y.amount), req = sum(Y.filter(y => y.status === 'requested'), y => y.amount), advBal = recv - sum(R, r => r.gross), due = Math.max(-advBal, 0);
      fin = `<section class="osec"><h3>💰 الموقف المالي</h3><div class="otiles"><div><b>${money(sum(R, r => r.gross))}</b><span>قيمة المستخلصات (${I.length})</span></div><div><b>${money(recv)}</b><span>اللي اتدفع لحد دلوقتي</span></div><div class="${due > 1 ? 'warn' : ''}"><b>${money(due)}</b><span>${due > 1 ? 'مستحق من المستخلصات' : 'مفيش مستحقات متأخرة ✓'}</span></div><div><b>${money(advBal)}</b><span>رصيد الدفعات المقدمة${req ? `<br><small>مطلوب ${money(req)}</small>` : ''}</span></div></div><p class="mut">كل المبالغ بالجنيه المصري. <a href="#p/${pid}/acct">التفاصيل في الحسابات ←</a></p></section>`; } }
  let sch = ''; { const [sa, sd] = await Promise.all([S.sb.from('schedule_activities').select('finish,bl_finish').eq('project_id', pid), S.sb.from('schedule_delays').select('days,cause,status,affects_finish').eq('project_id', pid)]);
    const A = sa.data || [], fin = Math.max(0, ...A.map(x => TD(x.finish) || 0)), bf = Math.max(0, ...A.map(x => TD(x.bl_finish) || 0));
    if (fin && bf) { const slip = workDays(Math.min(fin, bf), Math.max(fin, bf)) * Math.sign(fin - bf), D = (sd.data || []).filter(d => dExc(d) && d.affects_finish), ex = D.reduce((t, d) => t + +d.days, 0), cs = Math.max(slip - ex, 0), cz = [...new Set(D.map(d => DCAUSE[d.cause]))].join('، ');
      sch = `<section class="osec"><h3>⏱ المدة الزمنية</h3><div class="otiles"><div><b>${fmtD(DS(fin))}</b><span>النهاية المتوقعة</span></div><div><b>${fmtD(DS(ex ? addWork(bf, ex) : bf))}</b><span>الخطة المعتمدة</span></div><div class="${cs > 0 ? 'warn' : ''}"><b>${cs > 0 ? cs + ' يوم' : 'في المعاد ✓'}</b><span>${cs > 0 ? 'فرق عن الخطة المعتمدة' : 'حسب الخطة المعتمدة'}</span></div></div></section>`; } }
  const Q = P.quotes || [], qw = Q.filter(q => q.status === 'submitted').length, qa = Q.filter(q => q.status === 'approved').length, qi = new Set(Q.map(q => q.item_id)).size;
  const ic = x => x.pct >= .995 ? '<i class="oi done">✓</i>' : x.pct > 0 ? '<i class="oi cur">●</i>' : '<i class="oi">○</i>';
  const pic = floorPic();
  $('#main').innerHTML = `<div class="orep">
  <div class="otools noprint">${S.ownerView ? '<button type="button" id="ownBack">← رجوع للموقف التنفيذي</button>' : ''}<button type="button" class="p" id="ownPr">🖨 طباعة / PDF</button></div>
  <header class="ohero"><div class="oh1"><small>تقرير موقف المشروع للمالك · ${fmtD(today())}</small><h2>${esc(proj.name)}</h2><p>${esc(proj.place || '')}${proj.owner_name ? ' · المالك: ' + esc(proj.owner_name) : ''}${proj.consultant_name ? ' · الاستشاري: ' + esc(proj.consultant_name) : ''}</p>
    ${stt ? `<div class="opill ${stt[0]}">${stt[1]} · المخطط ${Math.round(pl * 100)}%</div>` : ''}
    <ul class="ofacts"><li><b>${done.length}</b> من ${L.length} مراحل خلصت</li>${cur.length ? `<li>شغالين دلوقتي في: <b>${cur.map(x => esc(x.name)).join('، ')}</b></li>` : ''}${next ? `<li>المرحلة الجاية: <b>${esc(next.name)}</b></li>` : ''}</ul></div>${ring(ov)}</header>
  <section class="osec"><h3>🏗 مراحل المشروع</h3><div class="ophs">${L.map(x => `<div class="oph${x.pct > 0 && x.pct < .995 ? ' on' : ''}">${ic(x)}<span>${esc(x.name)}</span><div class="bar${x.pct >= 1 ? ' full' : ''}"><u style="width:${Math.min(x.pct, 1) * 100}%"></u></div><b>${Math.round(x.pct * 100)}%</b>${x.planned_pct != null ? `<small>المخطط ${Math.round(x.planned_pct)}%</small>` : '<small></small>'}</div>`).join('')}</div><p class="mut" style="font-size:12px">نسبة المشروع = مجموع نسبة كل مرحلة × وزنها من قيمة المشروع.</p></section>
  ${sch}
  ${pic ? `<section class="osec"><h3>🏢 شكل المبنى دلوقتي</h3><div class="sec opic">${pic}<div class="leg"><span><i style="background:var(--acc)"></i>الأعمدة والحوائط</span><span><i style="background:#1d7a4f"></i>الأسقف</span></div></div></section>` : ''}
  ${fin}
  ${Q.length && can('quotes', pid) ? `<section class="osec"><h3>📑 عروض الأسعار</h3><div class="otiles"><div><b>${qi}</b><span>بند عليه عروض أسعار</span></div><div><b>${Q.length}</b><span>عرض مقدم من الشركات</span></div><div class="${qw ? 'warn' : ''}"><b>${qw}</b><span>عند الاستشاري للمراجعة</span></div><div><b>${qa}</b><span>اعتمدها الاستشاري</span></div></div><p class="mut"><a href="#p/${pid}/quotes">شوف العروض مقسمة على المراحل والبنود ←</a></p></section>` : ''}
  <footer class="ofoot">ريسان للمقاولات · التقرير بيتحدّث تلقائياً من تقارير الموقع اليومية المعتمدة</footer></div>`;
  $('#ownPr').onclick = () => print(); $('#ownBack') && ($('#ownBack').onclick = () => { S.ownerView = false; renderStatus(); });
}
function itemTable(rows, multi, ed) {
  const P = S.P, sr = P.showRates;
  return `<div class="scroll"><table class="stack it"><thead><tr><th>الكود</th><th>البند</th>${multi ? '<th>المبنى</th>' : ''}<th>الوحدة</th><th class="n">الكمية</th>${sr ? '<th class="n">السعر</th>' : ''}<th class="n">المنفذ</th><th class="n">المتبقي</th><th>النسبة</th></tr></thead><tbody>${rows.map(r => `<tr data-id="${esc(r.id)}"><td data-l="الكود">${esc(r.code)}</td><td data-l="البند" title="${esc(r.description || '')}">${esc(r.name)}${qChipIt(r.id)}${+r.from_reports ? ` <span class="mut">(+${nf(r.from_reports)} من التقارير)</span>` : ''}${/ينقص/.test(r.qty_status || '') ? ' <span class="tag">ينقص مستند</span>' : ''}${heldOut(r) ? ` <span class="tag warn" title="${esc(r.hold_reason || '')}">⏸ مش داخل في النسبة</span>${can('editBoq', S.P.id) ? ` <button class="xs" data-unhold="${esc(r.id)}">ابدأ احتسابه</button>` : ''}${r.hold_reason ? `<div class="mut" style="font-size:11px">${esc(r.hold_reason)}</div>` : ''}` : ''}${stLine(r)}${r.note ? `<div class="mut" style="font-size:12px">${esc(r.note)}</div>` : ''}</td>${multi ? `<td data-l="المبنى">${esc(r.building)}</td>` : ''}<td data-l="الوحدة">${esc(r.unit)}</td>
  <td class="n${ed ? ' ed' : ''}" data-l="الكمية">${ed ? `<input type="number" step="any" data-f="qty" value="${+r.qty || ''}">` : (+r.qty ? nf(r.qty) : '–')}</td>${sr ? `<td class="n${ed ? ' ed' : ''}" data-l="السعر">${ed ? `<input type="number" step="any" data-f="rate" value="${r.rate || ''}">` : (r.rate ? nf(r.rate) : '–')}</td>` : ''}
  <td class="n" data-l="المنفذ">${nf(r.ex)}</td><td class="n" data-l="المتبقي" style="${r.rem < 0 ? 'color:var(--bad)' : ''}">${+r.qty > 0 ? nf(r.rem) : '–'}</td><td data-l="النسبة">${r.survey && !(+r.qty > 0) ? '<span class="mut">اتنفذ – جاري الحصر</span>' : ''}${r.known ? bar(r.pct) : '<span class="mut">لم تُحدد الكمية</span>'}</td></tr>`).join('')}</tbody></table></div>`;
}
function bindStatus() {
  const P = S.P;
  $('#bFilter') && ($('#bFilter').onchange = e => { S.bsel = e.target.value; renderStatus(); });
  $('#iSearch') && $('#iSearch').addEventListener('change', e => { S.q = e.target.value; renderStatus(); });
  $('.sec').addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) { S.bsel = S.bsel === b.dataset.b ? '' : b.dataset.b; renderStatus(); } });
  $('.strip').addEventListener('click', e => { const b = e.target.closest('[data-goph]'); if (!b || !$('#ledger')) return; const k = 'p' + b.dataset.goph; S.open.add(k); renderStatus(); document.querySelector(`details[data-k="${k}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  const L = $('#ledger'); if (!L) return;
  L.addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details[data-k]') || S.q) return; const k = d.dataset.k, was = S.open.has(k); d.open ? S.open.add(k) : S.open.delete(k); if (d.classList.contains('gp') && d.open && !was) renderStatus(); }, true);
  L.addEventListener('change', async e => {
    const i = e.target.closest('input[data-f]'); if (!i) return; const id = i.closest('tr').dataset.id, v = i.value === '' ? 0 : +i.value;
    const { error } = i.dataset.f === 'rate' ? await S.sb.from('boq_rates').upsert({ item_id: id, rate: v }) : await S.sb.from('boq_items').update({ qty: v }).eq('id', id);
    if (error) return toast('مقدرتش أحفظ: ' + error.message); toast('اتحفظ التعديل'); await refresh();
  });
  L.addEventListener('click', async e => {
    const b = e.target.closest('[data-savewph]'); if (!b) return; e.preventDefault(); const box = b.closest('.phset'), g = k => box.querySelector(`[data-pf=${k}]`).value;
    const { error } = await S.sb.from('phases').update({ weight: (+g('weight') || 0) / 100, manual_pct: g('manual') === '' ? null : +g('manual'), planned_pct: g('planned') === '' ? null : +g('planned'), ...(() => { const o = P.phases.find(p => p.n === +b.dataset.savewph), v = g('brev') === '' ? null : +g('brev'); return (+o?.budget_rev || null) === v ? {} : { budget_rev: v, budget_rev_src: 'تعديل يدوي', budget_rev_date: today() }; })() }).eq('project_id', P.id).eq('n', +b.dataset.savewph);
    if (error) return toast('مقدرتش أحفظ: ' + error.message); toast('اتحفظت إعدادات المرحلة'); await refresh();
  });
  $('#xls') && ($('#xls').onclick = exportXlsx);
}
async function refresh() { await route(); }

/* ---------------- report form ---------------- */
const ROW = {
  act: { box: '#aRows', f: [['building', 'المبنى', 'bld'], ['discipline', 'التخصص', 'disc'], ['work', 'الأعمال', 'text', null, 1], ['progress', 'نسبة الإنجاز %', 'num']] },
  qty: { box: '#qRows', f: [['item', 'البند', 'item', null, 1], ['qty', 'الكمية', 'num']] },
  pour: { box: '#pRows', f: [['element', 'العنصر', 'text'], ['building', 'المبنى', 'bld'], ['vol', 'الكمية م3', 'num'], ['supplier', 'المحطة', 'text'], ['item', 'يتحسب على بند', 'item']] },
  labor: { box: '#lRows', f: [['building', 'المبنى', 'bld'], ['trade', 'التخصص', 'text'], ['count', 'العدد', 'num'], ['hours', 'ساعات', 'num', 8], ['contractor', 'المقاول', 'text'], ['work', 'البيان (بيشتغلوا في إيه)', 'text', null, 1]] },
  equip: { box: '#eRows', f: [['building', 'المبنى', 'bld'], ['name', 'المعدة', 'text'], ['count', 'العدد', 'num', 1], ['hours', 'ساعات', 'num', 8], ['work', 'البيان', 'text', null, 1]] },
  supply: { box: '#sRows', f: [['building', 'المبنى', 'bld'], ['item', 'الصنف', 'text'], ['unit', 'الوحدة', 'text'], ['req', 'المطلوب', 'num'], ['got', 'المورّد', 'num'], ['supplier', 'المورد', 'text']] },
};
const itemOpts = sel => { const P = S.P, multi = (P.proj.buildings || []).length > 1; return '<option value="">— اختار البند —</option>' + P.phaseProg.map(x => { const L = P.items.filter(i => i.phase_n === x.n); return [...new Set(L.map(i => i.group_name))].map(g => `<optgroup label="${x.n}. ${esc(x.name)} – ${esc(g)}">${L.filter(i => i.group_name === g).map(i => `<option value="${esc(i.id)}"${i.id === sel ? ' selected' : ''}>${esc(i.code + ' ' + (i.name.length > 70 ? i.name.slice(0, 70) + '…' : i.name) + (multi ? ' – ' + i.building : ''))} (${esc(i.unit)})</option>`).join('')}</optgroup>`).join(''); }).join(''); };
function addRow(k, v = {}) {
  const R = ROW[k], bs = S.P.proj.buildings || [], F = R.f.filter(f => f[2] !== 'bld' || bs.length > 1), d = document.createElement('div');
  d.className = 'row'; d.dataset.k = k; d.style.setProperty('--c', F.reduce((s, f) => s + (f[4] ? 2 : 1), 0));
  d.innerHTML = F.map(([n, l, t, def, w]) => `<label${w ? ' class="wide"' : ''}>${l}${t === 'item' ? `<select data-n="${n}">${itemOpts(v[n])}</select>` : t === 'bld' ? `<select data-n="${n}">${['', ...bs].map(b => `<option value="${esc(b)}"${b === (v[n] || '') ? ' selected' : ''}>${b ? esc(b) : '—'}</option>`).join('')}${v[n] && !bs.includes(v[n]) ? `<option selected>${esc(v[n])}</option>` : ''}</select>` : t === 'disc' ? `<select data-n="${n}">${[...new Set([...DISC, v[n] || 'انشائي'])].map(x => `<option${x === (v[n] || 'انشائي') ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>` : `<input data-n="${n}" ${t === 'num' ? 'type="number" step="any" inputmode="decimal"' : 'type="text"'} value="${esc(v[n] ?? def ?? '')}">`}</label>`).join('') + `<button type="button" class="x">حذف</button>` + (k === 'qty' ? '<div class="hint"></div>' : '');
  $(R.box).append(d); if (k === 'qty') hint(d);
}
const itLabel = i => `${i.code} · ${(i.name || '').length > 80 ? i.name.slice(0, 80) + '…' : i.name}${(S.P.proj.buildings || []).length > 1 && i.building ? ' – ' + i.building : ''}`;
const itByLabel = v => { const c = String(v || '').split(' · ')[0].trim(); return c ? S.P.items.find(i => i.code === c) : null; };
const itPct = i => i ? Math.min(+i.pct || 0, 1) : 0;
function actOf(i) { const L = S.P.schLite; if (!i || !L) return null; return L.A.find(a => L.links[a.id]?.has(i.id)) || L.A.find(a => !L.links[a.id] && !L.parents.has(a.id) && a.phase_n === i.phase_n && (!a.building || a.building === i.building)); }
async function loadSchLite() { const P = S.P; if (P.schLite?.pid === P.id) return; const a = await S.sb.from('schedule_activities').select('id,name,phase_n,building,parent_id').eq('project_id', P.id).order('sort'), ids = (a.data || []).map(x => x.id), l = ids.length ? await S.sb.from('schedule_activity_items').select('activity_id,item_id').in('activity_id', ids) : { data: [] };
  const links = {}; (l.data || []).forEach(x => (links[x.activity_id] ||= new Set()).add(x.item_id)); P.schLite = { pid: P.id, A: a.data || [], links, parents: new Set((a.data || []).map(x => x.parent_id).filter(Boolean)) }; }
function addActRow(v = {}) { const P = S.P, it = v.item && P.items.find(i => i.id === v.item), d = document.createElement('div'); d.className = 'row arow2'; d.dataset.k = 'act';
  const mode = v.mode || (it && !(+it.qty > 0) ? 'pct' : 'qty'), val = mode === 'pct' ? v.pct ?? '' : v.qty ?? '';
  const ph0 = it ? it.phase_n : S.lastPh ?? (P.phaseProg.find(x => x.pct > 0 && x.pct < .995) || P.phaseProg[0])?.n;
  d.innerHTML = `<label>المرحلة<select data-n="ph"><option value="">كل المراحل</option>${P.phaseProg.map(x => `<option value="${x.n}"${x.n === ph0 ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select></label>
    <label class="wide acwrap">البند<input data-n="pick" autocomplete="off" placeholder="اكتب كلمة من اسم البند أو الكود…" value="${it ? esc(itLabel(it)) : v.item ? '' : esc(v.work || '')}"><div class="acl" hidden></div></label>
    <label data-stg${it && it.staged ? '' : ' hidden'}>الشغل<select data-n="stage">${['pour', 'form', 'rebar'].map(k => `<option value="${k}"${(v.stage || 'pour') === k ? ' selected' : ''}>${STG[k]}</option>`).join('')}</select></label>
    <label>بسجّل<select data-n="mode"><option value="qty"${mode === 'qty' ? ' selected' : ''}>كمية النهارده</option><option value="pct"${mode === 'pct' ? ' selected' : ''}>وصل لنسبة %</option></select></label>
    <label><span data-u>${mode === 'pct' ? 'النسبة %' : 'الكمية' + (it ? ' (' + esc(it.unit) + ')' : '')}</span><input data-n="val" type="number" step="any" inputmode="decimal" value="${val}"></label>
    <label class="wide">وصف الشغل (اختياري)<input data-n="work" value="${it ? esc(v.desc || '') : ''}" placeholder="مثلاً: صب أعمدة الدور الرابع محور A–C"></label><button type="button" class="x">حذف</button><div class="hint"></div>`;
  if (it) d.dataset.item = it.id; $('#aRows').append(d); actHint(d); }
function acShow(d) { const P = S.P, inp = d.querySelector('[data-n=pick]'), box = d.querySelector('.acl'), ph = d.querySelector('[data-n=ph]').value, T = normAr(inp.value).split(/\s+/).filter(w => w.length > 1).map(w => w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, '') : w);
  const L = P.items.filter(i => (!ph || i.phase_n === +ph) && (!T.length || T.every(t => normAr(i.code + ' ' + i.name + ' ' + (i.group_name || '') + ' ' + (i.building || '')).includes(t)))).slice(0, 60);
  box.innerHTML = L.length ? L.map(i => { const p = itPct(i); return `<div class="aco" data-pick="${esc(i.id)}"><div><span class="tcode">${esc(i.code)}</span> ${esc(i.name)}</div><small>${esc(i.group_name || '')}${(P.proj.buildings || []).length > 1 && i.building ? ' · ' + esc(i.building) : ''} · ${+i.qty > 0 ? nf(i.ex || 0) + ' من ' + nf(i.qty) + ' ' + esc(i.unit) : esc(i.unit || '') + ' – بالنسبة'} · <b class="${p >= 1 ? 'ok' : ''}">${Math.round(p * 100)}%</b></small></div>`; }).join('') : `<div class="aco none">مفيش بنود ${ph ? 'في المرحلة دي ' : ''}فيها الكلمة دي${ph ? ' – جرّب "كل المراحل"' : ''}</div>`;
  box.hidden = false; }
function actHint(d) { const P = S.P, pk = d.querySelector('[data-n=pick]'), it = P.items.find(i => i.id === d.dataset.item), h = d.querySelector('.hint'), md = d.querySelector('[data-n=mode]'), val = +d.querySelector('[data-n=val]').value || 0;
  d.querySelector('[data-u]').textContent = md.value === 'pct' ? 'النسبة اللي وصلها %' : 'الكمية' + (it ? ' (' + it.unit + ')' : '');
  if (!it) { h.innerHTML = pk.value.trim() ? '<span class="warn">⚠ ده مش بند في المقايسة – هيتسجل كملاحظة ومش هيتحسب على أي نسبة. اختار البند من القايمة.</span>' : ''; return; }
  const sg = d.querySelector('[data-stg]'); if (sg) sg.hidden = !it.staged; const st = it.staged ? d.querySelector('[data-n=stage]').value : 'pour';
  const ph = P.phaseProg.find(x => x.n === it.phase_n), a = actOf(it), p0 = itPct(it), q = +it.qty;
  const p1 = it.staged && q > 0 ? (() => { const base = st === 'pour' ? it.ex : st === 'form' ? it.fq : it.rq, nv = md.value === 'pct' ? val / 100 * q : (+base || 0) + val; return stFrac(q, st === 'pour' ? nv : it.ex, st === 'form' ? nv : it.fq, st === 'rebar' ? nv : it.rq); })()
    : md.value === 'pct' ? Math.min(val / 100, 1) : q > 0 ? Math.min(((+it.ex || 0) + val) / q, 1) : p0;
  h.innerHTML = `<b>${+it.qty > 0 ? `المنفذ ${nf(it.ex || 0)} من ${nf(it.qty)} ${esc(it.unit)}` : 'بند من غير كمية – بيتسجل بالنسبة'} · ${Math.round(p0 * 100)}%${val ? ` ← <span class="ok">${Math.round(p1 * 100)}% بعد التقرير</span>` : ''}</b><br><span class="mut">المرحلة: ${ph ? ph.n + '. ' + esc(ph.name) : '–'}${a ? ' · الجدول الزمني: ' + esc(a.name) : ''}${md.value === 'pct' && +it.qty > 0 && val ? ` · = ${nf(Math.max(val / 100 * it.qty - (+it.ex || 0), 0))} ${esc(it.unit)}` : ''}</span>`; }
function collectActs() { return [...document.querySelectorAll('#aRows .row')].map(d => { const it = S.P.items.find(i => i.id === d.dataset.item), md = d.querySelector('[data-n=mode]').value, v = d.querySelector('[data-n=val]').value, desc = d.querySelector('[data-n=work]').value.trim(), pk = d.querySelector('[data-n=pick]').value.trim();
    if (!it) return pk ? { work: pk, discipline: 'أخرى' } : null; const val = v === '' ? null : +v, p0 = itPct(it), p1 = val == null ? p0 : md === 'pct' ? Math.min(val / 100, 1) : +it.qty > 0 ? Math.min(((+it.ex || 0) + val) / +it.qty, 1) : p0;
    const stg = it.staged ? d.querySelector('[data-n=stage]')?.value || 'pour' : undefined;
    return { item: it.id, mode: md, ...(stg ? { stage: stg } : {}), ...(md === 'pct' ? { pct: val } : { qty: val }), desc, work: `${it.code} ${it.name.slice(0, 90)}${desc ? ' – ' + desc : ''}`, building: it.building || '', discipline: S.P.phaseProg.find(x => x.n === it.phase_n)?.name || '', progress: Math.round(p1 * 100) }; }).filter(Boolean); }
function hint(d) { const r = S.P.items.find(x => x.id === d.querySelector('[data-n=item]').value); d.querySelector('.hint').textContent = r ? `المنفذ لحد دلوقتي ${nf(r.ex)} من ${nf(r.qty)} ${r.unit} · المتبقي ${nf(r.rem)}` : ''; }
const collect = k => [...document.querySelectorAll(ROW[k].box + ' .row')].map(d => { const o = {}; d.querySelectorAll('[data-n]').forEach(i => o[i.dataset.n] = i.type === 'number' ? (i.value === '' ? null : +i.value) : i.value.trim()); return o; }).filter(o => Object.entries(o).some(([k2, v]) => !['building', 'discipline', 'hours'].includes(k2) && v !== null && v !== '' && v !== 0));
function renderReport(r) {
  const P = S.P; r = r || P.reports.find(x => x.report_date === today());
  $('#main').innerHTML = `<h2>${r ? 'تقرير ' + r.report_date : 'تقرير يومي جديد'}</h2><p class="mut">يكتبه مهندس الموقع ويوصل للمكتب الفني. كل شغل بيتسجل على بند من المقايسة، وبعد الاعتماد نسبة البند والمرحلة والجدول الزمني بيتحدّثوا لوحدهم.</p><div class="note" id="fState" hidden></div><div id="rpTasks"></div>
  <datalist id="engDL"></datalist>
  <form id="rf"><div class="card grid"><label>التاريخ<input type="date" id="fDate" value="${r ? r.report_date : today()}" required></label><label>مهندس التنفيذ<input id="fEng" list="engDL" required placeholder="اسم المهندس"></label><label>موعد الوصول<input type="time" id="fArr"></label><label>حالة الطقس<select id="fSky"><option value="">—</option><option value="sunny">مشمس</option><option value="cloudy">غائم</option><option value="windy">رياح</option><option value="rain">ممطر</option></select></label><label>درجة الحرارة<input type="number" id="fTemp" inputmode="numeric" placeholder="°م"></label></div>
  <h3>الطاقم الفني للمقاول بالموقع</h3><div class="card staffgrid">${STAFF_POS.map(([k, l]) => `<label>${l}<input type="number" min="0" inputmode="numeric" data-sp="${k}"></label>`).join('')}</div>
  <h3>الأعمال اللي اتنفذت النهارده</h3><p class="mut" style="margin-top:-6px">اختار المرحلة، واكتب كلمة من اسم البند واختاره من القايمة، وبعدين اكتب الكمية اللي اتنفذت النهارده أو النسبة اللي البند وصلها.</p><div class="rows" id="aRows"></div><button type="button" data-add="act">+ إضافة بند</button>
  <div class="card grid" style="margin-top:14px"><label>المعوقات<textarea id="fObs"></textarea></label><label>الإجراء المتخذ<textarea id="fAct"></textarea></label><label>ملاحظات<textarea id="fNotes"></textarea></label><label>التوصيات (الاستشاري)<textarea id="fRec"></textarea></label></div>
  <h3>صبات الخرسانة</h3><p class="mut" style="margin-top:-6px">لو ربطت الصبة ببند، المكعب بيتحسب عليه. ماتكتبهوش تاني في الكميات.</p><div class="rows" id="pRows"></div><button type="button" data-add="pour">+ إضافة صبة</button>
  <h3>العمالة</h3><div class="rows" id="lRows"></div><button type="button" data-add="labor">+ إضافة عمالة</button>
  <h3>المعدات</h3><div class="rows" id="eRows"></div><button type="button" data-add="equip">+ إضافة معدة</button>
  <h3>التوريدات</h3><div class="rows" id="sRows"></div><button type="button" data-add="supply">+ إضافة توريد</button>
  <h3>المرفقات</h3><p class="mut" style="margin-top:-6px">ملفات Excel أو PDF أو صور (لحد 25 ميجا للملف). بتترفع مع إرسال التقرير.</p><input type="file" id="fFiles" accept="${DOC_ACCEPT}" multiple>
  <div class="acts"><button class="p" type="submit" id="fSave">إرسال للمكتب الفني</button><button type="button" id="fNew">تقرير جديد</button>${r ? `<button type="button" data-print="${r.id}">🖨 طباعة نموذج الاستشاري</button>` : ''}</div></form>`;
  fill(r);
  loadSchLite().then(() => document.querySelectorAll('#aRows .row').forEach(actHint));
  S.sb.rpc('project_people', { p_project: P.id }).then(({ data }) => { const el = $('#engDL'); if (el) el.innerHTML = [...new Set((data || []).filter(p => ['site', 'tech', 'management'].includes(p.role)).map(p => p.name))].map(n => `<option value="${esc(n)}">`).join(''); });
  $('#main').onclick = e => { const a = e.target.closest('[data-add]'); if (a) a.dataset.add === 'act' ? addActRow() : addRow(a.dataset.add); const x = e.target.closest('.row .x'); if (x) x.closest('.row').remove(); };
  const aR = $('#aRows');
  aR.addEventListener('input', e => { const row = e.target.closest('.row'); if (!row) return; if (e.target.dataset.n === 'pick') { const it = S.P.items.find(i => i.id === row.dataset.item); if (!it || e.target.value !== itLabel(it)) row.dataset.item = ''; acShow(row); } actHint(row); });
  aR.addEventListener('focusin', e => { if (e.target.dataset.n === 'pick') acShow(e.target.closest('.row')); });
  aR.addEventListener('change', e => { const row = e.target.closest('.row'); if (row && e.target.dataset.n === 'ph') { S.lastPh = +e.target.value || null; const it = S.P.items.find(i => i.id === row.dataset.item); if (it && e.target.value && it.phase_n !== +e.target.value) { row.dataset.item = ''; row.querySelector('[data-n=pick]').value = ''; } actHint(row); row.querySelector('[data-n=pick]').focus(); } });
  aR.addEventListener('mousedown', e => { const o = e.target.closest('[data-pick]'); if (!o) return; e.preventDefault(); const row = o.closest('.row'), it = S.P.items.find(i => i.id === o.dataset.pick); row.dataset.item = it.id; row.querySelector('[data-n=pick]').value = itLabel(it); row.querySelector('[data-n=ph]').value = it.phase_n; S.lastPh = it.phase_n; const md = row.querySelector('[data-n=mode]'); md.value = +it.qty > 0 ? 'qty' : 'pct'; row.querySelector('.acl').hidden = true; actHint(row); row.querySelector('[data-n=val]').focus(); });
  aR.addEventListener('focusout', e => { if (e.target.dataset.n === 'pick') setTimeout(() => { const b = e.target.closest('.row')?.querySelector('.acl'); if (b) b.hidden = true; }, 150); });
  $('#fDate').onchange = () => fill(P.reports.find(x => x.report_date === $('#fDate').value), true);
  $('#fNew').onclick = () => { $('#fDate').value = today(); fill(null); };
  $('#rf').onsubmit = submitReport;
}
function fill(r, keepDate) {
  const b = r?.body || {}; $('#fObs').value = b.obstacles || ''; $('#fAct').value = b.action || ''; $('#fNotes').value = b.notes || ''; $('#fRec').value = b.recommend || '';
  $('#fArr').value = b.arrival || ''; $('#fSky').value = b.weather?.sky || ''; $('#fTemp').value = b.weather?.temp ?? ''; document.querySelectorAll('[data-sp]').forEach(i => i.value = b.staff?.[i.dataset.sp] ?? '');
  $('#fEng').value = b.engineer || S.profile?.full_name || '';
  Object.keys(ROW).filter(k => k !== 'qty' && k !== 'act').forEach(k => { $(ROW[k].box).innerHTML = ''; (b[{ pour: 'pours', labor: 'labor', equip: 'equip', supply: 'supply' }[k]] || []).forEach(v => addRow(k, v)); });
  $('#aRows').innerHTML = ''; const A0 = b.acts || [], linked = new Set(A0.filter(a => a.item).map(a => a.item));
  A0.forEach(a => addActRow(a)); (b.qty || []).filter(q => q.item && !linked.has(q.item)).forEach(q => addActRow({ item: q.item, mode: 'qty', qty: q.qty }));
  if (!$('#aRows').children.length) addActRow();
  const n = $('#fState'); if (!r) { n.hidden = true; return; } n.hidden = false;
  n.textContent = r.imported ? 'اليوم ده متسجل من الإكسل القديم. لو بعته هيروح للمراجعة كتقرير جديد.' : r.status === 'approved' ? 'التقرير ده معتمد. أي تعديل هيرجّعه للمراجعة، والكميات المعتمدة تفضل لحد ما يتعتمد تاني.' : r.status === 'returned' ? 'راجع من المكتب الفني: ' + (r.review_comment || '') : 'التقرير ده بانتظار المراجعة، واللي هتبعته هيحل محله.';
}
async function submitReport(e) {
  e.preventDefault(); const P = S.P, d = $('#fDate').value, A = collectActs(); if (!A.length) return toast('اختار البنود اللي اتنفذ فيها شغل');
  if (!$('#fEng').value.trim()) return toast('اكتب اسم مهندس التنفيذ'); const bad = A.find(a => a.item && a.mode === 'pct' && a.pct != null && (a.pct < 0 || a.pct > 100)); if (bad) return toast('النسبة لازم تكون من 0 لـ 100');
  const Q = A.filter(a => a.item && a.mode === 'qty' && a.qty).map(a => ({ item: a.item, qty: a.qty, ...(a.stage ? { stage: a.stage } : {}) })), PC = A.filter(a => a.item && a.mode === 'pct' && a.pct).map(a => ({ item: a.item, pct: a.pct, ...(a.stage ? { stage: a.stage } : {}) }));
  const staff = Object.fromEntries([...document.querySelectorAll('[data-sp]')].filter(i => i.value !== '').map(i => [i.dataset.sp, +i.value]));
  const body = { engineer: $('#fEng').value.trim(), acts: A, pct: PC, obstacles: $('#fObs').value.trim(), action: $('#fAct').value.trim(), notes: $('#fNotes').value.trim(), recommend: $('#fRec').value.trim(), arrival: $('#fArr').value || null, weather: { sky: $('#fSky').value || null, temp: $('#fTemp').value === '' ? null : +$('#fTemp').value }, staff, qty: Q.filter(q => q.item && q.qty), pours: collect('pour'), labor: collect('labor'), equip: collect('equip'), supply: collect('supply') };
  const ex = P.reports.find(x => x.report_date === d); $('#fSave').disabled = true;
  const { error } = ex ? await S.sb.from('daily_reports').update({ body }).eq('id', ex.id) : await S.sb.from('daily_reports').insert({ project_id: P.id, report_date: d, body });
  $('#fSave').disabled = false; if (error) return toast('مقدرتش أبعت: ' + error.message);
  const files = [...($('#fFiles')?.files || [])];
  if (files.length) { await loadProject(P.id); const rr = P.reports.find(x => x.report_date === d); if (rr) await uploadDocs(files, { kind: 'report', report_id: rr.id, doc_date: d }); }
  toast('التقرير اتبعت للمكتب الفني'); await loadProject(P.id); renderReport(P.reports.find(x => x.report_date === d));
}

/* ---------------- review ---------------- */
const itemName = id => { const i = S.P.items.find(x => x.id === id); return i ? i.code + ' ' + i.name + ((S.P.proj.buildings || []).length > 1 ? ' – ' + i.building : '') : id; };
const mini = (rows, cols) => rows && rows.length ? `<div class="scroll"><table><thead><tr>${cols.map(c => `<th${c[2] ? ' class="n"' : ''}>${c[1]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td${c[2] ? ' class="n"' : ''}>${c[3] ? esc(itemName(r[c[0]])) : c[2] ? nf(r[c[0]]) : esc(r[c[0]] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
function details(r, withQty = true) {
  const b = r.body || {}, A = b.acts || [], att = (S.P?.docs || []).filter(d => d.report_id === r.id);
  return `${b.engineer || b.arrival ? `<p style="margin:0 0 6px">${b.engineer ? `<b>مهندس التنفيذ:</b> ${esc(b.engineer)} ` : ''}${b.arrival ? `<b>موعد الوصول:</b> ${esc(b.arrival)}` : ''}</p>` : ''}<b>الأعمال</b>${mini(A.map(a => ({ ...a, progress: a.progress ?? '' })), [...(A.some(a => a.building) ? [['building', 'المبنى']] : []), ['discipline', 'التخصص'], ['work', 'الأعمال'], ['progress', '%']])}
  ${b.obstacles ? `<p><b>المعوقات:</b> ${esc(b.obstacles)}</p>` : ''}${b.action ? `<p><b>الإجراء:</b> ${esc(b.action)}</p>` : ''}${b.notes ? `<p><b>ملاحظات:</b> ${esc(b.notes)}</p>` : ''}
  ${withQty && b.qty?.length ? '<b>الكميات</b>' + mini(b.qty, [['item', 'البند', 0, 1], ['qty', 'الكمية', 1]]) : ''}${b.pours?.length ? '<b>صبات الخرسانة</b>' + mini(b.pours, [['element', 'العنصر'], ['vol', 'م3', 1], ['supplier', 'المحطة']]) : ''}
  ${b.labor?.length ? `<b>العمالة (${b.labor.reduce((s, l) => s + (+l.count || 0), 0)} فرد)</b>` + mini(b.labor, [['building', 'المبنى'], ['trade', 'التخصص'], ['count', 'العدد', 1], ['contractor', 'المقاول']]) : ''}
  ${b.equip?.length ? '<b>المعدات</b>' + mini(b.equip, [['name', 'المعدة'], ['count', 'العدد', 1], ['hours', 'ساعات', 1]]) : ''}${b.supply?.length ? '<b>التوريدات</b>' + mini(b.supply, [['item', 'الصنف'], ['unit', 'الوحدة'], ['req', 'المطلوب', 1], ['got', 'المورّد', 1], ['supplier', 'المورد']]) : ''}${att.length ? `<b>المرفقات</b><div class="dchips">${att.map(docChip).join('')}</div>` : ''}${b.wa ? `<details class="wa"><summary class="mut">رسالة الواتساب الأصلية · ${esc(b.wa.from || '')} · ${esc(b.wa.posted || '')}</summary><pre>${esc(b.wa.text || '')}</pre></details>` : ''}`;
}
function renderReview() {
  const P = S.P, L = P.reports.filter(r => r.status === 'submitted').sort((a, b) => a.report_date.localeCompare(b.report_date));
  $('#main').innerHTML = `<h2>مراجعة المكتب الفني</h2><p class="mut">تقدر تعدّل الكميات والنسب قبل الاعتماد. أول ما تعتمد: نسبة البند والمرحلة والجدول الزمني بيتحدّثوا.</p>${L.length ? L.map(r => { const lines = [...(r.body.qty || []), ...(r.body.pct || []), ...(r.body.pours || []).filter(x => x.item).map(x => ({ item: x.item, qty: x.vol, pour: 1 }))];
    return `<div class="card" data-id="${r.id}"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${r.report_date}</b><span class="mut">${esc(S.names[r.created_by] || '')}</span></div>${details(r, false)}
    <div class="aibar"><button type="button" class="aib" data-ai="${r.id}">🔎 مراجعة تلقائية</button><span class="mut">بيقترح المبنى والبند لكل نشاط، ويطلّع الكميات المكتوبة، وينبّه على المشاكل. القرار في الآخر ليك.</span></div><div class="aibox" data-aibox="${r.id}"></div>
    <b>الكميات اللي هتتضاف للموقف</b><div class="scroll"><table><thead><tr><th>البند</th><th class="n">الكمية</th><th></th></tr></thead><tbody data-lines>${lines.map((q, k) => `<tr><td>${esc(itemName(q.item))}${q.pour ? ' <span class="mut">(صبة)</span>' : ''}${S.P.items.find(i => i.id === q.item)?.staged ? ` <select data-stg="${k}" style="min-height:32px;width:auto">${['pour', 'form', 'rebar'].map(s2 => `<option value="${s2}"${(q.stage || 'pour') === s2 ? ' selected' : ''}>${STG[s2]}</option>`).join('')}</select>` : ''}</td><td class="n"><input type="number" step="any" data-k="${k}" data-item="${esc(q.item)}" data-mode="${q.pct != null ? 'pct' : 'qty'}" value="${q.pct != null ? q.pct : q.qty}" style="width:110px;min-height:36px"></td><td>${q.pct != null ? '% وصل لها' : esc(S.P.items.find(i => i.id === q.item)?.unit || '')}</td></tr>`).join('')}</tbody></table></div>${lines.length ? '' : '<p class="mut" data-nolines>مفيش كميات في التقرير.</p>'}
    <label style="margin-top:10px">تعليق للمهندس (مطلوب لو هترجّعه)<input data-c></label><div class="acts"><button class="ok" data-a="approve">اعتماد وتحديث الموقف</button><button data-a="return">إرجاع للمهندس</button></div></div>`; }).join('') : '<p class="mut">مفيش تقارير مستنية مراجعة.</p>'}`;
  $('#main').onclick = async e => {
    const ai = e.target.closest('[data-ai]'); if (ai) { showAi(ai.dataset.ai, localReview(S.P.reports.find(x => x.id === ai.dataset.ai))); ai.textContent = '🔎 مراجعة تاني'; return; }
    const add = e.target.closest('[data-aiadd]'); if (add) return addAiLine(add);
    const b = e.target.closest('button[data-a]'); if (!b) return; const c = b.closest('[data-id]'), id = c.dataset.id, comment = c.querySelector('[data-c]').value.trim(); b.disabled = true;
    const { error } = b.dataset.a === 'approve'
      ? await S.sb.rpc('approve_report', { p_report: id, p_lines: [...c.querySelectorAll('input[data-k]')].map(i => { const sg = c.querySelector(`select[data-stg="${i.dataset.k}"]`)?.value, st = sg && sg !== 'pour' ? { stage: sg } : {}; return i.dataset.mode === 'pct' ? { item: i.dataset.item, pct: +i.value || 0, ...st } : { item: i.dataset.item, qty: +i.value || 0, ...st }; }), p_comment: comment || null })
      : await S.sb.rpc('return_report', { p_report: id, p_comment: comment });
    if (error) { b.disabled = false; return toast(error.message); }
    toast(b.dataset.a === 'approve' ? 'اتعتمد والموقف اتحدّث' : 'التقرير رجع للمهندس'); await loadProject(P.id); renderReview();
  };
}



/* ---------------- printable consultant daily-report form ---------------- */
const STAFF_POS = [['pm', 'مدير المشروع'], ['exec', 'مدير التنفيذ'], ['tech', 'مهندس مكتب فني'], ['elec', 'مهندس كهرباء'], ['acct', 'محاسب'], ['sup', 'مشرف'], ['store', 'أمين مخزن'], ['surv', 'مساح']];
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
function printReport(r) {
  const P = S.P, p = P.proj, b = r.body || {}, L = b.labor || [], E = b.equip || [], dt = new Date(r.report_date + 'T12:00:00Z');
  const sum = (arr, re) => arr.filter(x => re.test((x.trade || x.name || '') + ' ')).reduce((s, x) => s + (+x.count || 0), 0) || '';
  const lab = [['نجار مسلح', /نجار/], ['حداد مسلح', /حداد/], ['عامل', /عامل|عمال|عماله|عمالة/], ['سائق', /سائق|سواق/]], used = x => lab.some(([, re]) => re.test(x.trade || ''));
  const otherL = L.filter(x => !used(x)).reduce((s, x) => s + (+x.count || 0), 0);
  const eqc = [['لودر', /لودر/], ['حفار', /حفار/], ['سيارة مياه', /مياه/], ['سيارة', /سيار|قلاب|نقل/]], usedE = x => eqc.some(([, re]) => re.test(x.name || ''));
  const otherE = E.filter(x => !usedE(x));
  const acts = (b.acts || []).filter(a => a.work), rows = n => Math.max(n, 16), sky = b.weather?.sky;
  const lines = (arr, n, f) => Array.from({ length: rows(n) }, (_, k) => f(arr[k], k)).join('');
  const sig = (a, bb, c) => `<div class="sigs"><div>${a}</div><div>${bb}</div><div>${c}</div></div>`;
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير يومي ${esc(p.name)} ${r.report_date}</title><style>
  @page{size:A4 landscape;margin:9mm}*{box-sizing:border-box}body{font:12px/1.35 "IBM Plex Sans Arabic",Tahoma,sans-serif;margin:0;color:#111}
  .pg{page-break-after:always;min-height:188mm;display:flex;flex-direction:column;gap:6px}.pg:last-child{page-break-after:auto}
  .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #111;padding-bottom:4px}.hd img{height:42px}.hd h1{font-size:17px;margin:0}
  table{width:100%;border-collapse:collapse}td,th{border:1px solid #333;padding:3px 5px;vertical-align:top}th{background:#e9e4da;font-weight:700}
  .k{background:#e9e4da;font-weight:700;width:110px}.c{text-align:center}.grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .box{border:1px solid #333;min-height:18px}.sigs{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:auto;padding-top:14px}.sigs div{border-top:1px solid #333;padding-top:4px;text-align:center;font-weight:700;min-height:44px}
  .chk{display:inline-block;width:11px;height:11px;border:1px solid #111;margin:0 3px;vertical-align:-1px;text-align:center;line-height:9px;font-size:10px}
  td.w{height:17px}.muted{color:#666}</style></head><body>
  <div class="pg"><div class="hd"><img src="${location.origin}${location.pathname.replace(/[^/]*$/, '')}logo-dark.png" alt="ريسان"><h1>تقرير يومي: ${esc(p.name)}</h1><div><b>الموافق:</b> ${DAYS[dt.getUTCDay()]} ${r.report_date.split('-').reverse().join('/')}</div></div>
  <table><tr><td class="k">المالك</td><td>${esc(p.owner_name)}</td><td class="k">حالة الطقس</td><td><span class="chk">${sky === 'sunny' ? '✓' : ''}</span>مشمس <span class="chk">${sky === 'rain' ? '✓' : ''}</span>ممطر ${sky && !['sunny', 'rain'].includes(sky) ? `<span class="chk">✓</span>${({ cloudy: 'غائم', windy: 'رياح' })[sky]}` : ''} &nbsp; درجة الحرارة: ${b.weather?.temp ?? '……'}°</td></tr>
  <tr><td class="k">الاستشاري</td><td>${esc(p.consultant_name)}</td><td class="k">موعد الوصول</td><td>${esc(b.arrival || '')}</td></tr><tr><td class="k">الشركة المنفذة</td><td colspan="3">${esc(p.contractor_name)}</td></tr></table>
  <table><tr><th colspan="8">الطاقم الفني للمقاول بالموقع</th></tr><tr>${STAFF_POS.map(([, l]) => `<th>${l}</th>`).join('')}</tr><tr>${STAFF_POS.map(([k]) => `<td class="c">${b.staff?.[k] ?? ''}</td>`).join('')}</tr></table>
  <div class="grid2"><table><tr><th colspan="${lab.length + 1}">طاقم العمالة والفنيين بالموقع</th></tr><tr>${lab.map(([l]) => `<th>${l}</th>`).join('')}<th>أخرى</th></tr><tr>${lab.map(([, re]) => `<td class="c">${sum(L, re)}</td>`).join('')}<td class="c">${otherL || ''}</td></tr></table>
  <table><tr><th colspan="${eqc.length + 1}">معدات المقاول</th></tr><tr>${eqc.map(([l]) => `<th>${l}</th>`).join('')}<th>أخرى</th></tr><tr>${eqc.map(([, re]) => `<td class="c">${sum(E, re)}</td>`).join('')}<td class="c">${otherE.map(x => esc(x.name) + (x.count > 1 ? ' ' + x.count : '')).join('، ')}</td></tr></table></div>
  <table><tr><th style="width:55%">الأعمال الجارية في المشروع</th><th>المشاكل والمعوقات</th></tr>${lines(acts, Math.max(acts.length, 10), (a, k) => `<tr><td class="w">${a ? `${k + 1}. ${a.building ? '<b>' + esc(a.building) + ':</b> ' : ''}${esc(a.work)}${a.progress != null && a.progress !== '' ? ` <span class="muted">(${a.progress}%)</span>` : ''}` : ''}</td><td class="w">${k === 0 ? esc(b.obstacles || '').replace(/\n/g, '<br>') : ''}</td></tr>`).slice(0, 999)}</table>
  <table><tr><th>التوصيات</th></tr><tr><td style="height:46px">${esc(b.recommend || '').replace(/\n/g, '<br>')}</td></tr></table>
  ${sig('مهندس التنفيذ للمقاول' + (b.engineer ? '<br><span style="font-weight:400">' + esc(b.engineer) + '</span>' : ''), 'مدير المشروع للمقاول', 'مدير المشروع للاستشاري')}</div>
  <div class="pg"><div class="hd"><img src="${location.origin}${location.pathname.replace(/[^/]*$/, '')}logo-dark.png" alt="ريسان"><h1>تقرير يومي: ${esc(p.name)} — العمالة والمعدات والتوريدات</h1><div>${DAYS[dt.getUTCDay()]} ${r.report_date.split('-').reverse().join('/')}</div></div>
  <div class="grid2"><table><tr><th colspan="3">العمالة</th></tr><tr><th style="width:28px">م</th><th style="width:44px">عدد</th><th>البيان</th></tr>${lines(L, 18, (x, k) => `<tr><td class="c w">${x ? k + 1 : ''}</td><td class="c">${x ? x.count ?? '' : ''}</td><td>${x ? esc([x.trade, x.contractor && 'مقاول ' + x.contractor, x.building, x.work].filter(Boolean).join(' – ')) : ''}</td></tr>`)}</table>
  <table><tr><th colspan="4">المعدات</th></tr><tr><th style="width:28px">م</th><th style="width:90px">المعدة</th><th style="width:44px">عدد</th><th>البيان</th></tr>${lines(E, 18, (x, k) => `<tr><td class="c w">${x ? k + 1 : ''}</td><td>${x ? esc(x.name || '') : ''}</td><td class="c">${x ? x.count ?? '' : ''}</td><td>${x ? esc([x.building, x.work, x.hours && x.hours + ' ساعة'].filter(Boolean).join(' – ')) : ''}</td></tr>`)}</table></div>
  <table><tr><th colspan="${Math.max((b.supply || []).length, 8) + 1}">التوريدات</th></tr>${[['الصنف', 'item'], ['الوحدة', 'unit'], ['كمية', 'got']].map(([l, k]) => `<tr><th style="width:70px">${l}</th>${Array.from({ length: Math.max((b.supply || []).length, 8) }, (_, i) => `<td class="c">${esc(b.supply?.[i]?.[k] ?? (k === 'got' ? b.supply?.[i]?.req ?? '' : ''))}</td>`).join('')}</tr>`).join('')}</table>
  ${sig('مهندس تنفيذ', 'مدير المشروع', 'مهندس الاستشاري')}</div>
  <script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>`;
  const w = window.open('', '_blank'); if (!w) return toast('المتصفح منع فتح نافذة الطباعة، اسمح بالنوافذ المنبثقة'); w.document.write(html); w.document.close();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-print]'); if (!b || !S.P) return; e.preventDefault(); const r = S.P.reports.find(x => x.id === b.dataset.print); if (r) printReport(r); });

/* ---------------- AI reviewer ---------------- */
async function runAi(btn) {
  const id = btn.dataset.ai, box = document.querySelector(`[data-aibox="${id}"]`); btn.disabled = true; btn.textContent = '🤖 بيراجع…';
  box.innerHTML = '<div class="aiload"><i></i><i></i><i></i> Claude بيقرا التقرير والمقايسة…</div>';
  const { data, error } = await S.sb.functions.invoke('ai-review', { body: { report_id: id } });
  btn.disabled = false; btn.textContent = '🤖 مراجعة AI تاني';
  let msg = data?.error; if (error && !msg) { try { msg = (await error.context?.json())?.error; } catch { } msg = msg || error.message; }
  if (msg) return box.innerHTML = `<div class="note">${msg === 'NO_KEY' ? 'المراجع الذكي لسه مش متفعّل: محتاج مفتاح Claude API يتحط في إعدادات Supabase (Edge Functions ← Secrets ← ANTHROPIC_API_KEY).' : esc(msg)}</div>`;
  showAi(id, data.result);
}
function showAi(id, res, at) {
  const P = S.P, box = document.querySelector(`[data-aibox="${id}"]`), r = P.reports.find(x => x.id === id); if (!box || !r) return;
  const acts = r.body.acts || [], it = iid => P.items.find(x => x.id === iid), sev = { high: ['ret', 'مهم'], medium: ['pend', 'متوسط'], low: ['imp', 'ملاحظة'] };
  const existing = new Set([...(r.body.qty || []), ...(r.body.pours || []).filter(x => x.item)].map(q => q.item));
  box.innerHTML = `<div class="aires"><div class="aih"><b>🔎 نتيجة المراجعة</b>${at ? `<span class="mut">${fmtD(at.slice(0, 10))}</span>` : ''}</div><p>${esc(res.summary || '')}</p>
  ${(res.issues || []).length ? `<ul class="aiiss">${res.issues.map(x => `<li><span class="st ${(sev[x.severity] || sev.low)[0]}">${(sev[x.severity] || sev.low)[1]}</span> ${esc(x.text)}</li>`).join('')}</ul>` : '<p class="mut">مفيش مشاكل واضحة.</p>'}
  ${(res.acts || []).length ? `<div class="scroll"><table class="aitbl"><thead><tr><th>النشاط</th><th>المكان</th><th>التخصص</th><th>البنود</th></tr></thead><tbody>${res.acts.map(a => { const o = acts[a.index] || {}, chB = !!o.building && o.building !== (a.building || ''), chD = o.discipline && o.discipline !== a.discipline;
    return `<tr><td>${esc(o.work || '')}${a.note ? `<div class="mut" style="font-size:12px">${esc(a.note)}</div>` : ''}</td><td>${chB ? `<s class="mut">${esc(o.building || '—')}</s> ` : ''}<b>${esc(a.building || '—')}</b></td><td>${chD ? `<s class="mut">${esc(o.discipline)}</s> ` : ''}${esc(a.discipline)}</td><td>${(a.items || []).map(x => { const i = it(x.item_id); return i ? `<span class="aichip" title="${esc(i.name)}">${esc(i.code)} <small>${Math.round(x.confidence * 100)}%</small> ${esc(i.name.slice(0, 34))}${i.name.length > 34 ? '…' : ''}${i.building ? ' – ' + esc(i.building) : ''}</span>` : ''; }).join('') || '<span class="mut">مش لاقي بند مناسب</span>'}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
  ${(res.qty_lines || []).length ? `<b>كميات مقترحة</b><div class="scroll"><table><tbody>${res.qty_lines.map((q, k) => { const i = it(q.item_id), rem = i ? (+i.qty || 0) - i.ex : 0, over = i && +i.qty > 0 && q.qty > rem;
    return `<tr><td>${i ? esc(i.code + ' ' + i.name.slice(0, 50)) : esc(q.item_id)}<div class="mut" style="font-size:12px">«${esc(q.basis)}»</div></td><td class="n"><b>${nf(q.qty)}</b> ${esc(i?.unit || '')}${over ? `<div style="color:var(--bad);font-size:12px">أكبر من المتبقي (${nf(rem)})</div>` : ''}</td><td>${existing.has(q.item_id) ? '<span class="mut">موجودة في التقرير</span>' : `<button type="button" data-aiadd="${id}" data-item="${esc(q.item_id)}" data-qty="${q.qty}" style="min-height:34px;font-size:13px">+ للاعتماد</button>`}</td></tr>`; }).join('')}</tbody></table></div>` : ''}</div>`;
}
function addAiLine(b) {
  const card = b.closest('[data-id]'), tb = card.querySelector('[data-lines]'), k = tb.querySelectorAll('input[data-k]').length + 100;
  tb.insertAdjacentHTML('beforeend', `<tr class="aiadded"><td>${esc(itemName(b.dataset.item))} <span class="st appr">مقترح</span></td><td class="n"><input type="number" step="any" data-k="${k}" data-item="${esc(b.dataset.item)}" value="${b.dataset.qty}" style="width:110px;min-height:36px"></td><td><button type="button" class="x" onclick="this.closest('tr').remove()" style="min-height:30px;padding:0 10px">✕</button></td></tr>`);
  card.querySelector('[data-nolines]')?.remove(); b.replaceWith(Object.assign(document.createElement('span'), { className: 'mut', textContent: 'اتضافت' })); toast('اتضافت للكميات. راجعها قبل الاعتماد');
}


/* free rule-based reviewer (no API cost) */
const normAr = t => AR(String(t || '')).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').replace(/land\s*0?(\d)/g, 'لاند $1');
const STOP = new Set(['جاري', 'جارى', 'تم', 'اعمال', 'عمل', 'في', 'من', 'علي', 'الي', 'و', 'مع', 'لزوم', 'بالموقع', 'الموقع', 'اليوم', 'غدا', 'بند', 'شامل', 'شاملا', 'طبقا', 'جميع', 'كافه', 'وجاري', 'استكمال']);
const SYN = { 'اسقف': 'سقف', 'اعمده': 'عمود', 'عمدان': 'عمود', 'حوائط': 'حائط', 'حيطان': 'حائط', 'اساسات': 'اساس', 'قواعد': 'اساس', 'سلالم': 'سلم', 'كمرات': 'كمره', 'خرسانات': 'خرسانه', 'نجاره': 'خرسانه', 'حداده': 'خرسانه', 'صب': 'خرسانه', 'مبانى': 'مباني', 'بياض': 'محاره' };
const toks = t => normAr(t).replace(/[^ء-ي0-9\s]/g, ' ').split(/\s+/).map(w => w.replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, '')).map(w => SYN[w] || w).filter(w => w.length > 1 && !STOP.has(w));
const FLOOR = { 'ارضي': 'ارضي', 'الارضي': 'ارضي', 'اول': 'اول', 'الاول': 'اول', 'ثاني': 'ثاني', 'تاني': 'ثاني', 'الثاني': 'ثاني', 'ثالث': 'ثالث', 'تالت': 'ثالث', 'رابع': 'رابع', 'خامس': 'خامس', 'بدروم': 'بدروم', 'سطح': 'سطح' };
function localReview(r) {
  const P = S.P, b = r.body || {}, acts = b.acts || [], bs = P.proj.buildings || [], multi = bs.length > 1, issues = [], out = [], qty = [];
  const idx = P.items.map(i => ({ i, t: new Set(toks(i.name + ' ' + i.group_name + ' ' + (i.description || '').slice(0, 120))), fl: Object.values(FLOOR).filter(f => normAr(i.name + ' ' + i.group_name).includes(f)) }));
  const findB = txt => { const n = normAr(txt); let best = ''; bs.forEach(x => { const nx = normAr(x); if (n.includes(nx) && nx.length > best.length) best = x; }); if (!best) { const m = /لاند\s*(\d)/.exec(n), v = /فيلا\s*(\d)/.exec(n); if (m) { const c = bs.filter(x => normAr(x).startsWith('لاند ' + m[1])); best = (v && c.find(x => new RegExp('فيلا\\s*' + v[1]).test(normAr(x)))) || c.find(x => normAr(x).replace(/\s/g, '') === 'لاند' + m[1]) || (c.length === 1 ? c[0] : ''); } } return best; };
  const KEY = new Set(['سقف', 'عمود', 'حائط', 'اساس', 'سلم', 'كمره', 'دكه', 'سور', 'مباني', 'محاره', 'عزل', 'ردم', 'حفر', 'احلال', 'خوازيق', 'نزح']);
  const match = (txt, bld) => { const T = [...new Set(toks(txt))], fl = T.map(w => FLOOR[w]).filter(Boolean);
    return idx.map(o => { let sc = 0; T.forEach(w => { if (o.t.has(w)) sc += KEY.has(w) ? 2 : 1; else if ([...o.t].some(x => x.length > 3 && (x.startsWith(w) || w.startsWith(x)))) sc += .5; });
      if (fl.length && o.fl.some(f => fl.includes(f))) sc += 1.5; else if (fl.length && o.fl.length) sc -= 1; if (bld && o.i.building) sc += normAr(o.i.building).startsWith(normAr(bld)) ? 1 : -2; return { o, sc }; })
      .filter(x => x.sc >= 2).sort((a, b) => b.sc - a.sc).slice(0, 2).map((x, k, a) => ({ item_id: x.o.i.id, confidence: Math.min(.95, x.sc / (a[0].sc + 2)) })); };
  acts.forEach((a, k) => { const bld = multi ? findB(a.work + ' ' + (a.building || '')) || (bs.includes(a.building) ? a.building : '') || a.building || '' : '';
    const its = match(a.work, bld); out.push({ index: k, building: bld, discipline: a.discipline || waDisc(a.work), items: its, note: multi && !bld ? 'مش واضح المبنى' : '' });
    const q = /(\d+(?:[.,]\d+)?)\s*(م3|م³|م ?مكعب|م2|م²|م\.?ط|طن)/.exec(AR(a.work)); if (q && its[0]) qty.push({ item_id: its[0].item_id, qty: +q[1].replace(',', '.'), basis: a.work });
    if (multi && !bld && (a.discipline || waDisc(a.work)) !== 'عام') issues.push({ severity: 'medium', text: `النشاط "${a.work.slice(0, 50)}" مش محدد له مبنى` });
    if (!its.length && (a.discipline || waDisc(a.work)) !== 'عام') issues.push({ severity: 'low', text: `مش لاقي بند في المقايسة لنشاط "${a.work.slice(0, 50)}"` }); });
  (b.pours || []).filter(p => p.vol && !p.item).forEach(p => { const its = match('خرسانه ' + (p.element || ''), multi ? findB(p.building || p.element || '') : ''); if (its[0]) qty.push({ item_id: its[0].item_id, qty: +p.vol, basis: 'صبة ' + (p.element || '') + ' ' + p.vol + ' م3' }); else issues.push({ severity: 'medium', text: `صبة ${p.element || ''} (${p.vol} م3) مش مربوطة ببند` }); });
  const lines = [...(b.qty || []), ...(b.pours || []).filter(p => p.item).map(p => ({ item: p.item, qty: p.vol }))], prev = P.reports.filter(x => x.id !== r.id && x.report_date < r.report_date).sort((a, c) => c.report_date.localeCompare(a.report_date)).slice(0, 5);
  lines.forEach(l => { const i = P.items.find(x => x.id === l.item); if (!i) return; const rem = (+i.qty || 0) - i.ex;
    if (+i.qty > 0 && +l.qty > rem + 1e-6) issues.push({ severity: 'high', text: `${i.code}: الكمية ${nf(l.qty)} أكبر من المتبقي ${nf(rem)} ${i.unit || ''}` });
    const dup = prev.find(x => [...(x.body?.qty || []), ...(x.body?.pours || []).filter(p => p.item).map(p => ({ item: p.item, qty: p.vol }))].some(q => q.item === l.item && +q.qty === +l.qty));
    if (dup) issues.push({ severity: 'medium', text: `${i.code}: نفس الكمية ${nf(l.qty)} متسجلة في تقرير ${dup.report_date}، اتأكد إنها مش متكررة` }); });
  if (acts.length && !(b.labor || []).length) issues.push({ severity: 'low', text: 'مفيش عمالة مكتوبة في التقرير' });
  const seen = new Set(lines.map(l => l.item)), Q = qty.filter(q => !seen.has(q.item_id) && (seen.add(q.item_id), true));
  return { summary: `${acts.length} نشاط · ${lines.length} كمية في التقرير · ${Q.length} كمية مقترحة · ${issues.filter(x => x.severity === 'high').length} مشكلة مهمة`, issues, acts: out, qty_lines: Q };
}

/* ---------------- log ---------------- */
function renderLog() {
  const P = S.P;
  $('#main').innerHTML = `<h2>سجل التقارير اليومية</h2>${can('review', P.id) ? `<div class="acts" style="margin-top:0"><label class="btn">استيراد من جروب واتساب<input type="file" id="waF" accept=".txt,.zip" hidden></label></div><p class="mut" style="margin-top:-4px">من الجروب: ⋮ ← المزيد ← تصدير الدردشة ← بدون وسائط. ارفع الملف (zip أو txt) كما هو.</p><div id="waBox"></div>` : ''}<div class="filters"><select id="lState"><option value="">كل الحالات</option><option value="submitted">بانتظار المراجعة</option><option value="approved">معتمد</option><option value="returned">مرتجع</option></select><input id="lSearch" type="search" placeholder="بحث في الأعمال"></div><div id="logList"></div>`;
  const draw = () => { const st = $('#lState').value, q = $('#lSearch').value.trim();
    const L = P.reports.filter(r => (!st || r.status === st) && (!q || JSON.stringify(r.body.acts || []).includes(q))).slice(0, 150);
    $('#logList').innerHTML = L.length ? L.map(r => { const [cls, lbl] = r.imported ? ['imp', r.body?.source === 'whatsapp' ? 'مُرحّل من واتساب' : r.body?.wa ? 'إكسل + واتساب' : 'مُرحّل من الإكسل'] : ST[r.status]; const w = (r.body.acts || []).map(a => (a.building ? a.building + ': ' : '') + a.work).join(' — ');
      return `<details class="rep"><summary><b>${r.report_date}</b><span class="w">${esc(w)}</span><span class="st ${cls}">${lbl}</span></summary><div class="body">${r.status === 'returned' ? `<div class="note">سبب الإرجاع: ${esc(r.review_comment)}</div>` : ''}${details(r)}<p class="mut">${r.created_by ? 'كتبه: ' + esc(S.names[r.created_by] || '') : ''}${r.reviewed_by && r.status === 'approved' ? ' · اعتمده: ' + esc(S.names[r.reviewed_by] || '') + ' ' + (r.reviewed_at || '').slice(0, 10) : ''}</p><div class="acts" style="margin-bottom:0"><button type="button" data-print="${r.id}">🖨 طباعة نموذج الاستشاري</button></div>${canUp(P.id, 'report') ? `<div class="acts" style="margin-bottom:0"><label class="btn">📎 إرفاق ملف<input type="file" data-att="${r.id}" accept="${DOC_ACCEPT}" multiple hidden></label></div>` : ''}${can('report', P.id) ? `<div class="acts"><button data-e="${r.id}">فتح في النموذج</button></div>` : ''}</div></details>`; }).join('') : '<p class="mut">مفيش تقارير.</p>'; };
  draw(); $('#lState').onchange = draw; $('#lSearch').oninput = draw;
  $('#waF') && ($('#waF').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importWhatsApp(f); });
  $('#logList').addEventListener('change', async e => { const i = e.target.closest('input[data-att]'); if (!i) return; const r = P.reports.find(x => x.id === i.dataset.att), files = [...i.files]; i.value = ''; if (await uploadDocs(files, { kind: 'report', report_id: r.id, doc_date: r.report_date })) { await loadProject(P.id); renderLog(); } });
  $('#logList').addEventListener('click', docClick);
  $('#logList').onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; history.replaceState(null, '', `#p/${P.id}/report`); document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === `#p/${P.id}/report`)); renderReport(P.reports.find(r => r.id === b.dataset.e)); };
}

// WhatsApp chat export → daily report drafts (rule-based, tolerant of the formats used in the RESAN groups)
const AR = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
function waMessages(text) {
  const out = [], re = /^‎?\[?(\d{1,2})\/(\d{1,2})\/(\d{2,4}),? (\d{1,2}:\d{2})(?::\d{2})?\s?([apAP]\.?[mM]\.?|ص|م)?\]? (?:- )?([^:]+?): ([\s\S]*)$/;
  for (const line of text.split(/\r?\n/)) {
    const m = re.exec(line);
    if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; out.push({ date: `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`, time: m[4] + (m[5] ? ' ' + m[5] : ''), from: m[6].trim(), text: m[7] }); }
    else if (out.length && !/^‎?\[?\d{1,2}\/\d{1,2}\/\d{2,4}, /.test(line)) out[out.length - 1].text += '\n' + line;
  }
  return out.map(m => ({ ...m, text: m.text.replace(/<This message was edited>|<تم تعديل هذه الرسالة>/g, '').trim() }));
}
const WA_SG = /لاند|land|ف[يى]لا|ڤيلا|سهل ?جيت|مجاويش|سيلز|السور|شخشيخ/gi, WA_SH = /شير[اي]?تون|المول|غرفة الكهرباء|الدور (الرابع|الخامس|السادس)|البدروم (السفلي|العلوي)/gi;
const WA_TRADE = /^(?:عدد\s+)?(العمال(ة)?( بالموقع)?|صنايع|نجار|حداد|عامل|عمال|بنا|بنّا|فني|فنيين|سباك|مساح|كهربائ|مبيض|مُبيض|سواق|نقاش|مبلط|لحام)/;
const WA_BLD = /^(?:(لاند|land)\s*0?([0-9]+)|(السور(?: امام الكر[فڤ]ان)?|سور الفيلات|سيلز ?اوفيس|السيلز ?اوفيس|sales office|الموقع العام|غرفة الكهرباء|البوابة))\s*[:：]?\s*$/i;
const waDisc = w => /كهرب|كابل/.test(w) ? 'كهرباء' : /سباك|صرف صحي|تغذية|تكييف/.test(w) ? 'ميكانيكا / صحي' : /مبان|مبانى|محار|بياض/.test(w) ? 'مباني' : /دهان|سيراميك|رخام|بلاط/.test(w) ? 'معماري / تشطيبات' : /واجه/.test(w) ? 'واجهات' : /زراع|لاندسكيب/.test(w) ? 'لاندسكيب' : /نظاف|تحميل|مخلفات|تشوين/.test(w) ? 'عام' : 'انشائي';
function waParse(m, defaults) {
  const raw = AR(m.text), lines = raw.split('\n').map(l => l.replace(/\*/g, '').replace(/[‎‏⁦-⁩️]/g, '').replace(/^[\u{1F300}-\u{1FAFF}☀-➿]+\s*/u, '').trim()).filter(Boolean);
  const head = lines[0] || ''; if (!/تقرير/.test(head) || raw.length < 100 || !/(موقف|نجار|حداد|عمال|وصول|الاعمال|الأعمال|جار[يى])/.test(raw)) return null;
  let date = m.date; const d = /(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})/.exec(raw.slice(0, 160));
  if (d) { const hd = `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}`, diff = (Date.parse(m.date) - Date.parse(hd)) / 864e5; if (diff >= -1 && diff <= 4) date = hd; }
  const sg = (raw.match(WA_SG) || []).length, sh = (raw.match(WA_SH) || []).length;
  let project = sg > sh ? 'sahlgate' : sh > sg ? 'sheraton' : defaults[m.from] || null, sure = sg !== sh;
  if (/شير[اي]?تون/.test(head)) { project = 'sheraton'; sure = true; } else if (/سهل ?جيت|مجاويش/.test(head)) { project = 'sahlgate'; sure = true; }
  let arrival = null; const a = /(?:وصول|الوصول)[^0-9\n]{0,15}\n?\s*([0-9]{1,2})[.:]([0-9]{2})/.exec(raw); if (a) arrival = a[1].padStart(2, '0') + ':' + a[2];
  const labor = [], equip = [], acts = [], notes = [], obst = [], plan = []; let sec = 'labor', bld = '', total = null, eqTotal = null;
  const after = l => l.split(/[:：]/).slice(1).join(':').trim(), none = s => /^لا ?يوجد\.?$/.test(s);
  const addEq = s => s.split(/\s+-\s+|،|\+/).map(x => x.trim()).filter(x => x && !none(x)).forEach(x => { const p = /^(\d{1,2})\s*(.+)$/.exec(x), q = /^(.+?)\s*[:\-]?\s*(\d{1,2})$/.exec(x); equip.push(p ? { building: '', name: p[2], count: +p[1], hours: 8 } : q && !/^\d/.test(q[1]) ? { building: '', name: q[1], count: +q[2], hours: 8 } : { building: '', name: x, count: 1, hours: 8 }); });
  const laborLine = l => { const n = /^(.+?)\s*[:：\-]?\s*(\d{1,3})(?:\s+(.*))?$/.exec(l); if (!n || !WA_TRADE.test(n[1]) || /سقف|اعمد|أعمد|الدور|فيلا|لاند|land/i.test(n[1])) return false;
    const w = n[1].replace(/\s*تبع\s*/g, ' ').replace(/^عدد\s+/, '').trim().split(/\s+/); let trade = w.shift(); if (/صنايع/.test(trade) && w.length > 1) trade = ({ 'النجارة': 'نجارين', 'الحدادة': 'حدادين', 'المباني': 'بنايين' })[w[0]] || w[0], w.shift(); labor.push({ building: '', trade, count: +n[2], hours: 8, contractor: w.join(' ').replace(/^(الحج|حج|م\.?|ا\.?)\s+/, '').replace(/[.،,]+$/, '').trim() }); return true; };
  for (let i = 1; i < lines.length; i++) {
    let l = lines[i];
    if (/موقف ال[اأ]عمال|^ال[اأ]عمال(\s+المنفذة|\s+اليوم)?\s*[:：]?\s*$|^[اأ]عمال اليوم/.test(l)) { sec = 'acts'; l = after(l); if (!l) continue; }
    else if (/^(عدد )?(ال)?معدات/.test(l)) { const r = after(l); if (/^\d+$/.test(r)) { eqTotal = +r; sec = 'equip'; continue; } sec = 'equip'; if (r) addEq(r); continue; }
    else if (/^(ال)?معوقات|المعوقات أو|^المشاكل/.test(l)) { sec = 'obst'; const r = after(l); if (r && !none(r)) obst.push(r); continue; }
    else if (/^(احتياجات|خطة العمل|خطة الغد|المطلوب)/.test(l)) { sec = 'plan'; const r = after(l); if (r) plan.push(r); continue; }
    else if (/^(ال)?ملاحظات/.test(l)) { sec = 'notes'; const r = after(l); if (r && !none(r)) notes.push(r); continue; }
    else if (/عدد الف?ني/.test(l) && /\d/.test(l)) { total = +/(\d{1,3})/.exec(l)[1]; continue; }
    if (/موعد الوصول|^وصول|^الحضور/.test(l) || /^[0-9]{1,2}[.:][0-9]{2}\s*(ص|صباح[اًا]?|م|مساء)?$/.test(l)) continue;
    l = l.replace(/^[.\-–•·]+\s*|^\d{1,2}\s*[.)]\s*/, '').trim(); if (!l) continue;
    if (sec === 'labor' || sec === 'equip') { if (laborLine(l)) continue; }
    if (sec === 'labor') { if (/جار[يى]|^تم |تسليم|نجارة|حدادة|صب |ردم|فك /.test(l) || WA_BLD.test(l)) { sec = 'acts'; i--; } continue; }
    if (sec === 'equip') { if (WA_BLD.test(l) || /جار[يى]|^تم |تسليم/.test(l)) { sec = 'acts'; i--; continue; } addEq(l); continue; }
    if (sec === 'obst') { if (!none(l)) obst.push(l); continue; }
    if (sec === 'plan') { plan.push(l); continue; }
    if (sec === 'notes') { if (!none(l)) notes.push(l); continue; }
    if (sec === 'acts') {
      if (!acts.length && laborLine(l)) continue;
      const b = WA_BLD.exec(l); if (b) { bld = b[1] ? 'لاند ' + b[2] : b[3].replace(/^السيلز/, 'سيلز').replace(/sales office/i, 'سيلز اوفيس'); continue; }
      const bi = /^(لاند|land)\s*0?(\d+)\s*[:\-–]\s*(.+)$/i.exec(l); let b2 = bld; if (bi) { b2 = bld = 'لاند ' + bi[2]; l = bi[3]; }
      const inl = /(?:لاند|land)\s*0?(\d)/i.exec(l); if (inl && !bi) b2 = 'لاند ' + inl[1];
      acts.push({ building: b2, discipline: waDisc(l), work: l, progress: null });
    }
  }
  if (!labor.length && total) labor.push({ building: '', trade: 'فنيين', count: total, hours: 8, contractor: '' });
  if (!equip.length && eqTotal) equip.push({ building: '', name: 'معدات', count: eqTotal, hours: 8 });
  if (!acts.length && !labor.length) return null;
  return { project, sure, date, from: m.from, body: { acts, labor, equip, arrival, obstacles: obst.join('\n'), action: plan.join('\n'), notes: notes.join('\n'), qty: [], pours: [], supply: [], source: 'whatsapp', wa: { from: m.from, posted: m.date + ' ' + m.time, text: m.text.slice(0, 4000) } } };
}
function waReports(text, defaults = {}) {
  const by = {};
  waMessages(text).map(m => waParse(m, defaults)).filter(Boolean).forEach(r => { const k = (r.project || '?') + '|' + r.date; if (!by[k] || r.body.wa.text.length >= by[k].body.wa.text.length * 0.6) by[k] = r; });
  return Object.values(by).sort((a, b) => a.date.localeCompare(b.date));
}

async function unzipText(buf, pick = n => /\.txt$/i.test(n)) {
  const u = new Uint8Array(buf), dv = new DataView(buf); let e = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('ملف zip غير صالح');
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true), dec = new TextDecoder();
  for (let k = 0; k < n; k++) {
    const meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true), name = dec.decode(u.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cl;
    if (!pick(name)) continue;
    const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u.subarray(ds, ds + cs);
    if (meth === 0) return dec.decode(data);
    const out = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); return dec.decode(out);
  }
  throw new Error('مفيش ملف محادثة txt جوه الـ zip');
}

/* ---------------- WhatsApp import ---------------- */
async function importWhatsApp(file) {
  const box = $('#waBox'); box.innerHTML = '<p class="mut">جاري قراءة المحادثة…</p>';
  let text; try { text = /\.zip$/i.test(file.name) ? await unzipText(await file.arrayBuffer()) : await file.text(); } catch (e) { return box.innerHTML = `<div class="note">${esc(e.message)}</div>`; }
  let R = waReports(text); const vote = {};
  R.filter(r => r.sure && r.project).forEach(r => { (vote[r.from] ||= {})[r.project] = (vote[r.from][r.project] || 0) + 1; });
  const defs = Object.fromEntries(Object.entries(vote).map(([k, v]) => [k, Object.entries(v).sort((a, b) => b[1] - a[1])[0][0]]));
  R = waReports(text, defs).filter(r => S.projects.some(p => p.id === r.project) ? can('review', r.project) : true);
  if (!R.length) return box.innerHTML = '<div class="note">مش لاقي تقارير موقع في الملف. التقرير لازم أول سطر فيه كلمة "تقرير".</div>';
  const ex = {}; await Promise.all(S.projects.filter(p => can('review', p.id)).map(async p => { const { data } = await S.sb.from('daily_reports').select('report_date,imported').eq('project_id', p.id); ex[p.id] = Object.fromEntries((data || []).map(x => [x.report_date, x.imported])); }));
  const fate = r => !r.project ? 'none' : !(r.date in (ex[r.project] || {})) ? 'new' : ex[r.project][r.date] ? 'merge' : 'skip';
  const FT = { new: ['appr', 'جديد'], merge: ['pend', 'دمج مع الموجود'], skip: ['imp', 'فيه تقرير من النظام'], none: ['ret', 'حدد المشروع'] };
  const draw = () => { const c = {}; R.forEach(r => { const k = (r.project || '?') + '|' + fate(r); c[k] = (c[k] || 0) + 1; });
    box.innerHTML = `<div class="card"><b>${esc(file.name)}</b>: ${R.length} تقرير من ${R[0].date} لـ ${R[R.length - 1].date}
    <div class="mut" style="margin:6px 0">${S.projects.map(p => { const n = k => c[p.id + '|' + k] || 0; return `${esc(p.name)}: ${n('new')} جديد · ${n('merge')} دمج · ${n('skip')} متساب`; }).join('<br>')}${c['?|none'] ? `<br><span style="color:var(--bad)">${c['?|none']} تقرير محتاج تحدد مشروعه</span>` : ''}</div>
    <p class="mut">التقارير الجديدة بتدخل معتمدة كأرشيف (من غير كميات، فمش بتغيّر نسب الإنجاز). الأيام اللي فيها تقرير مُرحّل من الإكسل بيتضاف لها الوصول والعمالة والمعدات من الواتساب. التقارير اللي اتكتبت على النظام مش بتتلمس.</p>
    <div class="scroll" style="max-height:340px;overflow:auto"><table><thead><tr><th>التاريخ</th><th>المشروع</th><th>كتبه</th><th>الوصول</th><th class="n">العمالة</th><th>الأعمال</th><th>الحالة</th></tr></thead><tbody>${R.map((r, k) => { const f = fate(r);
      return `<tr><td>${r.date}</td><td><select data-wp="${k}" style="min-height:32px;padding:2px 6px;font-size:13px${r.sure ? '' : ';border-color:var(--warn)'}"><option value="">؟</option>${S.projects.map(p => `<option value="${p.id}"${p.id === r.project ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></td><td class="mut">${esc(r.from.replace(/^Eng\s+/, '').replace(/\s+Resan.*$/, ''))}</td><td>${r.body.arrival || '–'}</td><td class="n">${r.body.labor.reduce((s, l) => s + (+l.count || 0), 0) || '–'}</td><td title="${esc(r.body.acts.map(a => a.work).join(' — '))}">${esc((r.body.acts[0]?.work || '').slice(0, 50))}${r.body.acts.length > 1 ? ` <span class="mut">+${r.body.acts.length - 1}</span>` : ''}</td><td><span class="st ${FT[f][0]}">${FT[f][1]}</span></td></tr>`; }).join('')}</tbody></table></div>
    <div class="acts"><button class="ok" id="waGo">استيراد</button><button id="waNo">إلغاء</button></div></div>`;
    box.querySelectorAll('[data-wp]').forEach(sel => sel.onchange = () => { R[+sel.dataset.wp].project = sel.value || null; R[+sel.dataset.wp].sure = true; draw(); });
    $('#waNo').onclick = () => box.innerHTML = '';
    $('#waGo').onclick = async () => { $('#waGo').disabled = true; $('#waGo').textContent = 'جاري الاستيراد…'; const tot = { inserted: 0, merged: 0, skipped: 0 }; let err = null;
      for (const p of S.projects) { const L = R.filter(r => r.project === p.id && fate(r) !== 'skip').map(r => ({ date: r.date, body: r.body }));
        for (let k = 0; k < L.length && !err; k += 40) { const { data, error } = await S.sb.rpc('import_whatsapp_reports', { p_project: p.id, p_rows: L.slice(k, k + 40) }); if (error) err = error; else Object.keys(tot).forEach(x => tot[x] += data?.[0]?.[x] || 0); } }
      if (err) { $('#waGo').disabled = false; $('#waGo').textContent = 'استيراد'; return toast('الاستيراد وقف: ' + err.message); }
      toast(`اتسجل ${tot.inserted} تقرير جديد واتدمج ${tot.merged}`); box.innerHTML = ''; await loadProject(S.P.id); renderLog(); };
  };
  draw();
}




/* ---------------- tech-office tasks: pricing, designs, materials ---------------- */
const CST = { missing: ['ret', 'ناقص'], in_progress: ['pend', 'جاري'], submitted: ['run', 'مقدّم للاستشاري'], rejected: ['ret', 'عليه ملاحظات'], approved: ['appr', 'معتمد'] };
const CCAT = { design: 'التصاميم', material: 'اعتماد الخامات' };
const TPL = {
  design: { 1: ['اللوحات المعمارية', 'اللوحات الإنشائية', 'لوحات الكهروميكانيك', 'لوحات اللاندسكيب', 'الرخصة والتصاريح'], 2: ['لوحة تجهيز الموقع والمرافق المؤقتة'], 3: ['لوحات السند ونزح المياه', 'لوحات الحفر والإحلال', 'تفاصيل عزل الأجزاء المدفونة'], 4: ['لوحات الأساسات', 'لوحات الأعمدة والحوائط', 'لوحات الأسقف والسلالم'], 5: ['لوحات التشطيبات الداخلية', 'لوحات الأرضيات', 'لوحات الأسقف المعلقة', 'جداول الأبواب والشبابيك'], 6: ['لوحات الواجهات', 'رسومات تنفيذية للواجهات (Shop drawings)'], 7: ['لوحات الكهرباء', 'لوحات الصحي والصرف', 'لوحات التكييف والتهوية', 'لوحات الحريق', 'لوحات التيار الخفيف'], 8: ['لوحات اللاندسكيب التنفيذية', 'لوحات الري والإضاءة الخارجية'], 9: ['خطة الاختبار والتشغيل'] },
  material: { 3: ['مواد الإحلال', 'مواد عزل الأساسات'], 4: ['حديد التسليح', 'الخرسانة الجاهزة (المحطة والخلطة)', 'الأسمنت المقاوم'], 5: ['الطوب', 'البورسلين والسيراميك', 'الدهانات', 'الأسقف المعلقة', 'الأبواب الداخلية', 'الأدوات الصحية'], 6: ['قطاعات الألوميتال', 'الزجاج والسيكوريت', 'الرخام والجرانيت', 'دهانات الواجهات'], 7: ['الكابلات', 'اللوحات الكهربائية', 'المواسير والقطع', 'وحدات التكييف', 'المصاعد', 'منظومة الحريق', 'الإضاءة'], 8: ['الإنترلوك والبردورات', 'النباتات والتربة الزراعية', 'الإضاءة الخارجية'] },
};
function readiness(n, cat) {
  const L = (S.P.check || []).filter(c => c.phase_n === n && c.category === cat), ok = L.filter(c => c.status === 'approved').length;
  return { n: L.length, ok, state: !L.length ? 'none' : ok === L.length ? 'done' : ok ? 'part' : 'miss' };
}
function readyChips(n, compact) {
  const P = S.P, it = P.items.filter(i => i.phase_n === n), pr = it.filter(i => !lacks(i)).length;
  const chip = (lbl, st, txt) => `<span class="rchip ${st}" title="${lbl}">${compact ? ({ 'التسعير': 'تسعير', 'التصاميم': 'تصاميم', 'اعتماد الخامات': 'خامات' })[lbl] : lbl}: ${txt}</span> `;
  const t = cat => { const r = readiness(n, cat); return r.state === 'none' ? '' : chip(CCAT[cat], r.state, r.state === 'done' ? 'مكتملة' : r.state === 'part' ? `ناقصها جزء ${r.ok}/${r.n}` : `ناقصة 0/${r.n}`); };
  return (it.length ? chip('التسعير', pr === it.length ? 'done' : pr ? 'part' : 'miss', pr === it.length ? 'كامل' : `${pr}/${it.length}`) : '') + t('design') + t('material');
}
/* ---- vendors (approved companies per item) ---- */
const VK = { supply: 'مورد', exec: 'مقاول', both: 'مورد ومقاول' }, VS = { approved: ['appr', 'معتمدة'], suggested: ['pend', 'مقترحة'], blocked: ['ret', 'مستبعدة'] };
const prio = n => n > 4 ? 0 : 1, byPrio = (a, b) => prio(a) - prio(b) || a - b;
function vendorsFor(i) {
  const t = (i.group_name || '') + ' ' + i.name, tn = normAr(t);
  return (S.P.vendors || []).filter(v => v.pattern && v.status !== 'blocked' && (!v.phases || !v.phases.length || v.phases.includes(i.phase_n)) && (() => { try { const re = new RegExp(v.pattern, 'i'); return re.test(t) || re.test(tn); } catch { return false; } })())
    .sort((x, y) => (x.status === 'approved' ? 0 : 1) - (y.status === 'approved' ? 0 : 1) || (y.rating || 0) - (x.rating || 0));
}
const vendLink = i => { if (!(S.P.vendors || []).length) return ''; const n = vendorsFor(i).length, nq = (S.P.quotes || []).filter(q => q.item_id === i.id).length; return ` <a href="#" class="vlink" data-vend="${esc(i.id)}" title="الشركات اللي ممكن تسعّر البند">🏢${n || '+'}</a>${nq ? ` <a href="#" class="vlink" data-vend="${esc(i.id)}" title="عروض الأسعار المسجلة للبند">📑${nq}</a>` : ''}`; };
const gq = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);
const gmaps = q => 'https://www.google.com/maps/search/' + encodeURIComponent(q);
/* ---- phones & whatsapp ---- */
const PHS = v => String(v.phone || '').split(/\s*[\/،,;|]\s*/).map(s => s.trim()).filter(Boolean);
const isMob = p => /^(\+?20|0020)?0?1[0125]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
const vWA = v => v.whatsapp || PHS(v).find(isMob) || '';
const phLinks = v => PHS(v).map(p => `<a class="vph" href="tel:${esc(p.replace(/[\s-]/g, ''))}" dir="ltr">📞 ${esc(p)}</a>`).join('');
/* ---- price guide (guide only: never counted in totals) ---- */
const UNORM = u => String(u || '').replace(/²/g, '2').replace(/³/g, '3').replace(/\s/g, '');
const rxc = {}, rx = p => rxc[p] ||= (() => { try { return new RegExp(p, 'i'); } catch { return /$^/; } })();
function guideFor(i) { if (i.rate > 0 && !i.reprice) return null; const tn = normAr((i.group_name || '') + ' ' + i.name), u = UNORM(i.unit);
  return (S.P.guide || []).find(g => UNORM(g.unit) === u && (!g.phases || !g.phases.length || g.phases.includes(i.phase_n)) && rx(g.pattern).test(tn) && !(g.not_pattern && rx(g.not_pattern).test(tn))) || null; }
const gChip = i => { const g = guideFor(i); return g ? ` <a href="#" class="gchip" data-guide="${esc(i.id)}" title="سعر استرشادي من متوسطات السوق – مش داخل في أي حسابات">≈ ${nf(g.rate)} <small>استرشادي</small></a>` : ''; };
const vQuick = i => { const V = vendorsFor(i).filter(v => PHS(v).length || v.whatsapp).slice(0, 2); return V.length ? `<div class="vquick">${V.map(v => `<span class="vq"><b>${esc(v.name.length > 26 ? v.name.slice(0, 26) + '…' : v.name)}</b>${PHS(v)[0] ? `<a href="tel:${esc(PHS(v)[0].replace(/[\s-]/g, ''))}" title="اتصال ${esc(PHS(v)[0])}">📞</a>` : ''}${vWA(v) ? `<a href="https://wa.me/${waNum(vWA(v))}" target="_blank" rel="noopener" title="واتساب">💬</a>` : ''}</span>`).join('')}</div>` : ''; };
function guideDialog(id) {
  const P = S.P, i = P.items.find(x => x.id === id), g = i && guideFor(i); if (!g) return;
  const dlg = document.createElement('dialog'); dlg.className = 'adlg';
  dlg.innerHTML = `<div class="dh"><div><div class="mut" style="font-size:12px">${esc(i.code)} · سعر استرشادي</div><h3 style="margin:2px 0 0;font-size:16px;line-height:1.5">${esc(g.label)}</h3></div><button type="button" class="dx">✕</button></div>
  <div class="gbig"><b>${nf(g.rate)}</b> ج.م / ${esc(i.unit || g.unit)}<span class="mut">المدى المعقول ${nf(g.rmin)} – ${nf(g.rmax)}</span></div>
  ${+i.qty > 0 ? `<p>بالكمية الحالية (${nf(i.qty)} ${esc(i.unit || '')}) القيمة التقديرية ≈ <b>${nf(i.qty * g.rate, 0)} ج.م</b> (من ${nf(i.qty * g.rmin, 0)} لـ ${nf(i.qty * g.rmax, 0)}).</p>` : ''}
  <h4>اتحسب إزاي</h4><p style="line-height:1.8">${esc(g.basis || '')}</p><h4>المصادر</h4><p class="mut" style="line-height:1.8">${esc(g.sources || '')} · آخر تحديث ${fmtD(g.as_of)}</p>
  <div class="note">السعر ده للاسترشاد ومقارنة عروض الأسعار بس. البند هيفضل <b>غير مسعّر</b> ومش داخل في إجمالي المقايسة ولا التكلفة لحد ما يتسجل سعر فعلي من عرض سعر أو تحديث يدوي. لو عرض السعر بعيد عن المدى ده راجع المواصفات قبل الاعتماد.</div>
  <div class="acts"><button type="button" class="p" data-gv>🏢 الشركات وطلب عرض سعر</button></div>`;
  document.body.append(dlg); dlg.showModal();
  dlg.onclick = e => { const gv = e.target.closest('[data-gv]'); if (e.target === dlg || e.target.closest('.dx') || gv) { dlg.close(); dlg.remove(); } if (gv) vendorPanel(id); };
}
document.addEventListener('click', e => { const g = e.target.closest('[data-guide]'); if (g) { e.preventDefault(); e.stopPropagation(); guideDialog(g.dataset.guide); } }, true);
function vendorPanel(id) {
  const P = S.P, i = P.items.find(x => x.id === id); if (!i) return;
  const V = vendorsFor(i), Q = (P.quotes || []).filter(q => q.item_id === id).sort((a, b) => qVat(a) - qVat(b)), ed = can('editBoq', P.id);
  const msg = v => encodeURIComponent(`السلام عليكم، شركة ريسان للمقاولات – مشروع ${P.proj.name}.\nمطلوب عرض سعر ${VK[v.kind] === 'توريد' ? 'توريد' : 'توريد وتنفيذ'} للبند:\n${i.name}\nالكمية: ${+i.qty ? nf(i.qty) + ' ' + (i.unit || '') : 'حسب المقايسة'}\nبرجاء إرسال السعر ومدة التوريد. شكراً.`);
  const dlg = document.createElement('dialog'); dlg.className = 'adlg';
  dlg.innerHTML = `<div class="dh"><div><div class="mut" style="font-size:12px">${esc(i.code)} · ${i.phase_n}. ${esc(P.phaseProg.find(x => x.n === i.phase_n)?.name || '')}</div><h3 style="margin:2px 0 0;font-size:16px;line-height:1.5">${esc(i.name.length > 120 ? i.name.slice(0, 120) + '…' : i.name)}</h3><div class="mut" style="font-size:13px">${+i.qty ? nf(i.qty) + ' ' + esc(i.unit || '') : 'مقطوعية'}${i.rate > 0 ? ' · السعر الحالي ' + nf(i.rate) + ' ج.م' : ' · <b style="color:var(--bad)">مش متسعّر</b>'}</div></div><button type="button" class="dx">✕</button></div>
  ${(() => { const g = guideFor(i); return g ? `<a href="#" class="gbox" data-guide="${esc(i.id)}"><span>سعر استرشادي من متوسطات السوق</span><b>≈ ${nf(g.rate)} ج.م / ${esc(i.unit || '')}</b><small>المدى ${nf(g.rmin)} – ${nf(g.rmax)} · اضغط لتفاصيل الحساب</small></a>` : ''; })()}
  <h4>الشركات المناسبة للبند (${V.length})</h4>${V.length < 2 ? `<div class="note" style="margin-top:0">الشركات المسجلة للبند ده أقل من اتنين. <a target="_blank" rel="noopener" href="${gmaps((i.group_name || i.name).slice(0, 40) + ' الغردقة')}">🗺 دوّر على شركات في الغردقة</a> (خرايط جوجل بتعرض الرقم مباشرة)${ed ? ` أو <a href="#" data-vnew="${esc(i.id)}">+ ضيف شركة للنوع ده</a>` : ''}.</div>` : ''}${V.length ? `<div class="vlist">${V.map(v => `<div class="vrow"><div style="flex:1;min-width:0"><b>${esc(v.name)}</b> <span class="st ${VS[v.status][0]}">${VS[v.status][1]}</span> <span class="tag">${VK[v.kind]}</span>${v.rating ? ' <span style="color:var(--warn)">' + '★'.repeat(v.rating) + '</span>' : ''}<div class="mut" style="font-size:12px">${esc(v.trade)}${v.contact ? ' · ' + esc(v.contact) : ''}${v.notes ? ' · ' + esc(v.notes) : ''}</div>${PHS(v).length || v.whatsapp ? `<div class="vphs">${phLinks(v)}${v.whatsapp && !PHS(v).includes(v.whatsapp) ? `<a class="vph" href="tel:${esc(v.whatsapp)}" dir="ltr">📱 ${esc(v.whatsapp)}</a>` : ''}</div>` : '<div class="mut" style="font-size:12px">مفيش رقم متسجل لسه</div>'}</div><div class="vacts">${PHS(v)[0] ? `<a class="btn" href="tel:${esc(PHS(v)[0].replace(/[\s-]/g, ''))}">📞 اتصال</a>` : ''}${vWA(v) ? `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${waNum(vWA(v))}?text=${msg(v)}">واتساب – طلب سعر</a>` : PHS(v).length ? '<span class="mut" style="font-size:12px;align-self:center">خط أرضي/ساخن – اتصال بس</span>' : ''}${v.website ? `<a class="btn" target="_blank" rel="noopener" href="${esc(/^https?:/.test(v.website) ? v.website : 'https://' + v.website)}">الموقع</a>` : `<a class="btn" target="_blank" rel="noopener" href="${gq(v.name + ' مصر')}">بحث</a>`}</div></div>`).join('')}</div>` : '<p class="mut">مفيش شركات متسجلة لنوع البند ده لسه.</p>'}
  <h4>عروض الأسعار للبند (${Q.length})</h4>${Q.length ? `<div class="vlist">${Q.map(q => `<div class="vrow"><div style="flex:1"><b>${esc(q.supplier || '')}</b>${q.option_label ? ' – ' + esc(q.option_label) : ''} <span class="st ${QST[q.status][0]}">${QST[q.status][1]}</span>${q.adopted ? ' <span class="st appr">✔ السعر المثبت</span>' : ''}<div class="mut" style="font-size:12px">${nf(qVat(q), 0)} ج.م / ${esc(i.unit || 'مقطوع')} شامل الضريبة${q.valid_until ? ' · صالح لحد ' + fmtD(q.valid_until) : ''}</div></div></div>`).join('')}</div>` : '<p class="mut" style="margin:0">لسه مفيش عروض متسجلة للبند.</p>'}
  <div class="acts" style="margin-top:14px"><a class="btn" target="_blank" rel="noopener" href="${gq('سعر ' + i.name.slice(0, 80) + ' ' + (i.unit || '') + ' مصر ' + new Date().getFullYear())}">🔎 ابحث عن سعر السوق</a>${can('quotes', P.id) ? `<a class="btn${ed ? ' p' : ''}" href="#p/${P.id}/quotes" data-qgo>${ed ? '+ سجّل عرض سعر' : '📑 عروض الأسعار'}</a>` : ''}${ed ? `<a class="btn" href="#p/${P.id}/tasks" data-gov>🏢 إدارة الشركات</a>` : ''}</div>`;
  document.body.append(dlg); dlg.showModal();
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('.dx')) { dlg.close(); dlg.remove(); } const vn = e.target.closest('[data-vnew]'); if (vn) { e.preventDefault(); dlg.close(); dlg.remove(); const kw = normAr(i.group_name || '').replace(/^(ال)?اعمال\s*/, '').split(/\s+/).filter(w => w.length > 2).slice(0, 2).join('|'); return vendorEdit(null, async () => { P.vendors = (await S.sb.from('vendors').select('*').order('trade').order('name')).data || []; vendorPanel(id); }, { trade: i.group_name || '', pattern: kw, phases: [i.phase_n], status: 'approved', kind: 'both' }); } if (e.target.closest('[data-gov]')) { (S.tk ||= { tab: 'price', ph: '' }).tab = 'vendors'; dlg.close(); dlg.remove(); if (location.hash === `#p/${P.id}/tasks`) { e.preventDefault(); renderTasks(); } } if (e.target.closest('[data-open]')) { dlg.close(); dlg.remove(); docClick(e); } if (e.target.closest('[data-qgo]')) { const F = (S.qF ||= { st: '', q: '', item: '', form: null }); F.item = id; F.form = ed ? { item: id } : null; dlg.close(); dlg.remove(); if (location.hash === `#p/${P.id}/quotes`) { e.preventDefault(); renderQuotes(); } } };
}
document.addEventListener('click', async e => { const u = e.target.closest('[data-unhold]'); if (!u || !S.P) return; e.preventDefault(); e.stopPropagation(); if (!confirm('البند ده هيبدأ يدخل في نسبة الإنجاز (مثلاً بعد ما التصريح اتاخد). تكمل؟')) return; const { error } = await S.sb.from('boq_items').update({ on_hold: false }).eq('id', u.dataset.unhold); if (error) return toast(error.message); toast('البند دخل في النسبة'); await loadProject(S.P.id); route(); }, true);
document.addEventListener('click', e => { const v = e.target.closest('[data-vend]'); if (v) { e.preventDefault(); e.stopPropagation(); vendorPanel(v.dataset.vend); } }, true);
const qPhOf = id => (S.P.items.find(x => x.id === id) || (S.P.qitems || []).find(x => x.id === id) || {}).phase_n;
const qIt = id => (S.P.quotes || []).filter(q => q.item_id === id);
const qChipIt = id => { const L = qIt(id); if (!L.length) return ''; const w = L.filter(q => q.status === 'submitted').length, ad = L.some(q => q.adopted); return ` <a href="#" class="qchip${ad ? ' ad' : ''}" data-vend="${esc(id)}" title="عروض الأسعار على البند">📑 ${L.length}${w ? ` <i>${w} مراجعة</i>` : ''}</a>`; };
const qChipPh = n => { const L = (S.P.quotes || []).filter(q => qPhOf(q.item_id) === +n); if (!L.length || !can('quotes', S.P.id)) return ''; const it = new Set(L.map(q => q.item_id)).size, w = L.filter(q => q.status === 'submitted').length; return ` <a href="#" class="qchip" data-qph="${n}" title="اعرض عروض المرحلة">📑 ${L.length} عرض على ${it} بند${w ? ` <i>${w} مراجعة</i>` : ''}</a>`; };
document.addEventListener('click', e => { const a = e.target.closest('[data-qph]'); if (!a) return; e.preventDefault(); e.stopPropagation(); Object.assign(S.qF ||= { st: '', q: '', item: '', form: null }, { ph: a.dataset.qph, item: '', st: '' }); const h = `#p/${S.P.id}/quotes`; if (location.hash === h) renderQuotes(); else location.hash = h; }, true);

function renderTasks() {
  const P = S.P, ed = can('editBoq', P.id), T = (S.tk ||= { tab: 'price', ph: '' }), C = P.check;
  const miss = P.items.filter(lacks), phases = [...P.phaseProg].sort((a, b) => byPrio(a.n, b.n));
  const phOpt = sel => phases.map(x => `<option value="${x.n}"${String(x.n) === String(sel) ? ' selected' : ''}>${x.n}. ${esc(x.name)}${x.n > 4 ? ' ★' : ''}</option>`).join('');
  const openN = cat => C.filter(c => c.category === cat && c.status !== 'approved').length, overdue = c => c.due_date && c.due_date < today() && c.status !== 'approved';
  const pname = n => esc(P.phaseProg.find(x => x.n === n)?.name || '');
  const missPost = miss.filter(i => i.phase_n > 4).length, late = C.filter(overdue).length;
  // phase readiness cards
  const bar = (lbl, ok, n, go) => { const p = n ? ok / n : 0, st = !n ? 'none' : ok === n ? 'done' : ok ? 'part' : 'miss';
    return `<button type="button" class="rbar ${st}" data-go="${go}"><span class="rl">${lbl}</span><span class="rt"><u style="width:${Math.round(p * 100)}%"></u></span><span class="rn">${n ? `${ok}/${n}` : '—'}</span></button>`; };
  const pcard = x => { const it = P.items.filter(i => i.phase_n === x.n), pr = it.filter(i => !lacks(i)).length, d = readiness(x.n, 'design'), m = readiness(x.n, 'material');
    const tot = it.length + d.n + m.n, ok = pr + d.ok + m.ok, pct = tot ? ok / tot : 0;
    return `<div class="phc${x.n > 4 ? ' pri' : ''}"><div class="phh"><span class="pnum">${x.n}</span><b>${esc(x.name)}</b>${x.n > 4 ? '<span class="pbadge">أولوية</span>' : ''}<span class="php">${tot ? Math.round(pct * 100) + '%' : ''}</span></div>
      ${bar('التسعير', pr, it.length, 'price|' + x.n)}${bar('التصاميم', d.ok, d.n, 'design|' + x.n)}${bar('الخامات', m.ok, m.n, 'material|' + x.n)}</div>`; };
  const post = phases.filter(x => x.n > 4), pre = phases.filter(x => x.n <= 4);
  let body = '';
  if (T.tab === 'price') {
    const L = miss.filter(i => !T.ph || String(i.phase_n) === T.ph), grp = [...new Set(L.map(i => i.phase_n))].sort(byPrio);
    const GL = L.map(i => [i, guideFor(i)]).filter(([i, g]) => g && +i.qty > 0), gEst = GL.reduce((s, [i, g]) => s + i.qty * g.rate, 0);
    body = `<p class="mut">البنود دي ناقصها سعر أو كمية، ومترتبة بحيث مراحل ما بعد الهيكل الخرساني تيجي الأول. 🏢 بيفتح الشركات اللي ممكن تسعّر البند، و<span class="gchip" style="pointer-events:none">≈ استرشادي</span> سعر محسوب من متوسطات السوق للمقارنة بس – البند بيفضل غير مسعّر لحد ما يجيله سعر فعلي.</p>${GL.length ? `<div class="note">${GL.length} بند ناقص ليهم سعر استرشادي، قيمتهم التقديرية ≈ <b>${nf(gEst, 0)} ج.م</b> – للتخطيط بس ومش داخلة في أي إجمالي.</div>` : ''}${L.length ? grp.map((n, k) => { const G = L.filter(i => i.phase_n === n), gg = [...new Set(G.map(i => i.group_name))];
      return `<details class="tgrp${n > 4 ? ' pri' : ''}"${T.ph || k === 0 ? ' open' : ''}><summary><span class="pnum">${n}</span><b>${pname(n)}</b>${n > 4 ? '<span class="pbadge">أولوية</span>' : ''}<span class="tcount">${G.length} بند ناقص</span></summary>${gg.map(g => `<div class="tsub">${esc(g)}</div><div class="tlist">${G.filter(i => i.group_name === g).slice(0, 80).map(i => `<div class="trow" data-id="${esc(i.id)}"><div class="tt"><span class="tcode">${esc(i.code)}</span> ${esc(i.name.length > 110 ? i.name.slice(0, 110) + '…' : i.name)}<div class="mut">${i.building ? esc(i.building) + ' · ' : ''}${esc(i.unit || '')} · <span style="color:var(--bad)">${i.reprice && +i.qty > 0 && i.rate > 0 ? `السعر الحالي ${nf(i.rate)} مصنعية بس – محتاج سعر توريد ومصنعيات` : 'ناقص ' + (!(+i.qty > 0) && !(i.rate > 0) ? 'الكمية والسعر' : !(+i.qty > 0) ? 'الكمية' : 'السعر')}</span>${gChip(i)}</div>${vQuick(i)}</div><button type="button" class="vbtn" data-vend="${esc(i.id)}">🏢 ${vendorsFor(i).length || ''} شركات</button>${ed ? `<label>الكمية<input type="number" step="any" data-f="qty" value="${+i.qty || ''}"></label><label>السعر<input type="number" step="any" data-f="rate" value="${i.rate || ''}"></label><button type="button" class="p" data-savep>حفظ</button>` : ''}</div>`).join('')}</div>`).join('')}</details>`; }).join('') : '<div class="note">✓ كل البنود متسعّرة.</div>'}`;
  } else if (T.tab === 'vendors') {
    const V = P.vendors || [], F = T.vf ||= { q: '', st: '' }, L = V.filter(v => (!F.st || v.status === F.st) && (!F.q || (v.name + ' ' + v.trade).includes(F.q))), tr = [...new Set(L.map(v => v.trade))];
    body = `<p class="mut">دليل الشركات اللي ممكن تتسعّر منها البنود توريد أو تنفيذ. الشركات بتظهر جوه كل بند حسب الكلمات المفتاحية. اللي عليها "مقترحة" دي قايمة مبدئية بأسماء معروفة في السوق، راجعها وخلّي المناسب "معتمدة" وضيف أرقام المندوبين.</p>
    <div class="filters"><input id="vQ" type="search" placeholder="بحث بالاسم أو النشاط" value="${esc(F.q)}"><select id="vS" style="max-width:180px"><option value="">كل الحالات</option>${Object.entries(VS).map(([k, [, l]]) => `<option value="${k}"${F.st === k ? ' selected' : ''}>${l}</option>`).join('')}</select>${ed ? '<button type="button" class="p" data-vedit="">+ شركة</button>' : ''}</div>
    ${tr.map(t => `<div class="tsub">${esc(t)} <span class="mut">(${L.filter(v => v.trade === t).length})</span></div><div class="vgrid">${L.filter(v => v.trade === t).map(v => `<div class="vcard s-${v.status}"><div style="display:flex;gap:6px;align-items:start"><b style="flex:1">${esc(v.name)}</b><span class="st ${VS[v.status][0]}">${VS[v.status][1]}</span></div><div class="mut" style="font-size:12px">${VK[v.kind]}${v.phases?.length ? ' · مراحل ' + v.phases.join('، ') : ''}${v.rating ? ' · <span style="color:var(--warn)">' + '★'.repeat(v.rating) + '</span>' : ''}</div>${v.phone || v.contact || v.whatsapp || (v.channels || []).length ? `<div style="font-size:13px">${esc(v.contact || '')}<div class="vphs">${vContacts(v)}</div></div>` : ''}${v.notes ? `<div class="mut" style="font-size:12px">${esc(v.notes)}</div>` : ''}${ed ? `<div class="mact"><button type="button" data-vedit="${v.id}">تعديل</button>${v.status !== 'approved' ? `<button type="button" data-vst="approved|${v.id}">✓ اعتماد</button>` : ''}</div>` : ''}</div>`).join('')}</div>`).join('') || '<p class="mut">مفيش شركات بالبحث ده.</p>'}`;
  } else {
    const cat = T.tab, L = C.filter(c => c.category === cat && (!T.ph || String(c.phase_n) === T.ph)), ph = [...new Set(L.map(c => c.phase_n))].sort(byPrio);
    const docs = P.docs || [];
    body = `${ed ? `<details class="card"><summary><b>+ إضافة ${cat === 'design' ? 'لوحة / تصميم' : 'خامة للاعتماد'}</b></summary><form id="cF" class="grid" style="margin-top:10px"><label>المرحلة<select name="ph">${phOpt(T.ph || post[0]?.n)}</select></label><label class="wide">البيان<input name="title" required placeholder="${cat === 'design' ? 'مثلاً: لوحات أسقف الدور الأول' : 'مثلاً: عينة البورسلين للحمامات'}"></label>${(P.proj.buildings || []).length > 1 ? `<label>المبنى<select name="bld"><option value="">الكل</option>${P.proj.buildings.map(b => `<option>${esc(b)}</option>`).join('')}</select></label>` : ''}<label>الحالة<select name="st">${Object.entries(CST).map(([k, [, l]]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label>مطلوب قبل<input type="date" name="due"></label><label>المسؤول<input name="owner"></label><p class="wide mut" id="addCode" style="margin:0"></p><div class="acts" style="margin:0;align-self:end"><button class="p">إضافة</button></div></form></details>
      ${!C.some(c => c.category === cat) ? `<div class="note">لسه مفيش قائمة ${CCAT[cat]}. <button type="button" id="cTpl" class="p" style="margin-inline-start:8px">إضافة القائمة الافتراضية لكل المراحل</button> <span class="mut">وبعدها امسح اللي مش لازم وضيف الناقص.</span></div>` : ''}` : ''}
      ${L.length ? ph.map(n => { const r = readiness(n, cat); return `<details class="tgrp${n > 4 ? ' pri' : ''}"${n > 4 || T.ph || r.state !== 'done' ? ' open' : ''}><summary><span class="pnum">${n}</span><b>${pname(n)}</b>${n > 4 ? '<span class="pbadge">أولوية</span>' : ''}<span class="rchip ${r.state}">${r.state === 'done' ? '✓ مكتملة' : r.state === 'part' ? 'ناقصها جزء' : 'ناقصة'} ${r.ok}/${r.n}</span></summary><div class="tlist">${L.filter(c => c.phase_n === n).map(c => `<div class="trow${c.status === 'approved' ? ' done' : ''}${overdue(c) ? ' late' : ''}" data-cid="${c.id}"><span class="tchk">${c.status === 'approved' ? '☑' : '☐'}</span><div class="tt"><b>${esc(c.title)}</b>${c.building ? ` <span class="chip2">${esc(c.building)}</span>` : ''}<div class="mut">${c.owner ? 'المسؤول: ' + esc(c.owner) + ' · ' : ''}${c.due_date ? `مطلوب قبل ${fmtD(c.due_date)}${overdue(c) ? ' <b style="color:var(--bad)">متأخر</b>' : ''} · ` : ''}${c.notes ? esc(c.notes) : ''}${c.doc_id && docs.find(d => d.id === c.doc_id) ? ' ' + docChip(docs.find(d => d.id === c.doc_id)) : ''}</div></div>
        ${ed ? `<select data-cst class="cst ${CST[c.status][0]}">${Object.entries(CST).map(([k, [, l]]) => `<option value="${k}"${k === c.status ? ' selected' : ''}>${l}</option>`).join('')}</select><select data-cdoc title="ربط بمستند"><option value="">📎 —</option>${docs.map(d => `<option value="${d.id}"${d.id === c.doc_id ? ' selected' : ''}>📎 ${esc(d.title.slice(0, 30))}</option>`).join('')}</select><button type="button" data-cdel class="danger" title="حذف">✕</button>` : `<span class="st ${CST[c.status][0]}">${CST[c.status][1]}</span>`}</div>`).join('')}</div></details>`; }).join('') : C.some(c => c.category === cat) ? '<p class="mut">مفيش بنود في المرحلة دي.</p>' : ''}`;
  }
  const tabs = [['price', '💰 التسعير', miss.length], ['design', '📐 التصاميم', openN('design')], ['material', '🧱 اعتماد الخامات', openN('material')], ['vendors', '🏢 الشركات', (P.vendors || []).length]];
  $('#main').innerHTML = `<h2 style="margin-bottom:2px">مهام المكتب الفني</h2><p class="mut" style="margin-top:0">الأولوية لمراحل ما بعد الهيكل الخرساني ★ – التشطيبات والواجهات والكهروميكانيك واللاندسكيب.</p>
  <div class="kpis"><div class="kpi k-bad" data-go="price|"><b>${missPost}</b><span>بنود ناقصة تسعير بعد الهيكل<br><small>من ${miss.length} إجمالي</small></span></div><div class="kpi k-warn" data-go="design|"><b>${openN('design')}</b><span>تصاميم مفتوحة</span></div><div class="kpi k-warn" data-go="material|"><b>${openN('material')}</b><span>خامات محتاجة اعتماد</span></div><div class="kpi${late ? ' k-bad' : ''}"><b>${late}</b><span>متأخر عن الميعاد</span></div></div>
  <h3 class="sech">★ مراحل ما بعد الهيكل – أولوية</h3><div class="phgrid">${post.map(pcard).join('')}</div>
  <details class="pregrp"><summary>المراحل الأولى (لحد الهيكل الخرساني)</summary><div class="phgrid" style="margin-top:10px">${pre.map(pcard).join('')}</div></details>
  <div class="sttabs" id="tTabs"><div class="seg">${tabs.map(([k, l, n]) => `<button type="button" data-tab="${k}" class="${T.tab === k ? 'on' : ''}">${l} <small>(${n})</small></button>`).join('')}</div></div>
  ${T.tab !== 'vendors' ? `<div class="filters" style="margin-top:8px"><select id="tPh" style="max-width:300px"><option value="">كل المراحل</option>${phOpt(T.ph)}</select></div>` : ''}<div style="margin-top:8px">${body}</div>`;
  const re = async () => { await loadProject(P.id); renderTasks(); };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { T.tab = b.dataset.tab; renderTasks(); });
  $('#tPh') && ($('#tPh').onchange = e => { T.ph = e.target.value; renderTasks(); });
  $('#vQ') && ($('#vQ').onchange = e => { T.vf.q = e.target.value.trim(); renderTasks(); });
  $('#vS') && ($('#vS').onchange = e => { T.vf.st = e.target.value; renderTasks(); });
  $('#main').onclick = async e => {
    const g = e.target.closest('[data-go]'); if (g) { const [t, n] = g.dataset.go.split('|'); T.tab = t; T.ph = n; renderTasks(); return $('#tTabs')?.scrollIntoView({ behavior: 'smooth' }); }
    const ve = e.target.closest('[data-vedit]'); if (ve) return vendorEdit(ve.dataset.vedit, re);
    const vs = e.target.closest('[data-vst]'); if (vs) { const [st, id] = vs.dataset.vst.split('|'); const { error } = await S.sb.from('vendors').update({ status: st, updated_at: new Date().toISOString() }).eq('id', id); if (error) return toast(error.message); toast('اتعتمدت'); return re(); }
    const sp = e.target.closest('[data-savep]'); if (sp) { const row = sp.closest('.trow'), id = row.dataset.id, v = f => { const x = row.querySelector(`[data-f=${f}]`).value; return x === '' ? null : +x; }; sp.disabled = true;
      const q = v('qty'), r = v('rate'), i = P.items.find(x => x.id === id); let err = null;
      if (r != null && (r !== i.rate || i.reprice)) ({ error: err } = await S.sb.from('boq_rates').upsert({ item_id: id, rate: r, rate_source: 'manual', rate_doc_id: null, rate_updated_at: new Date().toISOString() }));
      if (!err && q != null && q !== (+i.qty || 0)) ({ error: err } = await S.sb.from('boq_items').update({ qty: q }).eq('id', id));
      if (err) { sp.disabled = false; return toast('مقدرتش أحفظ: ' + err.message); } toast('اتحفظ'); return re(); }
    const del = e.target.closest('[data-cdel]'); if (del) { if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('phase_checklist').delete().eq('id', del.closest('[data-cid]').dataset.cid); if (error) return toast(error.message); return re(); }
    if (e.target.closest('[data-open]')) return docClick(e);
    if (e.target.id === 'cTpl') { const rows = []; Object.entries(TPL[T.tab]).forEach(([n, L]) => P.phaseProg.some(x => x.n === +n) && L.forEach((t, k) => rows.push({ project_id: P.id, phase_n: +n, category: T.tab, title: t, sort: k }))); const { error } = await S.sb.from('phase_checklist').insert(rows); if (error) return toast(error.message); toast(`اتضاف ${rows.length} بند`); return re(); }
  };
  $('#main').onchange = async e => { const row = e.target.closest('[data-cid]'); if (!row) return; const patch = e.target.matches('[data-cst]') ? { status: e.target.value } : e.target.matches('[data-cdoc]') ? { doc_id: e.target.value || null } : null; if (!patch) return;
    const { error } = await S.sb.from('phase_checklist').update({ ...patch, updated_at: new Date().toISOString(), updated_by: S.user.id }).eq('id', row.dataset.cid); if (error) return toast(error.message); toast('اتحدّث'); re(); };
  const cf = $('#cF'); if (cf) cf.onsubmit = async e => { e.preventDefault(); const f = new FormData(cf);
    const { error } = await S.sb.from('phase_checklist').insert({ project_id: P.id, phase_n: +f.get('ph'), category: T.tab, title: f.get('title').trim(), building: f.get('bld') || null, status: f.get('st'), due_date: f.get('due') || null, owner: f.get('owner')?.trim() || null, sort: 999 });
    if (error) return toast(error.message); toast('اتضاف'); re(); };
}
function vendorEdit(id, done, pre) {
  const P = S.P, v = (P.vendors || []).find(x => x.id === id) || { kind: 'supply', status: 'approved', trade: '', pattern: '', ...(pre || {}) };
  const dlg = document.createElement('dialog'); dlg.className = 'adlg';
  dlg.innerHTML = `<form id="vF"><div class="dh"><h3 style="margin:0">${id ? esc(v.name) : 'شركة جديدة'}</h3><button type="button" class="dx">✕</button></div><div class="grid">
  <label class="wide">الاسم (شركة / مورد / مقاول)<input name="name" required value="${esc(v.name || '')}"></label>
  <label>النوع<select name="kind">${Object.entries(VK).map(([k, l]) => `<option value="${k}"${v.kind === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>الحالة<select name="status">${Object.entries(VS).map(([k, [, l]]) => `<option value="${k}"${v.status === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>النشاط<input name="trade" list="trL" placeholder="مثلاً: حديد، كهرباء، نجارة" value="${esc(v.trade)}"><datalist id="trL">${[...new Set((P.vendors || []).map(x => x.trade))].map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
  <label class="wide">كلمات البنود اللي تظهر فيها <small class="mut">(اختياري – افصل بـ |)</small><input name="pattern" value="${esc(v.pattern || '')}" placeholder="مثلاً: بورسلين|سيراميك|بلاط"></label>
  <label>المراحل (اختياري)<input name="phases" value="${esc((v.phases || []).join(','))}" placeholder="5,6"></label>
  <label>اسم الشخص المسئول<input name="contact" value="${esc(v.contact || '')}"></label><label>صفته<input name="contact_role" value="${esc(v.contact_role || '')}" placeholder="مدير مبيعات / صاحب الورشة"></label><label>التليفون <small class="mut">(أكتر من رقم افصل بـ /)</small><input name="phone" dir="ltr" value="${esc(v.phone || '')}" placeholder="19119 / 0223456789"></label><label>واتساب <small class="mut">(موبايل)</small><input name="whatsapp" dir="ltr" value="${esc(v.whatsapp || '')}" placeholder="01xxxxxxxxx"></label><label>الموقع الإلكتروني<input name="website" dir="ltr" value="${esc(v.website || '')}"></label><label>الإيميل <small class="mut">(لطلب عروض الأسعار)</small><input name="email" type="email" dir="ltr" value="${esc(v.email || '')}" placeholder="sales@company.com"></label>
  <label>التقييم<select name="rating"><option value="">—</option>${[5, 4, 3, 2, 1].map(r => `<option value="${r}"${v.rating === r ? ' selected' : ''}>${'★'.repeat(r)}</option>`).join('')}</select></label>
  <label class="wide">ملاحظات<input name="notes" value="${esc(v.notes || '')}"></label></div>
  <div class="chs"><div class="chh"><b>وسائل تواصل إضافية</b><button type="button" class="xs" id="chAdd">+ إضافة وسيلة تواصل</button></div><div id="chL">${(v.channels || []).map(chRow).join('')}</div></div>
  <div class="acts"><button class="p">حفظ</button>${id ? '<button type="button" class="danger" id="vDel">حذف</button>' : ''}</div></form>`;
  document.body.append(dlg); dlg.showModal(); const close = () => { dlg.close(); dlg.remove(); };
  dlg.onclick = async e => { if (e.target === dlg || e.target.closest('.dx')) return close(); if (e.target.id === 'chAdd') { dlg.querySelector('#chL').insertAdjacentHTML('beforeend', chRow({ t: 'mobile' })); return dlg.querySelector('#chL .chr:last-child input').focus(); } if (e.target.closest('.chx')) return e.target.closest('.chr').remove(); if (e.target.id === 'vDel') { if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('vendors').delete().eq('id', id); if (error) return toast(error.message); close(); done(); } };
  dlg.querySelector('#vF').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target), g = k => String(f.get(k) || '').trim();
    if (g('pattern')) try { new RegExp(g('pattern')); } catch { return toast('الكلمات فيها رمز غلط'); }
    const channels = [...dlg.querySelectorAll('.chr')].map(r => ({ t: r.querySelector('select').value, v: r.querySelector('[data-cv]').value.trim(), who: r.querySelector('[data-cw]').value.trim() || null })).filter(c => c.v);
    const row = { name: g('name'), kind: g('kind'), status: g('status'), trade: g('trade') || 'عام', pattern: g('pattern') || null, contact_role: g('contact_role') || null, channels, phases: g('phases') ? g('phases').split(/[,،\s]+/).map(Number).filter(Boolean) : null, contact: g('contact') || null, phone: g('phone') || null, whatsapp: g('whatsapp') || null, website: g('website') || null, email: g('email') || null, rating: g('rating') ? +g('rating') : null, notes: g('notes') || null, updated_at: new Date().toISOString() };
    const { error } = id ? await S.sb.from('vendors').update(row).eq('id', id) : await S.sb.from('vendors').insert(row); if (error) return toast(error.message); toast('اتحفظ'); close(); done(); };
}
/* ---- vendors registry: extra contact channels, auto-link, page ---- */
const CHT = { mobile: ['📱', 'موبايل'], phone: ['☎️', 'تليفون'], whatsapp: ['💬', 'واتساب'], email: ['✉️', 'إيميل'], web: ['🌐', 'موقع'], fb: ['📘', 'فيسبوك'], address: ['📍', 'عنوان'], other: ['🔗', 'أخرى'] };
function chRow(c) { return `<div class="chr"><select>${Object.entries(CHT).map(([k, [i, l]]) => `<option value="${k}"${c.t === k ? ' selected' : ''}>${i} ${l}</option>`).join('')}</select><input data-cv value="${esc(c.v || '')}" placeholder="الرقم / الإيميل / الرابط"><input data-cw value="${esc(c.who || '')}" placeholder="اسم الشخص (اختياري)"><button type="button" class="xs chx" title="حذف">✕</button></div>`; }
function chLink(c) { const v = String(c.v || ''), w = c.who ? ` <small class="mut">(${esc(c.who)})</small>` : '', [ico, lab] = CHT[c.t] || CHT.other;
  const href = c.t === 'mobile' || c.t === 'phone' ? 'tel:' + v.replace(/[\s-]/g, '') : c.t === 'whatsapp' ? 'https://wa.me/' + waNum(v) : c.t === 'email' ? 'mailto:' + v : c.t === 'address' ? gmaps(v) : /^https?:\/\//.test(v) ? v : c.t === 'web' || c.t === 'fb' ? 'https://' + v.replace(/^\/+/, '') : '';
  const t = `${ico} <span dir="${/^[\d+\s-]+$/.test(v) || /@|\./.test(v) && c.t !== 'address' ? 'ltr' : 'auto'}">${esc(v.length > 34 ? v.slice(0, 34) + '…' : v)}</span>`;
  return href ? `<a class="vph${c.t === 'whatsapp' ? ' wa' : ''}" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''} title="${esc(lab)}">${t}</a>${w}` : `<span class="vph" title="${esc(lab)}">${t}</span>${w}`; }
const vContacts = v => `${phLinks(v)}${vWA(v) ? `<a class="vph wa" target="_blank" rel="noopener" href="https://wa.me/${waNum(vWA(v))}">💬 واتساب</a>` : ''}${v.email ? `<a class="vph" href="mailto:${esc(v.email)}" dir="ltr">✉️ ${esc(v.email)}</a>` : ''}${v.website ? `<a class="vph" target="_blank" rel="noopener" href="${esc(/^https?:/.test(v.website) ? v.website : 'https://' + v.website)}">🌐 الموقع</a>` : ''}${(v.channels || []).map(c => `<span class="chi">${chLink(c)}</span>`).join('')}`;
async function vendEnsure(name, kind) { name = String(name || '').trim(); if (!name) return null; const L = (S.P && S.P.vendors) || [], hit = L.find(v => normAr(v.name).trim() === normAr(name)); if (hit) return hit;
  const { data, error } = await S.sb.from('vendors').insert({ name, kind, status: 'approved', trade: kind === 'exec' ? 'مقاولين' : 'موردين', pattern: null }).select().single(); if (error) return null; if (S.P) (S.P.vendors ||= []).push(data); toast(`«${name}» اتضاف لسجل ${kind === 'exec' ? 'المقاولين' : 'الموردين'}`); return data; }
const vendOn = () => S.projects.some(p => can('subs', p.id) || can('orders', p.id) || can('tasks', p.id));
const VCAT = [['concrete', '🏗️', 'خرسانة', 'خرسان'], ['steel', '⛓️', 'حديد وحدادة', 'حديد|حداد'], ['found', '🕳️', 'أساسات ونزح', 'نزح|خوازيق|أساسات'], ['lift', '🛗', 'مصاعد', 'مصاعد|مصعد|اسانسير'], ['elec', '⚡', 'كهرباء', 'كهرب|كابل|لوح'], ['hvac', '❄️', 'تكييف', 'تكييف|تهوية'], ['plumb', '🚿', 'سباكة وصحي', 'سباك|صحي|مواسير|طلمب|مياه|سباح'], ['fire', '🧯', 'حريق', 'حريق'], ['insul', '🛡️', 'عزل وكيماويات', 'عزل|كيماو|فوم|بينيترون'], ['build', '🧱', 'مباني وتشطيبات', 'مباني|بناء|تشطيب|طوب|محار|انترلوك|باركيه|نحات|سقال|أسمنت|اسمنت|رمل'], ['tile', '🔲', 'سيراميك ورخام', 'سيراميك|بورسلين|رخام|جرانيت'], ['paint', '🎨', 'دهانات', 'دهان'], ['gyp', '◻️', 'جبس وأسقف', 'جبس|مارموكس|أسقف'], ['alu', '🪟', 'ألومنيوم وزجاج', 'ألوم|الوم|زجاج|قطاعات'], ['wood', '🪵', 'نجارة وخشب', 'نجار|خشب|كونتر'], ['survey', '📐', 'مساحة وتصميم', 'مساح|شوب|تصميم'], ['equip', '🚚', 'معدات ونقل', 'معدات|نقل|لودر|ونش|كساحة|تاكسي'], ['land', '🌴', 'لاندسكيب', 'زراع|لاندسكيب'], ['gen', '📦', 'توريدات عامة', 'توريد|محل|الكترون']];
const vCat = v => { const t = normAr((v.trade || '') + ' ' + v.name); return VCAT.find(c => new RegExp(c[3]).test(t)) || ['other', '🏢', 'أخرى', '']; };
const avc = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 360; return `hsl(${h} 45% 42%)`; };
const ini = n => String(n || '?').replace(/^(م\.|أ\.|شركة|الحاج|الحج|عم)\s*/, '').trim().slice(0, 1);
async function renderVendors() {
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>'; const F = (S.vf2 ||= { k: '', q: '', c: '', open: '' }), ed = S.projects.some(p => can('editBoq', p.id)), pn = id => S.projects.find(p => p.id === id)?.name || id;
  const [vr, cr, ir, or, lr] = await Promise.all([S.sb.from('vendors').select('*').order('name'), S.sb.from('sub_contracts').select('id,project_id,vendor_id,contractor,title,status,contract_date'), S.sb.from('sub_contract_items').select('contract_id,qty,rate,cancelled'), S.sb.from('supply_orders').select('id,project_id,no,title,vendor_id,vendor_name,status,order_date,need_date'), S.sb.from('supply_order_lines').select('order_id,qty,rate')]);
  const V = vr.data || [], C = cr.data || [], O = or.data || [], cv = id => (ir.data || []).filter(i => i.contract_id === id && !i.cancelled).reduce((s, i) => s + +i.qty * +i.rate, 0), ov = id => (lr.data || []).filter(l => l.order_id === id).reduce((s, l) => s + (+l.qty || 0) * (+l.rate || 0), 0);
  const mine = v => ({ c: C.filter(c => c.vendor_id === v.id || !c.vendor_id && normAr(c.contractor || '') === normAr(v.name)), o: O.filter(o => o.vendor_id === v.id || !o.vendor_id && normAr(o.vendor_name || '') === normAr(v.name)) });
  const isK = (v, k) => !k || v.kind === k || v.kind === 'both', hitQ = v => !F.q || normAr([v.name, v.trade, v.contact, v.contact_role, v.phone, v.whatsapp, v.email, ...(v.channels || []).map(c => c.v + ' ' + (c.who || ''))].join(' ')).includes(normAr(F.q));
  const base = V.filter(v => isK(v, F.k) && hitQ(v)), L = base.filter(v => !F.c || vCat(v)[0] === F.c);
  const SCL = { draft: 'مسودة', active: 'ساري', closed: 'منتهي', cancelled: 'ملغي' }, OSL = { draft: 'مسودة', requested: 'مطلوبة', ordered: 'اتطلبت', partial: 'وصل جزء', delivered: 'وصلت', cancelled: 'ملغية' };
  const nS = V.filter(v => isK(v, 'supply')).length, nE = V.filter(v => isK(v, 'exec')).length;
  const cats = [...VCAT, ['other', '🏢', 'أخرى', '']].map(c => [c, base.filter(v => vCat(v)[0] === c[0]).length]).filter(([, n]) => n);
  const qa = v => { const ph = PHS(v)[0] || (v.channels || []).find(c => c.t === 'mobile' || c.t === 'phone')?.v, wa = vWA(v) || (v.channels || []).find(c => c.t === 'whatsapp')?.v, em = v.email || (v.channels || []).find(c => c.t === 'email')?.v;
    return `<span class="vqa">${ph ? `<a href="tel:${esc(String(ph).replace(/[\s-]/g, ''))}" title="اتصال" class="qa-c">📞</a>` : '<i>📞</i>'}${wa ? `<a href="https://wa.me/${waNum(wa)}" target="_blank" rel="noopener" title="واتساب" class="qa-w">💬</a>` : '<i>💬</i>'}${em ? `<a href="mailto:${esc(em)}" title="إيميل" class="qa-e">✉️</a>` : '<i>✉️</i>'}</span>`; };
  const row = v => { const m = mine(v), ph = PHS(v)[0] || (v.channels || [])[0]?.v || '', nx = (v.channels || []).length + Math.max(PHS(v).length - 1, 0);
    return `<tr class="vtr" data-vrow="${v.id}"><td><div class="vnm"><span class="vav" style="background:${avc(v.name)}">${esc(ini(v.name))}</span><div><b>${esc(v.name)}</b><div><span class="vkind k-${v.kind}">${VK[v.kind] || ''}</span> <small class="mut">${esc(v.trade || '')}</small>${v.rating ? ' <small style="color:var(--warn)">' + '★'.repeat(v.rating) + '</small>' : ''}</div></div></div></td>
      <td class="vhide">${v.contact ? `<b>${esc(v.contact)}</b>${v.contact_role ? `<div class="mut" style="font-size:11.5px">${esc(v.contact_role)}</div>` : ''}` : '<span class="mut">—</span>'}</td>
      <td class="vhide" dir="ltr" style="text-align:right">${esc(ph)}${nx ? ` <span class="vmore">+${nx}</span>` : ''}</td>
      <td>${qa(v)}</td>
      <td class="vhide"><span class="vcnt${m.c.length ? ' on' : ''}">📄 ${m.c.length}</span><span class="vcnt${m.o.length ? ' on' : ''}">📦 ${m.o.length}</span></td><td class="vgo">‹</td></tr>`; };
  const groups = (F.c ? cats.filter(([c]) => c[0] === F.c) : cats).map(([c]) => [c, L.filter(v => vCat(v)[0] === c[0])]).filter(([, a]) => a.length);
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">سجل الموردين والمقاولين</h2><p class="mut" style="margin:2px 0 0;font-size:13px">اختار التصنيف أو ابحث، ودوس على أي اسم لكل بياناته وعقوده وطلبياته.</p></div>${ed ? '<button class="p" data-vedit="">+ إضافة</button>' : ''}</div>
  <div class="kpis"><div class="kpi"><b>${nS}</b><span>مورد</span></div><div class="kpi"><b>${nE}</b><span>مقاول</span></div><div class="kpi"><b>${C.length}</b><span>عقد أعمال</span></div><div class="kpi"><b>${O.length}</b><span>أمر توريد</span></div></div>
  <div class="vbar"><div class="vseg">${[['', 'الكل', V.length], ['supply', 'موردين', nS], ['exec', 'مقاولين', nE]].map(([k, l, n]) => `<button type="button" class="${F.k === k ? 'on' : ''}" data-vk="${k}">${l} <small>${n}</small></button>`).join('')}</div><input id="vQ2" type="search" placeholder="🔍 اسم، رقم، شخص…" value="${esc(F.q)}"></div>
  <div class="vchips"><button type="button" class="vchip${!F.c ? ' on' : ''}" data-vc=""><span>🗂️</span>كل التصنيفات <small>${base.length}</small></button>${cats.map(([c, n]) => `<button type="button" class="vchip${F.c === c[0] ? ' on' : ''}" data-vc="${c[0]}"><span>${c[1]}</span>${c[2]} <small>${n}</small></button>`).join('')}</div>
  ${groups.length ? groups.map(([c, a]) => `<div class="vgrp"><div class="vgh"><span>${c[1]}</span><b>${c[2]}</b><small>${a.length}</small></div><table class="vtab"><thead><tr><th>الاسم</th><th class="vhide">المسئول</th><th class="vhide">رقم التواصل</th><th>تواصل سريع</th><th class="vhide">عقود / طلبيات</th><th></th></tr></thead><tbody>${a.map(row).join('')}</tbody></table></div>`).join('') : '<p class="mut">مفيش نتايج.</p>'}`;
  const detail = id => { const v = V.find(x => x.id === id); if (!v) return; const m = mine(v), d = document.createElement('dialog'); d.className = 'adlg vdrawer';
    d.innerHTML = `<div class="dh"><div class="vnm"><span class="vav big" style="background:${avc(v.name)}">${esc(ini(v.name))}</span><div><h3 style="margin:0">${esc(v.name)}</h3><span class="vkind k-${v.kind}">${VK[v.kind] || ''}</span> <small class="mut">${vCat(v)[1]} ${esc(v.trade || '')}</small></div></div><button type="button" class="dx">✕</button></div>
    ${v.contact ? `<div class="vwho">👤 <b>${esc(v.contact)}</b>${v.contact_role ? ` <span class="mut">– ${esc(v.contact_role)}</span>` : ''}</div>` : ''}
    <div class="vdsec"><div class="tsub">وسائل التواصل</div><div class="vclist">${vContacts(v) || '<span class="mut">مفيش</span>'}</div></div>
    ${v.notes ? `<div class="vdsec"><div class="tsub">ملاحظات</div><p style="margin:0">${esc(v.notes)}</p></div>` : ''}
    <div class="vdsec"><div class="tsub">عقود الأعمال (${m.c.length})</div>${m.c.map(c => `<a class="vrow" href="#p/${c.project_id}/subs" data-sc2="${c.id}" data-pid="${c.project_id}"><span>${esc(c.title || '')}<small class="mut"> · ${esc(pn(c.project_id))}${c.contract_date ? ' · ' + fmtD(c.contract_date) : ''}</small></span><span>${SCL[c.status] || c.status} · <b>${money(cv(c.id))}</b></span></a>`).join('') || '<p class="mut" style="margin:4px 0">لسه مفيش. اختاره من القائمة وانت بتعمل عقد مقاول.</p>'}</div>
    <div class="vdsec"><div class="tsub">أوامر التوريد (${m.o.length})</div>${m.o.map(o => `<a class="vrow" href="#p/${o.project_id}/orders"><span>طلبية ${o.no} – ${esc(o.title || '')}<small class="mut"> · ${esc(pn(o.project_id))}${o.order_date ? ' · ' + fmtD(o.order_date) : ''}</small></span><span>${OSL[o.status] || o.status}${ov(o.id) ? ` · <b>${money(ov(o.id))}</b>` : ''}</span></a>`).join('') || '<p class="mut" style="margin:4px 0">لسه مفيش. اكتب اسمه في خانة المورد وانت بتعمل طلبية.</p>'}</div>
    ${ed ? `<div class="acts"><button type="button" class="p" data-vedit="${v.id}">✏️ تعديل البيانات</button></div>` : ''}`;
    document.body.append(d); d.showModal(); const close = () => { d.close(); d.remove(); };
    d.onclick = e => { if (e.target === d || e.target.closest('.dx')) return close(); const sc = e.target.closest('[data-sc2]'); if (sc) { S.sc = { pid: sc.dataset.pid, cid: sc.dataset.sc2, tab: 'items' }; return close(); } if (e.target.closest('a[href^="#"]')) return close(); const ve = e.target.closest('[data-vedit]'); if (ve) { close(); openEdit(ve.dataset.vedit); } }; };
  const openEdit = id => { const keep = S.P; S.P = { ...(keep || {}), vendors: V }; vendorEdit(id, async () => { if (keep?.vendors) keep.vendors = (await S.sb.from('vendors').select('*').order('trade').order('name')).data || []; renderVendors(); }); S.P = keep; };
  $('#vQ2').oninput = e => { F.q = e.target.value; clearTimeout(S.vqT); S.vqT = setTimeout(() => { renderVendors().then(() => { const q = $('#vQ2'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }); }, 350); };
  $('#main').onclick = e => { const k = e.target.closest('[data-vk]'); if (k) { F.k = k.dataset.vk; return renderVendors(); } const c = e.target.closest('[data-vc]'); if (c) { F.c = c.dataset.vc; return renderVendors(); }
    const ve = e.target.closest('[data-vedit]'); if (ve) return openEdit(ve.dataset.vedit); if (e.target.closest('.vqa a')) return; const r = e.target.closest('[data-vrow]'); if (r) detail(r.dataset.vrow); };
}

/* ---------------- store / warehouse ---------------- */
const MVK = { receipt: ['وارد', 'appr', '⬇'], issue: ['صرف', 'pend', '⬆'], return: ['مرتجع', 'imp', '↩'], adjust: ['تسوية / رصيد افتتاحي', 'run', '⚖'] };
const MCOL = ['#3b6ea8', '#7d8189', '#b08a3e', '#d2a24c', '#8a6f5a', '#b5523b', '#7a5230', '#2e8b85', '#6a5acd', '#c2185b'];
const MICO = [['حديد', '🔩'], ['خرسان', '🏗️'], ['اسمنت', '🧱'], ['أسمنت', '🧱'], ['رمل', '⛱️'], ['زلط', '🪨'], ['سن', '🪨'], ['طوب', '🧱'], ['خشب', '🪵'], ['عزل', '🛡️']];
const micon = n => (MICO.find(([k]) => n.includes(k)) || [, '📦'])[1];
/* items preparation (start of carpentry etc.) + estimated qty for items whose BOQ qty is still 0 */
const matchNorm = (i, N) => N.filter(n => (!n.project_id || n.project_id === S.P.id) && (!n.phase_n || n.phase_n === i.phase_n) && (() => { try { return new RegExp(n.pattern, 'i').test((i.group_name || '') + ' ' + i.name); } catch { return false; } })() && (!n.item_unit || String(i.unit || '').replace('³', '3').includes(n.item_unit)));
function suggestQty(i, N) {
  const I = S.P.items, same = I.filter(x => x.id !== i.id && x.building === i.building && x.group_name === i.group_name && +x.qty > 0 && x.sort < i.sort).sort((a, b) => b.sort - a.sort);
  if (same.length) return { q: +same[0].qty, from: `${same[0].name} – نفس المبنى` };
  const oth = I.filter(x => x.id !== i.id && x.group_name === i.group_name && x.name === i.name && +x.qty > 0);
  if (oth.length) return { q: Math.round(oth.reduce((s, x) => s + +x.qty, 0) / oth.length * 100) / 100, from: `متوسط ${oth.length} مبنى` };
  if (N) { const key = x => matchNorm(x, N).map(n => n.id).sort().join(','), k = key(i); if (k) { const sim = I.filter(x => x.id !== i.id && x.building === i.building && x.unit === i.unit && +x.qty > 0 && x.sort < i.sort && key(x) === k).sort((a, b) => b.sort - a.sort);
    if (sim.length) return { q: +sim[0].qty, from: `${sim[0].code} – أقرب بند مشابه في نفس المبنى` }; } }
  return null;
}
function prepPane(N, M) {
  const P = S.P, F = S.stT.pf ||= { b: '', q: '' };
  const L = P.items.filter(i => { const qe = +i.qty > 0 ? +i.qty : +i.est_qty || 0; return !(qe > 0 && i.ex >= qe * 0.999) && matchNorm(i, N).length; })
    .filter(i => (!F.b || i.building === F.b) && (!F.q || (i.code + ' ' + i.group_name + ' ' + i.name).includes(F.q))).sort((a, b) => (a.phase_n - b.phase_n) || (a.sort - b.sort));
  const B = [...new Set(P.items.map(i => i.building).filter(Boolean))];
  const mNames = i => [...new Set(matchNorm(i, N).map(n => M.find(m => m.id === n.material_id)?.name).filter(Boolean))].join('، ');
  return `<div class="card"><p class="mut" style="margin-top:0">علّم البند لما يبدأ تجهيزه في الموقع (نجارة/تخشيب/حدادة) حتى لو نسبته لسه صفر، عشان النظام يحسب الخامات المطلوبة له من بدري: الحديد والخشب مطلوبين من أول التجهيز، والخرسانة بعدها بحوالي أسبوع. ولو كمية البند في المقايسة لسه صفر حط كمية تقديرية (فيه اقتراح من نفس المبنى أو المباني المشابهة).</p>
  <div class="filters">${B.length > 1 ? `<select id="pfB" style="max-width:220px"><option value="">كل المباني</option>${B.map(b => `<option${F.b === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}<input id="pfQ" type="search" placeholder="بحث" value="${esc(F.q)}"></div>
  <div class="scroll"><table class="stack prept"><thead><tr><th>البند</th><th>الخامات</th><th class="n">الكمية</th><th>كمية تقديرية</th><th>بدأ التجهيز</th><th></th></tr></thead><tbody>${L.slice(0, 150).map(i => { const sg = !(+i.qty > 0) ? suggestQty(i, N) : null;
    return `<tr data-pid="${esc(i.id)}"${i.prep_start ? ' class="on"' : ''}><td data-l="البند"><b>${esc(i.code)}</b> ${esc(i.group_name)} – ${esc(i.name.slice(0, 60))}${i.building ? ` <span class="tag">${esc(i.building)}</span>` : ''}${i.ex > 0 ? ` <span class="mut" style="font-size:12px">منفذ ${nf(i.ex)}</span>` : ''}</td><td data-l="الخامات" class="mut" style="font-size:12px">${esc(mNames(i))}</td>
      <td class="n" data-l="الكمية">${+i.qty > 0 ? nf(i.qty) + ' ' + esc(i.unit || '') : '<span style="color:var(--warn)">لسه صفر</span>'}</td>
      <td data-l="كمية تقديرية">${+i.qty > 0 ? '–' : `<input data-f="est" type="number" step="any" value="${i.est_qty ?? ''}" style="width:90px">${sg ? ` <button type="button" class="xs" data-sg="${sg.q}" title="${esc(sg.from)}">اقتراح ${nf(sg.q)}</button>` : ''}`}</td>
      <td data-l="بدأ التجهيز"><input data-f="prep" type="date" value="${i.prep_start || ''}" style="width:auto"> ${i.prep_start ? '' : `<button type="button" class="xs" data-today>النهارده</button>`}</td>
      <td><button type="button" class="p xs" data-psave>حفظ</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">مفيش بنود.</td></tr>'}</tbody></table></div>${L.length > 150 ? `<p class="mut">ظاهر أول 150 بند من ${L.length} – استخدم الفلتر.</p>` : ''}</div>`;
}
function bindPrep(re) {
  const T = S.stT; if (T.tab !== 'prep') return;
  $('#pfB') && ($('#pfB').onchange = e => { T.pf.b = e.target.value; re(); });
  $('#pfQ') && ($('#pfQ').onchange = e => { T.pf.q = e.target.value.trim(); re(); });
  document.querySelectorAll('.prept [data-sg]').forEach(b => b.onclick = () => { b.closest('tr').querySelector('[data-f=est]').value = b.dataset.sg; });
  document.querySelectorAll('.prept [data-today]').forEach(b => b.onclick = () => { b.closest('tr').querySelector('[data-f=prep]').value = today(); });
  document.querySelectorAll('.prept [data-psave]').forEach(b => b.onclick = async () => { const tr = b.closest('tr'), est = tr.querySelector('[data-f=est]'), d = tr.querySelector('[data-f=prep]').value || null; b.disabled = true;
    const { error } = await S.sb.rpc('set_item_prep', { p_item: tr.dataset.pid, p_date: d, p_est: est && est.value !== '' ? +est.value : null, p_set_est: !!est });
    if (error) { b.disabled = false; return toast(error.message); } toast('اتحفظ'); await loadProject(S.P.id); re(); });
}
async function stockWhy(mid, r, start) {
  const P = S.P, { data: X, error } = await S.sb.rpc('stock_explain', { p_project: P.id, p_material: mid });
  if (error || !X) return toast(error?.message || 'مفيش بيانات');
  const u = esc(r.unit), f1 = v => nf(v, v < 10 ? 2 : 1), I = X.items || [], act = I.filter(i => +i.need > 0), cons = I.filter(i => +i.cons > 0), rest = I.filter(i => !(+i.need > 0));
  const mv = X.moves || {}, mq = k => +(mv[k]?.q || 0), usedIssues = mq('issue') - mq('return') > 0;
  const avail = +r.rec_reports + +r.rec_moves + +r.adjusted - (usedIssues ? +r.issued : +r.consumed_est), mat = X.material || {};
  const ST = { running: ['جاري', 'run'], prep: ['بدأ التجهيز', 'run'], soon: ['هيبدأ', 'pend'], done: ['خلص', 'appr'], idle: ['لسه مبدأش', ''], noqty: ['مالوش كمية', 'ret'] };
  const why = i => i.state === 'running' ? `منفذ ${f1(i.ex)} من ${f1(i.qe)} ${esc(i.unit)}` : i.state === 'prep' ? `التجهيز بدأ ${fmtD(i.prep)}` : i.state === 'soon' ? `مربوط بنشاط "${esc(i.act)}" بيبدأ ${fmtD(i.act_s)}` : '';
  const noq = I.filter(i => i.state === 'noqty' && (i.prep || i.ex > 0));
  const warn = [];
  if (!+r.rec_reports && !+r.rec_moves && !+r.adjusted) warn.push('مفيش أي وارد ولا رصيد افتتاحي مسجل من تاريخ بداية المتابعة، فالرصيد محسوب صفر. لو فيه كمية في المخزن فعلاً سجّلها كـ"تسوية / رصيد افتتاحي" وهيتصلح الحساب.');
  if (!usedIssues && +r.consumed_est > 0) warn.push('مفيش أذون صرف، فالمنصرف محسوب من الكميات المنفذة × المعدل. لو المعدل مش مظبوط لنوع البند ده عدّله من إعدادات المعدلات.');
  if (act.some(i => i.state === 'running' && +i.ex / +i.qty > 0.97)) warn.push('فيه بنود منفذ منها أكتر من 97% ولسه ظاهرة جارية – غالباً الكمية الإجمالية للبند أكبر من الحقيقي بشوية. راجع الكمية في المقايسة.');
  if (noq.length) warn.push(`${noq.length} بند بدأ تجهيزه بس كميته في المقايسة صفر ومفيش كمية تقديرية (${noq.map(i => esc(i.code)).join('، ')}) – مش داخل في المطلوب. حط له كمية تقديرية من تبويب "تجهيز البنود".`);
  if ((X.before || []).length) warn.push(`فيه ${X.before.length} توريد لنفس الخامة في التقارير قبل تاريخ بداية المتابعة (${fmtD(X.start)}) ومش محسوبين في الرصيد – شوفهم تحت. لو لسه في المخزن سجّل الموجود كرصيد افتتاحي.`);
  if (mat.stocked === false) warn.push('الخامة دي متعلّمة "مش بتتخزن" فمش بتطلّع تنبيه نقص.');
  const dlg = document.createElement('dialog'); dlg.className = 'adlg wide';
  dlg.innerHTML = `<div class="dh"><div><h3 style="margin:0">${micon(r.name)} ${esc(r.name)} – الحسبة مبنية على إيه؟</h3><div class="mut" style="font-size:13px">المتابعة من ${fmtD(X.start)} · كل الأرقام بـ${u}</div></div><button type="button" class="dx">✕</button></div>
  <div class="why-f"><div><span>المطلوب للبنود الجارية</span><b>${f1(r.needed)}</b></div><i>+</i><div><span>الحد الأدنى</span><b>${f1(r.min_stock)}</b></div><i>−</i><div><span>المتاح</span><b>${f1(avail)}</b></div><i>=</i><div class="${+r.shortage > 0 ? 'bad' : 'ok'}"><span>${+r.shortage > 0 ? 'النقص' : 'مفيش نقص'}</span><b>${f1(Math.max(+r.shortage, 0))}</b></div></div>
  <p class="mut" style="margin:4px 0 0;font-size:12px">المتاح = وارد التقارير ${f1(r.rec_reports)} + وارد الأذون ${f1(r.rec_moves)} + التسويات ${f1(r.adjusted)} − ${usedIssues ? `المنصرف بالأذون ${f1(r.issued)}` : `الاستهلاك المحسوب ${f1(r.consumed_est)}`}</p>
  ${warn.length ? `<div class="note" style="margin-top:10px">${warn.map(w => '⚠ ' + w).join('<br>')}</div>` : ''}
  <h4>1. المطلوب (${f1(r.needed)}) – من البنود دي</h4>${act.length ? `<div class="scroll"><table class="whyt stack"><thead><tr><th>البند</th><th>ليه محسوب؟</th><th>مطلوب في الموقع</th><th class="n">الباقي</th><th class="n">× المعدل</th><th class="n">= المطلوب</th></tr></thead><tbody>${act.map(i => `<tr><td data-l="البند"><b>${esc(i.code)}</b> ${esc(i.name)}${i.building ? ` <span class="tag">${esc(i.building)}</span>` : ''}</td><td data-l="ليه؟"><span class="st ${ST[i.state][1]}">${ST[i.state][0]}</span> <span class="mut" style="font-size:12px">${why(i)}</span></td><td data-l="مطلوب في الموقع">${fmtD(i.need_by)}<div class="mut" style="font-size:11px">${i.order_by < today() ? '<b style="color:var(--bad)">اطلب النهارده</b>' : 'اطلب قبل ' + fmtD(i.order_by)}</div></td><td class="n" data-l="الباقي">${f1(Math.max(+i.qe - +i.ex, 0))} ${esc(i.unit)}${!(+i.qty > 0) ? '<div class="mut" style="font-size:11px">من كمية تقديرية</div>' : ''}</td><td class="n" data-l="المعدل" title="${esc(i.pattern)}">${nf(i.rate, 3)}<div class="mut" style="font-size:11px">${esc(i.nnote || '')}</div></td><td class="n" data-l="المطلوب"><b>${f1(i.need)}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">مفيش بنود جارية أو بادئة خلال أسبوعين محتاجة الخامة دي.</p>'}
  <p class="mut" style="font-size:12px;margin:4px 0">البند بيتحسب لو: اتنفذ منه جزء ولسه مخلصش، أو اتعلّم إن تجهيزه بدأ، أو مربوط بنشاط في الجدول الزمني بيبدأ خلال 14 يوم + مدة التوريد (${esc(mat.lead_days ?? '')} يوم). ${mat.stage === 'prep' ? 'الخامة دي مطلوبة من أول التجهيز.' : 'الخامة دي مطلوبة وقت التنفيذ – حوالي أسبوع بعد بداية التجهيز.'} المعدل جاي من قواعد معدلات الاستهلاك للخامة (${(X.norms || []).length} قاعدة).</p>
  ${rest.length ? `<details><summary class="mut" style="font-size:13px">بنود تانية بتستخدم الخامة بس مش داخلة في المطلوب (${rest.length})</summary><div class="scroll"><table class="whyt"><tbody>${rest.slice(0, 60).map(i => `<tr><td><b>${esc(i.code)}</b> ${esc(i.name)}</td><td><span class="st ${ST[i.state][1]}">${ST[i.state][0]}</span></td><td class="n">${f1(i.ex)} / ${+i.qe > 0 ? f1(i.qe) : '؟'} ${esc(i.unit)}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
  <h4>2. الوارد (${f1(+r.rec_reports + +r.rec_moves + +r.adjusted)})</h4>
  ${(X.receipts || []).length ? `<div class="scroll"><table class="whyt"><thead><tr><th>التاريخ</th><th>المكتوب في توريدات التقرير</th><th>اتعرف عليه بكلمة</th><th class="n">الكمية</th></tr></thead><tbody>${X.receipts.map(x => `<tr><td>${fmtD(x.d)}</td><td>${esc(x.txt)} <span class="mut">${esc(x.u || '')}</span></td><td><span class="tag">${esc(x.alias)}</span></td><td class="n">${f1(x.q)}</td></tr>`).join('')}</tbody></table></div><p class="mut" style="font-size:12px;margin:4px 0">⚠ راجع الوحدة: لو التقرير مكتوب فيه الكمية بوحدة غير ${u} (كجم بدل طن مثلاً) الرقم هيتحسب غلط.</p>` : '<p class="mut">مفيش توريدات في التقارير المعتمدة اتعرف عليها كـ' + esc(r.name) + ` من ${fmtD(X.start)}. الكلمات اللي بيدوّر بيها: ${(mat.aliases || []).map(a => `<span class="tag">${esc(a)}</span>`).join(' ')}</p>`}
  ${(X.before || []).length ? `<details><summary style="font-size:13px;color:var(--warn)">توريدات قبل بداية المتابعة – مش محسوبة (${X.before.length})</summary><table class="whyt"><tbody>${X.before.map(x => `<tr><td>${fmtD(x.d)}</td><td>${esc(x.txt)} <span class="mut">${esc(x.u || '')}</span></td><td class="n">${f1(x.q)}</td></tr>`).join('')}</tbody></table></details>` : ''}
  ${Object.keys(mv).length ? `<p style="margin:6px 0">أذون المخزن: ${Object.entries(mv).map(([k, v]) => `${MVK[k][0].split(' /')[0]} ${f1(v.q)} (${v.n} إذن)`).join(' · ')}</p>` : '<p class="mut" style="margin:6px 0">مفيش أذون مخزن مسجلة.</p>'}
  <h4>3. ${usedIssues ? 'المنصرف بالأذون' : 'الاستهلاك المحسوب'} (${f1(usedIssues ? r.issued : r.consumed_est)})</h4>
  ${usedIssues ? `<p>المنصرف مأخوذ من أذون الصرف (${f1(r.issued)}). الاستهلاك المحسوب للمقارنة: ${f1(r.consumed_est)}.</p>` : cons.length ? `<div class="scroll"><table class="whyt"><thead><tr><th>البند</th><th class="n">اتنفذ من ${fmtD(X.start)}</th><th class="n">× المعدل</th><th class="n">= استهلاك</th></tr></thead><tbody>${cons.map(i => `<tr><td><b>${esc(i.code)}</b> ${esc(i.name)}</td><td class="n">${f1(i.ex_new)} ${esc(i.unit)}</td><td class="n">${nf(i.rate, 3)}</td><td class="n"><b>${f1(i.cons)}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">مفيش كميات اتنفذت من تاريخ بداية المتابعة.</p>'}
  <div class="acts" style="margin-top:12px"><a class="btn" href="#p/${P.id}/log">سجل التقارير</a></div>`;
  document.body.append(dlg); dlg.showModal(); dlg.onclick = e => { if (e.target === dlg || e.target.closest('.dx') || e.target.closest('a')) { dlg.close(); dlg.remove(); } };
}
const UNITS = ['عدد', 'كجم', 'طن', 'شكارة', 'لفة', 'رول', 'م.ط', 'م2', 'م3', 'لتر', 'جالون', 'بستلة', 'علبة', 'كرتونة', 'طقم', 'لوح', 'طوبة', 'بالة', 'متر'];
const BLDS = () => [...new Set((S.P.items || []).map(i => i.building).filter(Boolean))].sort();
const phN = n => (S.P.phaseProg || []).find(x => +x.n === +n)?.name || '';
const plcTxt = x => { const it = x.item_id ? S.P.items.find(i => i.id === x.item_id) : null; return [x.phase_n ? x.phase_n + '. ' + esc(phN(x.phase_n)) : '', esc(x.building || it?.building || ''), it ? esc(it.code) : '', esc(x.location || '')].filter(Boolean).join(' · '); };
const matWhere = m => [m.phase_n ? esc(phN(m.phase_n)) : '', esc(m.building || ''), m.item_id ? esc(S.P.items.find(i => i.id === m.item_id)?.code || '') : ''].filter(Boolean).join(' · ');
function plcPane(rows, M) {
  const mm = id => M.find(m => m.id === id), key = r => { const it = r.item_id ? S.P.items.find(i => i.id === r.item_id) : null; return [r.building || it?.building || 'بدون مبنى', r.phase_n || it?.phase_n || 0]; };
  if (!rows.length) return '<div class="note">لسه مفيش صرف متسجل على أماكن تركيب. وانت بتسجل «صرف» اختار المرحلة والمبنى والعنصر.</div>';
  const G = new Map(); rows.forEach(r => { const [b, ph] = key(r), k = b + '|' + ph, sg = r.kind === 'return' ? -1 : 1; if (!G.has(k)) G.set(k, { b, ph, mats: new Map(), locs: new Set() }); const g = G.get(k); g.mats.set(r.material_id, (g.mats.get(r.material_id) || 0) + sg * +r.qty); r.location && g.locs.add(r.location); });
  const byB = new Map(); [...G.values()].forEach(g => { if (!byB.has(g.b)) byB.set(g.b, []); byB.get(g.b).push(g); });
  return [...byB.entries()].sort((a, b) => a[0].localeCompare(b[0], 'ar')).map(([b, gs]) => `<div class="plcB"><div class="plcH">🏢 <b>${esc(b)}</b></div>${gs.sort((x, y) => x.ph - y.ph).map(g => `<div class="plcP"><div class="mut" style="font-size:12.5px;margin-bottom:4px">${g.ph ? `<b>${g.ph}. ${esc(phN(g.ph))}</b>` : '<b>بدون مرحلة</b>'}${g.locs.size ? ' · ' + [...g.locs].slice(0, 4).map(esc).join('، ') : ''}</div><div class="plcM">${[...g.mats.entries()].filter(([, q]) => Math.abs(q) > 1e-9).map(([id, q]) => `<span class="plcChip"><span>${micon(mm(id)?.name || '')}</span>${esc(mm(id)?.name || '؟')} <b>${nf(q, 2)}</b> <small>${esc(mm(id)?.unit || '')}</small></span>`).join('')}</div></div>`).join('')}</div>`).join('');
}
function matDlg(m0, done) {
  const P = S.P, m = m0 || { unit: 'عدد', stocked: true, lead_days: 3, min_stock: 0 }, d = document.createElement('dialog'); d.className = 'adlg';
  const itemOpts = (ph, b, cur) => '<option value="">— بدون بند محدد —</option>' + P.items.filter(i => +i.qty > 0 && (!ph || String(i.phase_n) === String(ph)) && (!b || i.building === b)).map(i => `<option value="${esc(i.id)}"${i.id === cur ? ' selected' : ''}>${esc(i.code + ' ' + i.name.slice(0, 55) + (i.building ? ' – ' + i.building : ''))}</option>`).join('');
  d.innerHTML = `<form id="mdF"><div class="dh"><h3 style="margin:0">${m0 ? 'تعديل خامة' : 'خامة جديدة'}</h3><button type="button" class="dx">✕</button></div><div class="grid">
  <label class="wide">اسم الخامة<input name="name" required value="${esc(m.name || '')}" placeholder="مثلاً: كابل 3×4 مم، شكاير لاصق سيراميك"></label>
  <label class="wide">الوحدة<input name="unit" required list="unitL2" value="${esc(m.unit || '')}"><datalist id="unitL2">${uomList().map(u => `<option value="${u}">`).join('')}</datalist><div class="uchips">${uomList().slice(0, 12).map(u => `<button type="button" class="uchip${m.unit === u ? ' on' : ''}" data-u="${u}">${u}</button>`).join('')}</div></label>
  <div class="wide plcbox"><div class="tsub" style="margin:0 0 6px">📍 بتتركب فين؟ <small class="mut">(بيتملى تلقائي وقت الصرف، وتقدر تغيّره)</small></div><div class="grid" style="margin:0">
  <label>المرحلة<select name="ph"><option value="">—</option>${P.phaseProg.map(x => `<option value="${x.n}"${+m.phase_n === +x.n ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select></label>
  <label>المبنى<select name="bld"><option value="">—</option>${BLDS().map(b => `<option${m.building === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>
  <label class="wide">العنصر / البند<select name="item">${itemOpts(m.phase_n, m.building, m.item_id)}</select></label></div></div>
  <label>حد أدنى في المخزن<input name="min" type="number" step="any" value="${+m.min_stock || 0}"></label><label>مدة التوريد (يوم)<input name="lead" type="number" value="${m.lead_days ?? 3}"></label>
  <label class="wide">أسماء تانية في التقارير <small class="mut">(افصل بـ ،)</small><input name="al" value="${esc((m.aliases || []).join('، '))}"></label>
  <label class="wide" style="flex-direction:row;align-items:center;gap:8px"><input name="stk" type="checkbox" style="width:auto;min-height:0"${m.stocked !== false ? ' checked' : ''}> بتتخزن في المخزن (مش توريد مباشر على الشغل)</label>
  <label class="wide">ملاحظات<input name="note" value="${esc(m.note || '')}"></label></div><div class="acts"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('#mdF'), close = () => { d.close(); d.remove(); };
  const ref = () => { const cur = f.item.value; f.item.innerHTML = itemOpts(f.ph.value, f.bld.value, cur); };
  f.ph.onchange = ref; f.bld.onchange = ref; f.item.onchange = () => { const it = P.items.find(i => i.id === f.item.value); if (it) { f.ph.value = String(it.phase_n || ''); if (it.building) f.bld.value = it.building; } };
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) return close(); const u = e.target.closest('[data-u]'); if (u) { f.unit.value = u.dataset.u; d.querySelectorAll('.uchip').forEach(x => x.classList.toggle('on', x === u)); } };
  f.onsubmit = async e => { e.preventDefault(); const g = n => String(f[n].value || '').trim();
    const row = { name: g('name'), unit: g('unit'), phase_n: g('ph') ? +g('ph') : null, building: g('bld') || null, item_id: g('item') || null, min_stock: +g('min') || 0, lead_days: +g('lead') || 0, aliases: g('al').split(/[،,]/).map(x => x.trim()).filter(Boolean), stocked: f.stk.checked, note: g('note') || null };
    if (!m0) Object.assign(row, { project_id: P.id, sort: 1000 });
    const r = m0 ? await S.sb.from('materials').update(row).eq('id', m0.id).select('id').single() : await S.sb.from('materials').insert(row).select('id').single(); if (r.error) return toast(r.error.message); toast(m0 ? 'اتعدلت الخامة' : 'اتضافت الخامة'); close(); done && done(r.data.id); };
}
/* ---- store assistant: report supplies → engineer review matched with invoices ---- */
const autoMat = (M, t) => M.find(m => (m.aliases || []).some(a => a && normAr(t || '').includes(normAr(a))));
async function supSync(P, M, start, R0) {
  const have = new Set(R0.map(r => r.report_id + '|' + r.line_no)), add = [];
  P.reports.filter(r => r.status === 'approved' && r.report_date >= start).forEach(r => (r.body?.supply || []).forEach((x, k) => { const q = +x.got || +x.req || 0; if (!x.item || !(q > 0) || have.has(r.id + '|' + k)) return; const am = autoMat(M, x.item);
    add.push({ project_id: P.id, report_id: r.id, line_no: k, report_date: r.report_date, item_text: x.item, unit: x.unit || null, building: x.building || null, qty_report: q, supplier: x.supplier || null, auto_material_id: am?.id || null, material_id: am?.id || null }); }));
  if (!add.length) return R0; const { data, error } = await S.sb.from('supply_reviews').insert(add).select(); if (error) { toast(error.message); return R0; } return R0.concat(data || []);
}
const supFlags = (x, P, all) => { const f = [], rep = P.reports.find(r => r.id === x.report_id), ln = rep?.body?.supply?.[x.line_no] || {};
  if (!x.material_id) f.push(['bad', 'مش متربط بخامة – اختار الخامة']);
  if (+ln.req > 0 && +x.qty_report > +ln.req * 1.05) f.push(['warn', `المورّد (${nf(x.qty_report, 1)}) أكتر من المطلوب (${nf(ln.req, 1)})`]);
  if (all.some(y => y.id !== x.id && y.report_date === x.report_date && normAr(y.item_text || '') === normAr(x.item_text || '') && +y.qty_report === +x.qty_report)) f.push(['warn', 'احتمال تكرار – نفس الصنف والكمية في نفس اليوم']);
  if (x.supplier && !(P.vendors || []).some(v => normAr(v.name).includes(normAr(x.supplier)) || normAr(x.supplier).includes(normAr(v.name)))) f.push(['info', 'المورد مش في سجل الموردين']);
  if (!x.invoice_no) f.push(['wait', 'لسه مفيش فاتورة']);
  else if (x.qty_invoice != null && Math.abs(+x.qty_invoice - +x.qty_report) > 1e-6) f.push(['bad', `فرق بين الفاتورة (${nf(x.qty_invoice, 2)}) والتقرير (${nf(x.qty_report, 2)})`]);
  else f.push(['ok', 'مطابق للفاتورة']);
  return f; };
async function supApprove(x, status) {
  const fin = status === 'rejected' ? 0 : +(x.qty_invoice ?? x.qty_report), mv = [], note = `مراجعة توريد ${fmtD(x.report_date)}${x.invoice_no ? ' – فاتورة ' + x.invoice_no : ''}${status === 'rejected' ? ' – لم يصل' : ''}`, base = { project_id: x.project_id, move_date: x.report_date, review_id: x.id, supplier: x.supplier, note };
  if (x.auto_material_id) { if (x.material_id === x.auto_material_id) { const d = fin - +x.qty_report; if (Math.abs(d) > 1e-9) mv.push({ ...base, material_id: x.auto_material_id, kind: 'adjust', qty: d }); }
    else { mv.push({ ...base, material_id: x.auto_material_id, kind: 'adjust', qty: -x.qty_report }); if (x.material_id && fin > 0) mv.push({ ...base, material_id: x.material_id, kind: 'receipt', qty: fin }); } }
  else if (x.material_id && fin > 0) mv.push({ ...base, material_id: x.material_id, kind: 'receipt', qty: fin });
  if (status === 'approved' && !x.material_id) return 'اختار الخامة الأول';
  await S.sb.from('stock_moves').delete().eq('review_id', x.id);
  if (mv.length) { const { error } = await S.sb.from('stock_moves').insert(mv); if (error) return error.message; }
  const { error } = await S.sb.from('supply_reviews').update({ status }).eq('id', x.id); return error?.message || null; }
async function supPane(P, M, start) {
  const F = (S.supF ||= { s: 'pending' }), eng = can('editBoq', P.id), edt = can('storeMove', P.id), up = canUp(P.id, 'other');
  let { data: R0, error } = await S.sb.from('supply_reviews').select('*').eq('project_id', P.id).order('report_date', { ascending: false }); if (error) return `<div class="note">${esc(error.message)}</div>`;
  R0 = edt ? await supSync(P, M, start, R0 || []) : R0 || []; S.supR = R0;
  const fl = R0.map(x => [x, supFlags(x, P, R0)]), pend = fl.filter(([x]) => x.status === 'pending'), noInv = pend.filter(([x]) => !x.invoice_no).length, diff = pend.filter(([, f]) => f.some(z => z[0] === 'bad')).length, ready = pend.filter(([x, f]) => x.invoice_no && x.material_id && !f.some(z => z[0] === 'bad'));
  const L = fl.filter(([x]) => !F.s || x.status === F.s), mo = sel => '<option value="">— اختار الخامة —</option>' + M.map(m => `<option value="${m.id}"${m.id === sel ? ' selected' : ''}>${esc(m.name)} (${esc(m.unit)})</option>`).join('');
  const SL = { pending: ['⏳', 'مستني المراجعة'], approved: ['✅', 'معتمد'], rejected: ['⛔', 'مرفوض – لم يصل'] };
  const row = ([x, f]) => { const lk = x.status !== 'pending', m = M.find(z => z.id === x.material_id);
    return `<div class="supr s-${x.status}" data-sr="${x.id}"><div class="suph"><div style="flex:1;min-width:0"><b>${esc(x.item_text)}</b> <span class="supq">${nf(x.qty_report, 2)} ${esc(x.unit || m?.unit || '')}</span><div class="mut" style="font-size:12px">📅 ${fmtD(x.report_date)}${x.building ? ' · 🏢 ' + esc(x.building) : ''}${x.supplier ? ' · 🚚 ' + esc(x.supplier) : ''}</div></div><span class="supst">${SL[x.status][0]} ${SL[x.status][1]}</span></div>
      <div class="supai">🤖 ${f.map(([k, t]) => `<span class="sf f-${k}">${t}</span>`).join('')}</div>
      ${lk ? `<div class="mut" style="font-size:12.5px">الخامة: <b>${esc(m?.name || '—')}</b>${x.invoice_no ? ` · فاتورة <b>${esc(x.invoice_no)}</b>` : ''}${x.qty_invoice != null ? ` · كمية الفاتورة ${nf(x.qty_invoice, 2)}` : ''}${x.invoice_amount ? ` · ${money(x.invoice_amount)}` : ''}${x.doc_id ? ` · <a href="#" data-sdoc="${x.doc_id}">📎 الفاتورة</a>` : ''}${x.note ? ' · ' + esc(x.note) : ''}</div>${eng ? `<div class="acts" style="margin:6px 0 0"><button type="button" class="xs" data-sreopen="${x.id}">↩ رجوع للمراجعة</button></div>` : ''}`
      : `<div class="supgrid"><label>الخامة<select data-f="material_id"${edt ? '' : ' disabled'}>${mo(x.material_id)}</select></label><label>رقم الفاتورة<input data-f="invoice_no" value="${esc(x.invoice_no || '')}"${edt ? '' : ' disabled'}></label><label>كمية الفاتورة<input data-f="qty_invoice" type="number" step="any" placeholder="${nf(x.qty_report, 2)}" value="${x.qty_invoice ?? ''}"${edt ? '' : ' disabled'}></label><label>قيمة الفاتورة<input data-f="invoice_amount" type="number" step="any" value="${x.invoice_amount ?? ''}"${edt ? '' : ' disabled'}></label><label>تاريخ الفاتورة<input data-f="invoice_date" type="date" value="${x.invoice_date || ''}"${edt ? '' : ' disabled'}></label>${up ? `<label>صورة / PDF الفاتورة${x.doc_id ? ` <a href="#" data-sdoc="${x.doc_id}">📎 مرفوعة</a>` : ''}<input data-f="file" type="file" accept="image/*,application/pdf"></label>` : ''}<label class="wide">ملاحظة<input data-f="note" value="${esc(x.note || '')}"${edt ? '' : ' disabled'}></label></div>
        <div class="acts" style="margin:6px 0 0">${edt ? `<button type="button" class="xs" data-ssave="${x.id}">💾 حفظ بيانات الفاتورة</button>` : ''}${eng ? `<button type="button" class="xs ok" data-sok="${x.id}">✓ اعتماد</button><button type="button" class="xs danger" data-srej="${x.id}">✗ لم يصل</button>` : '<span class="mut" style="font-size:12px">الاعتماد للمهندس</span>'}</div>`}</div>`; };
  return `<div class="card supbox"><div class="suphead"><div><h4 style="margin:0">🤖 مساعد التوريدات</h4><p class="mut" style="margin:2px 0 0;font-size:13px">بيسحب التوريدات من التقارير المعتمدة تلقائي، يربطها بالخامة، ويطلّع الملاحظات (فرق كمية، تكرار، مورد مش متسجل، فاتورة ناقصة). أمين المخزن يكمّل بيانات الفاتورة، والمهندس يعتمد. الفرق بين الفاتورة والتقرير بيتسوّى في الرصيد تلقائي.</p></div>${eng && ready.length ? `<button type="button" class="p" id="supAll">✓ اعتماد كل المطابق (${ready.length})</button>` : ''}</div>
    <div class="kpis"><div class="kpi k-warn"><b>${pend.length}</b><span>مستني المراجعة</span></div><div class="kpi"><b>${noInv}</b><span>من غير فاتورة</span></div><div class="kpi k-bad"><b>${diff}</b><span>فيه فروق / ناقص خامة</span></div><div class="kpi k-ok"><b>${R0.filter(x => x.status === 'approved').length}</b><span>اتعتمد</span></div></div>
    <div class="seg" style="margin-bottom:8px">${[['pending', 'مستني'], ['approved', 'معتمد'], ['rejected', 'مرفوض'], ['', 'الكل']].map(([k, l]) => `<button type="button" data-sfs="${k}" class="${F.s === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${L.length ? L.map(row).join('') : '<p class="mut">مفيش توريدات هنا.</p>'}</div>`;
}
function bindSup(re) {
  const box = document.querySelector('.supbox'); if (!box) return; const P = S.P, get = id => (S.supR || []).find(x => x.id === id);
  const read = el => { const o = {}; el.querySelectorAll('[data-f]').forEach(i => { if (i.type === 'file') return; const v = i.value.trim(); o[i.dataset.f] = i.type === 'number' ? (v === '' ? null : +v) : v || null; }); return o; };
  const save = async (id, extra = {}) => { const el = box.querySelector(`[data-sr="${id}"]`), o = { ...read(el), ...extra }, fi = el.querySelector('[data-f="file"]'), x = get(id);
    if (fi?.files[0]) { const m = { kind: 'other', title: `فاتورة ${o.invoice_no || ''} – ${x.supplier || ''} – ${x.item_text}`.trim(), doc_date: o.invoice_date || x.report_date, supplier: x.supplier, amount: o.invoice_amount }; await uploadDocs([fi.files[0]], m); if (m.ids?.[0]) o.doc_id = m.ids[0]; }
    const { error } = await S.sb.from('supply_reviews').update(o).eq('id', id); if (error) { toast(error.message); return null; } return { ...x, ...o }; };
  box.onclick = async e => { const b = e.target.closest('button,[data-sdoc]'); if (!b) return;
    if (b.dataset.sfs !== undefined) { S.supF.s = b.dataset.sfs; return re(); }
    if (b.dataset.sdoc) { e.preventDefault(); const { data: d } = await S.sb.from('documents').select('path').eq('id', b.dataset.sdoc).single(); if (!d) return; const { data } = await S.sb.storage.from('docs').createSignedUrl(d.path, 600); if (data) window.open(data.signedUrl, '_blank'); return; }
    if (b.dataset.ssave) { b.disabled = true; if (await save(b.dataset.ssave)) { toast('اتحفظت بيانات الفاتورة'); re(); } else b.disabled = false; return; }
    if (b.dataset.sok || b.dataset.srej) { b.disabled = true; const id = b.dataset.sok || b.dataset.srej, x = await save(id); if (!x) return; const er = await supApprove(x, b.dataset.sok ? 'approved' : 'rejected'); if (er) { b.disabled = false; return toast(er); } toast(b.dataset.sok ? 'اتعتمد التوريد' : 'اتسجل إنه لم يصل واتشال من الرصيد'); return re(); }
    if (b.dataset.sreopen) { await S.sb.from('stock_moves').delete().eq('review_id', b.dataset.sreopen); const { error } = await S.sb.from('supply_reviews').update({ status: 'pending' }).eq('id', b.dataset.sreopen); if (error) return toast(error.message); return re(); }
    if (b.id === 'supAll') { b.disabled = true; let n = 0; for (const x of (S.supR || []).filter(x => x.status === 'pending' && x.invoice_no && x.material_id && !supFlags(x, P, S.supR).some(z => z[0] === 'bad'))) { if (!(await supApprove(x, 'approved'))) n++; } toast(`اتعتمد ${n} توريد`); return re(); } };
}
/* ---- store: Excel template/import & exports ---- */
/* ---- وحدات القياس (جدول uom مشترك لكل المشاريع) ---- */
const uomList = () => (S.UOM && S.UOM.length ? S.UOM.map(u => u.name) : UNITS);
async function loadUom(force) { if (S.UOM && !force) return S.UOM; const { data } = await S.sb.from('uom').select('*').order('sort').order('name'); S.UOM = data || []; return S.UOM; }
async function addUom(name) { name = String(name || '').trim().replace(/\s+/g, ' '); if (!name) return null; if (uomList().some(u => normAr(u) === normAr(name))) return uomList().find(u => normAr(u) === normAr(name));
  const { error } = await S.sb.from('uom').insert({ name, sort: 300 }); if (error && !/duplicate/i.test(error.message)) { toast(error.message); return null; } await loadUom(true); return name; }
function uomDlg(done) {
  const d = document.createElement('dialog'); d.className = 'adlg';
  const draw = () => { d.innerHTML = `<div class="dh"><h3 style="margin:0">📏 وحدات القياس</h3><button type="button" class="dx">✕</button></div><p class="mut" style="margin:4px 0 10px;font-size:13px">القائمة دي مشتركة لكل المشاريع، وبتظهر في إدخال الخامات ونموذج الإكسل.</p>
    <div class="uomgrid">${(S.UOM || []).map(u => `<span class="uomc">${esc(u.name)}${u.created_by && u.created_by === S.user?.id ? `<button type="button" data-ud="${u.id}" title="حذف">✕</button>` : ''}</span>`).join('')}</div>
    <form id="uF" class="acts" style="margin-top:12px"><input name="n" required placeholder="وحدة جديدة… مثلاً: بكرة، شيكارة 25 كجم، م.ط مزدوج" style="flex:1;min-width:180px"><button class="p">+ إضافة</button></form>`;
    d.querySelector('#uF').onsubmit = async e => { e.preventDefault(); const v = await addUom(e.target.n.value); if (v) { toast(`اتضافت «${v}»`); draw(); done && done(v); } }; };
  draw(); document.body.append(d); d.showModal();
  d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); return; } const b = e.target.closest('[data-ud]'); if (b) { const u = S.UOM.find(x => String(x.id) === b.dataset.ud); if (!confirm(`حذف وحدة «${u.name}»؟`)) return; const { error } = await S.sb.from('uom').delete().eq('id', u.id); if (error) return toast(error.message); await loadUom(true); draw(); done && done(); } };
}
/* ---- إدخال الخامات: شاشة منظمة + نموذج إكسل + رفع بمعاينة ---- */
const arDig = s => String(s ?? '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, '');
const numOr = (v, d) => { const s = arDig(v).trim(); if (s === '') return d; const n = +s; return isFinite(n) ? n : d; };
const loadScript = src => new Promise((ok, er) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => er(new Error('مش قادر أحمّل ' + src)); document.head.append(s); });
async function matTemplate(M) {
  const P = S.P; toast('بيجهز النموذج…');
  try { if (!window.ExcelJS) await loadScript('./vendor/exceljs.min.js'); const { buildMatTemplate } = await import('./mattpl.js'); await loadUom();
    const items = P.items.filter(i => +i.qty > 0 || +i.est_qty > 0).map(i => ({ code: i.code, name: (i.group_name ? i.group_name + ' – ' : '') + i.name.slice(0, 90), building: i.building, phase_n: i.phase_n }));
    const mats = (M || []).map(m => ({ ...m, item_code: m.item_id ? P.items.find(i => i.id === m.item_id)?.code : null }));
    const wb = await buildMatTemplate(window.ExcelJS, { project: P.proj?.name || P.id, units: uomList(), phases: P.phaseProg.map(x => ({ n: x.n, name: x.name })), blds: BLDS(), items, mats, blank: 200 });
    const buf = await wb.xlsx.writeBuffer(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = `نموذج خامات المخزن – ${P.proj?.name || P.id}.xlsx`; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
  } catch (e) { toast('حصلت مشكلة في تجهيز النموذج: ' + e.message); }
}
function matParseRows(A, M) {
  const P = S.P, T = v => arDig(v ?? '').trim(), hi = A.findIndex(r => r.some(c => /اسم الخامة/.test(T(c)))); if (hi < 0) return { err: 'الملف مش على النموذج – مش لاقي عمود «اسم الخامة». نزّل النموذج واملاه.' };
  const H = A[hi].map(c => T(c).replace(/\*/g, '').trim()), col = (...ks) => H.findIndex(h => ks.some(k => h.startsWith(k)));
  const ix = { n: col('اسم الخامة'), u: col('الوحدة'), ph: col('المرحلة', 'رقم المرحلة'), b: col('المبنى'), it: col('البند', 'كود البند'), mn: col('حد أدنى'), ld: col('مدة التوريد'), st: col('بتتخزن'), al: col('أسماء تانية'), nt: col('ملاحظات') };
  const U = uomList(), B = BLDS(), out = [], seen = new Set();
  A.slice(hi + 1).forEach((r, k) => { const name = T(r[ix.n]).replace(/\s+/g, ' '); if (!name || /^مثال/.test(name)) return; const e = [], w = [];
    let unit = T(r[ix.u]); const uu = U.find(x => normAr(x) === normAr(unit)); if (!unit) e.push('الوحدة فاضية'); else if (uu) unit = uu; else w.push(`وحدة جديدة «${unit}» هتتضاف`);
    const code = ix.it >= 0 ? T(r[ix.it]).split(/\s+[–-]\s+/)[0].trim() : '', it = code ? P.items.find(i => i.code === code || i.id === code) : null; if (code && !it) e.push(`كود البند ${code} مش موجود`);
    const phT = ix.ph >= 0 ? T(r[ix.ph]) : '', phM = phT.match(/^(\d+)/), ph = phM ? +phM[1] : phT ? P.phaseProg.find(x => normAr(x.name) === normAr(phT))?.n : null; if (phT && (!ph || !P.phaseProg.some(x => +x.n === +ph))) e.push(`المرحلة «${phT}» مش موجودة في المشروع`);
    let bld = ix.b >= 0 ? T(r[ix.b]) : ''; if (bld) { const bb = B.find(x => normAr(x) === normAr(bld)); if (bb) bld = bb; else w.push(`المبنى «${bld}» مش في المقايسة`); }
    if (it && bld && it.building && normAr(it.building) !== normAr(bld)) w.push(`البند ${it.code} تبع «${it.building}» مش «${bld}»`);
    const key = normAr(name); if (seen.has(key)) e.push('الاسم متكرر في الملف'); seen.add(key);
    const row = { name, unit, phase_n: ph || it?.phase_n || null, building: bld || it?.building || null, item_id: it?.id || null, min_stock: Math.max(0, numOr(r[ix.mn], 0)), lead_days: Math.round(Math.max(0, numOr(r[ix.ld], 3))), stocked: !/^(لا|no|n|0|false)$/i.test(T(r[ix.st])), aliases: ix.al >= 0 ? T(r[ix.al]).split(/[،,;\n]/).map(x => x.trim()).filter(Boolean) : [], note: ix.nt >= 0 ? T(r[ix.nt]) || null : null };
    const ex = M.find(m => normAr(m.name) === key), same = ex && ['unit', 'phase_n', 'building', 'item_id', 'note'].every(f => (ex[f] ?? null) == (row[f] ?? null)) && +ex.min_stock === row.min_stock && +(ex.lead_days ?? 3) === row.lead_days && (ex.stocked !== false) === row.stocked && (ex.aliases || []).join('،') === row.aliases.join('،');
    out.push({ line: hi + k + 2, row, ex, st: e.length ? 'err' : !ex ? 'new' : same ? 'same' : 'upd', e, w }); });
  return { rows: out };
}
async function matImport(file, M, re) {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش – حدّث الصفحة'); let wb; try { wb = XLSX.read(await file.arrayBuffer()); } catch (e) { return toast('مش قادر أقرا الملف: ' + e.message); }
  await loadUom(); const sn = wb.SheetNames.find(n => /الخامات/.test(n)) || wb.SheetNames[0], A = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '', raw: false });
  const { rows, err } = matParseRows(A, M); if (err) return toast(err); if (!rows.length) return toast('مفيش خامات متسجلة في الملف');
  const cnt = k => rows.filter(r => r.st === k).length, newU = [...new Set(rows.filter(r => r.st !== 'err' && !uomList().some(u => normAr(u) === normAr(r.row.unit))).map(r => r.row.unit))];
  const SL = { new: ['ok', 'جديدة'], upd: ['warn', 'تحديث'], same: ['mut', 'زي ما هي'], err: ['bad', 'فيها مشكلة'] }, d = document.createElement('dialog'); d.className = 'adlg wide';
  d.innerHTML = `<div class="dh"><h3 style="margin:0">معاينة ملف الخامات</h3><button type="button" class="dx">✕</button></div>
    <div class="kpis" style="margin:10px 0"><div class="kpi k-ok"><b>${cnt('new')}</b><span>خامة جديدة</span></div><div class="kpi k-warn"><b>${cnt('upd')}</b><span>هتتحدث</span></div><div class="kpi"><b>${cnt('same')}</b><span>من غير تغيير</span></div><div class="kpi k-bad"><b>${cnt('err')}</b><span>فيها مشكلة (مش هتتسجل)</span></div></div>
    ${newU.length ? `<div class="note" style="margin-bottom:8px">📏 وحدات جديدة هتتضاف لقائمة الوحدات: <b>${newU.map(esc).join('، ')}</b></div>` : ''}
    <div class="scroll" style="max-height:52vh"><table class="stack"><thead><tr><th>سطر</th><th>الخامة</th><th>الوحدة</th><th>المكان</th><th>حد أدنى</th><th>الحالة</th></tr></thead><tbody>${rows.map(x => `<tr class="mi-${x.st}"><td data-l="سطر">${x.line}</td><td data-l="الخامة"><b>${esc(x.row.name)}</b>${x.row.aliases.length ? `<div class="mut" style="font-size:11.5px">${esc(x.row.aliases.join('، '))}</div>` : ''}</td><td data-l="الوحدة">${esc(x.row.unit)}</td><td data-l="المكان" style="font-size:12.5px">${[x.row.phase_n ? x.row.phase_n + '. ' + esc(phN(x.row.phase_n)) : '', esc(x.row.building || ''), x.row.item_id ? esc(S.P.items.find(i => i.id === x.row.item_id)?.code || '') : ''].filter(Boolean).join(' · ') || '—'}</td><td data-l="حد أدنى">${nf(x.row.min_stock)}</td><td data-l="الحالة"><span class="pill p-${SL[x.st][0]}">${SL[x.st][1]}</span>${[...x.e, ...x.w].map(t => `<div style="font-size:11.5px;color:${x.e.includes(t) ? 'var(--bad)' : 'var(--warn)'}">${esc(t)}</div>`).join('')}</td></tr>`).join('')}</tbody></table></div>
    <div class="acts"><button type="button" class="p" id="miGo"${cnt('new') + cnt('upd') ? '' : ' disabled'}>حفظ ${cnt('new') + cnt('upd')} خامة</button><button type="button" class="dx">إلغاء</button></div>`;
  document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  d.querySelector('#miGo').onclick = async e => { e.target.disabled = true; e.target.textContent = 'جاري الحفظ…';
    for (const u of newU) await addUom(u);
    const ups = rows.filter(r => r.st === 'upd'), ins = rows.filter(r => r.st === 'new').map((r, k) => ({ ...r.row, project_id: S.P.id, sort: 1000 + k }));
    for (const u of ups) { const { error } = await S.sb.from('materials').update(u.row).eq('id', u.ex.id); if (error) { e.target.disabled = false; return toast(error.message); } }
    if (ins.length) { const { error } = await S.sb.from('materials').insert(ins); if (error) { e.target.disabled = false; return toast(error.message); } }
    d.close(); d.remove(); toast(`اتسجل ${ins.length} خامة جديدة واتحدث ${ups.length}`); re(); };
}
const matsUOpt = v => { const U = uomList(); return (v && !U.includes(v) ? `<option selected>${esc(v)}</option>` : v ? '' : '<option value="">— اختار —</option>') + U.map(u => `<option${u === v ? ' selected' : ''}>${esc(u)}</option>`).join('') + '<option value="__new">➕ وحدة جديدة…</option>'; };
const matsPhOpt = v => '<option value="">—</option>' + S.P.phaseProg.map(x => `<option value="${x.n}"${+v === +x.n ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('');
const matsBOpt = v => '<option value="">—</option>' + BLDS().map(b => `<option${v === b ? ' selected' : ''}>${esc(b)}</option>`).join('');
const matsIOpt = (ph, b, v) => '<option value="">—</option>' + S.P.items.filter(i => (+i.qty > 0 || i.id === v) && (!ph || +i.phase_n === +ph) && (!b || !i.building || i.building === b)).map(i => `<option value="${esc(i.id)}"${i.id === v ? ' selected' : ''}>${esc(i.code + ' · ' + i.name.slice(0, 45))}</option>`).join('');
const matsRow = (m, isNew) => `<tr data-mr="${isNew ? 'new' : m.id}"${isNew ? ' class="mnew"' : ''}>
    <td data-l="الخامة"><input data-f="name" value="${esc(m.name || '')}" placeholder="اسم الخامة"></td>
    <td data-l="الوحدة"><select data-f="unit">${matsUOpt(m.unit)}</select></td>
    <td data-l="المرحلة"><select data-f="phase_n">${matsPhOpt(m.phase_n)}</select></td>
    <td data-l="المبنى"><select data-f="building">${matsBOpt(m.building)}</select></td>
    <td data-l="البند"><select data-f="item_id">${matsIOpt(m.phase_n, m.building, m.item_id)}</select></td>
    <td data-l="حد أدنى"><input data-f="min_stock" type="number" step="any" min="0" value="${+m.min_stock || 0}" class="nn"></td>
    <td data-l="توريد (يوم)"><input data-f="lead_days" type="number" min="0" value="${m.lead_days ?? 3}" class="nn"></td>
    <td data-l="بتتخزن"><input data-f="stocked" type="checkbox"${m.stocked !== false ? ' checked' : ''}></td>
    <td data-l="أسماء في التقارير"><input data-f="aliases" value="${esc((m.aliases || []).join('، '))}" placeholder="افصل بـ ،"></td>
    <td data-l="ملاحظات"><input data-f="note" value="${esc(m.note || '')}"></td>
    <td>${isNew ? '<button type="button" class="xs" data-mdel title="شيل السطر">✕</button>' : ''}</td></tr>`;
function matsPane(M) {
  const E = S.matEd ||= { q: '', f: '' };
  const L = M.filter(m => (!E.q || normAr(m.name + ' ' + (m.aliases || []).join(' ')).includes(normAr(E.q))) && (!E.f || (E.f === 'st' ? m.stocked !== false : m.stocked === false)));
  return `<div class="card"><div class="mtool"><input id="meQ" type="search" placeholder="🔍 دوّر على خامة…" value="${esc(E.q)}"><div class="seg" style="margin:0">${[['', 'الكل'], ['st', 'بتتخزن'], ['dir', 'توريد مباشر']].map(([k, l]) => `<button type="button" data-mef="${k}" class="${E.f === k ? 'on' : ''}">${l}</button>`).join('')}</div><span style="flex:1"></span>
    <button type="button" id="meAdd" class="p">+ خامة جديدة</button><button type="button" id="meUom">📏 وحدات القياس</button><button type="button" id="meTpl">⬇️ نموذج إكسل</button><label class="btn" style="margin:0">⬆️ رفع إكسل<input type="file" id="meFile" accept=".xlsx,.xls" hidden></label></div>
    <p class="mut" style="font-size:12.5px;margin:8px 0">عدّل في الجدول مباشرة واضغط «حفظ». نموذج الإكسل بينزل فيه الخامات الحالية وسطور فاضية بقوائم اختيار، ولما ترفعه بتشوف معاينة قبل الحفظ. عندك ${M.length} خامة.</p>
    <div class="scroll"><table class="stack medt2"><thead><tr><th style="min-width:180px">الخامة *</th><th>الوحدة *</th><th>المرحلة</th><th>المبنى</th><th style="min-width:170px">البند</th><th>حد أدنى</th><th>توريد (يوم)</th><th>بتتخزن</th><th style="min-width:160px">أسماء في التقارير</th><th>ملاحظات</th><th></th></tr></thead><tbody id="meBody">${L.map(m => matsRow(m)).join('')}</tbody></table></div>
    ${L.length ? '' : '<p class="mut">مفيش خامات بالبحث ده.</p>'}
    <div class="acts mbar2"><span class="mut" id="meDirty"></span><span style="flex:1"></span><button type="button" id="meSave" class="p" disabled>💾 حفظ التعديلات</button></div></div>`;
}
function bindMats(M, re) {
  const box = $('#meBody'); if (!box) return; const E = S.matEd, P = S.P, dirty = new Set();
  const mark = tr => { dirty.add(tr); tr.classList.add('mdirty'); const n = dirty.size; $('#meDirty').textContent = n ? `${n} سطر متعدل لسه مااتحفظش` : ''; $('#meSave').disabled = !n; };
  $('#meQ').oninput = e => { clearTimeout(bindMats.t); bindMats.t = setTimeout(() => { E.q = e.target.value; re(); }, 350); };
  document.querySelectorAll('[data-mef]').forEach(b => b.onclick = () => { E.f = b.dataset.mef; re(); });
  $('#meUom').onclick = () => uomDlg(() => re());
  $('#meTpl').onclick = () => matTemplate(M);
  $('#meFile').onchange = e => e.target.files[0] && matImport(e.target.files[0], M, re);
  $('#meAdd').onclick = () => { const html = matsRow({ unit: '', stocked: true, lead_days: 3, min_stock: 0 }, true), t = document.createElement('tbody'); t.innerHTML = html; const tr = t.firstElementChild; box.prepend(tr); mark(tr); tr.querySelector('[data-f="name"]').focus(); };
  box.addEventListener('input', e => { const tr = e.target.closest('tr'); tr && mark(tr); });
  box.addEventListener('change', async e => { const tr = e.target.closest('tr'); if (!tr) return; mark(tr); const f = e.target.dataset.f;
    if (f === 'unit' && e.target.value === '__new') { const v = prompt('اسم وحدة القياس الجديدة (مثلاً: بكرة، شيكارة 25 كجم):'); const nv = v ? await addUom(v) : null; const sel = e.target;
      document.querySelectorAll('#meBody select[data-f="unit"]').forEach(s => { const cur = s === sel ? (nv || '') : s.value; s.innerHTML = matsUOpt(cur); }); if (nv) toast(`اتضافت «${nv}»`); }
    if (f === 'phase_n' || f === 'building') { const it = tr.querySelector('[data-f="item_id"]'), cur = it.value; it.innerHTML = matsIOpt(tr.querySelector('[data-f="phase_n"]').value, tr.querySelector('[data-f="building"]').value, cur); }
    if (f === 'item_id') { const i = P.items.find(x => x.id === e.target.value); if (i) { tr.querySelector('[data-f="phase_n"]').value = String(i.phase_n || ''); if (i.building) tr.querySelector('[data-f="building"]').value = i.building; } } });
  box.addEventListener('click', e => { const b = e.target.closest('[data-mdel]'); if (b) { const tr = b.closest('tr'); dirty.delete(tr); tr.remove(); const n = [...dirty].filter(x => x.isConnected).length; $('#meDirty').textContent = n ? `${n} سطر متعدل لسه مااتحفظش` : ''; $('#meSave').disabled = !n; } });
  $('#meSave').onclick = async () => { const btn = $('#meSave'), rows = [...dirty].filter(tr => tr.isConnected && tr.dataset.mr), errs = [], ups = [], ins = [];
    const names = new Map(M.map(m => [normAr(m.name), m.id]));
    rows.forEach((tr, k) => { const g = f => tr.querySelector(`[data-f="${f}"]`); const name = g('name').value.trim().replace(/\s+/g, ' '), unit = g('unit').value === '__new' ? '' : g('unit').value;
      tr.classList.remove('merr'); if (!name || !unit) { errs.push(name || 'سطر من غير اسم'); tr.classList.add('merr'); return; }
      const dupe = names.get(normAr(name)); if (dupe && dupe !== tr.dataset.mr) { errs.push(`«${name}» موجودة قبل كده`); tr.classList.add('merr'); return; } names.set(normAr(name), tr.dataset.mr === 'new' ? 'new' + k : tr.dataset.mr);
      const v = { name, unit, phase_n: g('phase_n').value ? +g('phase_n').value : null, building: g('building').value || null, item_id: g('item_id').value || null, min_stock: Math.max(0, numOr(g('min_stock').value, 0)), lead_days: Math.round(Math.max(0, numOr(g('lead_days').value, 3))), stocked: g('stocked').checked, aliases: g('aliases').value.split(/[،,]/).map(x => x.trim()).filter(Boolean), note: g('note').value.trim() || null };
      tr.dataset.mr === 'new' ? ins.push({ ...v, project_id: P.id, sort: 1000 + k }) : ups.push([tr.dataset.mr, v]); });
    if (errs.length) return toast('راجع السطور المعلّمة بالأحمر: ' + errs.slice(0, 3).join('، '));
    btn.disabled = true; btn.textContent = 'جاري الحفظ…';
    for (const [id, v] of ups) { const { error } = await S.sb.from('materials').update(v).eq('id', id); if (error) { btn.disabled = false; btn.textContent = '💾 حفظ التعديلات'; return toast(error.message); } }
    if (ins.length) { const { error } = await S.sb.from('materials').insert(ins); if (error) { btn.disabled = false; btn.textContent = '💾 حفظ التعديلات'; return toast(error.message); } }
    toast(`اتحفظ: ${ins.length} جديدة و${ups.length} متعدلة`); re(); };
}
async function storeData(P, info, M) {
  const [mv, sr] = await Promise.all([S.sb.from('stock_moves').select('*').eq('project_id', P.id).order('move_date', { ascending: false }).order('id', { ascending: false }), S.sb.from('supply_reviews').select('*').eq('project_id', P.id).order('report_date', { ascending: false })]);
  const mm = id => M.find(m => m.id === id), plain = x => plcTxt(x).replace(/&[^;]+;/g, ' '), bal = info.filter(x => x.stocked || +x.r.rec_reports).map(x => ({ 'الخامة': x.r.name, 'الوحدة': x.r.unit, 'الوارد': +(+x.r.rec_reports + +x.r.rec_moves + +x.r.adjusted).toFixed(2), 'المنصرف / الاستهلاك': +(+x.r.issued > 0 ? +x.r.issued : +x.r.consumed_est).toFixed(2), 'الرصيد': +x.b.toFixed(2), 'المطلوب للجاري': +(+x.r.needed).toFixed(2), 'الناقص': +(+x.r.shortage).toFixed(2), 'الحالة': x.stt[1] }));
  const moves = (mv.data || []).map(x => ({ 'التاريخ': x.move_date, 'الحركة': MVK[x.kind][0].split(' /')[0], 'الخامة': mm(x.material_id)?.name || '', 'الكمية': +x.qty, 'الوحدة': mm(x.material_id)?.unit || '', 'مكان التركيب': plain(x), 'المورد': x.supplier || '', 'ملاحظات': x.note || '' }));
  const G = new Map(); (mv.data || []).filter(x => x.kind === 'issue' || x.kind === 'return').forEach(x => { const it = x.item_id ? P.items.find(i => i.id === x.item_id) : null, b = x.building || it?.building || 'بدون مبنى', ph = x.phase_n || it?.phase_n || 0, k = b + '|' + ph + '|' + x.material_id; G.set(k, { 'المبنى': b, 'المرحلة': ph ? ph + '. ' + phN(ph) : '—', 'الخامة': mm(x.material_id)?.name || '', 'الكمية المنصرفة': +(((G.get(k) || {})['الكمية المنصرفة'] || 0) + (x.kind === 'return' ? -1 : 1) * +x.qty).toFixed(3), 'الوحدة': mm(x.material_id)?.unit || '' }); });
  const SL = { pending: 'مستني المراجعة', approved: 'معتمد', rejected: 'لم يصل' }, revs = (sr.data || []).map(x => ({ 'تاريخ التقرير': x.report_date, 'الصنف في التقرير': x.item_text, 'الكمية في التقرير': +x.qty_report, 'الوحدة': x.unit || '', 'المبنى': x.building || '', 'المورد': x.supplier || '', 'الخامة': mm(x.material_id)?.name || '', 'رقم الفاتورة': x.invoice_no || '', 'كمية الفاتورة': x.qty_invoice ?? '', 'قيمة الفاتورة': x.invoice_amount ?? '', 'الحالة': SL[x.status] }));
  return { bal, moves, plc: [...G.values()].sort((a, b) => a['المبنى'].localeCompare(b['المبنى'], 'ar')), revs };
}
async function storeExcel(P, info, M) {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش'); toast('بيجهز الملف…'); const D = await storeData(P, info, M), wb = XLSX.utils.book_new();
  [['الأرصدة', D.bal], ['الحركات', D.moves], ['الصرف على الأماكن', D.plc], ['مراجعة التوريدات', D.revs]].forEach(([n, rows]) => { const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ '': 'مفيش بيانات' }]); ws['!views'] = [{ RTL: true }]; ws['!cols'] = Object.keys(rows[0] || { a: 1 }).map(k => ({ wch: Math.max(12, k.length + 4, ...rows.slice(0, 200).map(r => String(r[k] ?? '').length + 2)) > 45 ? 45 : Math.max(12, k.length + 4, ...rows.slice(0, 200).map(r => String(r[k] ?? '').length + 2)) })); XLSX.utils.book_append_sheet(wb, ws, n); });
  XLSX.writeFile(wb, `المخزن – ${P.proj?.name || P.id} – ${today()}.xlsx`);
}
async function storePdf(P, info, M) {
  const w = window.open('', '_blank'); if (!w) return toast('المتصفح منع فتح نافذة الطباعة، اسمح بالنوافذ المنبثقة'); w.document.write('<p style="font-family:sans-serif">جاري التجهيز…</p>');
  const D = await storeData(P, info, M), tb = (rows, nums = []) => rows.length ? `<table><thead><tr>${Object.keys(rows[0]).map(k => `<th>${esc(k)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${Object.entries(r).map(([k, v]) => `<td class="${typeof v === 'number' ? 'n' : ''}">${typeof v === 'number' ? nf(v, 2) : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="m">مفيش بيانات.</p>';
  const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>المخزن – ${esc(P.proj?.name || '')}</title><style>body{font-family:Tahoma,Arial,sans-serif;color:#1b2433;margin:18px;font-size:12px}h1{font-size:19px;margin:0;color:#1F3A5F}.sub{color:#667;margin:3px 0 14px}h2{font-size:14px;color:#fff;background:#1F3A5F;padding:6px 10px;border-radius:6px;margin:16px 0 6px}table{width:100%;border-collapse:collapse}th{background:#eef2f7;padding:5px;border:1px solid #d6dde7;font-size:11px}td{padding:4px 5px;border:1px solid #e3e8ef}td.n{text-align:left;font-variant-numeric:tabular-nums}tr:nth-child(even) td{background:#fafbfd}.m{color:#889}@page{size:A4;margin:12mm}h2{break-after:avoid}tr{break-inside:avoid}</style></head><body>
  <h1>تقرير المخزن – ${esc(P.proj?.name || '')}</h1><div class="sub">بتاريخ ${fmtD(today())}</div>
  <h2>الأرصدة</h2>${tb(D.bal)}<h2>الصرف على أماكن التركيب</h2>${tb(D.plc)}<h2>مراجعة التوريدات</h2>${tb(D.revs)}<h2>آخر الحركات</h2>${tb(D.moves.slice(0, 150))}
  <script>setTimeout(()=>print(),400)<\/script></body></html>`;
  w.document.open(); w.document.write(html); w.document.close();
}
async function renderStore() {
  const P = S.P, ed = can('editBoq', P.id), mv = can('storeMove', P.id), T = S.stT ||= { tab: 'moves' };
  $('#main').innerHTML = '<p class="mut">جاري تحميل المخزن…</p>'; await loadUom();
  const [st, mats, norms, moves, set, plc] = await Promise.all([S.sb.rpc('stock_status2', { p_project: P.id }), S.sb.from('materials').select('*').order('sort'), S.sb.from('material_norms').select('*'), S.sb.from('stock_moves').select('*').eq('project_id', P.id).order('move_date', { ascending: false }).order('id', { ascending: false }).limit(60), S.sb.from('stock_settings').select('*').eq('project_id', P.id).maybeSingle(), S.sb.from('stock_moves').select('material_id,kind,qty,phase_n,building,item_id,location').eq('project_id', P.id).in('kind', ['issue', 'return'])]);
  if (st.error) return $('#main').innerHTML = `<div class="note">${esc(st.error.message)}</div>`;
  const R = st.data || [], M = (mats.data || []).filter(m => !m.project_id || m.project_id === P.id), N = norms.data || [], MV = moves.data || [], start = set.data?.start_date || today();
  const mat = id => M.find(m => m.id === id), mName = id => mat(id)?.name || '', mUnit = id => mat(id)?.unit || '';
  const col = id => MCOL[Math.max(0, M.findIndex(m => m.id === id)) % MCOL.length];
  const bal = r => +r.issued > 0 ? +r.balance : +r.balance_est;
  const sinceRep = P.reports.filter(r => r.status === 'approved' && r.report_date >= start).flatMap(r => (r.body.supply || []).map(x => ({ ...x, d: r.report_date })));
  const unmatched = [...new Set(sinceRep.filter(x => x.item && !M.some(m => (m.aliases || []).some(a => normAr(x.item).includes(normAr(a))))).map(x => x.item))];
  // status per material
  const info = R.map(r => { const m = mat(r.material_id) || {}, b = bal(r), need = +r.needed + (+r.min_stock || 0), stocked = m.stocked !== false;
    const cov = need > 0 ? Math.max(0, b) / need : (b > 0 ? 1 : 0);
    const stt = !stocked ? ['follow', 'متابعة فقط'] : +r.shortage > 0 ? ['bad', 'ناقص'] : need > 0 && cov < 1.5 ? ['warn', 'قرب يخلص'] : b > 0 ? ['ok', 'كافي'] : ['idle', 'مفيش حركة'];
    return { r, m, b, need, cov, stt, c: col(r.material_id), stocked }; });
  const nShort = info.filter(x => x.stocked && x.stt[0] === 'bad').length, nWarn = info.filter(x => x.stt[0] === 'warn').length, nOk = info.filter(x => x.stt[0] === 'ok').length;
  const ring = (pct, c) => `<div class="ring" style="--p:${Math.min(pct, 1) * 100};--c:${c}"><span>${pct >= 10 ? '+999' : Math.round(pct * 100)}<small>%</small></span></div>`;
  const card = x => { const r = x.r; const used = +r.issued > 0 ? +r.issued : +r.consumed_est, rec = +r.rec_reports + +r.rec_moves + +r.adjusted;
    return `<div class="mcard s-${x.stt[0]}" style="--c:${x.c}"><div class="mhead"><span class="mic">${micon(r.name)}</span><div style="flex:1;min-width:0"><b>${esc(r.name)}</b><div class="mut" style="font-size:12px">${esc(r.unit)}${matWhere(x.m) ? ` · 📍 ${matWhere(x.m)}` : ''}</div></div><span class="mst">${x.stt[1]}</span></div>
      <div class="mbody">${x.stocked && x.need > 0 ? ring(x.cov, x.stt[0] === 'bad' ? 'var(--bad)' : x.stt[0] === 'warn' ? 'var(--warn)' : x.c) : `<div class="ring off" style="--p:0"><span>–</span></div>`}
        <div class="mnum"><div class="mut" style="font-size:12px">الرصيد${+r.issued > 0 ? '' : ' (محسوب)'}</div><div class="mbal" style="${x.b < 0 ? 'color:var(--bad)' : ''}">${nf(x.b, 1)}</div><div class="mut" style="font-size:12px">${x.stocked && x.need > 0 ? `يغطي ${Math.round(Math.min(x.cov, 9.99) * 100)}% من المطلوب` : x.stocked ? 'مفيش بنود جارية محتاجاها' : 'بتتصب مباشرة – مش بتتخزن'}</div></div></div>
      <div class="mflow"><div><span>وارد</span><b>${nf(rec, 1)}</b></div><div><span>${+r.issued > 0 ? 'منصرف' : 'استهلاك محسوب'}</span><b>${nf(used, 1)}</b></div><div><span>مطلوب للجاري</span><b>${nf(r.needed, 1)}</b></div></div>
      ${rec > 0 ? `<div class="mbar" title="المستهلك من الوارد"><u style="width:${Math.min(100, used / rec * 100)}%"></u></div><div class="mut" style="font-size:11px;margin-top:3px">اتستهلك ${Math.round(Math.min(used / rec, 9.99) * 100)}% من الوارد</div>` : ''}
      ${+r.shortage > 0 ? `<div class="mshort">ناقص <b>${nf(r.shortage, 1)} ${esc(r.unit)}</b>${r.order_by ? `<div style="font-size:12px;margin-top:3px">${r.order_by < today() ? `⏰ كان لازم يتطلب من ${fmtD(r.order_by)} – <b>اطلب النهارده</b>` : `🗓 اطلب قبل <b>${fmtD(r.order_by)}</b>`} (مطلوب في الموقع ${fmtD(r.need_by)} · مدة التوريد ${r.lead_days} يوم)</div>` : ''}${(r.items || []).length ? `<div style="font-size:12px;margin-top:3px">للبنود: ${(r.items || []).slice(0, 4).map(i => `${esc(i.code)} (${nf(i.need, 1)})`).join(' · ')}</div>` : ''}</div>` : ''}
      ${+r.issued > 0 && +r.consumed_est > 0 && +r.issued - +r.consumed_est > 0.05 * +r.consumed_est ? `<div class="mut" style="font-size:12px;margin-top:6px;color:var(--warn)">⚠ المنصرف أكتر من الاستهلاك المحسوب بـ ${nf(+r.issued - +r.consumed_est, 1)} – هالك أو صرف زيادة؟</div>` : ''}
      <div class="mact"><button type="button" data-why="${r.material_id}">🔍 مبني على إيه؟</button>${mv ? `<button type="button" data-q="receipt" data-m="${r.material_id}">+ وارد</button><button type="button" data-q="issue" data-m="${r.material_id}">− صرف</button>` : ''}</div></div>`; };
  const order = { bad: 0, warn: 1, ok: 2, idle: 3, follow: 4 };
  const itemOpt = '<option value="">— بدون بند —</option>' + P.items.filter(i => +i.qty > 0).map(i => `<option value="${esc(i.id)}">${esc(i.code + ' ' + i.name.slice(0, 55) + (i.building ? ' – ' + i.building : ''))}</option>`).join('');
  const form = `<form id="mvF" class="card mvform"><div class="seg mk">${Object.entries(MVK).map(([k, [l, , ic]]) => `<button type="button" data-kind="${k}" class="${k === 'receipt' ? 'on' : ''}">${ic} ${l.split(' /')[0]}</button>`).join('')}</div><input type="hidden" name="kind" value="receipt">
    <div class="grid" style="margin-top:10px"><label>الخامة <a href="#" class="matNew" style="font-size:12px">+ خامة جديدة</a><select name="mat" required>${M.filter(m => m.stocked !== false).map(m => `<option value="${m.id}">${micon(m.name)} ${esc(m.name)} (${esc(m.unit)})</option>`).join('')}</select></label>
    <label>الكمية<input name="qty" type="number" step="any" inputmode="decimal" required></label><label>التاريخ<input name="d" type="date" value="${today()}"></label>
    <label data-k="receipt">المورد<input name="sup"></label>
    <div data-k="issue return" class="wide plcbox"><div class="tsub" style="margin:0 0 6px">📍 مكان التركيب</div><div class="grid" style="margin:0"><label>المرحلة<select name="ph"><option value="">— كل المراحل —</option>${P.phaseProg.map(x => `<option value="${x.n}">${x.n}. ${esc(x.name)}</option>`).join('')}</select></label><label>المبنى<select name="bld"><option value="">— كل المباني —</option>${BLDS().map(b => `<option>${esc(b)}</option>`).join('')}</select></label><label class="wide">العنصر / البند<select name="item">${itemOpt}</select></label><label class="wide">تفاصيل المكان <small class="mut">(اختياري)</small><input name="loc" placeholder="مثلاً: الدور التاني – شقة 5 – الحمام"></label></div></div><label class="wide">ملاحظات<input name="note"></label></div>
    <div class="acts"><button class="p">تسجيل الحركة</button></div><p class="mut" style="margin:0;font-size:12px">الرصيد الموجود فعلاً سجّله كـ"تسوية". التسوية ممكن تكون بالسالب لو الجرد طلع أقل.</p></form>`;
  const movesHtml = MV.length ? `<div class="mvlist">${MV.map(x => `<div class="mvrow" style="--c:${col(x.material_id)}"><span class="mvic k-${x.kind}">${MVK[x.kind][2]}</span><div style="flex:1;min-width:0"><b>${MVK[x.kind][0].split(' /')[0]} ${esc(mName(x.material_id))}</b><div class="mut" style="font-size:12px">${fmtD(x.move_date)}${plcTxt(x) ? ' · 📍 ' + plcTxt(x) : ''}${x.supplier ? ' · ' + esc(x.supplier) : ''}${x.note ? ' · ' + esc(x.note) : ''}</div></div><b class="mvq">${x.kind === 'issue' || (x.kind === 'adjust' && +x.qty < 0) ? '−' : '+'}${nf(Math.abs(x.qty), 2)} <small>${esc(mUnit(x.material_id))}</small></b>${x.created_by === S.user.id || role(P.id) === 'management' ? `<button type="button" data-mvdel="${x.id}" class="danger xs">✕</button>` : ''}</div>`).join('')}</div>` : '<div class="note">لسه مفيش حركات مسجلة. ابدأ بتسجيل الرصيد الافتتاحي لكل خامة كـ"تسوية".</div>';
  const settings = ed ? `<div class="card"><h4 style="margin-top:0">الخامات</h4><div class="scroll"><table class="stack medt"><thead><tr><th>الخامة</th><th>الوحدة</th><th>أسماء في التقارير</th><th>حد أدنى</th><th>مطلوبة إمتى</th><th>مدة التوريد (يوم)</th><th>بتتخزن</th></tr></thead><tbody>${M.map(m => `<tr data-mid="${m.id}"><td data-l="الخامة"><span class="dot" style="background:${col(m.id)}"></span><input data-k="name" value="${esc(m.name)}" style="width:calc(100% - 52px)"><button type="button" class="xs" data-medit="${m.id}" title="الوحدة ومكان التركيب">📍</button>${matWhere(m) ? `<div class="mut" style="font-size:11px">${matWhere(m)}</div>` : ''}</td><td data-l="الوحدة"><input data-k="unit" list="unitL" value="${esc(m.unit)}" style="width:90px">${m.project_id ? '' : ''}</td><td data-l="أسماء في التقارير"><input data-k="aliases" value="${esc((m.aliases || []).join('، '))}"></td><td data-l="حد أدنى"><input data-k="min_stock" type="number" step="any" value="${+m.min_stock || 0}" style="width:90px"></td><td data-l="مطلوبة إمتى"><select data-k="stage" style="min-height:36px;font-size:13px"><option value="prep"${m.stage === 'prep' ? ' selected' : ''}>أول التجهيز (نجارة/حدادة)</option><option value="exec"${m.stage !== 'prep' ? ' selected' : ''}>وقت التنفيذ/الصب</option></select></td><td data-l="مدة التوريد"><input data-k="lead_days" type="number" value="${m.lead_days ?? 3}" style="width:70px"></td><td data-l="بتتخزن"><input data-k="stocked" type="checkbox"${m.stocked ? ' checked' : ''} style="width:auto;min-height:0"></td></tr>`).join('')}</tbody></table></div>
    <datalist id="unitL">${uomList().map(u => `<option value="${u}">`).join('')}</datalist><div class="acts"><button id="matSave" class="p">حفظ الخامات</button><button type="button" class="matNew">+ خامة</button></div></div>
    <div class="card" style="margin-top:12px"><h4 style="margin-top:0">معدلات الاستهلاك</h4><p class="mut" style="margin-top:-4px;font-size:13px">لكل خامة: البنود اللي اسمها أو مجموعتها فيها الكلمات دي (افصل بـ |)، والكمية من الخامة لكل وحدة من البند. مثال: حديد · سقف|كمر · م3 · 0.11 = 110 كجم حديد لكل م3 أسقف.</p>
    <div class="scroll"><table class="stack"><thead><tr><th>الخامة</th><th>كلمات البند</th><th>وحدة البند</th><th>المرحلة</th><th class="n">المعدل</th><th></th></tr></thead><tbody>${N.filter(n => !n.project_id || n.project_id === P.id).map(n => `<tr><td data-l="الخامة"><span class="dot" style="background:${col(n.material_id)}"></span>${esc(mName(n.material_id))}</td><td data-l="كلمات البند" dir="auto">${esc(n.pattern)}</td><td data-l="وحدة البند">${esc(n.item_unit || 'أي وحدة')}</td><td data-l="المرحلة">${n.phase_n || 'الكل'}</td><td class="n" data-l="المعدل">${nf(n.rate, 4)} ${esc(mUnit(n.material_id))}${n.note ? `<div class="mut" style="font-size:11px">${esc(n.note)}</div>` : ''}</td><td><button type="button" data-ndel="${n.id}" class="danger xs">✕</button></td></tr>`).join('')}</tbody></table></div>
    <form id="nF" class="grid" style="margin-top:8px"><label>الخامة<select name="mat">${M.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><label>كلمات البند<input name="pat" required placeholder="مثلاً: مباني|طوب"></label><label>وحدة البند<input name="unit" placeholder="م2"></label><label>المرحلة<select name="ph"><option value="">الكل</option>${P.phaseProg.map(x => `<option value="${x.n}">${x.n}. ${esc(x.name)}</option>`).join('')}</select></label><label>المعدل<input name="rate" type="number" step="any" required></label><label>ملاحظة<input name="note"></label><div class="acts" style="margin:0;align-self:end"><button class="p">إضافة معدل</button></div></form></div>` : '';
  const canPrep = ['site', 'tech', 'management', 'store'].includes(role(P.id)) || S.admin;
  const tabs = [['moves', `الحركات (${MV.length})`], mv && ['new', '+ تسجيل حركة'], (mv || ed || can('store', P.id)) && ['sup', `🤖 مساعد التوريدات${S.supN ? ` (${S.supN})` : ''}`], (mv || ed) && ['mats', '📦 إدخال الخامات'], ['plc', '📍 الصرف على أماكن التركيب'], canPrep && ['prep', '🗓 تجهيز البنود'], unmatched.length && ['unm', `توريدات مش متعرّفة (${unmatched.length})`], ed && ['set', '⚙️ الخامات والمعدلات']].filter(Boolean);
  if (!tabs.some(t => t[0] === T.tab)) T.tab = 'moves';
  const pane = T.tab === 'mats' ? matsPane(M) : T.tab === 'sup' ? await supPane(P, M, start) : T.tab === 'plc' ? plcPane(plc.data || [], M) : T.tab === 'new' ? form : T.tab === 'prep' ? prepPane(N, M) : T.tab === 'set' ? settings : T.tab === 'unm' ? `<div class="card"><p class="mut" style="margin-top:0">الأسماء دي جت في توريدات التقارير ومش متربطة بخامة. ضيفها في "أسماء في التقارير" للخامة المناسبة من تبويب الإعدادات عشان تتحسب في الوارد.</p>${unmatched.slice(0, 40).map(t => `<span class="chip3">${esc(t)}</span>`).join(' ')}</div>` : movesHtml;
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">المخزن</h2><p class="mut" style="margin:2px 0 0;font-size:13px">المتابعة من ${fmtD(start)}${ed ? ' · <a href="#" id="stStart">تغيير</a>' : ''} · <a href="#" id="stHow">إزاي بيتحسب؟</a></p></div><div class="sthb">${mv ? '<button type="button" class="p matNew">+ خامة جديدة</button><button type="button" id="matXl">📦 إدخال الخامات / إكسل</button>' : ''}<button type="button" id="stXl">⬇️ Excel</button><button type="button" id="stPdf">🖨 PDF</button></div></div>
  <div class="note" id="stHowT" hidden>الوارد = توريدات التقارير المعتمدة + أذون الوارد. الرصيد = الوارد − أذون الصرف، ولو مفيش أذون صرف بيتحسب الاستهلاك من الكميات المنفذة × معدلات الاستهلاك. المطلوب = الكمية الباقية في البنود الجارية والبادئة خلال أسبوعين × المعدل + الحد الأدنى.</div>
  <div class="kpis"><div class="kpi k-bad"><b>${nShort}</b><span>خامات ناقصة</span></div><div class="kpi k-warn"><b>${nWarn}</b><span>قربت تخلص</span></div><div class="kpi k-ok"><b>${nOk}</b><span>كافية</span></div><div class="kpi"><b>${MV.length}</b><span>حركة مسجلة</span></div></div>
  <div class="mgrid">${info.filter(x => x.stocked).sort((x, y) => order[x.stt[0]] - order[y.stt[0]]).map(card).join('')}</div>
  ${info.some(x => !x.stocked) ? `<div class="note" style="margin-top:10px">🚚 <b>توريد مباشر على الصب – مش بيدخل المخزن:</b> ${info.filter(x => !x.stocked).map(x => `${esc(x.r.name)}${+x.r.rec_reports ? ` (اتورد ${nf(x.r.rec_reports, 1)} ${esc(x.r.unit)} من التقارير)` : ''}`).join(' · ')}</div>` : ''}
  <div class="sttabs"><div class="seg">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${T.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div><div style="margin-top:10px">${pane}</div>`;
  const re = () => renderStore();
  bindPrep(re); bindSup(re); S.supN = (S.supR || []).filter(x => x.status === 'pending').length || 0;
  $('#stXl').onclick = () => storeExcel(P, info, M); $('#stPdf').onclick = () => storePdf(P, info, M);
  $('#matXl') && ($('#matXl').onclick = () => { T.tab = 'mats'; re(); }); T.tab === 'mats' && bindMats(M, re);
  $('#stHow').onclick = e => { e.preventDefault(); $('#stHowT').hidden = !$('#stHowT').hidden; };
  document.querySelectorAll('.matNew').forEach(b => b.onclick = e => { e.preventDefault(); matDlg(null, id => { if (T.tab === 'new' || $('#mvF')) T.pre = { kind: $('#mvF')?.kind.value || 'issue', mat: id }, T.tab = 'new'; re(); }); });
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { T.tab = b.dataset.tab; re(); });
  document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { T.tab = 'new'; T.pre = { kind: b.dataset.q, mat: b.dataset.m }; re(); });
  const f = $('#mvF'); if (f) { const setK = k => { f.kind.value = k; f.querySelectorAll('[data-kind]').forEach(x => x.classList.toggle('on', x.dataset.kind === k)); f.querySelectorAll('[data-k]').forEach(x => x.hidden = !x.dataset.k.split(' ').includes(k)); };
    f.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => setK(b.dataset.kind)); setK(T.pre?.kind || 'receipt'); if (T.pre?.mat) f.mat.value = T.pre.mat; T.pre = null; f.scrollIntoView({ block: 'nearest' });
    const fillItems = keep => { const ph = f.ph.value, b = f.bld.value, cur = keep ?? f.item.value; f.item.innerHTML = '<option value="">— بدون بند محدد —</option>' + P.items.filter(i => +i.qty > 0 && (!ph || String(i.phase_n) === ph) && (!b || i.building === b)).map(i => `<option value="${esc(i.id)}">${esc(i.code + ' ' + i.name.slice(0, 55) + (i.building ? ' – ' + i.building : ''))}</option>`).join(''); f.item.value = [...f.item.options].some(o => o.value === cur) ? cur : ''; };
    const matDef = () => { const m = mat(f.mat.value) || {}; f.ph.value = m.phase_n ? String(m.phase_n) : ''; f.bld.value = m.building || ''; fillItems(m.item_id || ''); };
    f.ph.onchange = () => fillItems(); f.bld.onchange = () => fillItems(); f.item.onchange = () => { const it = P.items.find(i => i.id === f.item.value); if (it) { f.ph.value = String(it.phase_n || ''); if (it.building) f.bld.value = it.building; } }; f.mat.onchange = matDef; matDef();
    f.onsubmit = async e => { e.preventDefault(); const g = n => f[n].value; const row = { project_id: P.id, material_id: g('mat'), kind: g('kind'), qty: +g('qty'), move_date: g('d') || today(), item_id: ['issue', 'return'].includes(g('kind')) ? g('item') || null : null, phase_n: ['issue', 'return'].includes(g('kind')) && g('ph') ? +g('ph') : null, building: ['issue', 'return'].includes(g('kind')) ? g('bld') || null : null, location: ['issue', 'return'].includes(g('kind')) ? g('loc').trim() || null : null, supplier: g('kind') === 'receipt' ? g('sup').trim() || null : null, note: g('note').trim() || null };
      if (row.kind !== 'adjust' && !(row.qty > 0)) return toast('الكمية لازم تكون أكبر من صفر'); const { error } = await S.sb.from('stock_moves').insert(row); if (error) return toast(error.message); toast('اتسجلت الحركة'); T.tab = 'moves'; re(); }; }
  $('#stStart') && ($('#stStart').onclick = async e => { e.preventDefault(); const d = prompt('تاريخ بداية متابعة المخزن (YYYY-MM-DD)', start); if (!d) return; const { error } = await S.sb.from('stock_settings').upsert({ project_id: P.id, start_date: d }); if (error) return toast(error.message); re(); });
  $('#matAdd') && ($('#matAdd').onclick = async () => { const { error } = await S.sb.from('materials').insert({ name: 'خامة جديدة ' + (M.length + 1), unit: 'وحدة', sort: M.length + 1 }); if (error) return toast(error.message); re(); });
  $('#matSave') && ($('#matSave').onclick = async () => { const rows = [...document.querySelectorAll('.medt tr[data-mid]')].map(tr => { const g = k => tr.querySelector(`[data-k=${k}]`); return { id: tr.dataset.mid, name: g('name').value.trim(), unit: g('unit').value.trim(), aliases: g('aliases').value.split(/[،,]/).map(x => x.trim()).filter(Boolean), min_stock: +g('min_stock').value || 0, stocked: g('stocked').checked, stage: g('stage').value, lead_days: +g('lead_days').value || 0 }; });
    const { error } = await S.sb.from('materials').upsert(rows); if (error) return toast(error.message); toast('اتحفظت الخامات'); re(); });
  const nf2 = $('#nF'); if (nf2) nf2.onsubmit = async e => { e.preventDefault(); const g = n => nf2[n].value; const { error } = await S.sb.from('material_norms').insert({ project_id: P.id, material_id: g('mat'), pattern: g('pat').trim(), item_unit: g('unit').trim() || null, phase_n: g('ph') ? +g('ph') : null, rate: +g('rate'), note: g('note').trim() || null }); if (error) return toast(error.message); toast('اتضاف المعدل'); re(); };
  $('#main').onclick = async e => { const me = e.target.closest('[data-medit]'); if (me) return matDlg(M.find(m => m.id === me.dataset.medit), () => re()); const wy = e.target.closest('[data-why]'); if (wy) return stockWhy(wy.dataset.why, R.find(x => x.material_id === wy.dataset.why), set.data?.start_date || today()); const d1 = e.target.closest('[data-mvdel]'), d2 = e.target.closest('[data-ndel]'); const b = d1 || d2; if (!b) return; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; }
    const { error } = d1 ? await S.sb.from('stock_moves').delete().eq('id', d1.dataset.mvdel) : await S.sb.from('material_norms').delete().eq('id', d2.dataset.ndel); if (error) return toast(error.message); re(); };
}

/* ---------------- full project report (from home) ---------------- */
async function projectReport(pid, btn) {
  const w = window.open('', '_blank'); if (!w) return toast('المتصفح منع فتح نافذة التقرير، اسمح بالنوافذ المنبثقة');
  w.document.write('<p style="font-family:sans-serif;direction:rtl;padding:30px">جاري تجهيز التقرير…</p>');
  if (btn) btn.disabled = true;
  const saved = S.P; S.P = { id: pid };
  try {
    await loadProject(pid); const P = S.P, p = P.proj, r = role(pid), tdy = today();
    const showCost = can('ledger', pid) || ['tech'].includes(r) || S.admin, isOwner = r === 'owner' && !S.admin;
    const [sa, sp, cl, lg, iv, st, su] = await Promise.all([
      S.sb.from('schedule_activities').select('*').eq('project_id', pid).order('sort'), S.sb.rpc('schedule_progress', { p_project: pid }),
      S.sb.from('contract_lines').select('*').eq('project_id', pid).order('sort'),
      showCost ? S.sb.rpc('ledger_summary', { p_project: pid }) : Promise.resolve({ data: [] }),
      can('inv', pid) ? S.sb.from('owner_invoices').select('*').eq('project_id', pid).order('no') : Promise.resolve({ data: [] }),
      can('store', pid) ? S.sb.rpc('stock_status2', { p_project: pid }) : Promise.resolve({ data: [] }),
      S.sb.rpc('site_updates', { p_project: pid, p_n: 14 })]);
    const PP = P.phaseProg || [], ov = overall(PP), contract = (cl.data || []).reduce((s, x) => s + (+x.amount || +x.value || 0), 0) ;
    // schedule
    const prog = Object.fromEntries((sp.data || []).map(x => [x.activity_id, x])), A = (sa.data || []), par = new Set(A.map(a => a.parent_id).filter(Boolean));
    const leaf = A.filter(a => !par.has(a.id) && a.start && a.finish).map(a => { const pr = prog[a.id]?.pct; const s0 = new Date(a.start), f0 = new Date(a.finish), t = new Date(tdy); const plan = t <= s0 ? 0 : t >= f0 ? 1 : (t - s0) / Math.max(f0 - s0, 864e5); return { ...a, pct: pr == null ? null : +pr, plan }; });
    const late = leaf.filter(a => a.pct != null && a.pct < 0.999 && (a.finish < tdy || a.plan - a.pct > 0.15)).sort((x, y) => (y.plan - (y.pct || 0)) - (x.plan - (x.pct || 0)));
    const soon = leaf.filter(a => a.start > tdy && a.start <= addDaysISO(tdy, 21));
    const planAll = leaf.length ? leaf.reduce((s, a) => s + a.plan, 0) / leaf.length : null, actAll = leaf.filter(a => a.pct != null).length ? leaf.filter(a => a.pct != null).reduce((s, a) => s + a.pct, 0) / leaf.filter(a => a.pct != null).length : null;
    // site
    const U = su.data || [], lab = U.length ? Math.round(U.reduce((s, u) => s + (+u.labor || 0), 0) / U.length) : 0;
    const acts = U.flatMap(u => (u.acts || []).map(a => ({ d: u.report_date, t: a.desc || a.text || a.title || a.activity || (typeof a === 'string' ? a : ''), b: a.building || '' }))).filter(a => a.t).slice(0, 25);
    const inProg = P.items.filter(i => +i.qty > 0 && i.ex > 0 && i.ex < +i.qty * 0.999).sort((a, b) => (b.val || 0) - (a.val || 0)).slice(0, 15);
    // cost
    const LG = lg.data || [], act = n => LG.filter(x => x.phase_n === n).reduce((s, x) => s + +x.expense, 0);
    const costRows = PP.map(x => { const it = P.items.filter(i => i.phase_n === x.n), c = (cl.data || []).filter(l => (l.phase_ns || []).map(Number).includes(x.n)).reduce((s, l) => s + (+l.value || 0) / Math.max((l.phase_ns || []).length, 1), 0), a = act(x.n); return { ...x, c, u: updPh(it, a, [x.n]).u, a }; });
    const ct = k => costRows.reduce((s, x) => s + x[k], 0);
    // invoices
    const I = (iv.data || []).filter(i => !isOwner || i.status !== 'draft'), Itot = I.reduce((s, i) => s + invSum(i), 0), Inet = I.reduce((s, i) => s + invPay(i).net, 0), lastI = I[I.length - 1];
    // tech office & store
    const miss = P.items.filter(lacks), checks = P.check || [], openC = c => checks.filter(x => x.category === c && x.status !== 'approved').length;
    const short = (st.data || []).filter(x => +x.shortage > 0);
    const pend = P.reports.filter(x => x.status === 'submitted').length, lastRep = P.reports.find(x => x.status === 'approved')?.report_date;
    // key points
    const K = [`نسبة الإنجاز الكلية <b>${Math.round(ov * 100)}%</b>${planAll != null ? ` مقابل مخطط ${Math.round(planAll * 100)}% حسب الجدول الزمني` : ''}.`,
      late.length ? `<b class="bad">${late.length}</b> نشاط متأخر في الجدول الزمني.` : leaf.length ? 'مفيش أنشطة متأخرة في الجدول الزمني.' : '',
      U.length ? `متوسط العمالة في آخر ${U.length} تقرير: <b>${lab}</b> عامل/يوم. آخر تقرير معتمد ${lastRep ? fmtD(lastRep) : '–'}.` : '',
      !isOwner && miss.length ? `<b>${miss.length}</b> بند في المقايسة ناقص تسعير أو كمية (${miss.filter(i => i.phase_n > 4).length} منهم بعد الهيكل).` : '',
      short.length ? `<b class="bad">نقص خامات</b>: ${short.map(x => `${esc(x.name)} ${nf(x.shortage, 1)} ${esc(x.unit)}`).join('، ')}.` : '',
      lastI ? `آخر مستخلص: ${esc(lastI.title || '')} – المستحق صرفه ${nf(invPay(lastI).net, 0)} ج.م (${IST[lastI.status][1]}).` : '',
      showCost && !isOwner && LG.length ? `التكلفة الفعلية المصروفة ${nf(ct('a'), 0)} ج.م من قيمة عقد ${nf(contract, 0)} ج.م.` : ''].filter(Boolean);
    const bar = (v, c = '#f26b1d') => `<div class="br"><u style="width:${Math.min(Math.max(v, 0), 1) * 100}%;background:${c}"></u></div>`;
    const sec = (t, body) => body ? `<section><h2>${t}</h2>${body}</section>` : '';
    const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>تقرير شامل – ${esc(p.name)} – ${tdy}</title><base href="${location.href.split('#')[0]}"><style>
    @page{size:A4;margin:14mm}body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#1b1c1e;margin:0;font-size:12.5px;line-height:1.55}
    .top{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #f26b1d;padding-bottom:10px}.logo .lk{display:none}.logo img{height:52px}
    h1{margin:0;font-size:24px}h2{font-size:16px;margin:0 0 8px;padding:4px 10px;background:#1b1c1e;color:#fff;border-radius:6px}section{margin-top:16px;break-inside:avoid-page}
    .mut{color:#6b6c6f}.bad{color:#b3261e}.ok{color:#1d7a4f}.kp{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}.kp div{border:1px solid #d7d5ce;border-radius:10px;padding:8px 10px}.kp b{display:block;font-size:22px;color:#f26b1d}.kp span{font-size:11px;color:#6b6c6f}
    table{width:100%;border-collapse:collapse}th{background:#f1efe9;text-align:right;padding:5px 6px;font-size:11.5px;border-bottom:1px solid #d7d5ce}td{padding:4px 6px;border-bottom:1px solid #eceae4;vertical-align:top}td.n,th.n{text-align:left;white-space:nowrap;font-variant-numeric:tabular-nums}tr.t td{font-weight:700;border-top:2px solid #1b1c1e}
    .br{height:9px;background:#eceae4;border-radius:9px;overflow:hidden;min-width:120px}.br u{display:block;height:100%;float:right}
    ul.k{margin:6px 0;padding-right:18px}ul.k li{margin:3px 0}.foot{margin-top:20px;font-size:10.5px;color:#6b6c6f;border-top:1px solid #d7d5ce;padding-top:6px;display:flex;justify-content:space-between}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}.chip{display:inline-block;padding:0 7px;border-radius:99px;background:#f1efe9;font-size:11px}
    @media print{.np{display:none}}.np{position:fixed;bottom:14px;left:14px}.np button{font:inherit;padding:8px 16px;border-radius:8px;border:0;background:#f26b1d;color:#fff;cursor:pointer}
    </style></head><body><div class="np"><button onclick="print()">🖨 طباعة / PDF</button></div>
    <div class="top"><div><h1>${esc(p.name)}</h1><div class="mut">${esc(p.place || '')}${p.land ? ' · أرض ' + esc(p.land) : ''} · المالك: ${esc(p.owner_name || '')} · الاستشاري: ${esc(p.consultant_name || '')}</div><div style="margin-top:4px"><b>تقرير شامل عن المشروع</b> · ${new Date(tdy + 'T12:00:00Z').toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}</div></div>${LOGO()}</div>
    <div class="kp"><div><b>${Math.round(ov * 100)}%</b><span>الإنجاز الكلي</span></div><div><b>${planAll != null ? Math.round(planAll * 100) + '%' : '–'}</b><span>المخطط حسب الجدول</span></div><div><b>${nf(contract / 1e6, 2)} م</b><span>قيمة العقد</span></div><div><b>${I.length ? nf(Itot / 1e6, 2) + ' م' : '–'}</b><span>إجمالي المستخلصات</span></div></div>
    ${sec('أهم النقاط', `<ul class="k">${K.map(x => `<li>${x}</li>`).join('')}</ul>`)}
    ${sec('الإنجاز حسب المراحل', `<table><thead><tr><th>المرحلة</th><th class="n">الوزن</th><th style="width:45%">الإنجاز</th><th class="n">%</th></tr></thead><tbody>${PP.map(x => `<tr><td>${x.n}. ${esc(x.name)}</td><td class="n">${Math.round((+x.weight || 0) * 1000) / 10}%</td><td>${bar(+x.pct)}</td><td class="n"><b>${Math.round(+x.pct * 100)}%</b></td></tr>`).join('')}<tr class="t"><td>المشروع</td><td></td><td>${bar(ov)}</td><td class="n">${Math.round(ov * 100)}%</td></tr></tbody></table>`)}
    ${sec('الجدول الزمني', leaf.length ? `<p class="mut" style="margin:0 0 6px">${leaf.length} نشاط · المخطط لحد النهارده ${Math.round(planAll * 100)}% · الفعلي ${actAll != null ? Math.round(actAll * 100) + '%' : '–'}</p>
      ${late.length ? `<b class="bad">أنشطة متأخرة (${late.length})</b><table><thead><tr><th>النشاط</th><th>النهاية المخططة</th><th class="n">المخطط</th><th class="n">الفعلي</th></tr></thead><tbody>${late.slice(0, 15).map(a => `<tr><td>${esc(a.name)}</td><td>${fmtD(a.finish)}</td><td class="n">${Math.round(a.plan * 100)}%</td><td class="n bad">${Math.round(a.pct * 100)}%</td></tr>`).join('')}</tbody></table>` : '<p class="ok">✓ مفيش أنشطة متأخرة.</p>'}
      ${soon.length ? `<b style="display:block;margin-top:8px">أنشطة هتبدأ خلال 3 أسابيع</b><table><tbody>${soon.slice(0, 10).map(a => `<tr><td>${esc(a.name)}</td><td class="n">${fmtD(a.start)} ← ${fmtD(a.finish)}</td></tr>`).join('')}</tbody></table>` : ''}` : '<p class="mut">لسه مفيش جدول زمني متسجل.</p>')}
    ${sec('الموقع – آخر أسبوعين', (U.length || inProg.length) ? `<div class="two"><div><b>البنود الجاري تنفيذها</b><table><tbody>${inProg.map(i => `<tr><td>${esc(i.code)} ${esc(i.name.slice(0, 60))}${i.building ? ` <span class="chip">${esc(i.building)}</span>` : ''}</td><td style="width:90px">${bar(i.pct)}</td><td class="n">${Math.round(i.pct * 100)}%</td></tr>`).join('') || '<tr><td class="mut">–</td></tr>'}</tbody></table></div>
      <div><b>من التقارير اليومية</b> <span class="mut">(متوسط ${lab} عامل/يوم)</span><table><tbody>${acts.map(a => `<tr><td class="n mut">${fmtD(a.d)}</td><td>${esc(String(a.t).slice(0, 110))}${a.b ? ` <span class="chip">${esc(a.b)}</span>` : ''}</td></tr>`).join('') || '<tr><td class="mut">مفيش تقارير معتمدة حديثة.</td></tr>'}</tbody></table></div></div>` : '')}
    ${showCost && !isOwner ? sec('التكلفة حسب المراحل', `<table><thead><tr><th>المرحلة</th><th class="n">التعاقدي</th><th class="n">المحدّث</th><th class="n">الفعلي المصروف</th><th class="n">الفعلي ÷ التعاقدي</th></tr></thead><tbody>${costRows.map(x => `<tr><td>${x.n}. ${esc(x.name)}</td><td class="n">${nf(x.c, 0)}</td><td class="n">${nf(x.u, 0)}</td><td class="n">${x.a ? nf(x.a, 0) : '–'}</td><td class="n ${x.c && x.a > x.c ? 'bad' : ''}">${x.c && x.a ? Math.round(x.a / x.c * 100) + '%' : '–'}</td></tr>`).join('')}<tr class="t"><td>الإجمالي</td><td class="n">${nf(ct('c'), 0)}</td><td class="n">${nf(ct('u'), 0)}</td><td class="n">${nf(ct('a'), 0)}</td><td class="n">${ct('c') ? Math.round(ct('a') / ct('c') * 100) + '%' : '–'}</td></tr></tbody></table><p class="mut" style="margin:4px 0 0;font-size:11px">التعاقدي من قيمة العقد · المحدّث = الفعلي للي اتنفذ + السعر المحدّث للباقي · الفعلي من شيت الحسابات.</p>`) : ''}
    ${I.length ? sec('المستخلصات', `<table><thead><tr><th>المستخلص</th><th>التاريخ</th><th>الحالة</th><th class="n">إجمالي الأعمال</th><th class="n">المستحق صرفه</th></tr></thead><tbody>${I.map(i => `<tr><td>${esc(i.title || 'مستخلص ' + i.no)}</td><td>${i.inv_date ? fmtD(i.inv_date) : '–'}</td><td>${IST[i.status][1]}</td><td class="n">${nf(invSum(i), 0)}</td><td class="n">${nf(invPay(i).net, 0)}</td></tr>`).join('')}<tr class="t"><td colspan="3">الإجمالي</td><td class="n">${nf(Itot, 0)}</td><td class="n">${nf(Inet, 0)}</td></tr></tbody></table>`) : ''}
    ${!isOwner && can('tasks', pid) ? sec('جاهزية المكتب الفني', `<table><thead><tr><th>المرحلة</th><th class="n">بنود ناقصة تسعير</th><th class="n">تصاميم مفتوحة</th><th class="n">خامات محتاجة اعتماد</th></tr></thead><tbody>${PP.filter(x => x.n > 4).concat(PP.filter(x => x.n <= 4)).map(x => { const m = P.items.filter(i => i.phase_n === x.n && lacks(i)).length, d = checks.filter(c => c.phase_n === x.n && c.category === 'design' && c.status !== 'approved').length, mt = checks.filter(c => c.phase_n === x.n && c.category === 'material' && c.status !== 'approved').length; return `<tr><td>${x.n}. ${esc(x.name)}${x.n > 4 ? ' ★' : ''}</td><td class="n ${m ? 'bad' : 'ok'}">${m || '✓'}</td><td class="n">${d || '–'}</td><td class="n">${mt || '–'}</td></tr>`; }).join('')}<tr class="t"><td>الإجمالي</td><td class="n">${miss.length}</td><td class="n">${openC('design')}</td><td class="n">${openC('material')}</td></tr></tbody></table>`) : ''}
    ${(st.data || []).length ? sec('المخزن', `<table><thead><tr><th>الخامة</th><th class="n">الرصيد</th><th class="n">مطلوب للبنود الجارية</th><th class="n">النقص</th></tr></thead><tbody>${(st.data || []).filter(x => +x.balance_est || +x.needed || +x.rec_reports || +x.rec_moves).map(x => `<tr><td>${esc(x.name)} <span class="mut">(${esc(x.unit)})</span></td><td class="n">${nf(+x.issued > 0 ? x.balance : x.balance_est, 1)}</td><td class="n">${+x.needed ? nf(x.needed, 1) : '–'}</td><td class="n ${+x.shortage > 0 ? 'bad' : ''}">${+x.shortage > 0 ? nf(x.shortage, 1) : '✓'}</td></tr>`).join('') || '<tr><td class="mut">مفيش حركة مخزن.</td></tr>'}</tbody></table>`) : ''}
    ${!isOwner ? sec('التقارير اليومية', `<p style="margin:0">آخر تقرير معتمد: <b>${lastRep ? fmtD(lastRep) : '–'}</b> · تقارير مستنية مراجعة: <b class="${pend ? 'bad' : ''}">${pend}</b> · إجمالي التقارير المعتمدة: ${P.reports.filter(x => x.status === 'approved').length}</p>`) : ''}
    <div class="foot"><span>RESAN On the go · ${esc(ROLE[r] || (S.admin ? 'الإدارة' : ''))}</span><span>اتطلع ${new Date().toLocaleString('ar-EG')}</span></div>
    <script>window.onload=()=>setTimeout(()=>window.print(),500)<\/script></body></html>`;
    w.document.open(); w.document.write(html); w.document.close();
  } catch (e) { w.close(); toast('مقدرتش أجهّز التقرير: ' + e.message); }
  finally { S.P = saved; if (btn) btn.disabled = false; }
}
const addDaysISO = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

/* ---------------- owner invoices (المستخلصات) ---------------- */
const ICAT = { design: 'التصميمات', contract: 'الأعمال التعاقدية', supply: 'التوريدات والمشتريات', extra: 'المصروفات الإضافية' };
const ICUM = c => c === 'design' || c === 'contract';
const IST = { draft: ['pend', 'مسودة'], submitted: ['run', 'اتقدّم للمالك'], approved: ['appr', 'معتمد'], paid: ['appr', 'اتصرف'] };
const lnVal = l => l.kind !== 'line' ? 0 : ICUM(l.cat) ? (+l.prev_qty + +l.cur_qty) * +l.rate * +l.pct : +l.cur_qty * +l.rate * +l.pct;
const lnCur = l => l.kind !== 'line' ? 0 : ICUM(l.cat) ? lnVal(l) - +l.prev_value : lnVal(l);
const invTot = L => { const t = { design: 0, contract: 0, supply: 0, extra: 0, cumDesign: 0, cumContract: 0, prevContract: 0, prevDesign: 0 }; L.forEach(l => { t[l.cat] += lnCur(l); if (l.cat === 'contract') { t.cumContract += lnVal(l); t.prevContract += +l.prev_value; } if (l.cat === 'design') { t.cumDesign += lnVal(l); t.prevDesign += +l.prev_value; } }); return t; };
const invSum = i => +i.amt_design + +i.amt_contract + +i.amt_supply + +i.amt_extra + (+i.owner_adj || 0);
const pxTot = i => Object.values(i.pay_extra || {}).reduce((s, v) => s + (+v || 0), 0), pxPh = (i, n) => +((i.pay_extra || {})[n] || 0);
// البنود المستجدة ليها نسبة صرف خاصة (100% افتراضي لأن مالهاش دفعة مقدمة) → الفرق عن نسبة المستخلص بيتحسب على البند
const invPay = i => { const w = invSum(i), x = pxTot(i), wp = w * +i.pay_pct + x; return { works: w, worksPay: wp, fee: w * +i.fee_pct, net: wp + w * +i.fee_pct, ded: w - wp, extra: x }; };
const payExtraOf = (L, pp) => { const m = {}; L.forEach(l => { if (l.kind !== 'line' || !l.item_id) return; const it = (S.P?.items || []).find(x => x.id === l.item_id); if (!it || it.pay_ratio == null) return; const v = lnCur(l) * (+it.pay_ratio - pp); if (Math.abs(v) < 0.005) return; const k = l.phase_n || it.phase_n || 0; m[k] = Math.round(((m[k] || 0) + v) * 100) / 100; }); return m; };
/* ---------------- accounts: invoices, payments received per invoice, advance payments, actual cost ---------------- */
const PAYK = { advance: 'دفعة مقدمة', invoice: 'دفعة مستخلص', other: 'دفعة أخرى' }, PAYM = ['تحويل بنكي', 'شيك', 'نقدي', 'إيداع'];
async function payForm(kind, x = {}, inv = null, done, pre = {}) {
  const P = S.P, [iv, py] = await Promise.all([S.sb.from('owner_invoices').select('*').eq('project_id', P.id).order('no'), S.sb.from('owner_payments').select('*').eq('project_id', P.id)]);
  const R = (iv.data || []).map(i => { const p = invPay(i), paid = (py.data || []).filter(y => y.kind === 'invoice' && y.invoice_id === i.id && y.status === 'received' && y.id !== x.id).reduce((s, y) => s + +y.amount, 0); return { i, rem: Math.max(p.net - paid, 0) }; });
  await loadAccs(); const d = document.createElement('dialog'); d.className = 'adlg'; const r0 = inv && R.find(r => r.i.id === inv);
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.id ? 'تعديل دفعة' : pre.title || '+ وارد – ' + PAYK[kind]}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
      <label>النوع<select name="kind">${Object.entries(PAYK).map(([k, l]) => `<option value="${k}"${k === (x.kind || kind) ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label data-k="invoice">المستخلص<select name="inv">${R.filter(r => r.i.status !== 'draft').map(r => `<option value="${r.i.id}"${r.i.id === (x.invoice_id || inv) ? ' selected' : ''}>مستخلص ${r.i.no} – متبقي ${nf(r.rem, 0)}</option>`).join('')}</select></label>
      <label>المبلغ (ج.م)<input name="amount" type="number" step="any" inputmode="decimal" required value="${x.amount ?? pre.amount ?? (r0 ? Math.round(r0.rem) || '' : '')}"></label>
      <label>التاريخ<input type="date" name="date" value="${x.pay_date || today()}"></label>
      <label>الحالة<select name="status"><option value="received">مستلمة</option><option value="requested"${(x.status || pre.status) === 'requested' ? ' selected' : ''}>مطلوبة – لسه ماوصلتش</option></select></label>
      ${S.finAny ? `<label>اتحط في حساب${accSel('acc', x.id ? x.account_id : (pre.acc || (S.accs || []).find(a => a.kind === 'bank' && a.active)?.id), '— مش محدد —')}</label>` : ''}<label>طريقة الدفع<select name="method"><option value="">—</option>${PAYM.map(m => `<option${m === x.method ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
      <label>رقم التحويل / الشيك<input name="ref" value="${esc(x.ref || '')}"></label>
      <fieldset data-k="advance" class="wide phs"><legend>الدفعة المقدمة على مرحلة</legend>${P.phaseProg.map(ph => `<label class="chk"><input type="checkbox" name="ph" value="${ph.n}"${(x.phase_ns || pre.phases || []).includes(ph.n) ? ' checked' : ''}> ${ph.n}. ${esc(ph.name)}</label>`).join('')}</fieldset>
      <label class="chk wide"><input type="checkbox" name="direct"${x.direct ? ' checked' : ''}> مدفوع مباشر من المالك لطرف تالت (مكتب/مورد) – مش وارد للخزينة</label>
      <label class="wide">ملاحظات<input name="notes" value="${esc(x.notes || pre.notes || '')}"></label>
      <div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
    document.body.append(d); d.showModal(); const f = d.querySelector('form'), sync = () => d.querySelectorAll('[data-k]').forEach(e => e.hidden = e.dataset.k !== f.kind.value); f.kind.onchange = sync; sync();
    f.inv.onchange = () => { const r = R.find(r => r.i.id === f.inv.value); if (r && !x.id) f.amount.value = Math.round(r.rem) || ''; };
    d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
    f.onsubmit = async e => { e.preventDefault(); const k = f.kind.value, rec = { project_id: P.id, kind: k, invoice_id: k === 'invoice' ? f.inv.value || null : null, phase_ns: k === 'advance' ? [...f.querySelectorAll('[name=ph]:checked')].map(c => +c.value) : null, amount: +f.amount.value, pay_date: f.date.value || null, status: f.status.value, method: f.method.value || null, ref: f.ref.value.trim() || null, notes: f.notes.value.trim() || null, direct: f.direct.checked }; if (f.acc) rec.account_id = rec.direct ? null : f.acc.value || null;
      if (!(rec.amount > 0)) return toast('اكتب المبلغ'); if (k === 'invoice' && !rec.invoice_id) return toast('اختار المستخلص');
      const { error } = x.id ? await S.sb.from('owner_payments').update(rec).eq('id', x.id) : await S.sb.from('owner_payments').insert(rec); if (error) return toast(error.message);
      d.close(); d.remove(); toast('اتسجلت الدفعة'); (done || renderAcct)(); };
}

/* ---------------- phase cash statement: advances vs inflow vs outflow ---------------- */
async function renderPhFin() {
  const P = S.P, ed = can('acctEdit', P.id), proj = S.projects.find(p => p.id === P.id);
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const [pj, ph, iv, py, lg] = await Promise.all([S.sb.from('projects').select('adv_pct,fee_rate').eq('id', P.id).single(), S.sb.from('phases').select('*').eq('project_id', P.id).order('n'), S.sb.from('owner_invoices').select('*').eq('project_id', P.id).order('no'), S.sb.from('owner_payments').select('*').eq('project_id', P.id), S.sb.rpc('ledger_summary', { p_project: P.id })]);
  const AP = +(pj.data?.adv_pct ?? 0.5), PH = ph.data || [], I = (iv.data || []).filter(i => i.status !== 'draft'), PY = py.data || [], LG = lg.data || [];
  const { data: LN } = I.length ? await S.sb.from('owner_invoice_lines').select('invoice_id,cat,kind,rate,prev_qty,cur_qty,pct,prev_value,phase_n').in('invoice_id', I.map(i => i.id)) : { data: [] };
  const sum = (A, f) => A.reduce((s, x) => s + (+f(x) || 0), 0), got = x => x.status === 'received', Z = () => Object.fromEntries(PH.map(p => [p.n, 0]));
  const exp = Z(); let expNone = 0; LG.forEach(x => { if (x.phase_n && x.phase_n in exp) exp[x.phase_n] += +x.expense; else expNone += +x.expense; });
  const expTot = sum(PH, p => exp[p.n]) || 1, ledRev = sum(LG, x => x.revenue);
  // works per phase for each invoice: lines → manual split → estimate by actual cost
  const W = {}; I.forEach(i => { const w = invSum(i), L = (LN || []).filter(l => l.invoice_id === i.id && l.kind === 'line'), m = Z(); let src;
    if (i.phase_split && Object.keys(i.phase_split).length) { Object.entries(i.phase_split).forEach(([n, v]) => { if (n in m) m[n] += +v; }); src = 'manual'; }
    else if (L.length) { L.forEach(l => { if (l.phase_n in m) m[l.phase_n] += lnCur(l); }); src = 'lines'; }
    else { PH.forEach(p => m[p.n] = w * exp[p.n] / expTot); src = 'est'; }
    const t = sum(PH, p => m[p.n]); if (src !== 'manual' && t > 0 && Math.abs(t - w) > 1) PH.forEach(p => m[p.n] *= w / t);
    const q = invPay(i), L2 = PY.filter(y => y.kind === 'invoice' && y.invoice_id === i.id), paid = sum(L2.filter(got), y => y.amount), ratio = !L2.length && i.status === 'paid' ? 1 : q.net ? Math.min(paid / q.net, 1) : 0;
    W[i.id] = { m, src, ratio, w }; });
  const advSplit = y => { const ns = (y.phase_ns || []).filter(n => n in exp); if (!ns.length) return {}; const b = sum(ns, n => +PH.find(p => p.n === n).budget_rev || 1); return Object.fromEntries(ns.map(n => [n, +y.amount * (+PH.find(p => p.n === n).budget_rev || 1) / b])); };
  const advGot = Z(), advAsk = Z(); let advNone = 0; PY.filter(y => y.kind === 'advance').forEach(y => { const sp = advSplit(y); if (!Object.keys(sp).length) { if (got(y)) advNone += +y.amount; return; } Object.entries(sp).forEach(([n, v]) => (got(y) ? advGot : advAsk)[n] += v); });
  const rows = PH.map(p => { const price = +p.budget_rev || 0, works = sum(I, i => W[i.id].m[p.n]), ded = sum(I, i => W[i.id].m[p.n] * (1 - +i.pay_pct) - pxPh(i, p.n)), wDue = sum(I, i => W[i.id].m[p.n] * +i.pay_pct + pxPh(i, p.n)), wGot = sum(I, i => (W[i.id].m[p.n] * +i.pay_pct + pxPh(i, p.n)) * W[i.id].ratio);
    const inflow = advGot[p.n] + wGot, out = exp[p.n], bal = inflow - out, req = AP * price, advRem = Math.max(req - advGot[p.n] - advAsk[p.n], 0), def = Math.max(-bal, 0), over = out > price && price > 0 ? out - price : 0;
    return { p, price, works, ded, wDue, wGot, inflow, out, bal, req, advRem, def, over, claim: Math.max(advRem, def - advAsk[p.n], 0), got: advGot[p.n], ask: advAsk[p.n], advBal: advGot[p.n] - ded, est: I.some(i => W[i.id].src === 'est' && W[i.id].m[p.n] > 0) }; });
  const T = k => sum(rows, r => r[k]), payRecv = sum(PY.filter(got), y => y.amount), unclass = ledRev - payRecv, feeGot = sum(I, i => invPay(i).fee * W[i.id].ratio), anyEst = I.some(i => W[i.id].src === 'est');
  const live = rows.filter(r => r.price || r.out || r.inflow || r.works);
  const c = (v, cls = '') => `<td class="n ${cls}">${Math.abs(v) < 1 ? '–' : nf(v, 0)}</td>`;
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">حساب المراحل – الوارد والمنصرف</h2><p class="mut" style="margin:2px 0 0;font-size:13px">الاتفاق: دفعة مقدمة <b>${Math.round(AP * 100)}%</b> من السعر التقديري لكل مرحلة، وكل مستخلص بيتصرف منه ${Math.round(+(I[0]?.pay_pct ?? 0.5) * 100)}% من قيمة الأعمال (والباقي بيتخصم من المقدم) + 100% من أتعاب الشركة. الأتعاب مش داخلة في تمويل المراحل.</p></div>${ed ? `<div class="acts" style="margin:0"><button class="p" data-padd="advance">+ وارد دفعة مقدمة</button><button data-padd="invoice">+ وارد دفعة مستخلص</button><button id="pfAp">نسبة المقدم ${Math.round(AP * 100)}%</button></div>` : ''}</div>
  ${unclass > 1 ? `<div class="note">في شيت الحسابات <b>وارد ${money(ledRev)}</b>، والمتسجل هنا كدفعات من المالك ${money(payRecv)} بس. الفرق <b>${money(unclass)}</b> لازم يتسجل كدفعات (مقدمة على مرحلة / دفعة مستخلص) عشان حساب كل مرحلة يطلع صح – لحد ما ده يحصل، المراحل هتبان فيها عجز أكبر من الحقيقي.</div>` : ''}
  <div class="kpis">
    <div class="kpi k-ok"><b>${money(T('inflow'))}</b><span>الوارد للمراحل<br><small>مقدم ${money(T('got'))} + من المستخلصات ${money(T('wGot'))}${advNone ? `<br><b class="bad">+ مقدم مش متوزع ${money(advNone)}</b>` : ''}</small></span></div>
    <div class="kpi"><b>${money(T('out'))}</b><span>المنصرف على المراحل<br><small>${expNone ? 'غير موزع على مرحلة ' + money(expNone) : 'من القيود المعتمدة'}</small></span></div>
    <div class="kpi${T('bal') + advNone < 0 ? ' k-bad' : ' k-ok'}"><b>${money(T('bal') + advNone)}</b><span>${T('bal') + advNone < 0 ? 'عجز' : 'فائض'} (كل الوارد − المنصرف)${advNone ? `<br><small>منه مقدم مش متوزع ${money(advNone)}</small>` : ''}</span></div>
    <div class="kpi k-warn"><b>${money(Math.max(T('claim') - advNone, 0))}</b><span>ممكن نطالب بيه كدفعات مقدمة<br><small>${advNone ? 'بعد خصم المقدم اللي مش متوزع ' + money(advNone) + ' – وزّعه عشان الرقم يبقى دقيق لكل مرحلة' : 'متبقي مقدم ' + money(T('advRem'))}</small></span></div>
    <div class="kpi"><b>${money(feeGot)}</b><span>أتعاب الشركة المحصّلة<br><small>بره تمويل المراحل</small></span></div></div>
  <div class="card" style="padding:0"><div class="scroll"><table class="actb pft"><thead><tr><th>المرحلة</th><th class="n">السعر التقديري</th><th class="n">المقدم المستحق ${Math.round(AP * 100)}%</th><th class="n">المقدم المستلم</th><th class="n">أعمال مستخلصة</th><th class="n">اتخصم من المقدم</th><th class="n">فائض حساب العميل</th><th class="n">وارد المستخلصات</th><th class="n">إجمالي الوارد</th><th class="n">المنصرف</th><th class="n">الفرق</th><th class="n">المطالبة</th><th></th></tr></thead><tbody>
  ${live.map(r => `<tr><td><b>${r.p.n}. ${esc(r.p.name)}</b>${r.over ? `<div class="bad" style="font-size:11px">المنصرف عدّى السعر التقديري بـ ${nf(r.over, 0)} – حدّث السعر</div>` : ''}${r.est ? '<div class="mut" style="font-size:11px">* فيه مستخلصات متوزعة تقديري</div>' : ''}</td>${c(r.price)}${c(r.req)}<td class="n">${r.got ? nf(r.got, 0) : '–'}${r.ask ? `<div class="mut" style="font-size:11px">مطلوب ${nf(r.ask, 0)}</div>` : ''}</td>${c(r.works)}${c(r.ded)}${c(r.advBal, r.advBal < 0 ? 'bad' : '')}${c(r.wGot)}${c(r.inflow)}${c(r.out)}${c(r.bal, r.bal < 0 ? 'bad' : 'ok')}<td class="n">${r.claim > 1 ? `<b>${nf(r.claim, 0)}</b><div class="mut" style="font-size:11px">${r.def > r.advRem ? 'تغطية العجز' : 'باقي المقدم'}</div>` : '✔'}</td>
    <td class="qa">${r.claim > 1 ? `<button class="xs" data-claim="${r.p.n}">مطالبة</button>` : ''}${ed ? `<button class="xs" data-padd="advance" data-ph="${r.p.n}">+ مقدم</button>` : ''}</td></tr>`).join('')}
  <tr class="tot"><td>الإجمالي</td>${['price', 'req', 'got', 'works', 'ded', 'advBal', 'wGot', 'inflow', 'out', 'bal', 'claim'].map(k => c(T(k), k === 'bal' && T(k) < 0 ? 'bad' : '')).join('')}<td></td></tr></tbody></table></div></div>
  <p class="mut" style="font-size:12px">المطالبة = الأكبر بين: باقي المقدم المستحق (${Math.round(AP * 100)}% × السعر التقديري − المستلم − المطلوب) أو العجز الفعلي في المرحلة. لو المرحلة فيها بنود مستجدة، حدّث سعرها التقديري من إعدادات المرحلة والمقدم المستحق هيزيد معاه.</p>
  ${advNone ? `<div class="secT">دفعات مقدمة مش متوزعة على مراحل – ${money(advNone)}</div><div class="note" style="margin-top:0">الدفعات دي مستلمة بس مش معروف هي مقدم لأنهي مرحلة، فمش داخلة في حساب أي مرحلة. دوس "توزيع" واختار المرحلة (أو أكتر من مرحلة وهتتقسم بنسبة السعر التقديري).</div>
  <div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th class="n">المبلغ</th><th>ملاحظات</th><th></th></tr></thead><tbody>${PY.filter(y => y.kind === 'advance' && got(y) && !Object.keys(advSplit(y)).length).sort((a, b) => (a.pay_date || '9') < (b.pay_date || '9') ? -1 : 1).map(y => `<tr><td data-l="التاريخ">${y.pay_date ? fmtD(y.pay_date) : 'بدون تاريخ'}</td><td class="n" data-l="المبلغ"><b>${nf(y.amount, 0)}</b></td><td data-l="ملاحظات" style="font-size:12px">${esc(y.notes || '')}</td><td class="qa">${ed ? `<button class="xs" data-ped="${y.id}">توزيع</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
  <div class="secT">توزيع المستخلصات على المراحل</div>
  <div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>المستخلص</th><th class="n">الأعمال</th><th>التوزيع</th><th>الأساس</th><th></th></tr></thead><tbody>${I.map(i => `<tr><td data-l="المستخلص"><b>${i.no}</b> ${esc(i.title || '')}</td><td class="n" data-l="الأعمال">${nf(W[i.id].w, 0)}</td><td data-l="التوزيع" style="font-size:12px">${PH.filter(p => W[i.id].m[p.n] > 1).map(p => `${p.n}: ${nf(W[i.id].m[p.n], 0)}`).join(' · ') || '–'}</td><td data-l="الأساس">${{ lines: 'من بنود المستخلص', manual: 'توزيع يدوي', est: '<span class="tag">تقديري حسب المصروف</span>' }[W[i.id].src]}</td><td class="qa">${ed && W[i.id].src !== 'lines' ? `<button class="xs" data-split="${i.id}">توزيع</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>
  ${anyEst ? '<p class="mut" style="font-size:12px">المستخلصات القديمة مالهاش بنود بمراحل، فاتوزعت بنسبة المصروف الفعلي لكل مرحلة (لأن الشغل بالتكلفة + 15%). لو عندك التوزيع الحقيقي دوس "توزيع" ودخّله.</p>' : ''}`;
  const claimDoc = r => { const w = open('', '_blank'); if (!w) return toast('افتح النوافذ المنبثقة'); w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>مطالبة دفعة – ${esc(r.p.name)}</title><style>body{font-family:"Segoe UI",Tahoma,sans-serif;margin:30px;color:#111}h1{font-size:20px}table{border-collapse:collapse;width:100%;margin-top:14px}td{border:1px solid #999;padding:7px 10px}td:first-child{background:#f3f1ec;font-weight:700;width:55%}.big td{font-size:18px;font-weight:700;color:#b3261e}.sig{display:flex;justify-content:space-around;margin-top:60px;font-weight:700}@page{size:A4;margin:16mm}</style></head><body>
    <h1>مطالبة بدفعة مقدمة – ${esc(proj.name)}</h1><p>السادة / ${esc(proj.owner_name)}<br>التاريخ: ${fmtD(today())}</p><p>بالإشارة للاتفاق على صرف دفعة مقدمة بنسبة ${Math.round(AP * 100)}% من السعر التقديري لكل مرحلة، نرجو صرف الدفعة الموضحة لمرحلة <b>${r.p.n}. ${esc(r.p.name)}</b>:</p>
    <table><tr><td>السعر التقديري للمرحلة</td><td>${nf(r.price, 0)} ج.م</td></tr><tr><td>الدفعة المقدمة المستحقة (${Math.round(AP * 100)}%)</td><td>${nf(r.req, 0)} ج.م</td></tr><tr><td>المستلم من الدفعات المقدمة للمرحلة</td><td>${nf(r.got, 0)} ج.م</td></tr>${r.ask ? `<tr><td>مطالبات سابقة لم تصرف</td><td>${nf(r.ask, 0)} ج.م</td></tr>` : ''}<tr><td>المخصوم من المقدم في المستخلصات</td><td>${nf(r.ded, 0)} ج.م</td></tr><tr><td>المنصرف الفعلي على المرحلة</td><td>${nf(r.out, 0)} ج.م</td></tr><tr><td>إجمالي الوارد للمرحلة (مقدم + مستخلصات)</td><td>${nf(r.inflow, 0)} ج.م</td></tr>${r.def ? `<tr><td>العجز في تمويل المرحلة</td><td>${nf(r.def, 0)} ج.م</td></tr>` : ''}<tr class="big"><td>المطلوب صرفه</td><td>${nf(r.claim, 0)} ج.م</td></tr></table>
    <div class="sig"><span>الحسابات</span><span>المدير التنفيذي</span></div><script>onload=()=>print()<\/script></body></html>`); w.document.close(); };
  const splitForm = i => { const d = document.createElement('dialog'); d.className = 'adlg'; const m = W[i.id].m;
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">توزيع مستخلص ${i.no} على المراحل</h3><button type="button" class="dx">✕</button></div><p class="mut" style="font-size:13px">قيمة الأعمال ${nf(W[i.id].w, 0)} – المجموع لازم يساويها.</p><form class="grid">${PH.map(p => `<label>${p.n}. ${esc(p.name)}<input type="number" step="any" data-n="${p.n}" value="${m[p.n] > 1 ? Math.round(m[p.n]) : ''}"></label>`).join('')}<p class="wide" id="spT"></p><div class="acts wide" style="margin:0"><button class="p">حفظ</button>${i.phase_split ? '<button type="button" id="spClr">رجّع للتقديري</button>' : ''}</div></form>`;
    document.body.append(d); d.showModal(); const f = d.querySelector('form'), tot = () => [...f.querySelectorAll('[data-n]')].reduce((s, e) => s + (+e.value || 0), 0), upd = () => { const t = tot(), df = W[i.id].w - t; d.querySelector('#spT').innerHTML = `المجموع ${nf(t, 0)}${Math.abs(df) > 1 ? ` · <span class="bad">${df > 0 ? 'ناقص' : 'زيادة'} ${nf(Math.abs(df), 0)}</span>` : ' ✔'}`; }; f.oninput = upd; upd();
    const save = async v => { const { error } = await S.sb.from('owner_invoices').update({ phase_split: v }).eq('id', i.id); if (error) return toast(error.message); d.close(); d.remove(); toast('اتحفظ التوزيع'); renderPhFin(); };
    d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } if (e.target.id === 'spClr') save(null); };
    f.onsubmit = e => { e.preventDefault(); if (Math.abs(W[i.id].w - tot()) > 1) return toast('المجموع لازم يساوي قيمة الأعمال'); save(Object.fromEntries([...f.querySelectorAll('[data-n]')].filter(e => +e.value).map(e => [e.dataset.n, +e.value]))); }; };
  $('#pfAp') && ($('#pfAp').onclick = async () => { const v = prompt('نسبة الدفعة المقدمة من السعر التقديري للمرحلة %', Math.round(AP * 100)); if (v == null || !(+v >= 0 && +v <= 100)) return; const { error } = await S.sb.from('projects').update({ adv_pct: +v / 100 }).eq('id', P.id); if (error) return toast(error.message); renderPhFin(); });
  $('#main').onclick = e => { const a = e.target.closest('[data-padd]'); if (a) { const n = a.dataset.ph && +a.dataset.ph, r = n && rows.find(x => x.p.n === n); return payForm(a.dataset.padd, {}, null, renderPhFin, n ? { phases: [n], amount: r.advRem ? Math.round(r.advRem) : '' } : {}); }
    const cl = e.target.closest('[data-claim]'); if (cl) { const r = rows.find(x => x.p.n === +cl.dataset.claim); if (ed && confirm('تسجّل المطالبة كدفعة مقدمة "مطلوبة" عشان تتابعها؟')) payForm('advance', {}, null, renderPhFin, { title: 'مطالبة دفعة مقدمة', phases: [r.p.n], amount: Math.round(r.claim), status: 'requested', notes: 'مطالبة ' + fmtD(today()) }); return claimDoc(r); }
    const pe = e.target.closest('[data-ped]'); if (pe) return payForm(null, PY.find(y => y.id === pe.dataset.ped), null, renderPhFin);
    const sp = e.target.closest('[data-split]'); if (sp) splitForm(I.find(i => i.id === sp.dataset.split)); };
}
const DEDC = { retention: 'استقطاع لحين الاستكمال', design: 'تصميمات', quality: 'جودة / أعمال', dispute: 'محل خلاف', other: 'أخرى' };
const DEDS = { open: ['مفتوح', 'warn'], ready: ['جاهز للمطالبة', 'ok'], claimed: ['اتطالب بيه', 'pend'], collected: ['اتحصّل', 'ok'], waived: ['اتنازلنا عنه', 'mut'] };
async function renderDed() {
  const P = S.P, delOk = can('dedDel', P.id), V = (S.dd ||= { st: 'live' });
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const [dq, iq] = await Promise.all([S.sb.from('owner_deductions').select('*').eq('project_id', P.id).order('created_at'), S.sb.from('owner_invoices').select('id,no,inv_date,status').eq('project_id', P.id).order('no')]);
  if (dq.error) return $('#main').innerHTML = `<div class="note">${esc(dq.error.message)}</div>`;
  const D = dq.data || [], I = iq.data || [], ino = id => I.find(i => i.id === id)?.no, live = x => !['collected', 'waived'].includes(x.status);
  const rem = x => Math.max(+x.amount - +x.recovered, 0), gross = x => rem(x) * (1 + +x.fee_pct), sum = (A, f) => A.reduce((t, x) => t + f(x), 0);
  const L = D.filter(live), rdy = L.filter(x => x.status === 'ready'), list = D.filter(x => V.st === 'all' || (V.st === 'live' ? live(x) : x.status === V.st));
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">الخصومات المعلقة على المالك</h2><p class="mut" style="margin:2px 0 0;font-size:13px">أي مبلغ المالك خصمه أو استقطعه من مستخلص لحين استكمال أعمال أو تسوية. بتفضل ظاهرة هنا للحسابات والمكتب الفني لحد ما تتحصل.</p></div><div class="acts" style="margin:0"><button class="p" id="ddAdd">+ خصم جديد</button></div></div>
  <div class="kpis"><div class="kpi${L.length ? ' k-warn' : ''}"><b>${money(sum(L, gross))}</b><span>مستحق تحصيله (شامل الأتعاب)<br><small>أعمال ${money(sum(L, rem))} · ${L.length} بند</small></span></div>
  <div class="kpi${rdy.length ? ' k-ok' : ''}"><b>${money(sum(rdy, gross))}</b><span>جاهز للمطالبة في المستخلص الجاي<br><small>${rdy.length} بند</small></span></div>
  <div class="kpi"><b>${money(sum(D, x => +x.recovered))}</b><span>اتحصّل لحد دلوقتي<br><small>أعمال</small></span></div></div>
  <div class="acts" style="margin:6px 0">${[['live', 'المفتوحة'], ['ready', 'جاهزة للمطالبة'], ['collected', 'اتحصّلت'], ['all', 'الكل']].map(([k, l]) => `<button class="${V.st === k ? 'p' : ''}" data-st="${k}">${l}</button>`).join('')}</div>
  ${list.length ? `<div class="card" style="padding:0"><div class="scroll"><table class="actb stack"><thead><tr><th>المستخلص</th><th>السبب</th><th>المطلوب علشان يتحصل</th><th class="n">المخصوم</th><th class="n">اتحصّل</th><th class="n">الباقي + أتعاب</th><th>الحالة</th><th></th></tr></thead><tbody>
  ${list.map(x => `<tr><td data-l="المستخلص">${x.invoice_id ? 'مستخلص ' + ino(x.invoice_id) : '–'}</td><td data-l="السبب"><b>${esc(x.reason)}</b><div class="mut" style="font-size:11px">${DEDC[x.category]}${x.phase_n ? ' · مرحلة ' + x.phase_n : ''}</div></td>
  <td data-l="المطلوب">${esc(x.condition || '–')}${x.tech_note ? `<div class="mut" style="font-size:11px">📐 ${esc(x.tech_note)}</div>` : ''}${x.acct_note ? `<div class="mut" style="font-size:11px">💰 ${esc(x.acct_note)}</div>` : ''}</td>
  <td class="n" data-l="المخصوم">${nf(x.amount, 0)}</td><td class="n" data-l="اتحصّل">${+x.recovered ? nf(x.recovered, 0) + (x.recovered_invoice_id ? `<div class="mut" style="font-size:11px">في مستخلص ${ino(x.recovered_invoice_id)}</div>` : '') : '–'}</td>
  <td class="n" data-l="الباقي"><b>${nf(gross(x), 0)}</b></td><td data-l="الحالة"><span class="tag ${DEDS[x.status][1]}">${DEDS[x.status][0]}</span></td><td class="qa"><button class="xs" data-ded="${x.id}">تعديل</button></td></tr>`).join('')}
  </tbody></table></div></div>` : '<div class="note">مفيش خصومات في الفلتر ده.</div>'}`;
  const form = (x = {}) => { const d = document.createElement('dialog'); d.className = 'adlg';
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.id ? 'تعديل خصم' : '+ خصم جديد'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    <label>المستخلص اللي اتخصم منه<select name="inv"><option value="">–</option>${I.map(i => `<option value="${i.id}"${i.id === x.invoice_id ? ' selected' : ''}>مستخلص ${i.no}${i.inv_date ? ' – ' + fmtD(i.inv_date) : ''}</option>`).join('')}</select></label>
    <label>النوع<select name="cat">${Object.entries(DEDC).map(([k, l]) => `<option value="${k}"${k === (x.category || 'retention') ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label style="grid-column:1/-1">السبب<input name="reason" required value="${esc(x.reason || '')}"></label>
    <label>المبلغ المخصوم (قيمة أعمال قبل الأتعاب)<input name="amount" type="number" step="any" required value="${x.amount ?? ''}"></label>
    <label>نسبة الأتعاب %<input name="fee" type="number" step="any" value="${Math.round((x.fee_pct ?? 0.15) * 100)}"></label>
    <label style="grid-column:1/-1">المطلوب علشان يتحصل (الأعمال اللي لازم تكمل)<input name="cond" value="${esc(x.condition || '')}"></label>
    <label>المرحلة<input name="ph" type="number" value="${x.phase_n ?? ''}"></label>
    <label>الحالة<select name="st">${Object.entries(DEDS).map(([k, l]) => `<option value="${k}"${k === (x.status || 'open') ? ' selected' : ''}>${l[0]}</option>`).join('')}</select></label>
    <label>اتحصّل منه (أعمال)<input name="rec" type="number" step="any" value="${x.recovered ?? 0}"></label>
    <label>اتحصّل في مستخلص<select name="rinv"><option value="">–</option>${I.map(i => `<option value="${i.id}"${i.id === x.recovered_invoice_id ? ' selected' : ''}>مستخلص ${i.no}</option>`).join('')}</select></label>
    <label style="grid-column:1/-1">ملاحظة المكتب الفني<input name="tn" value="${esc(x.tech_note || '')}"></label>
    <label style="grid-column:1/-1">ملاحظة الحسابات<input name="an" value="${esc(x.acct_note || '')}"></label>
    <div class="acts" style="grid-column:1/-1"><button class="p">حفظ</button>${x.id && delOk ? '<button type="button" class="danger" id="ddDel">حذف</button>' : ''}</div></form>`;
    document.body.append(d); d.showModal(); const f = d.querySelector('form');
    d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } if (e.target.id === 'ddDel' && confirm('تحذف الخصم ده؟')) { const { error } = await S.sb.from('owner_deductions').delete().eq('id', x.id); if (error) return toast(error.message); d.close(); d.remove(); renderDed(); } };
    f.onsubmit = async e => { e.preventDefault(); const v = { project_id: P.id, invoice_id: f.inv.value || null, category: f.cat.value, reason: f.reason.value.trim(), amount: +f.amount.value, fee_pct: (+f.fee.value || 0) / 100, condition: f.cond.value.trim() || null, phase_n: f.ph.value ? +f.ph.value : null, status: f.st.value, recovered: +f.rec.value || 0, recovered_invoice_id: f.rinv.value || null, tech_note: f.tn.value.trim() || null, acct_note: f.an.value.trim() || null };
      if (v.recovered >= v.amount && v.status !== 'waived') v.status = 'collected';
      const { error } = x.id ? await S.sb.from('owner_deductions').update(v).eq('id', x.id) : await S.sb.from('owner_deductions').insert(v); if (error) return toast(error.message); d.close(); d.remove(); toast('اتحفظ'); renderDed(); }; };
  $('#ddAdd').onclick = () => form();
  $('#main').onclick = e => { const b = e.target.closest('[data-st]'); if (b) { V.st = b.dataset.st; return renderDed(); } const t = e.target.closest('[data-ded]'); if (t) form(D.find(x => x.id === t.dataset.ded)); };
}
async function renderFinAll() {
  const PS = finPids(), sum = (A, f) => A.reduce((s, x) => s + (+f(x) || 0), 0), got = x => x.status === 'received';
  const rows = await Promise.all(PS.map(async pid => { const p = S.projects.find(x => x.id === pid), A = can('acct', pid), cost = can('ledger', pid), rv = can('ledgerEd', pid);
    const [iv, py, lg, pend] = await Promise.all([A ? S.sb.from('owner_invoices').select('*').eq('project_id', pid) : { data: [] }, A ? S.sb.from('owner_payments').select('*').eq('project_id', pid) : { data: [] }, cost ? S.sb.rpc('ledger_summary', { p_project: pid }) : { data: [] }, rv ? S.sb.from('ledger_entries').select('id', { count: 'exact', head: true }).eq('project_id', pid).eq('status', 'submitted') : { count: 0 }]);
    const I = (iv.data || []).filter(i => i.status !== 'draft'), PY = py.data || [];
    const R = I.map(i => { const q = invPay(i), L = PY.filter(x => x.kind === 'invoice' && x.invoice_id === i.id), paid = sum(L.filter(got), x => x.amount), assumed = !L.length && i.status === 'paid'; return { ...q, adv: q.works * (1 - +i.pay_pct), paid: assumed ? q.net : paid, rem: assumed ? 0 : Math.max(q.net - paid, 0) }; });
    const advGot = sum(PY.filter(x => x.kind === 'advance' && got(x)), x => x.amount), recv = advGot + sum(R, r => r.paid) + sum(PY.filter(x => x.kind === 'other' && got(x)), x => x.amount);
    return { p, A, cost, rv, n: I.length, billed: sum(R, r => r.works + r.fee), recv, rem: Math.max(sum(R, r => r.works + r.fee) - recv, 0), advBal: recv - sum(R, r => r.works + r.fee), exp: sum(lg.data || [], x => x.expense), pend: pend.count || 0, first: finViews(pid)[0] }; }));
  const anyA = rows.some(r => r.A), anyC = rows.some(r => r.cost), anyR = rows.some(r => r.rv), T = k => sum(rows, r => r[k]);
  const td = (r, k, l, cls = '') => `<td class="n ${cls}" data-l="${l}">${r.A || k === 'exp' && r.cost ? nf(r[k], 0) : '–'}</td>`;
  $('#main').innerHTML = `${anyA ? `<div class="kpis">
    <div class="kpi"><b>${money(T('billed'))}</b><span>قيمة المستخلصات المقدمة<br><small>كل المشروعات</small></span></div>
    <div class="kpi k-ok"><b>${money(T('recv'))}</b><span>إجمالي المحصّل من الملاك</span></div>
    <div class="kpi${T('rem') > 0 ? ' k-bad' : ''}"><b>${money(T('rem'))}</b><span>متأخرات على الملاك</span></div>
    ${anyC ? `<div class="kpi"><b>${money(T('exp'))}</b><span>المصروف الفعلي</span></div>` : ''}
    ${anyR ? `<div class="kpi${T('pend') ? ' k-warn' : ''}"><b>${T('pend')}</b><span>قيود وتصفيات عهدة مستنية المراجعة</span></div>` : ''}</div>` : ''}
  <div class="card" style="padding:0"><div class="scroll"><table class="actb stack"><thead><tr><th>المشروع</th>${anyA ? '<th class="n">المستخلصات</th><th class="n">قيمتها</th><th class="n">المحصّل</th><th class="n">المتأخرات</th><th class="n">فائض حساب العميل</th>' : ''}${anyC ? '<th class="n">المصروف الفعلي</th>' : ''}${anyR ? '<th class="n">مستني مراجعة</th>' : ''}<th></th></tr></thead><tbody>
  ${rows.map(r => `<tr><td data-l="المشروع"><a href="#p/${r.p.id}/${r.first}"><b>${esc(r.p.name)}</b></a><div class="mut" style="font-size:11px">${esc(r.p.place || '')}</div></td>${anyA ? `<td class="n" data-l="المستخلصات">${r.A ? r.n : '–'}</td>${td(r, 'billed', 'قيمتها')}${td(r, 'recv', 'المحصّل')}${td(r, 'rem', 'المتأخرات', r.rem > 0 ? 'bad' : '')}${td(r, 'advBal', 'فائض حساب العميل', r.advBal < 0 ? 'bad' : '')}` : ''}${anyC ? td(r, 'exp', 'المصروف الفعلي') : ''}${anyR ? `<td class="n" data-l="مستني مراجعة">${r.rv ? (r.pend ? `<a href="#p/${r.p.id}/custody"><b>${r.pend}</b></a>` : '✔') : '–'}</td>` : ''}<td class="qa">${finViews(r.p.id).map(v => `<a class="btn xs" href="#p/${r.p.id}/${v}">${VIEWS.find(x => x[0] === v)[1]}</a>`).join(' ')}</td></tr>`).join('')}
  ${anyA && rows.length > 1 ? `<tr class="tot"><td>الإجمالي</td><td class="n">${T('n')}</td><td class="n">${nf(T('billed'), 0)}</td><td class="n">${nf(T('recv'), 0)}</td><td class="n">${nf(T('rem'), 0)}</td><td class="n">${nf(T('advBal'), 0)}</td>${anyC ? `<td class="n">${nf(T('exp'), 0)}</td>` : ''}${anyR ? `<td class="n">${T('pend')}</td>` : ''}<td></td></tr>` : ''}</tbody></table></div></div>
  <p class="mut" style="font-size:12px">اختار المشروع من فوق عشان تدخل على المستخلصات والدفعات والقيود والعهدة بتاعته.</p>`;
}
async function renderAcct() {
  const P = S.P, ed = can('acctEdit', P.id), cost = can('ledger', P.id), V = (S.ac ||= { list: 'all' });
  if (V.pid !== P.id) { V.pid = P.id; V.list = 'all'; }
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const [iv, py, lg] = await Promise.all([S.sb.from('owner_invoices').select('*').eq('project_id', P.id).order('no'), S.sb.from('owner_payments').select('*').eq('project_id', P.id).order('pay_date', { ascending: true, nullsFirst: true }).order('created_at'), cost ? S.sb.rpc('ledger_summary', { p_project: P.id }) : Promise.resolve({ data: [] })]);
  if (iv.error || py.error) return $('#main').innerHTML = `<div class="note">${esc((iv.error || py.error).message)}</div>`;
  const I = iv.data || [], PY = py.data || [], LG = lg.data || [], got = x => x.status === 'received';
  const R = I.map(i => { const p = invPay(i), adv = p.ded, L = PY.filter(x => x.kind === 'invoice' && x.invoice_id === i.id), paid = L.filter(got).reduce((s, x) => s + +x.amount, 0), assumed = !L.length && i.status === 'paid';
    return { i, ...p, adv, paid, assumed, rem: i.status === 'draft' ? 0 : assumed ? 0 : Math.max(p.net - paid, 0), over: paid - p.net, last: L.filter(got).map(x => x.pay_date).filter(Boolean).sort().pop() }; });
  const live = R.filter(r => r.i.status !== 'draft'), sum = (A, f) => A.reduce((s, x) => s + (+f(x) || 0), 0);
  const AD = PY.filter(x => x.kind === 'advance'), advGot = sum(AD.filter(got), x => x.amount), advReq = sum(AD.filter(x => !got(x)), x => x.amount), advUsed = sum(live, r => r.adv), advBal = advGot - advUsed;
  const due = sum(live, r => r.net), invPaid = sum(live, r => r.assumed ? r.net : r.paid), other = sum(PY.filter(x => x.kind === 'other' && got(x)), x => x.amount), recv = advGot + invPaid + other, rem = sum(live, r => r.rem);
  const billed = sum(live, r => r.works + r.fee), pBal = recv - billed, pRem = Math.max(-pBal, 0), exp = sum(LG, x => x.expense), lrev = sum(LG, x => x.revenue);
  const phName = n => P.phaseProg.find(x => x.n === n)?.name || '';
  const pr = x => `${x.direct ? '<span class="tag" title="المالك دفعها مباشر لطرف تالت – بتتحسب في تسوية المالك بس مش وارد خزينة">مدفوع مباشر</span> ' : ''}${PAYK[x.kind]}${x.kind === 'invoice' ? ' – مستخلص ' + (I.find(i => i.id === x.invoice_id)?.no ?? '؟') : ''}${x.phase_ns?.length ? ' – ' + x.phase_ns.map(n => n + '. ' + phName(n)).join('، ') : ''}`;
  const acts = x => ed ? `<button data-ped="${x.id}">تعديل</button><button class="danger" data-pdel="${x.id}">حذف</button>` : '';
  const LIST = PY.filter(x => V.list === 'all' || x.kind === V.list).slice().reverse();
  { const wk = sum(live, r => r.works), fe = sum(live, r => r.fee), cs = recv - wk - fe, inner = can('ded', P.id), ln = (l, v, cls = '') => `<tr><td>${l}</td><td class="n ${cls}">${nf(v, 0)}</td></tr>`;
    const draw = F => { const el = $('#surp'); if (!el) return; const op = F.filter(x => x.status === 'open'), ub = op.filter(x => x.kind === 'unbilled'), pa = op.filter(x => x.kind === 'payable'), us = sum(ub, x => x.amount), ps = sum(pa, x => x.amount), co = cs - us - ps;
      el.innerHTML = `<div class="secT">الفائض</div><div class="acgrid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));align-items:start">
      <div class="card"><b>حساب العميل</b><table class="actb" style="margin-top:6px"><tbody>${ln('إجمالي الدفعات المقدمة', advGot)}${ln('+ المدفوع نقدي على المستخلصات (الـ50% + الأتعاب)', recv - advGot)}${ln('− قيمة الأعمال في المستخلصات', wk)}${ln('− أتعاب الشركة على الأعمال', fe)}<tr class="tot"><td>${cs < 0 ? 'عجز' : 'فائض'} حساب العميل (رصيد المقدم المتاح)</td><td class="n ${cs < 0 ? 'bad' : 'ok'}">${nf(cs, 0)}</td></tr></tbody></table><p class="mut" style="font-size:12px;margin:6px 0 0">يعني من مقدم ${money(advGot)} اتسحب على الأعمال ${money(wk + fe - (recv - advGot))} (الجزء اللي ما اتدفعش نقدي من المستخلصات)، والمتاح ${money(cs)}.</p></div>
      ${inner ? `<div class="card"><b>الفائض الفعلي للشركة</b><table class="actb" style="margin-top:6px"><tbody>${ln('فائض حساب العميل', cs)}${ln(`− مصروفات جديدة لسه ما دخلتش مستخلص (${ub.length})`, us)}${ln(`− مستحقات مقاولين وموردين مش مسددة (${pa.length})`, ps)}<tr class="tot"><td>${co < 0 ? 'عجز' : 'فائض'} فعلي</td><td class="n ${co < 0 ? 'bad' : 'ok'}">${nf(co, 0)}</td></tr></tbody></table>
      <div class="acts" style="margin-top:8px"><button class="xs" data-fp="unbilled">+ مصروف مش في مستخلص</button><button class="xs" data-fp="payable">+ مستحق لمقاول/مورد</button></div>
      ${op.length ? `<table class="actb stack" style="margin-top:8px"><tbody>${op.map(x => `<tr><td data-l="البند"><span class="tag ${x.kind === 'unbilled' ? 'pend' : 'warn'}">${x.kind === 'unbilled' ? 'مش في مستخلص' : 'مستحق'}</span> ${esc(x.description)}${x.party ? `<div class="mut" style="font-size:11px">${esc(x.party)}${x.due_date ? ' · ' + fmtD(x.due_date) : ''}</div>` : ''}</td><td class="n" data-l="المبلغ">${nf(x.amount, 0)}</td><td class="qa"><button class="xs" data-fpe="${x.id}">تعديل</button></td></tr>`).join('')}</tbody></table>` : '<p class="mut" style="font-size:12px;margin:8px 0 0">مفيش بنود مفتوحة. سجّل المصروفات اللي هتتسحب في المستخلص الجاي ومستحقات المقاولين علشان الفائض الفعلي يبقى صح.</p>'}</div>` : ''}</div>`;
      el.onclick = e => { const a = e.target.closest('[data-fp]'), b = e.target.closest('[data-fpe]'); if (a) fpForm({ kind: a.dataset.fp }); if (b) fpForm(F.find(x => x.id === b.dataset.fpe)); }; };
    const fpForm = (x = {}) => { const d = document.createElement('dialog'); d.className = 'adlg';
      d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.kind === 'payable' ? 'مستحق لمقاول / مورد' : 'مصروف جديد مش في مستخلص'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
      <label>النوع<select name="kind"><option value="unbilled"${x.kind === 'unbilled' ? ' selected' : ''}>مصروف هيتسحب في المستخلص الجاي</option><option value="payable"${x.kind === 'payable' ? ' selected' : ''}>مستحق لمقاول / مورد مش مسدد</option></select></label>
      <label>المبلغ<input name="amount" type="number" step="any" required value="${x.amount ?? ''}"></label>
      <label style="grid-column:1/-1">البيان<input name="desc" required value="${esc(x.description || '')}"></label>
      <label>المقاول / المورد<input name="party" value="${esc(x.party || '')}"></label><label>المرحلة<input name="ph" type="number" value="${x.phase_n ?? ''}"></label>
      <label>تاريخ الاستحقاق<input name="due" type="date" value="${x.due_date || ''}"></label>
      <label>الحالة<select name="st"><option value="open">مفتوح</option><option value="done"${x.status === 'done' ? ' selected' : ''}>${x.kind === 'payable' ? 'اتسدد' : 'دخل مستخلص'}</option></select></label>
      <label style="grid-column:1/-1">ملاحظة<input name="note" value="${esc(x.note || '')}"></label>
      <div class="acts" style="grid-column:1/-1"><button class="p">حفظ</button>${x.id && can('dedDel', P.id) ? '<button type="button" class="danger" id="fpDel">حذف</button>' : ''}</div></form>`;
      document.body.append(d); d.showModal(); const f = d.querySelector('form'), close = () => { d.close(); d.remove(); };
      d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) close(); if (e.target.id === 'fpDel' && confirm('تحذف البند ده؟')) { const { error } = await S.sb.from('fin_pending').delete().eq('id', x.id); if (error) return toast(error.message); close(); renderAcct(); } };
      f.onsubmit = async e => { e.preventDefault(); const v = { project_id: P.id, kind: f.kind.value, amount: +f.amount.value, description: f.desc.value.trim(), party: f.party.value.trim() || null, phase_n: f.ph.value ? +f.ph.value : null, due_date: f.due.value || null, status: f.st.value, note: f.note.value.trim() || null };
        const { error } = x.id ? await S.sb.from('fin_pending').update(v).eq('id', x.id) : await S.sb.from('fin_pending').insert(v); if (error) return toast(error.message); close(); toast('اتحفظ'); renderAcct(); }; };
    if (inner) S.sb.from('fin_pending').select('*').eq('project_id', P.id).order('created_at').then(({ data }) => draw(data || [])); else setTimeout(() => draw([]));
  }
  if (can('ded', P.id)) S.sb.from('owner_deductions').select('amount,recovered,fee_pct,status').eq('project_id', P.id).then(({ data }) => { const L = (data || []).filter(x => !['collected', 'waived'].includes(x.status)), t = L.reduce((s, x) => s + Math.max(+x.amount - +x.recovered, 0) * (1 + +x.fee_pct), 0), el = $('#dedNote'); if (el && L.length) el.innerHTML = `<div class="note">⏳ فيه <b>${money(t)}</b> خصومات معلّقة على المالك (${L.length} بند) لسه هتتحصل بعد استكمال الأعمال. <a href="#p/${P.id}/ded">الخصومات المعلقة ←</a></div>`; });
  const costRows = (() => { const m = {}; LG.forEach(x => { const k = x.phase_n || 0; (m[k] ||= { n: k, e: 0, r: 0 }); m[k].e += +x.expense; m[k].r += +x.revenue; }); return Object.values(m).sort((a, b) => (a.n || 99) - (b.n || 99)); })();
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">الحسابات</h2><p class="mut" style="margin:2px 0 0;font-size:13px">المستخلصات والدفعات المستلمة من المالك على كل مستخلص، والدفعات المقدمة واللي اتخصم منها${cost ? '، والمصروف الفعلي من شيت الحسابات' : ''}.</p></div>${ed ? '<div class="acts" style="margin:0"><button class="p" data-padd="invoice">+ وارد دفعة مستخلص</button><button data-padd="advance">+ وارد دفعة مقدمة</button><button data-padd="other">+ وارد آخر</button></div>' : ''}</div>
  <div class="kpis">
    <div class="kpi"><b>${money(billed)}</b><span>قيمة المستخلصات المقدمة<br><small>أعمال ${money(sum(live, r => r.works))} + أتعاب ${money(sum(live, r => r.fee))}</small></span></div>
    <div class="kpi k-ok"><b>${money(recv)}</b><span>إجمالي المحصّل من المالك<br><small>مقدم ${money(advGot)} + مستخلصات ${money(invPaid)}${other ? ' + أخرى ' + money(other) : ''}</small></span></div>
    <div class="kpi${pRem > 0 ? ' k-bad' : ''}"><b>${money(pRem)}</b><span>متأخرات على المالك<br><small>قيمة المستخلصات − كل المحصّل</small></span></div>
    <div class="kpi${pBal < 0 ? ' k-bad' : ''}"><b>${money(Math.max(pBal, 0))}</b><span>فائض حساب العميل<br><small>المحصّل − (الأعمال + الأتعاب)${advReq ? ' · مطلوب ' + money(advReq) : ''}</small></span></div>
    ${cost ? `<div class="kpi${recv - exp < 0 ? ' k-warn' : ''}"><b>${money(exp)}</b><span>المصروف الفعلي (شيت الحسابات)<br><small>${recv - exp >= 0 ? 'المحصّل أكبر بـ ' + money(recv - exp) : 'المصروف أكبر من المحصّل بـ ' + money(exp - recv)}</small></span></div>` : ''}
  </div>
  <div id="surp"></div><div id="dedNote"></div>${false ? `<div class="note">المخصوم من الدفعات المقدمة (${money(advUsed)}) أكبر من المقدم المستلم (${money(advGot)}). يا إما فيه دفعات مقدمة لسه ماتسجلتش، يا إما المستخلصات الجاية محتاجة تتصرف بنسبة أعلى.</div>` : ''}
  <div class="secT">المستخلصات والدفعات</div>
  ${I.length ? `<div class="card" style="padding:0"><div class="scroll"><table class="actb stack"><thead><tr><th>المستخلص</th><th>الحالة</th><th class="n">الأعمال</th><th class="n">الأتعاب</th><th class="n">يتخصم من المقدم</th><th class="n">صافي المستحق</th><th class="n">المنصرف</th><th class="n" title="بنسبة الصرف المسجلة على المستخلص – الموقف الفعلي في الكروت فوق">المتبقي بالنسبة</th><th></th></tr></thead><tbody>
    ${R.map(r => `<tr class="${r.i.status === 'draft' ? 'dim' : ''}"><td data-l="المستخلص"><a href="#p/${P.id}/inv" data-iv="${r.i.id}"><b>${r.i.no}</b> ${esc(r.i.title || '')}</a><div class="mut" style="font-size:11px">${r.i.inv_date ? fmtD(r.i.inv_date) : 'بدون تاريخ'}${r.last ? ' · آخر دفعة ' + fmtD(r.last) : ''}</div></td><td data-l="الحالة"><span class="st ${IST[r.i.status][0]}">${IST[r.i.status][1]}</span></td>
      <td class="n" data-l="الأعمال">${nf(r.works, 0)}</td><td class="n" data-l="الأتعاب">${nf(r.fee, 0)}</td><td class="n" data-l="يتخصم من المقدم">${nf(r.adv, 0)}<div class="mut" style="font-size:11px">${Math.round((1 - r.i.pay_pct) * 100)}%</div></td><td class="n" data-l="صافي المستحق"><b>${nf(r.net, 0)}</b></td>
      <td class="n" data-l="المنصرف">${r.assumed ? '<span class="mut" title="المستخلص حالته اتصرف ومفيش تفاصيل دفعات متسجلة">اتصرف كله*</span>' : r.paid ? nf(r.paid, 0) : '–'}</td><td class="n ${r.rem > 0 ? 'bad' : ''}" data-l="المتبقي">${r.i.status === 'draft' ? 'مسودة' : r.over > 1 ? '<span class="mut">زيادة ' + nf(r.over, 0) + '</span>' : r.rem > 0 ? nf(r.rem, 0) : '✔'}</td>
      <td class="qa">${ed && r.i.status !== 'draft' ? `<button data-padd="invoice" data-inv="${r.i.id}">+ دفعة</button>` : ''}</td></tr>`).join('')}
    <tr class="tot"><td>الإجمالي</td><td></td><td class="n" data-l="الأعمال">${nf(sum(live, r => r.works), 0)}</td><td class="n" data-l="الأتعاب">${nf(sum(live, r => r.fee), 0)}</td><td class="n" data-l="يتخصم من المقدم">${nf(advUsed, 0)}</td><td class="n" data-l="صافي المستحق">${nf(due, 0)}</td><td class="n" data-l="المنصرف">${nf(invPaid, 0)}</td><td class="n" data-l="المتبقي">${nf(rem, 0)}</td><td></td></tr></tbody></table></div></div>
    ${R.some(r => r.assumed) ? '<p class="mut" style="font-size:12px">* مستخلصات حالتها "اتصرف" من غير دفعات متسجلة – محسوبة مصروفة بالكامل. سجّل الدفعات الفعلية بتواريخها عشان الحساب يبقى دقيق.</p>' : ''}` : `<div class="note">لسه مفيش مستخلصات. اعملها من <a href="#p/${P.id}/inv">صفحة المستخلصات</a>.</div>`}
  <div class="secT">الدفعات المقدمة</div>
  <div class="card">${AD.length ? `<div class="advbar"><div style="width:${advGot ? Math.min(advUsed / advGot * 100, 100) : 0}%"></div></div><p class="mut" style="margin:6px 0 10px;font-size:13px">اتخصم ${money(advUsed)} من ${money(advGot)} مستلمة${advGot ? ` (${Math.round(advUsed / advGot * 100)}%)` : ''} · الخصم بيتحسب من كل مستخلص = الأعمال × (100% − نسبة الصرف)</p>
    <div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>على مرحلة</th><th class="n">المبلغ</th><th>الحالة</th><th>المرجع</th><th></th></tr></thead><tbody>${AD.map(x => `<tr><td data-l="التاريخ">${fmtD(x.pay_date)}</td><td data-l="على مرحلة">${x.phase_ns?.length ? x.phase_ns.map(n => n + '. ' + esc(phName(n))).join('، ') : '–'}${x.notes ? `<div class="mut" style="font-size:12px">${esc(x.notes)}</div>` : ''}</td><td class="n" data-l="المبلغ"><b>${nf(x.amount, 0)}</b></td><td data-l="الحالة"><span class="st ${got(x) ? 'appr' : 'pend'}">${got(x) ? 'مستلمة' : 'مطلوبة'}</span></td><td data-l="المرجع">${esc([x.method, x.ref].filter(Boolean).join(' · ')) || '–'}</td><td class="qa">${acts(x)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="mut" style="margin:0">لسه مفيش دفعات مقدمة متسجلة.${advUsed ? ` المستخلصات بتخصم ${money(advUsed)} من المقدم، فسجّل الدفعات المقدمة اللي اتصرفت.` : ''}</p>`}</div>
  <div class="secT">سجل الدفعات</div>
  <div class="sttabs" style="margin:0 0 10px"><div class="seg">${[['all', 'الكل'], ['invoice', 'دفعات المستخلصات'], ['advance', 'الدفعات المقدمة'], ['other', 'أخرى']].map(([k, l]) => `<button type="button" data-pl="${k}" class="${V.list === k ? 'on' : ''}">${l} (${k === 'all' ? PY.length : PY.filter(x => x.kind === k).length})</button>`).join('')}</div></div>
  <div class="card" style="padding:0">${LIST.length ? `<div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>الدفعة</th><th class="n">المبلغ</th><th>الحالة</th><th>طريقة الدفع والمرجع</th><th></th></tr></thead><tbody>${LIST.map(x => `<tr><td data-l="التاريخ">${fmtD(x.pay_date)}</td><td data-l="الدفعة">${esc(pr(x))}${x.notes ? `<div class="mut" style="font-size:12px">${esc(x.notes)}</div>` : ''}</td><td class="n" data-l="المبلغ"><b>${nf(x.amount, 0)}</b></td><td data-l="الحالة"><span class="st ${got(x) ? 'appr' : 'pend'}">${got(x) ? 'مستلمة' : 'مطلوبة'}</span></td><td data-l="المرجع">${esc([x.method, x.ref].filter(Boolean).join(' · ')) || '–'}</td><td class="qa">${acts(x)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mut" style="padding:14px;margin:0">مفيش دفعات.</p>'}</div>
  ${cost ? `<div class="secT">المصروف الفعلي من شيت الحسابات</div><div class="card">${costRows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>المرحلة</th><th class="n">المصروفات</th><th class="n">الإيرادات المسجلة في الشيت</th></tr></thead><tbody>${costRows.map(x => `<tr><td data-l="المرحلة">${x.n ? x.n + '. ' + esc(phName(x.n)) : 'بدون مرحلة'}</td><td class="n" data-l="المصروفات">${nf(x.e, 0)}</td><td class="n" data-l="الإيرادات">${x.r ? nf(x.r, 0) : '–'}</td></tr>`).join('')}<tr class="tot"><td>الإجمالي</td><td class="n" data-l="المصروفات">${nf(exp, 0)}</td><td class="n" data-l="الإيرادات">${nf(lrev, 0)}</td></tr></tbody></table></div>
    ${Math.abs(lrev - recv) > 1 ? `<p class="mut" style="font-size:12px;margin:6px 0 0">الإيرادات في شيت الحسابات ${money(lrev)}، والمحصّل المتسجل هنا ${money(recv)}. الفرق ${money(Math.abs(lrev - recv))} – غالباً دفعات لسه ماتسجلتش هنا.</p>` : ''}` : '<p class="mut" style="margin:0">لسه مفيش شيت حسابات مرفوع.</p>'}
    <div class="acts"><label class="btn" title="شيت الحسابات بنفس شكل شيت الغردقة. بيستبدل بيانات الإكسل القديمة.">رفع شيت الحسابات<input type="file" id="lgF" accept=".xlsx,.xls" hidden></label></div><div id="lgBox"></div></div>` : ''}`;
  $('#lgF') && ($('#lgF').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importLedger(f); });
  document.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { V.list = b.dataset.pl; renderAcct(); });
  $('#main').onclick = async e => { const iv2 = e.target.closest('[data-iv]'); if (iv2) { e.preventDefault(); (S.iv ||= {}).pid = P.id; S.iv.id = iv2.dataset.iv; S.iv.tab = 'summary'; S.iv.edit = false; location.hash = `#p/${P.id}/inv`; return; }
    const a = e.target.closest('[data-padd]'); if (a) return payForm(a.dataset.padd, {}, a.dataset.inv || null, renderAcct);
    const ed2 = e.target.closest('[data-ped]'); if (ed2) return payForm(null, PY.find(x => x.id === ed2.dataset.ped), null, renderAcct);
    const dl = e.target.closest('[data-pdel]'); if (dl) { if (dl.dataset.sure !== '1') { dl.dataset.sure = '1'; dl.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('owner_payments').delete().eq('id', dl.dataset.pdel); if (error) return toast(error.message); toast('اتحذفت'); renderAcct(); } };
}

/* ---------------- subcontractor contracts (technical office): fixed prices, change log, subcontractor invoices & deductions ---------------- */
const SCST = { draft: ['pend', 'مسودة – الأسعار لسه مش مثبتة'], active: ['appr', 'ساري – الأسعار مثبتة'], closed: ['', 'منتهي'] };
const SIST = { draft: ['pend', 'مسودة'], submitted: ['run', 'اتقدّم للمراجعة'], approved: ['appr', 'معتمد'], paid: ['appr', 'اتصرف'] };
const SCCH = { price: 'تعديل فئة', qty: 'تعديل كمية', addition: 'بند إضافي', cancel: 'إلغاء بند', other: 'تعديل آخر' };
const SDED = ['جزاءات / غرامات تأخير', 'خامات مسلّمة للمقاول', 'سلفة', 'مياه وكهرباء', 'معدات من الشركة', 'أخرى'];
const sLnCum = l => (+l.prev_qty + +l.cur_qty) * +l.rate * +l.pct, sLnCur = l => sLnCum(l) - +l.prev_value;
async function loadSubs(pid) {
  const C = (await S.sb.from('sub_contracts').select('*').eq('project_id', pid).order('created_at')).data || [], ids = C.map(c => c.id);
  if (!ids.length) return { C, I: [], CH: [], IV: [], LN: [], DD: [] };
  const [it, ch, iv] = await Promise.all([S.sb.from('sub_contract_items').select('*').in('contract_id', ids).order('sort'), S.sb.from('sub_contract_changes').select('*').in('contract_id', ids).order('change_date').order('created_at'), S.sb.from('sub_invoices').select('*').in('contract_id', ids).order('no')]);
  const IV = iv.data || [], vid = IV.map(i => i.id); let LN = [], DD = [];
  if (vid.length) { const [ln, dd] = await Promise.all([S.sb.from('sub_invoice_lines').select('*').in('invoice_id', vid).order('sort'), S.sb.from('sub_deductions').select('*').in('invoice_id', vid).order('created_at')]); LN = ln.data || []; DD = dd.data || []; }
  return { C, I: it.data || [], CH: ch.data || [], IV, LN, DD };
}
const subInvTot = (iv, D) => { const L = D.LN.filter(l => l.invoice_id === iv.id), gross = L.reduce((s, l) => s + sLnCur(l), 0), cum = L.reduce((s, l) => s + sLnCum(l), 0), ret = gross * +iv.retention_pct, adv = +iv.advance_recovery || 0, ded = D.DD.filter(d => d.invoice_id === iv.id).reduce((s, d) => s + +d.amount, 0); return { L, gross, cum, ret, adv, ded, net: gross - ret - adv - ded }; };
async function renderSubs() {
  const P = S.P, ed = can('editBoq', P.id), V = (S.sc ||= {}); if (V.pid !== P.id) { S.sc = { pid: P.id }; return renderSubs(); }
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>'; const D = V.D = await loadSubs(P.id);
  if (V.iid && D.IV.some(i => i.id === V.iid)) return subInvoice(D); V.iid = null;
  if (V.cid && D.C.some(c => c.id === V.cid)) return subContract(D); V.cid = null;
  const phName = n => P.phaseProg.find(x => x.n === n)?.name || '';
  const row = c => { const I = D.I.filter(i => i.contract_id === c.id && !i.cancelled), val = I.reduce((s, i) => s + +i.qty * +i.rate, 0), orig = D.I.filter(i => i.contract_id === c.id && i.origin === 'contract').reduce((s, i) => s + +(i.orig_qty ?? i.qty) * +(i.orig_rate ?? i.rate), 0), IV = D.IV.filter(i => i.contract_id === c.id && i.status !== 'draft').map(i => subInvTot(i, D));
    const done = IV.reduce((s, t) => s + t.gross, 0), ret = IV.reduce((s, t) => s + t.ret, 0), phs = [...new Set(I.map(i => i.phase_n).filter(Boolean))].sort((a, b) => a - b);
    return `<a href="#" class="ivcard" data-sc="${c.id}"><div style="flex:1;min-width:0"><b>${esc(c.contractor)}</b> <span class="st ${SCST[c.status][0]}">${SCST[c.status][1]}</span><div>${esc(c.title)}</div><div class="mut" style="font-size:12px">${phs.map(n => n + '. ' + esc(phName(n))).join(' · ') || 'بدون مرحلة'} · ${I.length} بند${D.CH.filter(x => x.contract_id === c.id).length ? ' · ' + D.CH.filter(x => x.contract_id === c.id).length + ' تعديل' : ''} · ${D.IV.filter(i => i.contract_id === c.id).length} مستخلص</div></div>
      <div style="text-align:left;min-width:150px"><div class="mut" style="font-size:11px">قيمة العقد${Math.abs(val - orig) > 1 && c.status !== 'draft' ? ` (الأصلية ${money(orig)})` : ''}</div><b>${money(val)}</b><div class="mut" style="font-size:11px">منفذ ${money(done)}${val ? ' (' + Math.round(done / val * 100) + '%)' : ''}${ret ? ' · تأمين محجوز ' + money(ret) : ''}</div></div></a>`; };
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">عقود المقاولين</h2><p class="mut" style="margin:2px 0 0;font-size:13px">عقد لكل مقاول بفئاته المثبتة، وكل تعديل أو إضافة بيتسجل برقم أمر التغيير وتاريخه، ومستخلص المقاول بيتعمل من بنود عقده بخصوماته. خصومات المقاول مالهاش علاقة بمستخلص المالك.</p></div>${ed ? '<button class="p" id="scNew">+ عقد مقاول جديد</button>' : ''}</div>
  ${D.C.length ? `<div class="ivlist">${D.C.map(row).join('')}</div>` : '<div class="note">لسه مفيش عقود مقاولين للمشروع ده.</div>'}`;
  $('#scNew') && ($('#scNew').onclick = () => subContractForm(null, D));
  $('#main').onclick = e => { const a = e.target.closest('[data-sc]'); if (!a) return; e.preventDefault(); V.cid = a.dataset.sc; V.tab = 'items'; renderSubs(); };
}
function subContractForm(c, D) {
  const P = S.P, d = document.createElement('dialog'); d.className = 'adlg'; c ||= {};
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${c.id ? 'بيانات العقد' : 'عقد مقاول جديد'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    <label>المقاول من القائمة<select name="vendor"><option value="">— مش في القائمة —</option>${(P.vendors || []).map(v => `<option value="${v.id}"${v.id === c.vendor_id ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
    <label>اسم المقاول<input name="contractor" value="${esc(c.vendor_id ? '' : c.contractor || '')}" placeholder="لو مش في القائمة"></label>
    <label class="wide">موضوع العقد<input name="title" required value="${esc(c.title || '')}" placeholder="مثلاً: مصنعيات الخرسانة المسلحة للهيكل"></label>
    <label>تاريخ العقد<input type="date" name="date" value="${c.contract_date || today()}"></label><label>البداية<input type="date" name="start" value="${c.start_date || ''}"></label><label>النهاية<input type="date" name="end" value="${c.end_date || ''}"></label>
    <label>تأمين أعمال (محجوز من كل مستخلص) %<input type="number" step="any" name="ret" value="${c.id ? Math.round(c.retention_pct * 1000) / 10 : 5}"></label>
    <label>دفعة مقدمة للمقاول<input type="number" step="any" name="adv" value="${c.advance_amount || 0}"></label><label>استرداد المقدم من كل مستخلص %<input type="number" step="any" name="advp" value="${c.id ? Math.round(c.advance_recovery_pct * 1000) / 10 : 0}"></label>
    <label class="wide">ملاحظات / شروط<input name="notes" value="${esc(c.notes || '')}"></label>
    <label class="wide">ملف العقد (اختياري)<input type="file" name="file" accept="${DOC_ACCEPT}"></label>
    <div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form');
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  f.onsubmit = async e => { e.preventDefault(); let v = (P.vendors || []).find(x => x.id === f.vendor.value); const name = v ? v.name : f.contractor.value.trim(); if (!name) return toast('اختار المقاول أو اكتب اسمه'); if (!v) v = await vendEnsure(name, 'exec');
    const rec = { project_id: P.id, vendor_id: v?.id || null, contractor: name, title: f.title.value.trim(), contract_date: f.date.value || null, start_date: f.start.value || null, end_date: f.end.value || null, retention_pct: (+f.ret.value || 0) / 100, advance_amount: +f.adv.value || 0, advance_recovery_pct: (+f.advp.value || 0) / 100, notes: f.notes.value.trim() || null };
    if (f.file.files[0]) { const m = { kind: 'other', title: 'عقد ' + name + ' – ' + rec.title, doc_date: rec.contract_date }; await uploadDocs([f.file.files[0]], m); if (m.ids?.[0]) rec.doc_id = m.ids[0]; }
    const { data, error } = c.id ? await S.sb.from('sub_contracts').update(rec).eq('id', c.id).select().single() : await S.sb.from('sub_contracts').insert({ ...rec, status: 'draft' }).select().single();
    if (error) return toast(error.message); d.close(); d.remove(); S.sc.cid = data.id; S.sc.tab = 'items'; renderSubs(); };
}
function subContract(D) {
  const P = S.P, V = S.sc, ed = can('editBoq', P.id), c = D.C.find(x => x.id === V.cid), I = D.I.filter(i => i.contract_id === c.id), CH = D.CH.filter(x => x.contract_id === c.id), IV = D.IV.filter(i => i.contract_id === c.id);
  const live = I.filter(i => !i.cancelled), val = live.reduce((s, i) => s + +i.qty * +i.rate, 0), orig = I.filter(i => i.origin === 'contract').reduce((s, i) => s + +(i.orig_qty ?? i.qty) * +(i.orig_rate ?? i.rate), 0);
  const T = IV.filter(i => i.status !== 'draft').map(i => subInvTot(i, D)), done = T.reduce((s, t) => s + t.gross, 0), ret = T.reduce((s, t) => s + t.ret, 0), advR = T.reduce((s, t) => s + t.adv, 0), ded = T.reduce((s, t) => s + t.ded, 0), net = T.reduce((s, t) => s + t.net, 0);
  const phName = n => P.phaseProg.find(x => x.n === n)?.name || '', draft = c.status === 'draft', code = i => i.item_id ? P.items.find(x => x.id === i.item_id)?.code || '' : '';
  const lastQ = {}; IV.forEach(iv => D.LN.filter(l => l.invoice_id === iv.id).forEach(l => { lastQ[l.contract_item_id] = +l.prev_qty + +l.cur_qty; }));
  const items = `<div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>البند</th><th>المرحلة</th><th>الوحدة</th><th class="n">الكمية</th><th class="n">الفئة</th><th class="n">القيمة</th><th class="n">المنفذ في المستخلصات</th><th></th></tr></thead><tbody>
    ${I.length ? I.map(i => `<tr class="${i.cancelled ? 'dim' : ''}"><td data-l="البند">${code(i) ? `<span class="tag">${esc(code(i))}</span> ` : ''}${esc(i.name)}${i.origin === 'addition' ? ' <span class="st run">إضافة</span>' : ''}${i.cancelled ? ' <span class="st ret">ملغي</span>' : ''}</td><td data-l="المرحلة">${i.phase_n ? i.phase_n + '. ' + esc(phName(i.phase_n)) : '–'}</td><td data-l="الوحدة">${esc(i.unit || '')}</td>
      <td class="n" data-l="الكمية">${nf(i.qty)}${i.orig_qty != null && +i.orig_qty !== +i.qty ? `<div class="mut" style="font-size:11px"><s>${nf(i.orig_qty)}</s></div>` : ''}</td><td class="n" data-l="الفئة"><b>${nf(i.rate)}</b>${i.orig_rate != null && +i.orig_rate !== +i.rate ? `<div class="mut" style="font-size:11px"><s>${nf(i.orig_rate)}</s></div>` : ''}</td><td class="n" data-l="القيمة">${nf(+i.qty * +i.rate, 0)}</td><td class="n" data-l="المنفذ">${lastQ[i.id] ? nf(lastQ[i.id]) + (+i.qty ? ` <small class="mut">(${Math.round(lastQ[i.id] / i.qty * 100)}%)</small>` : '') : '–'}</td>
      <td class="qa">${ed && !i.cancelled ? (draft ? `<button data-ied="${i.id}">تعديل</button><button class="danger" data-idel="${i.id}">حذف</button>` : `<button data-ch="price|${i.id}">تعديل فئة</button><button data-ch="qty|${i.id}">تعديل كمية</button><button class="danger" data-ch="cancel|${i.id}">إلغاء</button>`) : ''}</td></tr>`).join('') : '<tr><td colspan="8" class="mut">لسه مفيش بنود في العقد.</td></tr>'}
    <tr class="tot"><td>الإجمالي</td><td></td><td></td><td></td><td></td><td class="n" data-l="القيمة">${nf(val, 0)}</td><td class="n" data-l="المنفذ">${nf(done, 0)}</td><td></td></tr></tbody></table></div></div>
    ${ed ? `<div class="acts"><button class="p" data-spick>+ بنود من المقايسة</button><button data-sman>+ بند يدوي</button>${draft && I.length ? '<button data-sact class="p">✔ اعتماد العقد وتثبيت الأسعار</button>' : ''}</div>${draft ? '<p class="mut" style="font-size:12px">العقد لسه مسودة: تقدر تعدّل البنود بحرية. بعد "اعتماد العقد" الفئات والكميات بتتثبت، وأي تغيير بعدها بيتسجل كتعديل برقم وتاريخ، والبنود الجديدة بتتسجل كإضافة.</p>' : ''}` : ''}`;
  const changes = `<div class="card" style="padding:0">${CH.length ? `<div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>النوع</th><th>البند</th><th class="n">من</th><th class="n">إلى</th><th>أمر التغيير</th><th>ملاحظات</th></tr></thead><tbody>${CH.slice().reverse().map(x => { const i = I.find(y => y.id === x.contract_item_id); return `<tr><td data-l="التاريخ">${fmtD(x.change_date)}</td><td data-l="النوع"><span class="st ${x.change_type === 'cancel' ? 'ret' : 'run'}">${SCCH[x.change_type]}</span></td><td data-l="البند">${esc(i?.name || '–')}</td><td class="n" data-l="من">${x.old_value != null ? nf(x.old_value) : '–'}</td><td class="n" data-l="إلى">${x.new_value != null ? nf(x.new_value) : '–'}</td><td data-l="أمر التغيير">${esc(x.ref || '–')}</td><td data-l="ملاحظات">${esc(x.note || '')}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="mut" style="padding:14px;margin:0">مفيش تعديلات على العقد.</p>'}</div>`;
  const invs = `${ed && !draft ? '<div class="acts" style="margin-top:0"><button class="p" data-snew>+ مستخلص مقاول جديد</button></div>' : draft ? '<div class="note">اعتمد العقد الأول عشان تعمل مستخلصات.</div>' : ''}<div class="ivlist">${IV.slice().reverse().map(iv => { const t = subInvTot(iv, D); return `<a href="#" class="ivcard" data-si="${iv.id}"><div class="ivno">${iv.no}</div><div style="flex:1"><b>مستخلص ${iv.no}</b> <span class="st ${SIST[iv.status][0]}">${SIST[iv.status][1]}</span>${iv.owner_invoice_id ? ' <span class="tag">اتحسب في مستخلص المالك</span>' : ''}<div class="mut" style="font-size:12px">${fmtD(iv.inv_date)} · أعمال ${nf(t.gross, 0)} · خصومات ${nf(t.ret + t.adv + t.ded, 0)}</div></div><div style="text-align:left"><b>${nf(t.net, 0)}</b><div class="mut" style="font-size:11px">صافي المستحق</div></div></a>`; }).join('') || '<p class="mut">مفيش مستخلصات.</p>'}</div>`;
  $('#main').innerHTML = `<a href="#" id="scBack" class="mut" style="font-size:13px">← كل العقود</a>
  <div class="sthead"><div><h2 style="margin:2px 0">${esc(c.contractor)} <span class="st ${SCST[c.status][0]}">${SCST[c.status][1]}</span></h2><div>${esc(c.title)}</div><div class="mut" style="font-size:13px">${c.contract_date ? 'بتاريخ ' + fmtD(c.contract_date) : ''}${c.start_date ? ' · من ' + fmtD(c.start_date) : ''}${c.end_date ? ' لـ ' + fmtD(c.end_date) : ''} · تأمين ${Math.round(c.retention_pct * 1000) / 10}%${+c.advance_amount ? ' · مقدم ' + nf(c.advance_amount, 0) + ' يسترد ' + Math.round(c.advance_recovery_pct * 100) + '%' : ''}${c.notes ? ' · ' + esc(c.notes) : ''}</div>${c.doc_id && P.docs.find(x => x.id === c.doc_id) ? docChip(P.docs.find(x => x.id === c.doc_id)) : ''}</div>
    <div class="acts" style="margin:0">${ed ? `<button data-sced>بيانات العقد</button><select id="scSt" style="width:auto">${Object.entries(SCST).filter(([k]) => k !== 'draft' || draft).map(([k, [, l]]) => `<option value="${k}"${k === c.status ? ' selected' : ''}>${l.split(' –')[0]}</option>`).join('')}</select>` : ''}</div></div>
  <div class="kpis"><div class="kpi"><b>${money(orig)}</b><span>قيمة العقد الأصلية</span></div><div class="kpi${Math.abs(val - orig) > 1 ? ' k-warn' : ''}"><b>${money(val)}</b><span>القيمة بعد التعديلات<br><small>${val - orig >= 0 ? '+' : ''}${money(val - orig)} · ${CH.length} تعديل</small></span></div><div class="kpi"><b>${money(done)}</b><span>المنفذ في المستخلصات${val ? ` (${Math.round(done / val * 100)}%)` : ''}</span></div><div class="kpi k-ok"><b>${money(net)}</b><span>صافي المستحق للمقاول<br><small>تأمين محجوز ${money(ret)}${advR ? ' · مقدم مسترد ' + money(advR) : ''}${ded ? ' · خصومات ' + money(ded) : ''}</small></span></div></div>
  <div class="sttabs"><div class="seg">${[['items', `بنود العقد (${I.length})`], ['changes', `التعديلات (${CH.length})`], ['inv', `المستخلصات (${IV.length})`]].map(([k, l]) => `<button type="button" data-stab="${k}" class="${(V.tab || 'items') === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
  <div style="margin-top:12px">${V.tab === 'changes' ? changes : V.tab === 'inv' ? invs : items}</div>`;
  const re = () => renderSubs();
  $('#scSt') && ($('#scSt').onchange = async e => { const { error } = await S.sb.from('sub_contracts').update({ status: e.target.value }).eq('id', c.id); if (error) return toast(error.message); re(); });
  $('#main').onclick = async e => { const t = e.target.closest('button,a'); if (!t) return;
    if (t.id === 'scBack') { e.preventDefault(); V.cid = null; return re(); }
    if (t.dataset.stab) { V.tab = t.dataset.stab; return subContract(D); }
    if (t.dataset.si) { e.preventDefault(); V.iid = t.dataset.si; return re(); }
    if ('sced' in t.dataset) return subContractForm(c, D);
    if ('spick' in t.dataset) return subPick(c, I, draft, re);
    if ('sman' in t.dataset) return subItemForm(c, null, draft, re);
    if (t.dataset.ied) return subItemForm(c, I.find(i => i.id === t.dataset.ied), draft, re);
    if (t.dataset.idel) { if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('sub_contract_items').delete().eq('id', t.dataset.idel); return error ? toast(error.message) : re(); }
    if ('sact' in t.dataset) { if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'متأكد؟ الفئات هتتثبت'; return; } for (const i of I) await S.sb.from('sub_contract_items').update({ orig_qty: i.qty, orig_rate: i.rate, origin: 'contract' }).eq('id', i.id); const { error } = await S.sb.from('sub_contracts').update({ status: 'active' }).eq('id', c.id); if (error) return toast(error.message); toast('اتعتمد العقد واتثبتت الفئات'); return re(); }
    if (t.dataset.ch) { const [k, id] = t.dataset.ch.split('|'); return subChange(c, I.find(i => i.id === id), k, re); }
    if ('snew' in t.dataset) { t.disabled = true; const last = IV[IV.length - 1], no = (last?.no || 0) + 1, LL = last ? D.LN.filter(l => l.invoice_id === last.id) : [];
      const { data: nv, error } = await S.sb.from('sub_invoices').insert({ contract_id: c.id, no, inv_date: today(), period_from: last?.period_to || c.start_date || null, period_to: today(), retention_pct: c.retention_pct, status: 'draft' }).select().single(); if (error) { t.disabled = false; return toast(error.message); }
      const rows = I.filter(i => !i.cancelled || LL.some(l => l.contract_item_id === i.id)).map((i, k) => { const pl = LL.find(l => l.contract_item_id === i.id); return { invoice_id: nv.id, contract_item_id: i.id, name: i.name, unit: i.unit, phase_n: i.phase_n, item_id: i.item_id, rate: i.rate, prev_qty: pl ? +pl.prev_qty + +pl.cur_qty : 0, cur_qty: 0, pct: pl ? pl.pct : 1, prev_value: pl ? sLnCum(pl) : 0, sort: k }; });
      if (rows.length) { const { error: e2 } = await S.sb.from('sub_invoice_lines').insert(rows); if (e2) toast(e2.message); }
      V.iid = nv.id; V.edit = true; return re(); }
    docClick(e); };
}
function subItemForm(c, it, draft, done) {
  const P = S.P, d = document.createElement('dialog'); d.className = 'adlg'; it ||= {};
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${it.id ? 'تعديل بند' : draft ? 'بند جديد في العقد' : 'بند إضافي على العقد'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    <label class="wide">بند المقايسة (اختياري)<select name="item"><option value="">— بند يدوي —</option>${P.phaseProg.map(ph => `<optgroup label="${ph.n}. ${esc(ph.name)}">${P.items.filter(i => i.phase_n === ph.n).map(i => `<option value="${esc(i.id)}"${i.id === it.item_id ? ' selected' : ''}>${esc(i.code + ' ' + i.name.slice(0, 70))}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <label class="wide">وصف البند في العقد<input name="name" required value="${esc(it.name || '')}"></label>
    <label>المرحلة<select name="ph" required><option value="">—</option>${P.phaseProg.map(x => `<option value="${x.n}"${x.n === it.phase_n ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select></label>
    <label>الوحدة<input name="unit" value="${esc(it.unit || '')}"></label><label>الكمية<input name="qty" type="number" step="any" value="${it.qty ?? ''}"></label><label>الفئة<input name="rate" type="number" step="any" required value="${it.rate ?? ''}"></label>
    ${!draft ? '<label>رقم أمر التغيير<input name="ref"></label><label>التاريخ<input type="date" name="date" value="' + today() + '"></label><label class="wide">سبب الإضافة<input name="note"></label>' : ''}
    <div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form');
  f.item.onchange = () => { const i = P.items.find(x => x.id === f.item.value); if (!i) return; if (!f.name.value) f.name.value = i.name; f.ph.value = i.phase_n; if (!f.unit.value) f.unit.value = i.unit || ''; if (!f.qty.value) f.qty.value = +i.qty || ''; };
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  f.onsubmit = async e => { e.preventDefault(); const rec = { contract_id: c.id, item_id: f.item.value || null, name: f.name.value.trim(), phase_n: +f.ph.value || null, unit: f.unit.value.trim() || null, qty: f.qty.value === '' ? null : +f.qty.value, rate: +f.rate.value || 0 };
    if (it.id) { const { error } = await S.sb.from('sub_contract_items').update(rec).eq('id', it.id); if (error) return toast(error.message); }
    else { const { data, error } = await S.sb.from('sub_contract_items').insert({ ...rec, origin: draft ? 'contract' : 'addition', sort: Date.now() / 1e6 }).select().single(); if (error) return toast(error.message);
      if (!draft) await S.sb.from('sub_contract_changes').insert({ contract_id: c.id, contract_item_id: data.id, change_type: 'addition', new_value: (rec.qty || 0) * rec.rate, ref: f.ref.value.trim() || null, change_date: f.date.value || today(), note: f.note.value.trim() || null }); }
    d.close(); d.remove(); done(); };
}
function subChange(c, it, kind, done) {
  const d = document.createElement('dialog'); d.className = 'adlg'; const old = kind === 'price' ? it.rate : kind === 'qty' ? it.qty : null;
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${SCCH[kind]} – ${esc(it.name.slice(0, 60))}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    ${kind !== 'cancel' ? `<label>${kind === 'price' ? 'الفئة' : 'الكمية'} الحالية<input value="${nf(old)}" disabled></label><label>الجديدة<input name="v" type="number" step="any" required></label>` : '<p class="wide" style="margin:0">البند هيتلغي من العقد ومش هيدخل في المستخلصات الجاية. اللي اتنفذ منه قبل كده بيفضل محسوب.</p>'}
    <label>رقم أمر التغيير / الملحق<input name="ref"></label><label>التاريخ<input type="date" name="date" value="${today()}"></label><label class="wide">السبب<input name="note" ${kind === 'cancel' ? 'required' : ''}></label>
    <div class="acts wide" style="margin:0"><button class="p">تسجيل التعديل</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form');
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  f.onsubmit = async e => { e.preventDefault(); const nv = kind === 'cancel' ? null : +f.v.value;
    const upd = kind === 'price' ? { rate: nv } : kind === 'qty' ? { qty: nv } : { cancelled: true };
    let { error } = await S.sb.from('sub_contract_items').update(upd).eq('id', it.id);
    if (!error) ({ error } = await S.sb.from('sub_contract_changes').insert({ contract_id: c.id, contract_item_id: it.id, change_type: kind, old_value: old, new_value: nv, ref: f.ref.value.trim() || null, change_date: f.date.value || today(), note: f.note.value.trim() || null }));
    if (error) return toast(error.message); d.close(); d.remove(); toast('اتسجل التعديل'); done(); };
}
function subPick(c, I, draft, done) {
  const P = S.P, used = new Set(I.map(i => i.item_id).filter(Boolean)), F = (S.ivPick ||= { ph: '', q: '' }), d = document.createElement('dialog'); d.className = 'adlg wide';
  const list = () => { const ph = +F.ph || null, q = normAr(F.q); const R = P.items.filter(i => (!ph || i.phase_n === ph) && (!q || normAr(i.code + ' ' + i.name).includes(q)));
    return `<div class="pklist">${R.map(i => `<label class="pkrow${used.has(i.id) ? ' used' : ''}"><input type="checkbox" value="${esc(i.id)}"${used.has(i.id) ? ' disabled' : ''}><span class="pkc">${esc(i.code)}</span><span class="pkn">${esc(i.name.length > 110 ? i.name.slice(0, 110) + '…' : i.name)}</span><span class="pkq">${+i.qty ? nf(i.qty) + ' ' + esc(i.unit || '') : esc(i.unit || '')}</span><span class="pkr"><input type="number" step="any" placeholder="الفئة" data-r="${esc(i.id)}" style="width:86px;min-height:32px"></span></label>`).join('') || '<p class="mut">مفيش بنود.</p>'}</div>`; };
  d.innerHTML = `<div class="dh"><div><h3 style="margin:0;font-size:17px">بنود من المقايسة لعقد ${esc(c.contractor)}</h3><div class="mut" style="font-size:13px">علّم على البنود واكتب فئة المقاول (المصنعية أو اللي متفق عليه). الكمية بتيجي من المقايسة وتقدر تعدّلها بعدين.${draft ? '' : ' العقد ساري، فالبنود هتتسجل كإضافات.'}</div></div><button type="button" class="dx">✕</button></div>
    <div class="filters" style="margin:12px 0 8px"><select id="pkPh"><option value="">كل المراحل</option>${P.phaseProg.map(x => `<option value="${x.n}"${String(x.n) === F.ph ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select><input id="pkQ" type="search" placeholder="بحث" value="${esc(F.q)}"></div>
    <div id="pkBox">${list()}</div>${draft ? '' : '<div class="grid" style="margin-top:8px"><label>رقم أمر التغيير<input id="pkRef"></label><label>التاريخ<input type="date" id="pkDate" value="' + today() + '"></label></div>'}<div class="acts"><button class="p" id="pkGo">إضافة</button></div>`;
  document.body.append(d); d.showModal();
  d.querySelector('#pkPh').onchange = e => { F.ph = e.target.value; d.querySelector('#pkBox').innerHTML = list(); }; d.querySelector('#pkQ').oninput = e => { F.q = e.target.value; d.querySelector('#pkBox').innerHTML = list(); };
  d.querySelector('#pkBox').addEventListener('input', e => { if (e.target.dataset.r) { const cb = e.target.closest('.pkrow').querySelector('input[type=checkbox]'); if (!cb.disabled) cb.checked = e.target.value !== ''; } });
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  d.querySelector('#pkGo').onclick = async () => { const rows = [...d.querySelectorAll('#pkBox input[type=checkbox]:checked')].map(cb => { const i = P.items.find(x => x.id === cb.value); return { contract_id: c.id, item_id: i.id, name: i.name, phase_n: i.phase_n, unit: i.unit, qty: +i.qty || null, rate: +d.querySelector(`[data-r="${CSS.escape(i.id)}"]`).value || 0, origin: draft ? 'contract' : 'addition', sort: Date.now() / 1e6 }; });
    if (!rows.length) return toast('علّم على بند واحد على الأقل'); const { data, error } = await S.sb.from('sub_contract_items').insert(rows).select(); if (error) return toast(error.message);
    if (!draft) await S.sb.from('sub_contract_changes').insert(data.map(x => ({ contract_id: c.id, contract_item_id: x.id, change_type: 'addition', new_value: (+x.qty || 0) * +x.rate, ref: d.querySelector('#pkRef').value.trim() || null, change_date: d.querySelector('#pkDate').value || today() })));
    d.close(); d.remove(); toast(`اتضاف ${rows.length} بند${rows.some(r => !r.rate) ? ' – فيه بنود من غير فئة، كمّلها' : ''}`); done(); };
}
async function subInvoice(D) {
  const P = S.P, V = S.sc, iv = D.IV.find(i => i.id === V.iid), c = D.C.find(x => x.id === iv.contract_id), ed = can('editBoq', P.id), fin = can('ledger', P.id);
  const E = V.edit && ed && iv.status === 'draft', t = subInvTot(iv, D), L = t.L, DDi = D.DD.filter(x => x.invoice_id === iv.id);
  const advLeft = +c.advance_amount - D.IV.filter(x => x.contract_id === c.id && x.id !== iv.id && x.status !== 'draft').reduce((s, x) => s + +x.advance_recovery, 0), advSug = Math.max(0, Math.min(advLeft, t.gross * +c.advance_recovery_pct));
  const phName = n => P.phaseProg.find(x => x.n === n)?.name || '';
  $('#main').innerHTML = `<a href="#" id="siBack" class="mut" style="font-size:13px">← عقد ${esc(c.contractor)}</a>
  <div class="sthead"><div><h2 style="margin:2px 0">مستخلص ${iv.no} – ${esc(c.contractor)} <span class="st ${SIST[iv.status][0]}">${SIST[iv.status][1]}</span></h2><div class="mut" style="font-size:13px">${esc(c.title)} · ${fmtD(iv.inv_date)}${iv.period_from ? ' · الفترة ' + fmtD(iv.period_from) + ' – ' + fmtD(iv.period_to) : ''}</div></div>
    <div class="acts" style="margin:0">${ed && iv.status === 'draft' && !E ? '<button class="p" id="siEd">تعديل الكميات</button>' : ''}${E ? '<button class="p" id="siSave">حفظ</button><button id="siPull">⬇ الكميات من التقارير المعتمدة</button><button id="siX">إلغاء</button>' : ''}${!E ? '<button id="siPrint">🖨 طباعة</button>' : ''}${(ed || fin) && !E ? `<select id="siSt" style="width:auto">${Object.entries(SIST).map(([k, [, l]]) => `<option value="${k}"${k === iv.status ? ' selected' : ''}>${l}</option>`).join('')}</select>` : ''}${ed && iv.status === 'draft' && !E ? '<button class="danger" id="siDel">حذف المستخلص</button>' : ''}</div></div>
  <div class="card" style="padding:0"><div class="scroll"><table class="ivt" id="siT"><thead><tr><th>البند</th><th>الوحدة</th><th class="n">الفئة</th><th class="n">السابق</th><th class="n">الحالي</th><th class="n">الإجمالي</th><th class="n">نسبة الصرف</th><th class="n">القيمة التراكمية</th><th class="n">قيمة الحالي</th><th>ملاحظات</th></tr></thead><tbody>
    ${L.map(l => `<tr><td>${esc(l.name)}${l.phase_n ? ` <span class="tag ph">م${l.phase_n}</span>` : ''}</td><td>${esc(l.unit || '')}</td><td class="n">${nf(l.rate)}</td><td class="n">${nf(l.prev_qty)}</td><td class="n cur">${E ? `<input data-sl="${l.id}" data-f="cur_qty" type="number" step="any" value="${+l.cur_qty || ''}" style="width:80px">` : +l.cur_qty ? nf(l.cur_qty) : '–'}</td><td class="n">${nf(+l.prev_qty + +l.cur_qty)}</td><td class="n">${E ? `<input data-sl="${l.id}" data-f="pct" type="number" step="any" value="${Math.round(l.pct * 1000) / 10}" style="width:60px">%` : Math.round(l.pct * 100) + '%'}</td><td class="n">${nf(sLnCum(l), 0)}</td><td class="n"><b>${nf(sLnCur(l), 0)}</b></td><td>${E ? `<input data-sl="${l.id}" data-f="notes" value="${esc(l.notes || '')}" style="width:120px">` : esc(l.notes || '')}</td></tr>`).join('')}
    <tr class="tot"><td colspan="7">الإجمالي</td><td class="n">${nf(t.cum, 0)}</td><td class="n">${nf(t.gross, 0)}</td><td></td></tr></tbody></table></div></div>
  <div class="ivpay card" style="margin-top:12px"><table><tbody><tr><td>إجمالي الأعمال الحالية</td><td class="n"><b>${nf(t.gross, 0)}</b></td></tr>
    <tr><td>تأمين أعمال ${ed && iv.status === 'draft' ? `<input id="siRet" type="number" step="any" value="${Math.round(iv.retention_pct * 1000) / 10}" style="width:64px">%` : Math.round(iv.retention_pct * 1000) / 10 + '%'}</td><td class="n">− ${nf(t.ret, 0)}</td></tr>
    ${+c.advance_amount ? `<tr><td>استرداد من الدفعة المقدمة ${ed && iv.status === 'draft' ? `<input id="siAdv" type="number" step="any" value="${+iv.advance_recovery || ''}" placeholder="${Math.round(advSug)}" style="width:110px">` : ''} <small class="mut">(المتبقي من المقدم ${nf(advLeft, 0)})</small></td><td class="n">− ${nf(t.adv, 0)}</td></tr>` : ''}
    ${DDi.map(x => `<tr><td>${esc(x.kind)}${x.note ? ' – ' + esc(x.note) : ''} ${(ed || fin) && iv.status === 'draft' ? `<button class="danger xs" data-ddel="${x.id}">✕</button>` : ''}</td><td class="n">− ${nf(x.amount, 0)}</td></tr>`).join('')}
    <tr class="net"><td>صافي المستحق للمقاول</td><td class="n">${nf(t.net, 0)}</td></tr></tbody></table>
    ${(ed || fin) && iv.status === 'draft' ? `<form id="ddF" class="grid" style="margin-top:10px"><label>خصم<select name="k">${SDED.map(k => `<option>${k}</option>`).join('')}</select></label><label>المبلغ<input name="a" type="number" step="any" required></label><label>ملاحظة<input name="n"></label><div class="acts" style="margin:0;align-self:end"><button>+ إضافة خصم</button></div></form>` : ''}
    <p class="mut" style="font-size:12px;margin:8px 0 0">الخصومات دي على المقاول بس، ومش بتأثر على مستخلص المالك.</p></div>`;
  const re = () => renderSubs();
  $('#siBack').onclick = e => { e.preventDefault(); V.iid = null; V.edit = false; V.tab = 'inv'; re(); };
  $('#siEd') && ($('#siEd').onclick = () => { V.edit = true; subInvoice(D); }); $('#siX') && ($('#siX').onclick = () => { V.edit = false; re(); });
  const collect = () => { document.querySelectorAll('[data-sl]').forEach(x => { const l = L.find(y => y.id === x.dataset.sl), f = x.dataset.f; l[f] = f === 'notes' ? x.value || null : f === 'pct' ? (x.value === '' ? 1 : +x.value / 100) : +x.value || 0; }); };
  $('#siPull') && ($('#siPull').onclick = async () => { collect(); const ids = L.map(l => l.item_id).filter(Boolean); if (!ids.length) return toast('بنود العقد مش مربوطة ببنود المقايسة');
    const { data } = await S.sb.from('progress_entries').select('item_id,qty').in('item_id', ids); const ex = {}; (data || []).forEach(x => ex[x.item_id] = (ex[x.item_id] || 0) + +x.qty); let n = 0;
    L.forEach(l => { if (l.item_id && ex[l.item_id] != null) { const v = Math.max(0, Math.round((ex[l.item_id] - +l.prev_qty) * 1000) / 1000); if (v !== +l.cur_qty) { l.cur_qty = v; n++; } } }); toast(n ? `اتحدث ${n} بند من التقارير` : 'مفيش كميات جديدة'); subInvoice(D); });
  $('#siSave') && ($('#siSave').onclick = async () => { collect(); let err = null; for (const l of L) { const { error } = await S.sb.from('sub_invoice_lines').update({ cur_qty: l.cur_qty, pct: l.pct, notes: l.notes }).eq('id', l.id); err = err || error; }
    const upd = { retention_pct: $('#siRet') ? (+$('#siRet').value || 0) / 100 : iv.retention_pct }; if ($('#siAdv')) upd.advance_recovery = $('#siAdv').value === '' ? Math.round(advSug) : +$('#siAdv').value;
    const { error } = await S.sb.from('sub_invoices').update(upd).eq('id', iv.id); err = err || error; if (err) return toast(err.message); V.edit = false; toast('اتحفظ'); re(); });
  $('#siRet') && !E && ($('#siRet').onchange = async e => { await S.sb.from('sub_invoices').update({ retention_pct: (+e.target.value || 0) / 100 }).eq('id', iv.id); re(); });
  $('#siAdv') && !E && ($('#siAdv').onchange = async e => { await S.sb.from('sub_invoices').update({ advance_recovery: +e.target.value || 0 }).eq('id', iv.id); re(); });
  $('#siSt') && ($('#siSt').onchange = async e => { const { error } = await S.sb.from('sub_invoices').update({ status: e.target.value }).eq('id', iv.id); if (error) return toast(error.message); re(); });
  $('#siDel') && ($('#siDel').onclick = async e => { const b = e.target; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('sub_invoices').delete().eq('id', iv.id); if (error) return toast(error.message); V.iid = null; V.tab = 'inv'; re(); });
  $('#ddF') && ($('#ddF').onsubmit = async e => { e.preventDefault(); const f = e.target; const { error } = await S.sb.from('sub_deductions').insert({ invoice_id: iv.id, kind: f.k.value, amount: +f.a.value, note: f.n.value.trim() || null }); if (error) return toast(error.message); re(); });
  $('#main').querySelectorAll('[data-ddel]').forEach(b => b.onclick = async () => { await S.sb.from('sub_deductions').delete().eq('id', b.dataset.ddel); re(); });
  $('#siPrint') && ($('#siPrint').onclick = () => { const w = window.open('', '_blank'); if (!w) return; const tb = $('#siT').outerHTML, pay = $('.ivpay table').outerHTML;
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>مستخلص ${iv.no} – ${esc(c.contractor)}</title><style>body{font-family:system-ui,Tahoma,sans-serif;margin:24px;color:#111}h1{font-size:18px;margin:0}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px}th,td{border:1px solid #999;padding:4px 6px}th{background:#eee}.n{text-align:left;direction:ltr}.tot td,.net td{font-weight:700;background:#f4f4f4}.tag{font-size:10px;color:#666}input,button{display:none}.sig{display:flex;justify-content:space-around;margin-top:40px}@page{size:A4 landscape;margin:12mm}</style></head><body><h1>${esc(P.proj.name)} – مستخلص مقاول رقم ${iv.no}</h1><div>المقاول: <b>${esc(c.contractor)}</b> · ${esc(c.title)} · التاريخ ${fmtD(iv.inv_date)}</div>${tb}<div style="max-width:420px;margin-right:auto">${pay}</div><div class="sig"><span>المقاول</span><span>المهندس المسئول</span><span>المكتب الفني</span><span>الحسابات</span></div><script>onload=()=>print()<\/script></body></html>`); w.document.close(); });
}
/* owner invoice: pull approved subcontractor invoices (gross, no deductions) */
async function invFromSubs(inv, L, done) {
  const P = S.P, D = await loadSubs(P.id), A = D.IV.filter(i => ['approved', 'paid'].includes(i.status) && (!i.owner_invoice_id || i.owner_invoice_id === inv.id));
  const d = document.createElement('dialog'); d.className = 'adlg';
  d.innerHTML = `<div class="dh"><div><h3 style="margin:0;font-size:17px">من مستخلصات المقاولين</h3><div class="mut" style="font-size:13px">بيتنقل إجمالي الأعمال (الكميات × الفئات) لكل بند بمرحلته، من غير تأمين المقاول ولا خصوماته.</div></div><button type="button" class="dx">✕</button></div>
    ${A.length ? `<div class="pklist" style="margin-top:10px">${A.map(i => { const c = D.C.find(x => x.id === i.contract_id), t = subInvTot(i, D); return `<label class="pkrow" style="grid-template-columns:24px minmax(0,1fr) 120px"><input type="checkbox" value="${i.id}"${i.owner_invoice_id ? ' checked disabled' : ''}><span><b>${esc(c.contractor)}</b> – مستخلص ${i.no}<br><small class="mut">${esc(c.title)} · ${fmtD(i.inv_date)}${i.owner_invoice_id ? ' · اتنقل قبل كده' : ''}</small></span><span class="pkr">${nf(t.gross, 0)}</span></label>`; }).join('')}</div><div class="acts"><button class="p" id="fsGo">نقل للمستخلص</button></div>` : '<p class="mut">مفيش مستخلصات مقاولين معتمدة لسه ماتنقلتش.</p>'}`;
  document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  const go = d.querySelector('#fsGo'); if (!go) return;
  go.onclick = async () => { const ids = [...d.querySelectorAll('input:checked:not(:disabled)')].map(x => x.value); if (!ids.length) return toast('اختار مستخلص');
    let mx = Math.max(0, ...L.filter(l => l.cat === 'contract').map(l => +l.sort || 0)), n = 0;
    ids.forEach(id => D.LN.filter(l => l.invoice_id === id && +l.cur_qty).forEach(s => { const o = L.find(l => l.cat === 'contract' && l.kind === 'line' && l.line_key === s.contract_item_id);
      if (o) { o.cur_qty = +o.cur_qty + +s.cur_qty; o.rate = +s.rate; } else L.push({ cat: 'contract', kind: 'line', name: s.name, unit: s.unit, rate: +s.rate, prev_qty: +s.prev_qty, cur_qty: +s.cur_qty, pct: +s.pct, prev_value: +s.prev_value, item_id: s.item_id, phase_n: s.phase_n, line_key: s.contract_item_id, notes: null, sort: mx += 10, _new: true }); n++; }));
    V_subPulled = ids; d.close(); d.remove(); toast(`اتنقل ${n} بند – احفظ المستخلص`); done(); };
}
let V_subPulled = [];

/* ---------------- accounting entries (ledger) + site custody settlement ---------------- */
const LCAT = ['توريدات', 'مصنعيات', 'توريدوتركيب', 'تصميمات', 'استشارات', 'تراخيص', 'اكراميات_وعمالة', 'نثريات', 'موقع', 'دعايا'];
const lcat = c => (c || '').replace(/_/g, ' ').replace('توريدوتركيب', 'توريد وتركيب');
const LPAY = ['نقدي', 'تحويل بنكي', 'شيك', 'عهدة'], LEST = { draft: ['', 'مسودة'], submitted: ['pend', 'بانتظار الحسابات'], approved: ['appr', 'معتمد'], rejected: ['ret', 'مرجّع'] };
const LSRC = { excel: 'شيت الحسابات', odoo: 'أودو', manual: 'قيد يدوي', custody: 'عهدة', archived: 'أرشيف' };
async function ledDocs(rows) { const P = S.P, ids = [...new Set(rows.map(r => r.doc_id).filter(Boolean))].filter(id => !P.docs.some(d => d.id === id)); if (ids.length) { const { data } = await S.sb.from('documents').select('*').in('id', ids); P.docs = [...P.docs, ...(data || [])]; } }
const GACAT = ['مرتبات', 'إيجارات', 'مكافآت', 'نثريات', 'انتقالات', 'سكن', 'مرافق_واتصالات', 'مصاريف_بنكية', 'ضيافة', 'مستلزمات_مكتبية', 'دفعات_موردين', 'أخرى'];
async function loadAccs(force) { if (!S.finAny) return []; if (!S.accs || force) S.accs = (await S.sb.from('cash_accounts').select('*').order('sort').order('created_at')).data || []; return S.accs; }
const accName = id => (S.accs || []).find(a => a.id === id)?.name || '';
const accSel = (name, sel, blank = '—') => `<select name="${name}"><option value="">${blank}</option>${(S.accs || []).filter(a => a.active || a.id === sel).map(a => `<option value="${a.id}"${a.id === sel ? ' selected' : ''}>${a.kind === 'cash' ? '💵' : '🏦'} ${esc(a.name)}</option>`).join('')}</select>`;
async function liteP(pid) { if (S.P?.id === pid && S.P.items && S.P.phaseProg) return S.P; if ((S.LP ||= {})[pid]) return S.LP[pid];
  const [ph, it, vd] = await Promise.all([S.sb.from('phases').select('n,name').eq('project_id', pid).order('n'), S.sb.from('boq_items').select('id,code,name,phase_n,group_name,unit').eq('project_id', pid).order('sort'), S.sb.from('vendors').select('id,name')]);
  return S.LP[pid] = { id: pid, phaseProg: ph.data || [], items: it.data || [], vendors: vd.data || [], docs: [] }; }
async function ledgerForm(x, mode, sugg, done, o = {}) {
  x ||= {}; const cust = mode === 'custody', d = document.createElement('dialog'); d.className = 'adlg'; await loadAccs();
  const T = cust ? S.projects : S.projects.filter(p => can('ledgerEd', p.id)), gaOk = cust || S.finAny, pick = cust || o.pick;
  let tgt = x.id ? (x.project_id || 'ga') : o.ga ? 'ga' : (o.P?.id || S.P?.id || T[0]?.id || 'ga'); if (tgt !== 'ga' && !T.some(p => p.id === tgt)) tgt = T[0]?.id || 'ga';
  let P = tgt === 'ga' ? null : (o.P?.id === tgt ? o.P : await liteP(tgt));
  const fixedGa = o.ga && !pick, showTgt = pick && (T.length > 1 || gaOk);
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.id ? 'تعديل مصروف' : cust ? '+ مصروف من العهدة' : o.ga ? '+ مصروف إداري وعمومي' : '+ قيد مصروف'}</h3><button type="button" class="dx">✕</button></div>
    ${x.review_note && x.status === 'rejected' ? `<div class="note" style="margin-top:10px">الحسابات رجّعته: ${esc(x.review_note)}</div>` : ''}<form class="grid" style="margin-top:12px">
    <label class="wide"${showTgt ? '' : ' hidden'}>المصروف على<select name="tgt">${T.map(p => `<option value="${p.id}"${p.id === tgt ? ' selected' : ''}>مشروع ${esc(p.name)}</option>`).join('')}${gaOk ? `<option value="ga"${tgt === 'ga' ? ' selected' : ''}>مصروفات إدارية وعمومية للشركة</option>` : ''}</select></label>
    <label>التاريخ<input type="date" name="date" required value="${x.entry_date || today()}"></label>
    <label>القيمة (ج.م)<input name="amount" type="number" step="any" inputmode="decimal" required value="${x.expense ?? ''}"></label>
    <label data-pj>المرحلة<select name="ph"><option value="">— اختار —</option></select></label>
    <label data-pj>المرحلة الفرعية<input name="sub" list="lgSub" value="${esc(x.sub_phase || '')}" placeholder="مثلاً: خوازيق، كرفانات"><datalist id="lgSub"></datalist></label>
    <label data-pj>النوع<select name="cat"><option value="">— اختار —</option>${LCAT.map(c => `<option value="${c}"${c === x.category ? ' selected' : ''}>${lcat(c)}</option>`).join('')}</select></label>
    <label data-ga>نوع المصروف الإداري<select name="gcat"><option value="">— اختار —</option>${GACAT.map(c => `<option value="${c}"${c === x.category ? ' selected' : ''}>${lcat(c)}</option>`).join('')}</select></label>
    <label>الفرعي<input name="subcat" list="lgSc" value="${esc(x.sub_category || '')}" placeholder="مثلاً: حديد، أسمنت / مرتب شهر 11"><datalist id="lgSc">${(sugg?.sc || []).map(s => `<option value="${esc(s)}">`).join('')}</datalist></label>
    <label class="wide">البيان<input name="desc" required value="${esc(x.description || '')}" placeholder="اكتب المصروف بوضوح"></label>
    <label>المورد / المستفيد<input name="sup" list="lgV" value="${esc(x.supplier || '')}"><datalist id="lgV"></datalist></label>
    <label data-pj>بند المقايسة (اختياري)<select name="item"><option value="">—</option></select></label>
    <label data-pj>الكمية<input name="qty" type="number" step="any" value="${x.qty ?? ''}"></label><label data-pj>الوحدة<input name="unit" value="${esc(x.unit || '')}"></label>
    ${cust ? '' : `${S.finAny ? `<label>اتدفع من${accSel('acc', x.id ? x.account_id : (x.account_id || o.acc || ''), '— مش من حساب متسجل —')}</label>` : ''}<label>طريقة الدفع<select name="pay"><option value="">—</option>${LPAY.map(m => `<option${m === x.pay_method ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
    <label data-pj>رقم المستخلص<select name="inv"><option value="">— لسه —</option></select></label>
    <label>رقم الإيصال / التحويل<input name="ref" value="${esc(x.ref || '')}"></label>`}
    <label class="wide">${cust ? '📷 صورة الفاتورة / الإيصال' : 'مرفق (اختياري)'}${x.doc_id ? ' – <span class="mut">فيه مرفق، ارفع جديد لو عاوز تغيّره</span>' : ''}<input type="file" name="file" accept="image/*,.pdf"${cust ? ' capture="environment"' : ''}></label>
    <div class="acts wide" style="margin:0"><button class="p">${cust ? 'حفظ' : 'حفظ القيد'}</button>${cust && !x.id ? '<button type="button" id="lgMore">حفظ وإضافة غيره</button>' : ''}</div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form'); let SG = sugg || { sub: {}, sc: [], sup: [], inv: [] };
  const subs = n => [...new Set([...(SG.sub?.[n] || []), ...(P?.items || []).filter(i => i.phase_n === +n).map(i => i.group_name)])].filter(Boolean);
  const fillPh = () => { const n = f.ph.value; d.querySelector('#lgSub').innerHTML = subs(n).map(s => `<option value="${esc(s)}">`).join(''); f.item.innerHTML = '<option value="">—</option>' + (P?.items || []).filter(i => i.phase_n === +n).map(i => `<option value="${esc(i.id)}"${i.id === x.item_id ? ' selected' : ''}>${esc(i.code + ' ' + (i.name || '').slice(0, 60))}</option>`).join(''); };
  const fillP = () => { f.ph.innerHTML = '<option value="">— اختار —</option>' + (P?.phaseProg || []).map(p => `<option value="${p.n}"${p.n === x.phase_n ? ' selected' : ''}>${p.n}. ${esc(p.name)}</option>`).join(''); fillPh();
    d.querySelector('#lgV').innerHTML = [...new Set([...(P?.vendors || []).map(v => v.name), ...(SG.sup || [])])].map(s => `<option value="${esc(s)}">`).join('');
    f.inv && (f.inv.innerHTML = '<option value="">— لسه —</option>' + (SG.inv || []).map(n => `<option value="${n}"${n === x.owner_invoice_no ? ' selected' : ''}>مستخلص ${n}</option>`).join('')); };
  const sync = () => { const ga = f.tgt.value === 'ga'; d.querySelectorAll('[data-pj]').forEach(e => e.hidden = ga); d.querySelectorAll('[data-ga]').forEach(e => e.hidden = !ga); f.ph.required = f.cat.required = !ga; f.gcat.required = ga; };
  f.tgt.onchange = async () => { const v = f.tgt.value; if (v !== 'ga') { P = await liteP(v); SG = await ledgerSugg(v); } else P = null; sync(); fillP(); };
  sync(); fillP(); if (fixedGa) f.tgt.value = 'ga', sync();
  f.ph.onchange = fillPh; f.item.onchange = () => { const i = (P?.items || []).find(y => y.id === f.item.value); if (i && !f.unit.value) f.unit.value = i.unit || ''; if (i && !f.sub.value) f.sub.value = i.group_name || ''; };
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  let more = false; d.querySelector('#lgMore') && (d.querySelector('#lgMore').onclick = () => { more = true; f.requestSubmit(); });
  f.onsubmit = async e => { e.preventDefault(); const ga = f.tgt.value === 'ga', ph = !ga && (P?.phaseProg || []).find(p => p.n === +f.ph.value);
    const rec = { project_id: ga ? null : P.id, entry_date: f.date.value, expense: +f.amount.value, revenue: 0, phase_n: ph?.n || null, main_phase: ga ? 'مصروفات إدارية وعمومية' : ph?.name || null, sub_phase: ga ? null : f.sub.value.trim() || null, category: ga ? f.gcat.value : f.cat.value, sub_category: f.subcat.value.trim() || null, description: f.desc.value.trim(), supplier: f.sup.value.trim() || null, item_id: ga ? null : f.item.value || null, qty: ga || f.qty.value === '' ? null : +f.qty.value, unit: ga ? null : f.unit.value.trim() || null };
    const v = (P?.vendors || []).find(y => y.name === rec.supplier); rec.vendor_id = v?.id || null;
    if (!(rec.expense > 0)) return toast('اكتب القيمة'); if (!rec.category) return toast('اختار النوع');
    if (cust) { if (!x.id) Object.assign(rec, { source: 'custody', custody_user: x.custody_user || S.user.id, pay_method: 'عهدة', status: 'draft' }); else if (x.status === 'rejected' && x.custody_user === S.user.id) rec.status = 'draft'; }
    else { Object.assign(rec, { pay_method: f.pay.value || null, owner_invoice_no: !ga && f.inv.value ? +f.inv.value : null, ref: f.ref.value.trim() || null }); if (f.acc) rec.account_id = f.acc.value || null; if (!x.id) Object.assign(rec, { source: 'manual', status: 'approved' }); }
    const file = f.file.files[0]; if (file) { const up = P || (S.P?.id ? S.P : { id: S.projects[0]?.id }); const m = { P: up, kind: 'receipt', title: 'إيصال – ' + rec.description.slice(0, 60), doc_date: rec.entry_date, supplier: rec.supplier, amount: rec.expense }; await uploadDocs([file], m); if (m.ids?.[0]) rec.doc_id = m.ids[0]; }
    const { error } = x.id ? await S.sb.from('ledger_entries').update(rec).eq('id', x.id) : await S.sb.from('ledger_entries').insert(rec); if (error) return toast(error.message);
    toast(x.id ? 'اتحفظ' : 'اتسجل'); d.close(); d.remove(); done(); if (more) ledgerForm({ entry_date: rec.entry_date, phase_n: rec.phase_n, sub_phase: rec.sub_phase, category: rec.category, project_id: rec.project_id }, mode, SG, done, { ...o, P, ga: ga }); };
}
async function ledgerSugg(pid) {
  const [{ data: le }, { data: iv }] = await Promise.all([S.sb.from('ledger_entries').select('phase_n,sub_phase,sub_category,supplier').eq('project_id', pid).limit(2000), can('inv', pid) ? S.sb.from('owner_invoices').select('no').eq('project_id', pid).order('no') : Promise.resolve({ data: [] })]);
  const sub = {}; (le || []).forEach(r => { if (r.sub_phase) (sub[r.phase_n] ||= new Set()).add(r.sub_phase.trim()); });
  const nxt = (iv || []).length ? Math.max(...iv.map(i => i.no)) + 1 : 1;
  return { sub: Object.fromEntries(Object.entries(sub).map(([k, v]) => [k, [...v]])), sc: [...new Set((le || []).map(r => r.sub_category).filter(Boolean))], sup: [...new Set((le || []).map(r => r.supplier).filter(Boolean))].slice(0, 300), inv: [...(iv || []).map(i => i.no), nxt] };
}
async function renderLedger() {
  const P = S.P, F = (S.lg ||= { ph: '', cat: '', inv: '', src: '', st: '', q: '', lim: 200 }); if (F.pid !== P.id) Object.assign(F, { pid: P.id, ph: '', cat: '', inv: '', src: '', st: '', q: '', lim: 200 });
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  let q = S.sb.from('ledger_entries').select('*').eq('project_id', P.id).gt('expense', 0);
  if (F.ph) q = F.ph === '0' ? q.is('phase_n', null) : q.eq('phase_n', +F.ph); if (F.cat) q = q.eq('category', F.cat); if (F.inv) q = F.inv === '0' ? q.is('owner_invoice_no', null) : q.eq('owner_invoice_no', +F.inv); if (F.src) q = q.eq('source', F.src); if (F.st) q = q.eq('status', F.st); else q = q.neq('status', 'draft');
  const [{ data: R, error }, sugg, { data: ppl }] = await Promise.all([q.order('entry_date', { ascending: false, nullsFirst: false }).order('id', { ascending: false }).limit(5000), ledgerSugg(P.id), S.sb.rpc('project_people', { p_project: P.id })]);
  if (error) return $('#main').innerHTML = `<div class="note">${esc(error.message)}</div>`;
  const nm = Object.fromEntries((ppl || []).map(p => [p.user_id, p.name])), qq = normAr(F.q);
  const rows = (R || []).filter(r => !qq || normAr([r.description, r.supplier, r.sub_phase, r.sub_category, r.ref].join(' ')).includes(qq)), shown = rows.slice(0, F.lim); await ledDocs(shown);
  const ok = rows.filter(r => r.status === 'approved'), tot = ok.reduce((s, r) => s + +r.expense, 0), pend = (R || []).filter(r => r.status === 'submitted');
  const byCat = {}; ok.forEach(r => byCat[r.category || '—'] = (byCat[r.category || '—'] || 0) + +r.expense);
  const phN = n => n ? n + '. ' + (P.phaseProg.find(p => p.n === n)?.name || '') : '—', code = id => P.items.find(i => i.id === id)?.code || '';
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">القيود والمصروفات</h2><p class="mut" style="margin:2px 0 0;font-size:13px">كل مصروف بمرحلته ونوعه وبند المقايسة ورقم المستخلص. القيود المعتمدة بس هي اللي بتدخل في تكاليف المراحل ومستخلص المالك.</p></div><div class="acts" style="margin:0"><button class="p" id="lgNew">+ قيد مصروف</button>${can('acctEdit', P.id) ? '<button id="lgIn">+ وارد من المالك</button>' : ''}<a class="btn" href="#p/${P.id}/phfin">حساب المراحل</a>${pend.length ? `<a class="btn" href="#p/${P.id}/custody">مراجعة العُهد (${pend.length})</a>` : ''}</div></div>
  <div class="kpis"><div class="kpi"><b>${money(tot)}</b><span>إجمالي المعتمد بالفلتر الحالي<br><small>${ok.length} قيد</small></span></div>${Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, v]) => `<div class="kpi"><b>${money(v)}</b><span>${esc(lcat(c))}</span></div>`).join('')}</div>
  <div class="filters" style="margin-top:12px"><select id="fPh"><option value="">كل المراحل</option>${P.phaseProg.map(p => `<option value="${p.n}"${String(p.n) === F.ph ? ' selected' : ''}>${p.n}. ${esc(p.name)}</option>`).join('')}<option value="0"${F.ph === '0' ? ' selected' : ''}>بدون مرحلة</option></select>
    <select id="fCat"><option value="">كل الأنواع</option>${LCAT.map(c => `<option value="${c}"${c === F.cat ? ' selected' : ''}>${lcat(c)}</option>`).join('')}</select>
    <select id="fInv"><option value="">كل المستخلصات</option>${sugg.inv.map(n => `<option value="${n}"${String(n) === F.inv ? ' selected' : ''}>مستخلص ${n}</option>`).join('')}<option value="0"${F.inv === '0' ? ' selected' : ''}>من غير مستخلص</option></select>
    <select id="fSrc"><option value="">كل المصادر</option>${Object.entries(LSRC).map(([k, l]) => `<option value="${k}"${k === F.src ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <select id="fSt"><option value="">معتمد + تحت المراجعة</option>${Object.entries(LEST).map(([k, [, l]]) => `<option value="${k}"${k === F.st ? ' selected' : ''}>${l}</option>`).join('')}</select>
    <input id="fQ" type="search" placeholder="بحث في البيان أو المورد" value="${esc(F.q)}"></div>
  <div class="card" style="padding:0;margin-top:10px"><div class="scroll"><table class="stack lgt"><thead><tr><th>التاريخ</th><th>المرحلة</th><th>النوع</th><th>البيان</th><th>المورد</th><th class="n">القيمة</th><th>مستخلص</th><th>المصدر</th><th></th></tr></thead><tbody>
    ${shown.map(r => { const dd = r.doc_id && P.docs.find(x => x.id === r.doc_id), edt = r.source !== 'excel' && r.source !== 'archived'; return `<tr class="${r.status !== 'approved' ? 'dim' : ''}"><td data-l="التاريخ">${r.entry_date ? fmtD(r.entry_date) : '–'}</td><td data-l="المرحلة">${esc(phN(r.phase_n))}${r.sub_phase ? `<div class="mut" style="font-size:12px">${esc(r.sub_phase)}</div>` : ''}</td><td data-l="النوع">${esc(lcat(r.category) || '–')}${r.sub_category ? `<div class="mut" style="font-size:12px">${esc(r.sub_category)}</div>` : ''}</td>
      <td data-l="البيان">${esc(r.description || '')}${r.item_id ? ` <span class="tag">${esc(code(r.item_id))}</span>` : ''}${r.qty ? ` <small class="mut">${nf(r.qty)} ${esc(r.unit || '')}</small>` : ''}${dd ? ' ' + docChip(dd) : ''}</td><td data-l="المورد">${esc(r.supplier || '–')}</td><td class="n" data-l="القيمة"><b>${nf(r.expense, 0)}</b></td><td data-l="مستخلص">${r.owner_invoice_no ?? '–'}</td>
      <td data-l="المصدر"><span class="mut" style="font-size:12px">${LSRC[r.source] || r.source}${r.custody_user ? ' – ' + esc(nm[r.custody_user] || '') : ''}${r.pay_method && r.source !== 'custody' ? ' · ' + esc(r.pay_method) : ''}</span>${r.status !== 'approved' ? ` <span class="st ${LEST[r.status][0]}">${LEST[r.status][1]}</span>` : ''}</td><td class="qa">${edt ? `<button data-led="${r.id}">تعديل</button><button class="danger" data-ldl="${r.id}">حذف</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="9" class="mut">مفيش قيود بالفلتر ده.</td></tr>'}</tbody></table></div></div>
  ${rows.length > F.lim ? `<div class="acts"><button id="lgMoreRows">عرض المزيد (${rows.length - F.lim})</button></div>` : ''}`;
  const set = (k, v) => { F[k] = v; F.lim = 200; renderLedger(); };
  [['fPh', 'ph'], ['fCat', 'cat'], ['fInv', 'inv'], ['fSrc', 'src'], ['fSt', 'st']].forEach(([id, k]) => $('#' + id).onchange = e => set(k, e.target.value)); $('#fQ').onchange = e => set('q', e.target.value.trim());
  $('#lgNew').onclick = () => ledgerForm(null, 'acct', sugg, renderLedger); $('#lgIn') && ($('#lgIn').onclick = () => payForm('invoice', {}, null, () => toast('اتسجل الوارد – هتلاقيه في ملخص الحسابات وحساب المراحل'))); $('#lgMoreRows') && ($('#lgMoreRows').onclick = () => { F.lim += 500; renderLedger(); });
  $('#main').onclick = async e => { const a = e.target.closest('[data-led]'); if (a) return ledgerForm(R.find(r => String(r.id) === a.dataset.led), 'acct', sugg, renderLedger);
    const b = e.target.closest('[data-ldl]'); if (b) { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('ledger_entries').delete().eq('id', b.dataset.ldl); if (error) return toast(error.message); toast('اتحذف'); return renderLedger(); }
    docClick(e); };
}
async function peopleAll(pids) { const R = await Promise.all(pids.map(id => S.sb.rpc('project_people', { p_project: id }))), m = {}; R.forEach((r, k) => (r.data || []).forEach(p => { (m[p.user_id] ||= { user_id: p.user_id, name: p.name, roles: new Set(), pids: [] }).roles.add(p.role); m[p.user_id].pids.push(pids[k]); })); return Object.values(m); }
function custTxForm(kind, h, people, done) { const d = document.createElement('dialog'); d.className = 'adlg'; const H = people.filter(p => ['site', 'tech', 'store', 'finance', 'management'].some(r => p.roles.has(r)));
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${kind === 'issue' ? 'صرف عهدة' : 'رد نقدية من عهدة'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px"><label class="wide">صاحب العهدة<select name="h" required><option value="">— اختار —</option>${H.map(p => `<option value="${p.user_id}"${p.user_id === h ? ' selected' : ''}>${esc(p.name)} (${[...p.roles].map(r => ROLE[r] || r).join('، ')})</option>`).join('')}</select></label>
    <label>المبلغ<input name="a" type="number" step="any" required></label><label>التاريخ<input type="date" name="d" value="${today()}"></label>
    ${S.finAny ? `<label>${kind === 'issue' ? 'اتصرفت من' : 'رجعت في'}${accSel('acc', (S.accs || []).find(a => a.kind === 'cash' && a.active)?.id || '', '— مش من حساب متسجل —')}</label>` : ''}
    <label>طريقة<select name="m"><option>نقدي</option><option>تحويل بنكي</option><option>شيك</option></select></label>
    <label>لمشروع (اختياري)<select name="pj"><option value="">— عامة –</option>${S.projects.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label>ملاحظة<input name="n"></label><div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target; const { error } = await S.sb.from('custody_txns').insert({ project_id: f.pj.value || null, holder: f.h.value, kind, amount: +f.a.value, txn_date: f.d.value, method: f.m.value, note: f.n.value.trim() || null, account_id: f.acc?.value || null }); if (error) return toast(error.message); d.close(); d.remove(); toast('اتسجل'); done(); }; }
async function renderCustody() {
  const fin = S.finAny || S.projects.some(p => can('ledgerEd', p.id)); await loadAccs();
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const pids = S.projects.map(p => p.id);
  const [le, tx, ph, people] = await Promise.all([S.sb.from('ledger_entries').select('*').eq('source', 'custody').order('entry_date', { ascending: false }).order('id', { ascending: false }), S.sb.from('custody_txns').select('*').order('txn_date', { ascending: false }), S.sb.from('phases').select('project_id,n,name'), peopleAll(pids)]);
  if (le.error || tx.error) return $('#main').innerHTML = `<div class="note">${esc((le.error || tx.error).message)}</div>`;
  const E = le.data || [], T = tx.data || [], PH = ph.data || [], nm = id => people.find(p => p.user_id === id)?.name || (id === S.user.id ? 'أنا' : '—');
  const docs = [...new Set(E.map(x => x.doc_id).filter(Boolean))], DOCS = docs.length ? ((await S.sb.from('documents').select('*').in('id', docs)).data || []) : []; (S.P ||= { id: null }).docs = [...(S.P.docs || []), ...DOCS.filter(d => !(S.P.docs || []).some(y => y.id === d.id))];
  const sugg = await ledgerSugg(S.P?.id || pids[0]);
  const bal = h => { const iss = T.filter(t => t.holder === h && t.kind === 'issue').reduce((s, t) => s + +t.amount, 0), ret = T.filter(t => t.holder === h && t.kind === 'return').reduce((s, t) => s + +t.amount, 0), M = E.filter(x => x.custody_user === h), ap = M.filter(x => x.status === 'approved').reduce((s, x) => s + +x.expense, 0), pe = M.filter(x => x.status === 'submitted').reduce((s, x) => s + +x.expense, 0), dr = M.filter(x => ['draft', 'rejected'].includes(x.status)).reduce((s, x) => s + +x.expense, 0); return { iss, ret, ap, pe, dr, left: iss - ret - ap, after: iss - ret - ap - pe - dr }; };
  const where = x => x.project_id ? `<b>${esc(S.projects.find(p => p.id === x.project_id)?.name || '')}</b><div class="mut" style="font-size:12px">${x.phase_n ? x.phase_n + '. ' + esc(PH.find(p => p.project_id === x.project_id && p.n === x.phase_n)?.name || '') : 'من غير مرحلة'}${x.sub_phase ? ' · ' + esc(x.sub_phase) : ''}</div>` : '<span class="tag">إداري</span>';
  const rowE = (x, acts) => { const dd = x.doc_id && DOCS.find(y => y.id === x.doc_id); return `<tr><td data-l="التاريخ">${fmtD(x.entry_date)}</td><td data-l="على">${where(x)}</td><td data-l="النوع">${esc(lcat(x.category))}${x.sub_category ? `<div class="mut" style="font-size:12px">${esc(x.sub_category)}</div>` : ''}</td><td data-l="البيان">${esc(x.description || '')}${x.supplier ? `<div class="mut" style="font-size:12px">${esc(x.supplier)}</div>` : ''}${dd ? docChip(dd) : '<span class="mut" style="font-size:11px"> · من غير إيصال</span>'}${x.review_note ? `<div style="color:var(--bad);font-size:12px">${esc(x.review_note)}</div>` : ''}</td><td class="n" data-l="القيمة"><b>${nf(x.expense, 0)}</b></td><td data-l="الحالة"><span class="st ${LEST[x.status][0]}">${LEST[x.status][1]}</span></td><td class="qa">${acts(x)}</td></tr>`; };
  const tbl = (L, acts) => `<div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>على</th><th>النوع</th><th>البيان</th><th class="n">القيمة</th><th>الحالة</th><th></th></tr></thead><tbody>${L.map(x => rowE(x, acts)).join('') || '<tr><td colspan="7" class="mut">مفيش.</td></tr>'}</tbody></table></div></div>`;
  const balCard = b => `<div class="kpis"><div class="kpi"><b>${money(b.iss - b.ret)}</b><span>العهدة المستلمة<br><small>صرف ${money(b.iss)}${b.ret ? ' − رد ' + money(b.ret) : ''}</small></span></div><div class="kpi k-ok"><b>${money(b.ap)}</b><span>مصروفات معتمدة</span></div><div class="kpi${b.pe ? ' k-warn' : ''}"><b>${money(b.pe)}</b><span>تحت مراجعة الحسابات</span></div><div class="kpi${b.after < 0 ? ' k-bad' : ''}"><b>${money(b.after)}</b><span>${b.after < 0 ? 'مصروف أكتر من العهدة' : 'الباقي في العهدة'}<br><small>بعد كل المصروفات المسجلة</small></span></div></div>`;
  const mine = () => { const me = S.user.id, b = bal(me), M = E.filter(x => x.custody_user === me), dr = M.filter(x => ['draft', 'rejected'].includes(x.status)), ndr = M.filter(x => x.status === 'draft').length;
    return `<div class="sthead"><div><h2 style="margin:0">عهدتي</h2><p class="mut" style="margin:2px 0 0;font-size:13px">عهدة واحدة لكل المشروعات. سجّل كل مصروف على المشروع بمرحلته ونوعه، أو كمصروف إداري (سكن، انتقالات، نثريات الشركة…)، وصوّر الإيصال، وبعدين ابعت التصفية للحسابات.</p></div><div class="acts" style="margin:0"><button class="p" id="cuAdd">+ مصروف</button>${ndr ? `<button class="p" id="cuSend">إرسال التصفية للحسابات (${ndr})</button>` : ''}</div></div>${balCard(b)}
    ${dr.length ? `<div class="secT">مسودات ومرجّعات – لسه ماتبعتتش</div>${tbl(dr, x => `<button data-ced="${x.id}">تعديل</button><button class="danger" data-cdl="${x.id}">حذف</button>`)}` : ''}
    <div class="secT">بانتظار الحسابات</div>${tbl(M.filter(x => x.status === 'submitted'), x => `<button data-cback="${x.id}">سحب للتعديل</button>`)}
    <div class="secT">المعتمد</div>${tbl(M.filter(x => x.status === 'approved').slice(0, 100), () => '')}
    <div class="secT">حركة العهدة</div><div class="card" style="padding:0">${T.filter(t => t.holder === me).map(t => `<div class="vrow" style="padding:10px 14px"><div style="flex:1">${t.kind === 'issue' ? '⬇ استلام عهدة' : '⬆ رد نقدية'} – ${fmtD(t.txn_date)}${t.note ? ' · ' + esc(t.note) : ''}</div><b>${nf(t.amount, 0)}</b></div>`).join('') || '<p class="mut" style="padding:14px;margin:0">مفيش.</p>'}</div>`; };
  const admin = () => { const H = [...new Set([...T.map(t => t.holder), ...E.map(x => x.custody_user), ...people.filter(p => ['site', 'tech', 'store'].some(r => p.roles.has(r))).map(p => p.user_id)])], Q = E.filter(x => x.status === 'submitted'), tot = H.reduce((s, h) => s + bal(h).left, 0);
    return `<div class="sthead"><div><h2 style="margin:0">العُهد والتصفيات</h2><p class="mut" style="margin:2px 0 0;font-size:13px">رصيد عهدة كل مهندس على مستوى الشركة، ومصروفات التصفية – على المشروعات بمراحلها أو مصروفات إدارية. تقدر تعدّل التصنيف قبل الاعتماد.</p></div><div class="acts" style="margin:0"><button class="p" data-tx="issue">+ صرف عهدة</button><button data-tx="return">رد نقدية</button></div></div>
    <div class="kpis"><div class="kpi"><b>${money(tot)}</b><span>إجمالي أرصدة العهد</span></div><div class="kpi${Q.length ? ' k-warn' : ''}"><b>${Q.length}</b><span>مصروف مستني مراجعة<br><small>${money(Q.reduce((s, x) => s + +x.expense, 0))}</small></span></div></div>
    <div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>صاحب العهدة</th><th class="n">مستلم</th><th class="n">معتمد</th><th class="n">تحت المراجعة</th><th class="n">الرصيد</th><th></th></tr></thead><tbody>${H.map(h => { const b = bal(h); return `<tr><td data-l="صاحب العهدة"><b>${esc(nm(h))}</b></td><td class="n" data-l="مستلم">${nf(b.iss - b.ret, 0)}</td><td class="n" data-l="معتمد">${nf(b.ap, 0)}</td><td class="n" data-l="تحت المراجعة">${b.pe ? `<b style="color:var(--warn)">${nf(b.pe, 0)}</b>` : '–'}</td><td class="n${b.left < 0 ? ' bad' : ''}" data-l="الرصيد">${nf(b.left, 0)}</td><td class="qa"><button data-tx="issue" data-h="${h}">+ صرف</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="mut">مفيش عُهد لسه.</td></tr>'}</tbody></table></div></div>
    <div class="secT">بانتظار المراجعة (${Q.length})</div>
    ${[...new Set(Q.map(x => x.custody_user))].map(h => { const L = Q.filter(x => x.custody_user === h); return `<div class="card" style="padding:0;margin-bottom:12px"><div class="vrow" style="padding:10px 14px;border-bottom:1px solid var(--line)"><div style="flex:1"><b>${esc(nm(h))}</b> <span class="mut">${L.length} مصروف · ${nf(L.reduce((s, x) => s + +x.expense, 0), 0)} ج.م</span></div><button class="p" data-apall="${h}">✔ اعتماد الكل</button></div><div class="scroll"><table class="stack"><tbody>${L.map(x => rowE(x, y => `<button class="p" data-cok="${y.id}">✔</button><button data-ced="${y.id}">تعديل</button><button class="danger" data-cno="${y.id}">رجّع</button>`)).join('')}</tbody></table></div></div>`; }).join('') || '<p class="mut">مفيش تصفيات مستنية مراجعة.</p>'}
    <div class="secT">آخر حركات العُهد</div><div class="card" style="padding:0">${T.slice(0, 40).map(t => `<div class="vrow" style="padding:10px 14px"><div style="flex:1">${t.kind === 'issue' ? '⬇ صرف عهدة لـ' : '⬆ رد نقدية من'} <b>${esc(nm(t.holder))}</b> – ${fmtD(t.txn_date)}${t.account_id ? ' · ' + esc(accName(t.account_id)) : ''}${t.project_id ? ' · ' + esc(S.projects.find(p => p.id === t.project_id)?.name || '') : ''}${t.note ? ' · ' + esc(t.note) : ''}</div><b>${nf(t.amount, 0)}</b><button class="danger xs" data-txdl="${t.id}">✕</button></div>`).join('') || '<p class="mut" style="padding:14px;margin:0">مفيش.</p>'}</div>`; };
  $('#main').innerHTML = fin ? admin() : mine(); if (fin) setBadge('custN', E.filter(x => x.status === 'submitted').length);
  const re = () => renderCustody(), okX = x => x.category && (!x.project_id || x.phase_n);
  $('#cuAdd') && ($('#cuAdd').onclick = () => ledgerForm(null, 'custody', sugg, re));
  $('#cuSend') && ($('#cuSend').onclick = async () => { const ids = E.filter(x => x.custody_user === S.user.id && x.status === 'draft').map(x => x.id); const { error } = await S.sb.from('ledger_entries').update({ status: 'submitted' }).in('id', ids); if (error) return toast(error.message); toast(`اتبعت ${ids.length} مصروف للحسابات`); re(); });
  $('#main').onclick = async e => { const b = e.target.closest('button'); if (!b) return docClick(e); const k = Object.keys(b.dataset).find(x => x !== 'sure' && x !== 'h'), id = b.dataset[k], x = E.find(y => String(y.id) === id);
    if (k === 'tx') return custTxForm(b.dataset.tx, b.dataset.h, people, re);
    if (k === 'ced') return ledgerForm(x, 'custody', sugg, re);
    if (k === 'cdl') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('ledger_entries').delete().eq('id', id); return error ? toast(error.message) : re(); }
    if (k === 'cback') { const { error } = await S.sb.from('ledger_entries').update({ status: 'draft' }).eq('id', id); return error ? toast(error.message) : re(); }
    if (k === 'cok') { if (!okX(x)) return toast('حدد المرحلة والنوع الأول من "تعديل"'); const { error } = await S.sb.from('ledger_entries').update({ status: 'approved', review_note: null }).eq('id', id); return error ? toast(error.message) : re(); }
    if (k === 'cno') { const n = await askNote('سبب الرجوع للمهندس', 'مثلاً: الإيصال مش واضح / المرحلة غلط'); if (!n) return; const { error } = await S.sb.from('ledger_entries').update({ status: 'rejected', review_note: n }).eq('id', id); return error ? toast(error.message) : re(); }
    if (k === 'apall') { const L = E.filter(y => y.custody_user === id && y.status === 'submitted'), bad = L.filter(y => !okX(y)).length; if (bad) return toast(`فيه ${bad} مصروف من غير مرحلة أو نوع – كمّلهم الأول`); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `متأكد؟ ${L.length} مصروف`; return; } const { error } = await S.sb.from('ledger_entries').update({ status: 'approved', review_note: null }).in('id', L.map(y => y.id)); return error ? toast(error.message) : (toast('اتعتمدت التصفية'), re()); }
    if (k === 'txdl') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('custody_txns').delete().eq('id', id); return error ? toast(error.message) : re(); } };
}
/* ---------------- Treasury: bank & cash accounts ---------------- */
async function cashMoves() {
  await loadAccs(true);
  const [op, ci, tr, le, ct, cu, pp] = await Promise.all([S.sb.from('owner_payments').select('*').eq('status', 'received'), S.sb.from('cash_income').select('*'), S.sb.from('cash_transfers').select('*'), S.sb.from('ledger_entries').select('id,project_id,entry_date,description,category,sub_category,supplier,expense,account_id,phase_n,status,source'), S.sb.from('custody_txns').select('*'), S.sb.from('cash_out').select('*'), peopleAll(S.projects.map(p => p.id))]);
  const nm = id => pp.find(p => p.user_id === id)?.name || '—', pn = id => S.projects.find(p => p.id === id)?.name || '', M = [];
  (op.data || []).filter(x => x.account_id).forEach(x => M.push({ acc: x.account_id, date: x.pay_date, inn: +x.amount, out: 0, t: 'وارد مالك', desc: `${pn(x.project_id)} – ${PAYK[x.kind]}${x.notes ? ' · ' + x.notes : ''}`, ref: x.ref, src: { k: 'op', x } }));
  (ci.data || []).forEach(x => M.push({ acc: x.account_id, date: x.txn_date, inn: +x.amount, out: 0, t: 'وارد آخر', desc: [x.source, x.note].filter(Boolean).join(' · '), ref: x.ref, src: { k: 'ci', x } }));
  (tr.data || []).forEach(x => { M.push({ acc: x.from_account, date: x.txn_date, inn: 0, out: +x.amount, t: 'تحويل', desc: 'تحويل إلى ' + accName(x.to_account) + (x.note ? ' · ' + x.note : ''), ref: x.ref, src: { k: 'tr', x } }); M.push({ acc: x.to_account, date: x.txn_date, inn: +x.amount, out: 0, t: 'تحويل', desc: 'تحويل من ' + accName(x.from_account) + (x.note ? ' · ' + x.note : ''), ref: x.ref, src: { k: 'tr', x } }); });
  (le.data || []).filter(x => x.account_id && x.status === 'approved' && +x.expense > 0).forEach(x => M.push({ acc: x.account_id, date: x.entry_date, inn: 0, out: +x.expense, t: x.project_id ? 'مصروف مشروع' : 'مصروف إداري', desc: `${x.project_id ? pn(x.project_id) + (x.phase_n ? ' · م' + x.phase_n : '') : lcat(x.category)} – ${x.description || ''}${x.supplier ? ' · ' + x.supplier : ''}`, src: { k: 'le', x } }));
  (cu.data || []).forEach(x => M.push({ acc: x.account_id, date: x.txn_date, inn: 0, out: +x.amount, t: COK[x.kind] || 'منصرف', desc: [x.payee, x.note].filter(Boolean).join(' · '), ref: x.ref, src: { k: 'co', x } }));
  (ct.data || []).filter(x => x.account_id).forEach(x => M.push({ acc: x.account_id, date: x.txn_date, inn: x.kind === 'return' ? +x.amount : 0, out: x.kind === 'issue' ? +x.amount : 0, t: 'عهدة', desc: (x.kind === 'issue' ? 'صرف عهدة لـ ' : 'رد عهدة من ') + nm(x.holder) + (x.note ? ' · ' + x.note : ''), src: { k: 'ct', x } }));
  const CT = ct.data || [], LE = le.data || [], H = [...new Set([...CT.map(t => t.holder), ...LE.filter(x => x.source === 'custody').map(x => x.custody_user)])];
  const custBal = CT.reduce((s, t) => s + (t.kind === 'issue' ? 1 : -1) * +t.amount, 0) - LE.filter(x => x.source === 'custody' && x.status === 'approved').reduce((s, x) => s + +x.expense, 0);
  const A = S.accs.map(a => { const L = M.filter(m => m.acc === a.id && (!m.date || m.date >= a.opening_date)).sort((x, y) => (x.date || '0') < (y.date || '0') ? -1 : (x.date || '0') > (y.date || '0') ? 1 : 0); let b = +a.opening_balance; L.forEach(m => { b += m.inn - m.out; m.bal = b; }); return { a, L, bal: b, inn: L.reduce((s, m) => s + m.inn, 0), out: L.reduce((s, m) => s + m.out, 0), before: M.filter(m => m.acc === a.id && m.date && m.date < a.opening_date).length }; });
  return { A, custBal, people: pp, unacc: { op: (op.data || []).filter(x => !x.account_id && x.pay_date >= (S.accs[0]?.opening_date || '9')).length } };
}
async function pickProj(list, title) { return new Promise(res => { const d = document.createElement('dialog'); d.className = 'adlg'; d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${title}</h3><button type="button" class="dx">✕</button></div><div class="acts">${list.map(p => `<button class="p" data-pp="${p.id}">${esc(p.name)}</button>`).join('')}</div>`; document.body.append(d); d.showModal(); d.onclick = e => { const b = e.target.closest('[data-pp]'); if (b || e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); res(b ? b.dataset.pp : null); } }; }); }
function accForm(x, done) { x ||= {}; const d = document.createElement('dialog'); d.className = 'adlg';
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.id ? 'تعديل حساب' : '+ حساب بنك / خزينة'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px"><label class="wide">اسم الحساب<input name="name" required value="${esc(x.name || '')}" placeholder="مثلاً: بنك مصر – جاري"></label>
    <label>النوع<select name="kind"><option value="bank">بنك</option><option value="cash"${x.kind === 'cash' ? ' selected' : ''}>خزينة نقدية</option><option value="custody"${x.kind === 'custody' ? ' selected' : ''}>عهدة مهندس</option></select></label><label>البنك<input name="bank" value="${esc(x.bank_name || '')}"></label><label>رقم الحساب<input name="no" value="${esc(x.acc_no || '')}"></label>
    <label>رصيد الافتتاح<input name="ob" type="number" step="any" value="${x.opening_balance ?? 0}"></label><label>بتاريخ<input type="date" name="od" value="${x.opening_date || today()}"></label><label class="chk"><input type="checkbox" name="act"${x.active !== false ? ' checked' : ''}> شغال</label>
    <p class="mut wide" style="font-size:12px;margin:0">الرصيد بيتحسب من رصيد الافتتاح + كل الحركات من التاريخ ده وبعده. الحركات اللي قبله مش بتأثر.</p><div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, rec = { name: f.name.value.trim(), kind: f.kind.value, bank_name: f.bank.value.trim() || null, acc_no: f.no.value.trim() || null, opening_balance: +f.ob.value || 0, opening_date: f.od.value || today(), active: f.act.checked };
    const { error } = x.id ? await S.sb.from('cash_accounts').update(rec).eq('id', x.id) : await S.sb.from('cash_accounts').insert(rec); if (error) return toast(error.message); d.close(); d.remove(); toast('اتحفظ'); done(); }; }
function cashForm(kind, x, done) { x ||= {}; const d = document.createElement('dialog'), tr = kind === 'tr'; d.className = 'adlg';
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${tr ? 'تحويل بين الحسابات' : 'وارد آخر للشركة'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    ${tr ? `<label>من${accSel('from', x.from_account || '', '— اختار —')}</label><label>إلى${accSel('to', x.to_account || '', '— اختار —')}</label>` : `<label>في حساب${accSel('acc', x.account_id || S.accs.find(a => a.active)?.id, '— اختار —')}</label><label>المصدر<input name="src" value="${esc(x.source || '')}" placeholder="مثلاً: تمويل من الشركاء، إيجار، فوائد"></label>`}
    <label>المبلغ<input name="a" type="number" step="any" required value="${x.amount ?? ''}"></label><label>التاريخ<input type="date" name="d" value="${x.txn_date || today()}"></label><label>المرجع<input name="ref" value="${esc(x.ref || '')}"></label><label class="wide">ملاحظة<input name="n" value="${esc(x.note || '')}"></label><div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, base = { amount: +f.a.value, txn_date: f.d.value, ref: f.ref.value.trim() || null, note: f.n.value.trim() || null };
    if (tr && (!f.from.value || !f.to.value || f.from.value === f.to.value)) return toast('اختار حسابين مختلفين'); if (!tr && !f.acc.value) return toast('اختار الحساب');
    const t = tr ? 'cash_transfers' : 'cash_income', rec = tr ? { ...base, from_account: f.from.value, to_account: f.to.value } : { ...base, account_id: f.acc.value, source: f.src.value.trim() || null };
    const { error } = x.id ? await S.sb.from(t).update(rec).eq('id', x.id) : await S.sb.from(t).insert(rec); if (error) return toast(error.message); d.close(); d.remove(); toast('اتسجل'); done(); }; }
const ACCT_PRJ = { 'مجاويش': 'sahlgate', 'شيراتون': 'sheraton' };
const ACCT_PH = { 'التصميم_والتراخيص': 1, 'اعمال_تجهيز_الموقع': 2, 'اسفل_منسوب_الارض': 3, 'الهيكل_الخرساني': 4, 'التشطيبات_الداخلية': 5 };
function acctDate(v) {
  const p2 = n => String(n).padStart(2, '0'), today = new Date().toISOString().slice(0, 10);
  let y, m, d;
  if (v instanceof Date && !isNaN(v)) { const t = new Date(v.getTime() + 12 * 3600e3); y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate(); }
  else if (typeof v === 'number' && v > 20000 && v < 80000) { const t = new Date(Math.round((v - 25569) * 864e5)); y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate(); }
  else if (typeof v === 'string') { const s = v.trim().replace(/\/+/g, '/').replace(/[-.]/g, '/'); const k = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/); if (!k) return null; d = +k[1]; m = +k[2]; y = k[3] ? +k[3] : 2026; if (y < 100) y += 2000; }
  else return null;
  if (m > 12 && d <= 12) [d, m] = [m, d];
  let iso = `${y}-${p2(m)}-${p2(d)}`;
  if (iso > today && d <= 12) { const s2 = `${y}-${p2(d)}-${p2(m)}`; if (s2 <= today) iso = s2; }
  return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? iso : null;
}
function acctGaCat(t) {
  const R = [[/ماكوم|ماكم|عبد ?الرحمن يوسف|حديد تسليح|طن حديد|خرسان/, 'دفعات_موردين'], [/مرتب|رواتب|اجور ادار/, 'مرتبات'], [/حافز|حوافز|مكافأ|مكافا|بونص/, 'مكافآت'], [/ايجار|إيجار/, 'إيجارات'], [/سكن|شقة|شقه/, 'سكن'], [/بنزين|سولار|عربي|سيار|بيجو|كاوتش|مواصلات|انتقال|سفر|تذكر|اوبر|أوبر/, 'انتقالات'], [/كهرباء|مياه|انترنت|نت |موبايل|كارت شحن|فاتورة تليفون|اتصالات/, 'مرافق_واتصالات'], [/مصاريف بنكي|عمولة|رسوم بنك/, 'مصاريف_بنكية'], [/ضيافة|عزوم|غداء|غدا|فطار|عشاء|قهو|شاي|شاى|مياه شرب|بوفيه/, 'ضيافة'], [/مكتب|كمبيوتر|لاب ?توب|طابع|ورق|احبار|مكتبة|تكييف/, 'مستلزمات_مكتبية']];
  const x = R.find(([re]) => re.test(t)); return x ? x[1] : 'أخرى';
}
function parseAcctSheet(A) {
  const num = v => typeof v === 'number' && isFinite(v) ? v : 0, str = v => { const t = v == null ? '' : String(v).trim(); return /^=+$/.test(t) ? '' : t; }, H = A[1] || [], D = A.slice(3);
  const cols = []; for (let j = 18; j + 1 < Math.max(...A.slice(0, 50).map(r => r.length), 20); j += 2) if (D.some(r => num(r[j]) || num(r[j + 1]))) cols.push(j);
  const colL = j => { let s = '', n = j + 1; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
  const accs = cols.map((j, i) => { let name = str(H[j]).replace(/\s+/g, ' ');
    if (!name) { const c = {}; D.forEach(r => { if (num(r[j])) { const k = str(r[4]).match(/عهد[ةه]\s*(?:م\s*[\/.]?\s*)?\/?\s*([^\s\d]+(?:\s+(?!لزوم|موقع|مصاريف)[^\s\d]+)?)/); if (k) c[k[1]] = (c[k[1]] || 0) + 1; } }); const g = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; name = g ? `عهدة م/${g[0]} (عمود ${colL(j)})` : `حساب (عمود ${colL(j)})`; }
    return { i, key: 'sheet:' + colL(j), col: j, name, kind: /بنك/.test(name) ? 'bank' : /خزين/.test(name) ? 'cash' : 'custody' }; });
  const rows = [], skip = [], cash = accs.filter(a => a.kind !== 'custody'), bank = cash.find(a => a.kind === 'bank') || cash[0];
  // العهد بتتصرف وتتصفى في مصروفات: مصروف العهدة بيتحسب على البنك ويتكتب اسم العهدة عليه، وتحويلات العهد مش بتتسجل
  D.forEach((r, ri) => {
    const pj = str(r[6]), rev = num(r[15]), exp = num(r[16]), dr0 = accs.filter(a => num(r[a.col]) > 0), cr0 = accs.filter(a => num(r[a.col + 1]) > 0), cust = [...cr0, ...dr0].find(a => a.kind === 'custody');
    const dr = dr0.filter(a => a.kind !== 'custody'), cr = cr0.filter(a => a.kind !== 'custody');
    const base = { d: acctDate(r[1]), desc: str(r[4]) || null, sup: str(r[5]) || null, ref: str(r[3]) || null };
    if (exp > 0) { const pid = ACCT_PRJ[pj] || null, txt = [base.desc, base.sup].join(' ');
      const ea = cr[0]?.key || dr[0]?.key || bank?.key || null, pm = cust && !cr.length ? cust.name : null;
      rows.push(pid ? { ...base, t: 'exp', pid, amt: exp, acc: ea, pm, mp: str(r[7]) || null, sp: str(r[8]) || null, cat: str(r[9]) || null, sub: str(r[10]) || null, ph: ACCT_PH[str(r[7])] || null }
        : { ...base, t: 'exp', pid: null, amt: exp, acc: ea, pm, cat: acctGaCat(txt), sub: pj === 'المصنع' ? 'المصنع' : str(r[10]) || str(r[9]) || (pj && pj !== 'ريسان' ? pj : null) }); }
    else if (rev > 0) { const pid = ACCT_PRJ[pj] || null; rows.push({ ...base, t: 'rev', pid, amt: rev, acc: dr[0]?.key || bank?.key || null, srcn: pid ? 'تحصيل مالك – ' + pj : 'وارد للشركة' + (pj && pj !== 'ريسان' ? ' – ' + pj : '') }); }
    else if (cust || (dr.length && cr.length && dr[0] === cr[0])) return;
    else if (dr.length && cr.length && dr[0] !== cr[0]) rows.push({ ...base, t: 'tr', amt: num(r[dr[0].col]), acc: cr[0].key, acc2: dr[0].key });
    else if (dr.length) rows.push({ ...base, t: 'in', amt: num(r[dr[0].col]), acc: dr[0].key });
    else if (cr.length) rows.push({ ...base, t: 'out', amt: num(r[cr[0].col + 1]), acc: cr[0].key });
    else if (num(r[12]) || num(r[13])) skip.push(ri + 4);
  });
  return { accs: cash.map(({ col, ...a }) => a), rows: rows.filter(x => x.amt > 0), skip, cust: accs.filter(a => a.kind === 'custody').map(a => a.name) };
}
async function importAcctSheet(re) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.xlsm';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; toast('جاري قراءة الشيت…');
    let wb; try { wb = XLSX.read(await f.arrayBuffer(), { cellDates: true }); } catch (e) { return toast('مش قادر أقرا الملف: ' + e.message); }
    const sn = wb.SheetNames.find(n => n.trim() === 'الغردقة') || wb.SheetNames.find(n => /غردق/.test(n));
    if (!sn) return toast('مفيش تاب اسمه «الغردقة» في الملف');
    const R = parseAcctSheet(XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: null }));
    const sm = (f2) => R.rows.filter(f2).reduce((t, x) => t + x.amt, 0), pn = id => S.projects.find(p => p.id === id)?.name || id;
    const prj = [...new Set(R.rows.filter(x => x.pid).map(x => x.pid))];
    const d = document.createElement('dialog'); d.className = 'adlg';
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">استيراد شيت الحسابات – ${esc(f.name)}</h3><button type="button" class="dx">✕</button></div>
    <p class="mut" style="font-size:13px">تاب «${esc(sn)}» · ${R.rows.length} قيد. الاستيراد بيمسح أي استيراد قبله من الشيت (وتجميع الغردقة الشهري القديم) وينزّل الكل من جديد. اللي متسجل يدوي في السيستم مش هيتلمس.</p>
    <table class="actb"><tbody>${prj.map(p => `<tr><td>${esc(pn(p))}</td><td class="n">مصروفات ${nf(sm(x => x.t === 'exp' && x.pid === p), 0)}</td><td class="n">وارد ${nf(sm(x => x.t === 'rev' && x.pid === p), 0)}</td></tr>`).join('')}
    <tr><td>مصروفات إدارية</td><td class="n">${nf(sm(x => x.t === 'exp' && !x.pid && x.cat !== 'دفعات_موردين'), 0)}</td><td></td></tr>
    <tr><td>دفعات موردين تحت التوزيع</td><td class="n">${nf(sm(x => x.t === 'exp' && !x.pid && x.cat === 'دفعات_موردين'), 0)}</td><td></td></tr>
    <tr><td>وارد للشركة (تمويل)</td><td></td><td class="n">${nf(sm(x => x.t === 'rev' && !x.pid), 0)}</td></tr>
    </tbody></table>
    <p style="font-size:13px;margin:10px 0 4px"><b>الحسابات:</b> ${R.accs.map(a => esc(a.name)).join(' · ')}${R.cust.length ? `<br><span class="mut" style="font-size:12px">العهد (${R.cust.length}) بتتصفى في مصروفات، فمصروفاتها بتتحسب على البنك ويتكتب عليها اسم العهدة، وتحويلات العهد مش بتتسجل كحركات.</span>` : ''}</p>
    <p class="mut" style="font-size:12px">${R.rows.filter(x => !x.d).length} قيد من غير تاريخ في الشيت. الحسابات الجديدة تقدر تغيّر اسمها بعد الاستيراد وهيفضل محفوظ.</p>
    <div class="acts"><button class="p" id="impGo">استيراد</button></div>`;
    document.body.append(d); d.showModal(); const close = () => { d.close(); d.remove(); };
    d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) close(); if (e.target.id === 'impGo') { e.target.disabled = true; e.target.textContent = 'جاري الاستيراد…';
      const { data, error } = await S.sb.rpc('import_acct_sheet', { p_batch: 'شيت الحسابات ' + new Date().toISOString().slice(0, 10) + ' – ' + f.name, p_accs: R.accs, p_rows: R.rows });
      if (error) { e.target.disabled = false; e.target.textContent = 'استيراد'; return toast(error.message); }
      close(); toast(`اتسجل: ${data.exp} مصروف · ${data.rev} وارد · ${data.tr} تحويل`); re(); } };
  };
  inp.click();
}
async function renderBank() {
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>'; const V = (S.bk ||= { acc: null, lim: 200 });
  const C = await cashMoves(), A = C.A, tot = A.filter(x => x.a.active && x.a.kind !== 'custody').reduce((s, x) => s + x.bal, 0), cuA = A.filter(x => x.a.active && x.a.kind === 'custody').reduce((s, x) => s + x.bal, 0), cur = A.find(x => x.a.id === V.acc) || A[0]; if (cur) V.acc = cur.a.id;
  const re = () => renderBank(), LP = S.projects.filter(p => can('ledgerEd', p.id));
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">البنك والخزينة</h2><p class="mut" style="margin:2px 0 0;font-size:13px">كل التمويل بيدخل هنا، ومنه بيتصرف على المشروعات (بمراحلها وبنودها) أو مصروفات إدارية، أو بيتحول عهد للمهندسين.</p></div><div class="acts" style="margin:0"><button class="p" data-bk="op">+ وارد من مالك</button><button data-bk="ci">+ وارد آخر</button><button class="p" data-bk="pj">+ مصروف على مشروع</button><button data-bk="ga">+ مصروف إداري</button><button data-bk="imp">📥 استيراد شيت الحسابات</button><button data-bk="tr">⇄ تحويل</button><button data-bk="ct">+ صرف عهدة</button><button data-bk="acc">⚙ حساب جديد</button></div></div>
  <div class="kpis"><div class="kpi${tot < 0 ? ' k-bad' : ' k-ok'}"><b>${money(tot)}</b><span>رصيد البنوك والخزينة</span></div><div class="kpi"><b>${money(C.custBal + cuA)}</b><span>أرصدة العهد مع المهندسين</span></div><div class="kpi"><b>${money(tot + C.custBal + cuA)}</b><span>إجمالي النقدية<br><small>حسابات + عهد</small></span></div></div>
  <div class="acgrid">${A.map(x => `<button type="button" class="accard${x === cur ? ' on' : ''}${x.a.active ? '' : ' dim'}" data-acc="${x.a.id}"><i>${x.a.kind === 'cash' ? '💵' : x.a.kind === 'custody' ? '👷' : '🏦'}</i><b>${esc(x.a.name)}</b><span class="${x.bal < 0 ? 'bad' : ''}">${nf(x.bal, 0)} ج.م</span><small>افتتاح ${nf(x.a.opening_balance, 0)} في ${fmtD(x.a.opening_date)}</small></button>`).join('')}</div>
  ${cur ? `<div class="secT">كشف حساب: ${esc(cur.a.name)} <button class="xs" data-acced="${cur.a.id}">تعديل الحساب</button></div>
  ${+cur.a.opening_balance === 0 && !cur.L.length ? '<div class="note">ابدأ بتعديل الحساب: اكتب رصيده الفعلي النهارده كرصيد افتتاح، وكل حركة بعد كده هتتحسب عليه.</div>' : ''}
  <div class="kpis"><div class="kpi k-ok"><b>${money(cur.inn)}</b><span>وارد</span></div><div class="kpi"><b>${money(cur.out)}</b><span>منصرف</span></div><div class="kpi"><b>${money(cur.bal)}</b><span>الرصيد</span></div></div>
  <div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>النوع</th><th>البيان</th><th class="n">وارد</th><th class="n">منصرف</th><th class="n">الرصيد</th><th></th></tr></thead><tbody>
  ${cur.L.slice().reverse().slice(0, V.lim).map((m, k) => `<tr><td data-l="التاريخ">${m.date ? fmtD(m.date) : '–'}</td><td data-l="النوع"><span class="tag">${m.t}</span></td><td data-l="البيان">${esc(m.desc)}${m.ref ? `<div class="mut" style="font-size:11px">${esc(m.ref)}</div>` : ''}</td><td class="n ok" data-l="وارد">${m.inn ? nf(m.inn, 0) : ''}</td><td class="n" data-l="منصرف">${m.out ? nf(m.out, 0) : ''}</td><td class="n${m.bal < 0 ? ' bad' : ''}" data-l="الرصيد"><b>${nf(m.bal, 0)}</b></td><td class="qa">${['ci', 'tr'].includes(m.src.k) ? `<button class="xs" data-mved="${cur.L.length - 1 - k}">تعديل</button><button class="xs danger" data-mvdl="${cur.L.length - 1 - k}">حذف</button>` : ''}</td></tr>`).join('')}
  <tr class="tot"><td>${fmtD(cur.a.opening_date)}</td><td></td><td>رصيد افتتاح</td><td></td><td></td><td class="n">${nf(cur.a.opening_balance, 0)}</td><td></td></tr></tbody></table></div></div>
  ${cur.L.length > V.lim ? `<div class="acts"><button id="bkMore">عرض المزيد</button></div>` : ''}
  <p class="mut" style="font-size:12px">الوارد من المالك بيتسجل على الحساب من خانة "اتحط في حساب" في فورم الدفعة، والمصروف من خانة "اتدفع من" في القيد. القيود القديمة اللي مش متحدد ليها حساب مش داخلة في الكشف.</p>` : '<div class="note">ضيف أول حساب بنك أو خزينة.</div>'}`;
  const withP = async (pid, fn) => { const old = S.P; S.P = await liteP(pid); try { await fn(); } finally { S.P = old; } };
  $('#bkMore') && ($('#bkMore').onclick = () => { V.lim += 300; re(); });
  $('#main').onclick = async e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.acc) { V.acc = b.dataset.acc; V.lim = 200; return re(); }
    if (b.dataset.acced) return accForm(S.accs.find(a => a.id === b.dataset.acced), re);
    const mv = b.dataset.mved ?? b.dataset.mvdl; if (mv != null) { const m = cur.L[+mv], t = m.src.k === 'tr' ? 'cash_transfers' : 'cash_income'; if (b.dataset.mved != null) return cashForm(m.src.k, m.src.x, re); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from(t).delete().eq('id', m.src.x.id); return error ? toast(error.message) : re(); }
    const k = b.dataset.bk; if (!k) return;
    if (k === 'imp') return importAcctSheet(re);
    if (k === 'acc') return accForm(null, re); if (k === 'tr' || k === 'ci') return cashForm(k, null, re);
    if (k === 'ct') return custTxForm('issue', null, C.people, re);
    if (k === 'ga') return ledgerForm(null, 'acct', { sub: {}, sc: [], sup: [], inv: [] }, re, { ga: true, acc: cur?.a.id });
    const pid = LP.length === 1 ? LP[0].id : await pickProj(LP, k === 'op' ? 'وارد من مالك أنهي مشروع؟' : 'مصروف على أنهي مشروع؟'); if (!pid) return;
    if (k === 'op') return withP(pid, () => payForm('invoice', {}, null, re, { acc: cur?.a.id }));
    if (k === 'pj') { const P = await liteP(pid); return ledgerForm(null, 'acct', await ledgerSugg(pid), re, { P, acc: cur?.a.id, pick: true }); } };
}
/* ---------------- Person accounts (staff / partners) ---------------- */
const COK = { profit: 'توزيع أرباح', advance: 'سلفة', other: 'منصرف لأفراد' };
const PTK = { salary_due: ['مرتب مستحق', 1], allow_due: ['بدلات مستحقة', 1], bonus_due: ['مكافأة مستحقة', 1], profit_due: ['أرباح مستحقة', 1], refund_due: ['مصروف دفعه من جيبه', 1], other_due: ['مستحق آخر', 1], deduction: ['خصم / جزاء', -1], pay: ['صرف له', -1], advance: ['سلفة', -1], repay: ['سداد منه', 1] };
const PFOR = { salary: 'مرتب', allowance: 'بدلات', bonus: 'مكافأة', profit: 'أرباح', other: 'أخرى' };
const RANKS = { 1: 'شركاء / ملاك', 2: 'الإدارة العليا', 3: 'مديرين إدارات ومشروعات', 4: 'مهندسين أول / تيم ليدر', 5: 'مهندسين', 6: 'مشرفين وفنيين', 7: 'إداريين ومحاسبين', 8: 'عمال وسواقين' };
const curMon = () => today().slice(0, 7);
async function ptSave(st, rec) { const name = st.full_name, cash = ['pay', 'advance', 'repay'].includes(rec.kind) && rec.account_id; let link = null;
  if (cash) { let r;
    if (rec.kind === 'pay' && ['salary', 'allowance', 'bonus'].includes(rec.pay_for)) r = await S.sb.from('ledger_entries').insert({ project_id: null, entry_date: rec.txn_date, expense: rec.amount, revenue: 0, category: rec.pay_for === 'bonus' ? 'مكافآت' : 'مرتبات', sub_category: (rec.pay_for === 'allowance' ? 'بدلات ' : '') + (rec.period || ''), main_phase: 'مصروفات إدارية وعمومية', description: `${PFOR[rec.pay_for]} ${name}${rec.period ? ' – ' + rec.period : ''}`, supplier: name, account_id: rec.account_id, source: 'manual', status: 'approved', ref: rec.ref }).select('id').single(), link = ['ledger_entries', r.data?.id];
    else if (rec.kind === 'repay') r = await S.sb.from('cash_income').insert({ account_id: rec.account_id, amount: rec.amount, txn_date: rec.txn_date, source: 'سداد من ' + name, ref: rec.ref, note: rec.note }).select('id').single(), link = ['cash_income', r.data?.id];
    else r = await S.sb.from('cash_out').insert({ account_id: rec.account_id, amount: rec.amount, txn_date: rec.txn_date, kind: rec.kind === 'advance' ? 'advance' : rec.pay_for === 'profit' ? 'profit' : 'other', payee: name, ref: rec.ref, note: [rec.pay_for && rec.kind === 'pay' ? PFOR[rec.pay_for] : '', rec.period, rec.note].filter(Boolean).join(' · ') || null }).select('id').single(), link = ['cash_out', r.data?.id];
    if (r.error) return r.error; }
  const { error } = await S.sb.from('person_txns').insert({ ...rec, staff_id: st.id, link_table: link?.[0] || null, link_id: link?.[1] != null ? String(link[1]) : null }); return error; }
async function ptDel(t) { if (t.link_table && t.link_id) { const { error } = await S.sb.from(t.link_table).delete().eq('id', t.link_id); if (error) return error; } const { error } = await S.sb.from('person_txns').delete().eq('id', t.id); return error; }
async function renderPeople() {
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>'; await loadAccs(); const V = (S.pe ||= { id: null, all: false });
  const [st, pt, ct, cl, pr] = await Promise.all([S.sb.from('staff').select('*').order('rank').order('sort'), S.sb.from('person_txns').select('*').order('txn_date').order('created_at'), S.sb.from('custody_txns').select('holder,kind,amount'), S.sb.from('ledger_entries').select('custody_user,expense,status').eq('source', 'custody'), S.sb.from('profiles').select('id,full_name,email')]);
  if (st.error || pt.error) return $('#main').innerHTML = `<div class="note">${esc((st.error || pt.error).message)}</div>`;
  const ST = st.data || [], PT = pt.data || [], PR = pr.data || [], re = () => renderPeople();
  const cust = u => !u ? null : (ct.data || []).filter(t => t.holder === u).reduce((s, t) => s + (t.kind === 'issue' ? 1 : -1) * +t.amount, 0) - (cl.data || []).filter(x => x.custody_user === u && x.status === 'approved').reduce((s, x) => s + +x.expense, 0);
  const acc = id => { const L = PT.filter(t => t.staff_id === id), due = L.filter(t => PTK[t.kind][1] > 0).reduce((s, t) => s + +t.amount, 0), paid = L.filter(t => PTK[t.kind][1] < 0).reduce((s, t) => s + +t.amount, 0); return { L, due, paid, bal: due - paid }; };
  const balTxt = b => Math.abs(b) < 1 ? '<span class="mut">خالص</span>' : b > 0 ? `<span class="ok">له ${nf(b, 0)}</span>` : `<span class="bad">عليه ${nf(-b, 0)}</span>`;
  const pj = id => S.projects.find(p => p.id === id)?.name || '';
  const stForm = x => { x ||= { rank: 5, active: true }; const d = document.createElement('dialog'); d.className = 'adlg';
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.id ? 'بيانات ' + esc(x.full_name) : '+ فرد جديد'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
      <label class="wide">الاسم<input name="n" required value="${esc(x.full_name || '')}"></label><label>الدرجة<select name="rk">${Object.entries(RANKS).map(([k, l]) => `<option value="${k}"${+k === +x.rank ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>الوظيفة<input name="t" value="${esc(x.title || '')}"></label>
      <label>الإدارة<input name="dp" value="${esc(x.department || '')}" list="dpL"><datalist id="dpL">${[...new Set(ST.map(y => y.department).filter(Boolean))].map(v => `<option value="${esc(v)}">`).join('')}</datalist></label><label>المشروع<select name="pj"><option value="">— الشركة —</option>${S.projects.map(p => `<option value="${p.id}"${p.id === x.project_id ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
      <label>المرتب الأساسي الشهري<input name="bs" type="number" step="any" value="${+x.base_salary || ''}"></label><label>البدلات الشهرية<input name="al" type="number" step="any" value="${+x.allowance || ''}"></label><label>نسبة الأرباح %<input name="pp" type="number" step="any" value="${x.profit_pct ?? ''}"></label>
      <label>حسابه على السيستم (للعهدة)<select name="u"><option value="">—</option>${PR.map(p => `<option value="${p.id}"${p.id === x.user_id ? ' selected' : ''}>${esc(p.full_name || p.email)}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" name="ac"${x.active !== false ? ' checked' : ''}> شغال حالياً</label>
      <div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
    document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
    d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, rec = { full_name: f.n.value.trim(), rank: +f.rk.value, title: f.t.value.trim() || null, department: f.dp.value.trim() || null, project_id: f.pj.value || null, base_salary: +f.bs.value || 0, allowance: +f.al.value || 0, profit_pct: f.pp.value === '' ? null : +f.pp.value, user_id: f.u.value || null, active: f.ac.checked };
      const { error } = x.id ? await S.sb.from('staff').update(rec).eq('id', x.id) : await S.sb.from('staff').insert(rec); if (error) return toast(error.message); d.close(); d.remove(); toast('اتحفظ'); re(); }; };
  const ptForm = (st, kind) => { const d = document.createElement('dialog'); d.className = 'adlg'; const A = acc(st.id), cashK = ['pay', 'advance', 'repay'].includes(kind), dueK = PTK[kind][1] > 0 && kind !== 'repay';
    const defAmt = kind === 'salary_due' ? +st.base_salary || '' : kind === 'allow_due' ? +st.allowance || '' : kind === 'pay' && A.bal > 0 ? Math.round(A.bal) : kind === 'repay' && A.bal < 0 ? Math.round(-A.bal) : '';
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${kind === 'pay' ? 'صرف' : kind === 'other_due' ? 'استحقاق' : PTK[kind][0]} – ${esc(st.full_name)}</h3><button type="button" class="dx">✕</button></div><p class="mut" style="font-size:13px;margin:6px 0 0">رصيده الحالي: ${balTxt(A.bal)}</p><form class="grid" style="margin-top:10px">
      ${kind === 'other_due' ? `<label>النوع<select name="k">${['salary_due', 'allow_due', 'bonus_due', 'profit_due', 'refund_due', 'other_due'].map(k => `<option value="${k}">${PTK[k][0]}</option>`).join('')}</select></label>` : ''}
      ${kind === 'pay' ? `<label>صرف عن<select name="pf">${Object.entries(PFOR).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>` : ''}
      <label>المبلغ<input name="a" type="number" step="any" required value="${defAmt}"></label><label>التاريخ<input type="date" name="d" value="${today()}"></label>
      ${dueK || kind === 'pay' || kind === 'deduction' ? `<label>عن شهر<input type="month" name="per" value="${curMon()}"></label>` : ''}
      ${cashK ? `<label>${kind === 'repay' ? 'دخلت في' : 'اتصرفت من'}${accSel('acc', (S.accs || []).find(a => a.active)?.id, '— مش من حساب (تسوية بس) —')}</label>` : ''}
      <label>المرجع<input name="ref"></label><label class="wide">ملاحظة<input name="n"></label>
      ${kind === 'pay' ? '<p class="mut wide" style="font-size:12px;margin:0">المرتب والبدلات والمكافآت بتتسجل مصروف إداري تلقائي، والأرباح بتتسجل توزيع أرباح – وكلهم بيتخصموا من الحساب المختار.</p>' : ''}
      <div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
    document.body.append(d); d.showModal(); d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
    d.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target, rec = { kind: f.k ? f.k.value : kind, pay_for: f.pf?.value || null, amount: +f.a.value, txn_date: f.d.value || today(), period: f.per?.value || null, account_id: f.acc?.value || null, ref: f.ref.value.trim() || null, note: f.n.value.trim() || null };
      if (!(rec.amount > 0)) return toast('اكتب المبلغ'); const err = await ptSave(st, rec); if (err) return toast(err.message); d.close(); d.remove(); toast('اتسجل'); re(); }; };
  const payroll = () => { const d = document.createElement('dialog'); d.className = 'adlg'; const L = ST.filter(x => x.active && (+x.base_salary || +x.allowance));
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">رواتب الشهر</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px"><label>الشهر<input type="month" name="m" value="${curMon()}"></label><label>التاريخ<input type="date" name="d" value="${today()}"></label>
      <label class="wide">العملية<select name="op"><option value="due">تسجيل استحقاق المرتبات والبدلات</option><option value="pay">صرف المستحق عن الشهر</option></select></label><label class="wide" data-pay hidden>اتصرفت من${accSel('acc', (S.accs || []).find(a => a.kind === 'bank' && a.active)?.id, '— اختار —')}</label>
      <p class="mut wide" style="font-size:12px;margin:0">${L.length} فرد ليهم مرتب/بدلات · إجمالي ${nf(L.reduce((s, x) => s + +x.base_salary + +x.allowance, 0), 0)} ج.م. الاستحقاق مش بيتكرر لو اتسجل قبل كده لنفس الشهر، والصرف بيصرف الباقي من مستحق الشهر بس.</p><div class="acts wide" style="margin:0"><button class="p">تنفيذ</button></div></form>`;
    document.body.append(d); d.showModal(); const f = d.querySelector('form'); f.op.onchange = () => d.querySelector('[data-pay]').hidden = f.op.value !== 'pay'; d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
    f.onsubmit = async e => { e.preventDefault(); const m = f.m.value, dt = f.d.value || today(); let n = 0, tot = 0;
      if (f.op.value === 'pay' && !f.acc.value) return toast('اختار الحساب'); f.querySelector('button.p').disabled = true;
      for (const x of L) { const T = PT.filter(t => t.staff_id === x.id && t.period === m);
        if (f.op.value === 'due') { for (const [k, v] of [['salary_due', +x.base_salary], ['allow_due', +x.allowance]]) if (v > 0 && !T.some(t => t.kind === k)) { const err = await ptSave(x, { kind: k, amount: v, txn_date: dt, period: m }); if (err) return toast(err.message); n++; tot += v; } }
        else { for (const [k, pf] of [['salary_due', 'salary'], ['allow_due', 'allowance']]) { const due = T.filter(t => t.kind === k).reduce((s, t) => s + +t.amount, 0) - T.filter(t => t.kind === 'deduction' && pf === 'salary').reduce((s, t) => s + +t.amount, 0), paid = T.filter(t => t.kind === 'pay' && t.pay_for === pf).reduce((s, t) => s + +t.amount, 0), v = Math.round((due - paid) * 100) / 100; if (v > 0) { const err = await ptSave(x, { kind: 'pay', pay_for: pf, amount: v, txn_date: dt, period: m, account_id: f.acc.value }); if (err) return toast(err.message); n++; tot += v; } } } }
      d.close(); d.remove(); toast(n ? `اتسجل ${n} حركة بإجمالي ${nf(tot, 0)}` : 'مفيش حاجة جديدة تتسجل'); re(); }; };
  if (V.id && !ST.some(x => x.id === V.id)) V.id = null;
  if (!V.id) { const L = ST.filter(x => V.all || x.active), rows = L.map(x => ({ x, a: acc(x.id), c: cust(x.user_id) })), T = k => rows.reduce((s, r) => s + k(r), 0);
    $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">حسابات الأفراد</h2><p class="mut" style="margin:2px 0 0;font-size:13px">حساب جاري لكل فرد في الشركة من الشركاء للعمال: المستحق له (مرتب، بدلات، مكافآت، أرباح) والمصروف له (صرف، سلف، خصومات)، ورصيد عهدته. ظاهرة لمدير النظام بس.</p></div><div class="acts" style="margin:0"><button class="p" id="peRoll">رواتب الشهر</button><button id="peNew">+ فرد</button><label class="chk" style="align-self:center"><input type="checkbox" id="peAll"${V.all ? ' checked' : ''}> عرض اللي سابوا</label></div></div>
    <div class="kpis"><div class="kpi"><b>${money(T(r => Math.max(r.a.bal, 0)))}</b><span>مستحقات للأفراد<br><small>لسه ماتصرفتش</small></span></div><div class="kpi${T(r => Math.max(-r.a.bal, 0)) ? ' k-warn' : ''}"><b>${money(T(r => Math.max(-r.a.bal, 0)))}</b><span>سلف ومبالغ على الأفراد</span></div><div class="kpi"><b>${money(T(r => r.c || 0))}</b><span>أرصدة العهد</span></div><div class="kpi"><b>${money(L.filter(x => x.active).reduce((s, x) => s + +x.base_salary + +x.allowance, 0))}</b><span>الرواتب والبدلات الشهرية</span></div></div>
    ${Object.entries(RANKS).map(([k, l]) => { const R = rows.filter(r => +r.x.rank === +k); return R.length ? `<div class="secT">${l} (${R.length})</div><div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>الاسم</th><th>الوظيفة</th><th class="n">مرتب + بدلات</th><th class="n">إجمالي المستحق</th><th class="n">إجمالي المصروف</th><th class="n">الرصيد</th><th class="n">العهدة</th><th></th></tr></thead><tbody>${R.map(({ x, a, c }) => `<tr class="${x.active ? '' : 'dim'}"><td data-l="الاسم"><a href="#" data-pe="${x.id}"><b>${esc(x.full_name)}</b></a></td><td data-l="الوظيفة">${esc([x.title, x.department].filter(Boolean).join(' · ') || '–')}${x.project_id ? `<div class="mut" style="font-size:12px">${esc(pj(x.project_id))}</div>` : ''}</td><td class="n" data-l="مرتب + بدلات">${+x.base_salary + +x.allowance ? nf(+x.base_salary + +x.allowance, 0) : '–'}</td><td class="n" data-l="المستحق">${a.due ? nf(a.due, 0) : '–'}</td><td class="n" data-l="المصروف">${a.paid ? nf(a.paid, 0) : '–'}</td><td class="n" data-l="الرصيد">${balTxt(a.bal)}</td><td class="n" data-l="العهدة">${c == null ? '<span class="mut" title="مش مربوط بحساب على السيستم">–</span>' : nf(c, 0)}</td><td class="qa"><button class="xs" data-pt="pay" data-s="${x.id}">صرف</button></td></tr>`).join('')}</tbody></table></div></div>` : ''; }).join('') || '<div class="note">مفيش أفراد. ضيف من "+ فرد".</div>'}`;
    $('#peRoll').onclick = payroll; $('#peNew').onclick = () => stForm(null); $('#peAll').onchange = e => { V.all = e.target.checked; re(); };
    $('#main').onclick = e => { const a = e.target.closest('[data-pe]'); if (a) { e.preventDefault(); V.id = a.dataset.pe; return re(); } const b = e.target.closest('[data-pt]'); if (b) ptForm(ST.find(x => x.id === b.dataset.s), b.dataset.pt); };
    return; }
  const x = ST.find(y => y.id === V.id), A = acc(x.id), c = cust(x.user_id); let run = 0; const L = A.L.map(t => (run += PTK[t.kind][1] * +t.amount, { t, run }));
  $('#main').innerHTML = `<div class="sthead"><div><a href="#" id="peBack" class="mut" style="font-size:13px">← كل الأفراد</a><h2 style="margin:2px 0">${esc(x.full_name)}</h2><p class="mut" style="margin:0;font-size:13px">${esc([RANKS[x.rank], x.title, x.department, pj(x.project_id)].filter(Boolean).join(' · '))}${x.active ? '' : ' · <b>سايب الشركة</b>'}</p></div><div class="acts" style="margin:0"><button class="p" data-pt="other_due">+ استحقاق</button><button class="p" data-pt="pay">صرف له</button><button data-pt="advance">سلفة</button><button data-pt="deduction">خصم</button><button data-pt="repay">سداد منه</button><button id="peEd">⚙ بياناته</button></div></div>
  <div class="kpis"><div class="kpi"><b>${money(A.due)}</b><span>إجمالي المستحق له</span></div><div class="kpi"><b>${money(A.paid)}</b><span>إجمالي المصروف له والخصومات</span></div><div class="kpi${A.bal < 0 ? ' k-warn' : ' k-ok'}"><b>${money(Math.abs(A.bal))}</b><span>${A.bal >= 0 ? 'رصيد له' : 'رصيد عليه'}</span></div><div class="kpi"><b>${c == null ? '–' : money(c)}</b><span>رصيد العهدة<br><small>${c == null ? 'اربطه بحسابه على السيستم من بياناته' : 'من شاشة العهد'}</small></span></div><div class="kpi"><b>${money(+x.base_salary + +x.allowance)}</b><span>المرتب الشهري<br><small>أساسي ${nf(x.base_salary, 0)} + بدلات ${nf(x.allowance, 0)}${x.profit_pct != null ? ' · أرباح ' + x.profit_pct + '%' : ''}</small></span></div></div>
  <div class="secT">كشف الحساب</div><div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>الحركة</th><th>عن</th><th class="n">له</th><th class="n">عليه / اتصرف</th><th class="n">الرصيد</th><th>الحساب</th><th></th></tr></thead><tbody>
  ${L.slice().reverse().map(({ t, run }) => `<tr><td data-l="التاريخ">${fmtD(t.txn_date)}</td><td data-l="الحركة">${PTK[t.kind][0]}${t.pay_for ? ' – ' + PFOR[t.pay_for] : ''}${t.note ? `<div class="mut" style="font-size:12px">${esc(t.note)}</div>` : ''}</td><td data-l="عن">${esc(t.period || '–')}</td><td class="n ok" data-l="له">${PTK[t.kind][1] > 0 ? nf(t.amount, 0) : ''}</td><td class="n" data-l="عليه">${PTK[t.kind][1] < 0 ? nf(t.amount, 0) : ''}</td><td class="n" data-l="الرصيد">${balTxt(run)}</td><td data-l="الحساب"><span class="mut" style="font-size:12px">${esc(accName(t.account_id) || (['pay', 'advance', 'repay'].includes(t.kind) ? 'تسوية' : '–'))}</span></td><td class="qa"><button class="xs danger" data-ptdl="${t.id}">حذف</button></td></tr>`).join('') || '<tr><td colspan="8" class="mut">مفيش حركات لسه.</td></tr>'}</tbody></table></div></div>
  <p class="mut" style="font-size:12px">حذف حركة صرف بيحذف معاها المصروف أو المنصرف اللي اتسجل في البنك/الخزينة.</p>`;
  $('#peBack').onclick = e => { e.preventDefault(); V.id = null; re(); }; $('#peEd').onclick = () => stForm(x);
  $('#main').onclick = async e => { const b = e.target.closest('[data-pt]'); if (b) return ptForm(x, b.dataset.pt); const dl = e.target.closest('[data-ptdl]'); if (dl) { if (dl.dataset.sure !== '1') { dl.dataset.sure = '1'; dl.textContent = 'متأكد؟'; return; } const err = await ptDel(PT.find(t => t.id === dl.dataset.ptdl)); return err ? toast(err.message) : re(); } };
}
/* ---------------- Technical-office assistant (rule-based, no AI cost) ---------------- */
const ASST = 'م. سند';
const asstOn = pid => can('quoteEd', pid) && (S.P.items || []).length > 0;
function asstMount(pid) { if (!asstOn(pid)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'asstFab'; b.innerHTML = '<i>🤖</i><span>' + ASST + '</span>'; b.onclick = () => asstOpen(); $('#app').append(b); if (S.asst?.open && S.asst.pid === pid) asstOpen(); }
const aTok = t => normAr(t).split(/[\s\-–,،.()\/]+/).map(w => w.length > 4 ? w.replace(/^(وال|بال|لل|ال)/, '') : w).filter(w => w.length > 2 && !['اعمال', 'توريد', 'تركيب', 'عاوز', 'محتاج', 'ابعت', 'اطلب', 'عرض', 'عروض', 'سعر', 'اسعار', 'بكام', 'شركات', 'شركه', 'موردين', 'مورد', 'ايميل', 'ايميلات', 'لبند', 'بند', 'بنود', 'الخاص', 'بتاع', 'للمشروع', 'المشروع', 'على', 'علي', 'كام', 'ايه', 'تسعير'].includes(w));
function aFind(q, lim = 30) { const T = aTok(q); if (!T.length) return []; return (S.P.items || []).map(i => { const h = normAr([i.code, i.group_name, i.name, i.building].join(' ')); let sc = 0; T.forEach(t => { if (normAr(i.code) === t) sc += 5; else if (h.includes(t)) sc += 1; }); return { i, sc }; }).filter(x => x.sc >= Math.max(1, Math.ceil(T.length * .6))).sort((a, b) => b.sc - a.sc).slice(0, lim).map(x => x.i); }
const aQty = i => +i.qty || +i.est_qty || 0;
const aItem = i => `<div class="aitem"><span class="tcode">${esc(i.code)}</span> ${esc((i.name || '').slice(0, 90))}<div class="mut">${esc(i.group_name || '')}${i.building ? ' · ' + esc(i.building) : ''} · ${aQty(i) ? nf(aQty(i)) + ' ' + esc(i.unit || '') : 'كمية ناقصة'}${S.P.showRates ? ' · ' + (i.rate > 0 ? `${nf(i.rate)} ج/${esc(i.unit || '')}${i.rsrc === 'quote' ? ' <span class="tag">من عرض</span>' : ''}` : '<span class="bad">من غير سعر</span>') : ''}</div></div>`;
async function asstRfqs(force) { const A = S.asst; if (!A.rfqs || force) A.rfqs = (await S.sb.from('rfqs').select('*').eq('project_id', S.P.id).order('sent_at', { ascending: false })).data || []; return A.rfqs; }
function asstPush(who, html) { S.asst.log.push({ who, html }); asstDraw(); }
async function asstBrief() { const P = S.P, I = P.items, R = await asstRfqs(true), td = today(), old = d => d && (Date.now() - new Date(d)) / 864e5;
  const noPrice = I.filter(i => !(i.rate > 0) || i.reprice), noQty = I.filter(i => !(aQty(i) > 0)), quoted = new Set((P.quotes || []).map(q => q.item_id)), rfqd = new Set(R.flatMap(r => r.item_ids));
  const needQ = I.filter(i => i.rate > 0 && !quoted.has(i.id) && !rfqd.has(i.id) && i.rsrc !== 'quote' && (i.pct || 0) < .05).sort((a, b) => (b.w || 0) - (a.w || 0)).slice(0, 12);
  const pend = (P.quotes || []).filter(q => q.status === 'submitted'), exp = (P.quotes || []).filter(q => q.valid_until && q.valid_until >= td && old(q.valid_until) > -10 && !q.adopted && q.status !== 'rejected'), late = R.filter(r => r.status === 'sent' && ((r.due_date && r.due_date < td) || old(r.last_followup || r.sent_at) > 5));
  const grp = {}; noPrice.forEach(i => (grp[i.group_name || 'أخرى'] ||= []).push(i));
  const card = (ico, t, n, body) => `<div class="acard"><b>${ico} ${t} <span class="anum">${n}</span></b>${body}</div>`;
  asstPush('bot', `<p>صباح الخير يا ${esc((S.profile.full_name || '').split(' ')[0] || 'باشمهندس')} 👋 أنا ${ASST}، مساعدك في المكتب الفني لمشروع <b>${esc(S.projects.find(p => p.id === P.id)?.name || '')}</b>. ده الموقف النهارده:</p>
  ${card('💰', 'بنود محتاجة تسعير', noPrice.length, noPrice.length ? `<div class="mut">أكبر المجموعات:</div>${Object.entries(grp).sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([g, L]) => `<div class="arow"><span>${esc(g)} <small class="mut">(${L.length})</small></span><button class="xs" data-a="rfq" data-ids="${L.map(i => i.id).join(',')}">📧 اطلب عروض</button></div>`).join('')}` : '<div class="ok">كل البنود متسعّرة ✓</div>')}
  ${card('📐', 'بنود كميتها ناقصة', noQty.length, noQty.length ? `<div class="mut">محتاجة حصر من اللوحات قبل ما نطلب عليها عروض.</div><div class="arow"><span></span><button class="xs" data-a="list" data-ids="${noQty.slice(0, 40).map(i => i.id).join(',')}">اعرضهم</button></div>` : '')}
  ${card('🎯', 'بنود كبيرة سعرها تقديري ومفيش عليها عروض', needQ.length, needQ.length ? `<div class="mut">دول أعلى البنود قيمة – عرض سعر حقيقي فيهم بيفرق في الميزانية.</div>${needQ.slice(0, 5).map(i => `<div class="arow"><span class="ell">${esc(i.code)} ${esc((i.name || '').slice(0, 50))}</span><button class="xs" data-a="rfq" data-ids="${i.id}">📧</button></div>`).join('')}<div class="arow"><span></span><button class="xs p" data-a="rfq" data-ids="${needQ.map(i => i.id).join(',')}">اطلب عروض على الـ${needQ.length}</button></div>` : '')}
  ${card('⏳', 'طلبات عروض محتاجة متابعة', late.length, late.length ? late.slice(0, 5).map(r => `<div class="arow"><span>${esc(r.vendor_name || '')} <small class="mut">${r.item_ids.length} بند · من ${Math.round(old(r.sent_at))} يوم</small></span><button class="xs" data-a="fup" data-r="${r.id}">تذكير</button></div>`).join('') : `<div class="mut">${R.filter(r => r.status === 'sent').length} طلب مفتوح في المعاد.</div>`)}
  ${pend.length || exp.length ? card('📑', 'عروض أسعار', pend.length + exp.length, `${pend.length ? `<div>${pend.length} عرض مستني مراجعة الاستشاري</div>` : ''}${exp.length ? `<div>${exp.length} عرض صلاحيته بتخلص خلال 10 أيام ومش متعمد – <a href="#p/${P.id}/quotes">راجعهم</a></div>` : ''}`) : ''}
  <p class="mut">اكتبلي اللي محتاجه بالعربي، مثلاً: <a href="#" data-say="سعر البورسلين">سعر البورسلين</a> · <a href="#" data-say="شركات تكييف">شركات تكييف</a> · <a href="#" data-say="اطلب عروض على العزل">اطلب عروض على العزل</a> · <a href="#" data-say="طلبات العروض">طلبات العروض</a></p>`); }
async function asstAsk(q) { const P = S.P, n = normAr(q); asstPush('me', esc(q));
  if (/موقف|ملخص|النهارده|المطلوب|ابدا|صباح/.test(n)) return asstBrief();
  if (/طلبات العروض|المتابع|rfq|اللي اتبعت/.test(n)) return asstRfqList();
  const its = aFind(q);
  if (/شرك|مورد|مقاول|مصنع|وكيل/.test(n) && !/ايميل|اطلب|ابعت|راسل/.test(n)) { const T = aTok(q), V = (P.vendors || []).filter(v => T.some(t => normAr(v.trade + ' ' + v.pattern + ' ' + v.name).includes(t)) || its.slice(0, 5).some(i => vendorsFor(i).includes(v)));
    return asstPush('bot', V.length ? `<p>لقيت ${V.length} شركة في قاعدة الموردين:</p>${V.slice(0, 12).map(v => `<div class="arow"><span><b>${esc(v.name)}</b> <small class="mut">${esc(v.trade)}${v.rating ? ' · ' + '★'.repeat(v.rating) : ''}</small><br><small>${[PHS(v)[0] && `<a href="tel:${esc(PHS(v)[0])}">📞 ${esc(PHS(v)[0])}</a>`, vWA(v) && `<a href="https://wa.me/${waNum(vWA(v))}" target="_blank" rel="noopener">💬 واتساب</a>`, v.email && `<a href="mailto:${esc(v.email)}">✉ ${esc(v.email)}</a>`, v.website && `<a href="${esc(/^http/.test(v.website) ? v.website : 'https://' + v.website)}" target="_blank" rel="noopener">🌐</a>`].filter(Boolean).join(' · ') || '<span class="bad">مفيش بيانات تواصل</span>'}</small></span></div>`).join('')}${its.length ? `<div class="arow"><span></span><button class="xs p" data-a="rfq" data-ids="${its.map(i => i.id).join(',')}">📧 اطلب منهم عروض</button></div>` : ''}<p class="mut">عاوز شركات زيادة؟ <a href="https://www.google.com/search?q=${encodeURIComponent('شركات ' + aTok(q).join(' ') + ' مصر')}" target="_blank" rel="noopener">دوّر على جوجل</a> وضيف اللي يعجبك من <a href="#" data-a="vnew">+ شركة جديدة</a>.</p>` : `<p>مفيش شركات متسجلة للنشاط ده. <a href="https://www.google.com/search?q=${encodeURIComponent('شركات ' + aTok(q).join(' ') + ' مصر')}" target="_blank" rel="noopener">دوّر على جوجل</a> وضيفها من <a href="#" data-a="vnew">+ شركة جديدة</a>، وبعدها أقدر أبعتلهم طلبات عروض.</p>`); }
  if (/ايميل|اطلب|ابعت|راسل|كاتب|طلب عرض|عروض اسعار/.test(n)) return its.length ? asstRfq(its.map(i => i.id)) : asstPush('bot', 'قولي البنود بالاسم أو الكود، مثلاً: <b>اطلب عروض على البورسلين</b> أو <b>اطلب عروض SH-5-12</b>.');
  if (/عقد|تعاقد|مقاول باطن|مستخلص مقاول/.test(n)) { const { data } = await S.sb.from('sub_contracts').select('id,contractor,title,status').eq('project_id', P.id); const L = (data || []).filter(c => !aTok(q).length || aTok(q).some(t => normAr(c.contractor + ' ' + c.title).includes(t)));
    return asstPush('bot', L.length ? `<p>عقود المقاولين:</p>${L.slice(0, 10).map(c => `<div class="arow"><span><b>${esc(c.contractor)}</b> – ${esc(c.title || '')}</span><span class="tag">${c.status === 'active' ? 'ساري' : c.status === 'closed' ? 'مقفول' : 'مسودة'}</span></div>`).join('')}<p><a href="#p/${P.id}/subs">افتح عقود المقاولين</a></p>` : `<p>مفيش عقود مطابقة. تقدر تعمل عقد من <a href="#p/${P.id}/subs">عقود المقاولين</a>.</p>`); }
  if (!its.length) return asstPush('bot', `<p>مالقيتش بنود بالكلام ده في المقايسة. جرّب كلمة تانية (مثلاً اسم الخامة) أو كود البند.</p>`);
  const Q = P.quotes || [], one = its.slice(0, 8);
  asstPush('bot', `<p>لقيت ${its.length} بند${its.length > 8 ? '، دول أقربهم' : ''}:</p>${one.map(i => { const qs = Q.filter(x => x.item_id === i.id), mn = qs.length ? Math.min(...qs.map(qVat)) : 0, g = guideFor(i); return `<div class="aitemw">${aItem(i)}<div class="mut" style="font-size:12px">${qs.length ? `📑 ${qs.length} عرض – أقل سعر ${nf(mn)} شامل الضريبة` : 'مفيش عروض متسجلة'}${g ? ` · ≈ ${nf(g.rate)} استرشادي` : ''} · 🏢 ${vendorsFor(i).length} شركة</div></div>`; }).join('')}<div class="arow"><span></span><span><button class="xs p" data-a="rfq" data-ids="${its.map(i => i.id).join(',')}">📧 اطلب عروض على الـ${its.length}</button> <a class="btn xs" href="#p/${P.id}/quotes">عروض الأسعار</a></span></div>`); }
async function asstRfqList() { const R = await asstRfqs(true), st = { sent: ['pend', 'مستني رد'], replied: ['appr', 'وصل عرض'], declined: ['ret', 'اعتذر'], closed: ['', 'اتقفل'] };
  asstPush('bot', R.length ? `<p>طلبات العروض اللي اتبعتت (${R.length}):</p>${R.slice(0, 15).map(r => `<div class="arow"><span><b>${esc(r.vendor_name || '')}</b> <small class="mut">${r.item_ids.length} بند · ${fmtD(r.sent_at.slice(0, 10))}${r.due_date ? ' · الرد قبل ' + fmtD(r.due_date) : ''}${r.followups ? ' · ' + r.followups + ' تذكير' : ''}</small></span><span><span class="st ${st[r.status][0]}">${st[r.status][1]}</span>${r.status === 'sent' ? ` <button class="xs" data-a="fup" data-r="${r.id}">تذكير</button> <button class="xs p" data-a="got" data-r="${r.id}">وصل عرض</button> <button class="xs" data-a="dec" data-r="${r.id}">اعتذر</button>` : ''}</span></div>`).join('')}` : '<p>لسه مابعتناش طلبات عروض. قولي <b>اطلب عروض على …</b> وأنا أجهزها.</p>'); }
const aMailBody = (v, its, due, P) => { const pr = S.projects.find(p => p.id === P.id), me = S.profile.full_name || '';
  return `السادة / ${v ? v.name : '…'} المحترمين،\nتحية طيبة وبعد،\n\nتتشرف شركة ريسان للمقاولات بدعوتكم لتقديم عرض سعر لبنود مشروع "${pr?.name || ''}" – ${pr?.place || ''}، طبقاً للبيان التالي:\n\n${its.map((i, k) => `${k + 1}. ${i.name}${i.description ? ' – ' + String(i.description).slice(0, 160) : ''}\n   الكمية التقريبية: ${aQty(i) ? nf(aQty(i)) + ' ' + (i.unit || '') : 'تحدد لاحقاً'}  (كود ${i.code})`).join('\n')}\n\nبرجاء أن يتضمن العرض:\n- سعر الوحدة، وتوضيح شامل أو غير شامل ضريبة القيمة المضافة 14%\n- مدة التوريد / التنفيذ\n- شروط الدفع\n- مدة صلاحية العرض\n- المواصفات والماركة وبلد المنشأ مع الكتالوجات\n\nآخر موعد لاستلام العروض: ${fmtD(due)}\nمكان التوريد: موقع المشروع – ${pr?.place || ''}\n\nللاستفسار: ${me} – المكتب الفني\n\nمع خالص التحية،\nشركة ريسان للمقاولات`; };
function asstRfq(ids) { const P = S.P, its = ids.map(id => P.items.find(i => i.id === id)).filter(Boolean); if (!its.length) return;
  const V0 = [...new Set(its.flatMap(i => vendorsFor(i)))], due = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), d = document.createElement('dialog'); d.className = 'adlg asdlg';
  const subj = `طلب عرض سعر – ${its.length === 1 ? its[0].name.slice(0, 60) : its[0].group_name || 'بنود'} – مشروع ${S.projects.find(p => p.id === P.id)?.name || ''}`;
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">📧 طلب عروض أسعار – ${its.length} بند</h3><button type="button" class="dx">✕</button></div>
    <details class="ais"><summary>البنود (${its.length})</summary>${its.map(i => `<label class="chk"><input type="checkbox" name="it" value="${esc(i.id)}" checked> ${esc(i.code)} ${esc((i.name || '').slice(0, 80))} <small class="mut">${aQty(i) ? nf(aQty(i)) + ' ' + esc(i.unit || '') : 'كمية ناقصة'}</small></label>`).join('')}</details>
    <div class="grid" style="margin-top:8px"><label>آخر موعد للرد<input type="date" name="due" value="${due}"></label><label class="wide">الموضوع<input name="subj" value="${esc(subj)}"></label></div>
    <div class="secT" style="margin:10px 0 4px">الشركات ${V0.length ? `<small class="mut">(${V0.length} مقترحة حسب نشاط البنود)</small>` : ''}</div>
    <div class="avend">${(V0.length ? V0 : P.vendors || []).map(v => `<div class="arow" data-v="${v.id}"><span><b>${esc(v.name)}</b> <small class="mut">${esc(v.trade)}</small><br><small>${v.email ? '✉ ' + esc(v.email) : '<span class="mut">مفيش إيميل</span>'}${vWA(v) ? ' · 💬 ' + esc(vWA(v)) : ''}</small></span><span class="asend">${v.email ? `<button class="xs p" data-s="gm" data-v="${v.id}">Gmail</button><button class="xs" data-s="mt" data-v="${v.id}">بريد</button>` : `<button class="xs" data-s="em" data-v="${v.id}">+ إيميل</button>`}${vWA(v) ? `<button class="xs" data-s="wa" data-v="${v.id}">واتساب</button>` : ''}</span></div>`).join('') || '<p class="mut">مفيش شركات متسجلة. ضيف من الموردين.</p>'}</div>
    <details class="ais"><summary>نص الإيميل (تقدر تعدّله)</summary><textarea name="body" rows="14" style="width:100%"></textarea></details>
    <div class="acts"><button type="button" id="aCsv">⬇ جدول الكميات (Excel/CSV)</button><button type="button" id="aCopy">📋 نسخ النص</button><a class="btn" target="_blank" rel="noopener" id="aG" href="#">🔎 دوّر على شركات تانية</a></div>
    <p class="mut" style="font-size:12px;margin:4px 0 0">كل زرار بيفتح الإيميل جاهز باسم الشركة – بتراجعه وتدوس إرسال. وبيتسجل الطلب عندي عشان أفكّرك تتابع لو مفيش رد.</p>`;
  document.body.append(d); d.showModal(); const ta = d.querySelector('[name=body]'), sel = () => [...d.querySelectorAll('[name=it]:checked')].map(c => its.find(i => i.id === c.value)), V = id => (P.vendors || []).find(v => v.id === id);
  let edited = false; ta.oninput = () => edited = true; const fill = v => { if (!edited) ta.value = aMailBody(v, sel(), d.querySelector('[name=due]').value, P); }; fill(V0[0] || null);
  d.querySelectorAll('[name=it],[name=due]').forEach(e => e.onchange = () => { edited = false; fill(V0[0] || null); });
  d.querySelector('#aG').href = 'https://www.google.com/search?q=' + encodeURIComponent('شركات ' + (its[0].group_name || its[0].name) + ' مصر');
  d.querySelector('#aCopy').onclick = () => { navigator.clipboard?.writeText(ta.value); toast('اتنسخ'); };
  d.querySelector('#aCsv').onclick = () => { const rows = [['م', 'الكود', 'البند', 'الوصف', 'الوحدة', 'الكمية', 'سعر الوحدة', 'الإجمالي', 'ملاحظات']].concat(sel().map((i, k) => [k + 1, i.code, i.name, i.description || '', i.unit || '', aQty(i) || '', '', '', ''])); const csv = '﻿' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `طلب عرض سعر - ${S.P.id}.csv`; a.click(); };
  d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); return; } const b = e.target.closest('[data-s]'); if (!b) return; const v = V(b.dataset.v), L = sel(); if (!L.length) return toast('اختار بند واحد على الأقل');
    if (b.dataset.s === 'em') { const em = prompt('إيميل ' + v.name); if (!em || !/@/.test(em)) return; const { error } = await S.sb.from('vendors').update({ email: em.trim() }).eq('id', v.id); if (error) return toast(error.message); v.email = em.trim(); toast('اتحفظ الإيميل'); d.close(); d.remove(); return asstRfq(ids); }
    const body = edited ? ta.value : aMailBody(v, L, d.querySelector('[name=due]').value, P), su = d.querySelector('[name=subj]').value, ch = b.dataset.s;
    if (ch === 'gm') window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(v.email)}&su=${encodeURIComponent(su)}&body=${encodeURIComponent(body)}`, '_blank');
    else if (ch === 'mt') location.href = `mailto:${encodeURIComponent(v.email)}?subject=${encodeURIComponent(su)}&body=${encodeURIComponent(body.length > 1800 ? body.slice(0, 1800) + '\n… (باقي البنود في الجدول المرفق)' : body)}`;
    else window.open(`https://wa.me/${waNum(vWA(v))}?text=${encodeURIComponent(body.length > 1500 ? body.slice(0, 1500) + '\n… (الجدول الكامل هيتبعت ملف)' : body)}`, '_blank');
    const { error } = await S.sb.from('rfqs').insert({ project_id: P.id, vendor_id: v.id, vendor_name: v.name, channel: ch === 'wa' ? 'whatsapp' : 'email', item_ids: L.map(i => i.id), subject: su, body, due_date: d.querySelector('[name=due]').value || null }); if (error) return toast(error.message);
    b.textContent = '✓ اتبعت'; b.disabled = true; b.closest('.arow').classList.add('sent'); S.asst.rfqs = null; };
}
async function asstAct(b) { const a = b.dataset.a, R = S.asst.rfqs || [], r = R.find(x => x.id === b.dataset.r);
  if (a === 'rfq') return asstRfq(b.dataset.ids.split(','));
  if (a === 'list') { const L = b.dataset.ids.split(',').map(id => S.P.items.find(i => i.id === id)).filter(Boolean); return asstPush('bot', L.map(aItem).join('') + `<p class="mut">حدّث الكميات من <a href="#p/${S.P.id}/tasks">مهام المكتب الفني</a>.</p>`); }
  if (a === 'vnew') return vendorEdit(null, async () => { S.P.vendors = (await S.sb.from('vendors').select('*').order('trade').order('name')).data || []; asstPush('bot', 'تمام، اتضافت الشركة ✓'); });
  if (!r) return;
  if (a === 'fup') { const v = (S.P.vendors || []).find(x => x.id === r.vendor_id), body = `السادة / ${r.vendor_name} المحترمين،\nتحية طيبة،\n\nبالإشارة لطلب عرض السعر المرسل لسيادتكم بتاريخ ${fmtD(r.sent_at.slice(0, 10))} بخصوص: ${r.subject || ''}\nنرجو التكرم بإرسال عرضكم في أقرب وقت${r.due_date ? '، علماً بأن آخر موعد كان ' + fmtD(r.due_date) : ''}.\n\nمع خالص الشكر،\n${S.profile.full_name || ''} – المكتب الفني\nشركة ريسان للمقاولات`;
    if (v?.email) window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(v.email)}&su=${encodeURIComponent('تذكير: ' + (r.subject || 'طلب عرض سعر'))}&body=${encodeURIComponent(body)}`, '_blank'); else if (v && vWA(v)) window.open(`https://wa.me/${waNum(vWA(v))}?text=${encodeURIComponent(body)}`, '_blank'); else return toast('مفيش إيميل أو واتساب للشركة');
    await S.sb.from('rfqs').update({ followups: (r.followups || 0) + 1, last_followup: new Date().toISOString() }).eq('id', r.id); return toast('اتسجل التذكير'); }
  if (a === 'got') { await S.sb.from('rfqs').update({ status: 'replied' }).eq('id', r.id); const F = (S.qF ||= { st: '', q: '', item: '', form: null }); F.item = r.item_ids[0] || ''; F.form = { item: r.item_ids[0] }; S.asst.open = false; location.hash = `#p/${S.P.id}/quotes`; if (location.hash === `#p/${S.P.id}/quotes`) renderQuotes(); return; }
  if (a === 'dec') { await S.sb.from('rfqs').update({ status: 'declined' }).eq('id', r.id); toast('اتسجل'); return asstRfqList(); } }
function asstDraw() { const box = document.querySelector('.asst .alog'); if (!box) return; box.innerHTML = S.asst.log.map(m => `<div class="amsg ${m.who}">${m.who === 'bot' ? '<i class="aav">🤖</i>' : ''}<div class="abub">${m.html}</div></div>`).join(''); box.scrollTop = box.scrollHeight; }
function asstOpen() { const pid = S.P.id; if (!S.asst || S.asst.pid !== pid) S.asst = { pid, log: [], open: true }; S.asst.open = true; document.querySelector('.asst')?.remove();
  const el = document.createElement('aside'); el.className = 'asst'; el.innerHTML = `<div class="ahd"><i class="aav">🤖</i><div><b>${ASST}</b><small>مساعد المكتب الفني · مقايسات وتسعير وعروض أسعار</small></div><button type="button" class="ax">✕</button></div><div class="alog"></div>
    <div class="achips">${[['📋 الموقف', 'الموقف النهارده'], ['📧 طلبات العروض', 'طلبات العروض'], ['💰 البنود من غير سعر', 'اطلب عروض على البنود اللي من غير سعر'], ['🏢 الموردين', 'شركات']].map(([l, q]) => `<button type="button" data-say="${q}">${l}</button>`).join('')}</div>
    <form class="ain"><input placeholder="اكتب طلبك… مثلاً: سعر الرخام / اطلب عروض على التكييف" autocomplete="off"><button class="p">↵</button></form>`;
  $('#app').append(el); asstDraw();
  el.querySelector('.ax').onclick = () => { S.asst.open = false; el.remove(); };
  el.querySelector('form').onsubmit = e => { e.preventDefault(); const i = e.target.querySelector('input'), q = i.value.trim(); if (!q) return; i.value = ''; asstAsk(q); };
  el.onclick = e => { const s = e.target.closest('[data-say]'); if (s) { e.preventDefault(); const q = s.dataset.say; if (/من غير سعر/.test(q)) { const L = S.P.items.filter(i => !(i.rate > 0) || i.reprice); asstPush('me', esc(q)); return L.length ? asstRfq(L.slice(0, 60).map(i => i.id)) : asstPush('bot', 'كل البنود متسعّرة ✓'); } return asstAsk(q); }
    const b = e.target.closest('[data-a]'); if (b) { e.preventDefault(); asstAct(b); } };
  if (!S.asst.log.length) asstBrief(); }
/* ---------------- G&A (company overheads) ---------------- */
async function renderGA() {
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>'; await loadAccs(); const F = (S.ga ||= { cat: '', mon: '', q: '' });
  const { data, error } = await S.sb.from('ledger_entries').select('*').is('project_id', null).gt('expense', 0).neq('status', 'draft').order('entry_date', { ascending: false }).order('id', { ascending: false }).limit(3000);
  if (error) return $('#main').innerHTML = `<div class="note">${esc(error.message)}</div>`;
  const pp = await peopleAll(S.projects.map(p => p.id)), nm = id => pp.find(p => p.user_id === id)?.name || '';
  const ALL = data || [], qq = normAr(F.q), R = ALL.filter(r => (!F.cat || r.category === F.cat) && (!F.mon || (r.entry_date || '').startsWith(F.mon)) && (!qq || normAr([r.description, r.supplier, r.sub_category].join(' ')).includes(qq)));
  const ok = R.filter(r => r.status === 'approved'), tot = ok.reduce((s, r) => s + +r.expense, 0), byCat = {}; ok.forEach(r => byCat[r.category || '—'] = (byCat[r.category || '—'] || 0) + +r.expense);
  const mons = [...new Set(ALL.map(r => (r.entry_date || '').slice(0, 7)).filter(Boolean))].sort().reverse(), re = () => renderGA();
  const sugg = { sub: {}, sc: [...new Set(ALL.map(r => r.sub_category).filter(Boolean))], sup: [...new Set(ALL.map(r => r.supplier).filter(Boolean))], inv: [] };
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">المصروفات الإدارية والعمومية</h2><p class="mut" style="margin:2px 0 0;font-size:13px">مصروفات الشركة اللي مش على مشروع: مرتبات، إيجارات، مكافآت، نثريات، انتقالات، سكن… سواء اتدفعت من البنك أو الخزينة أو من عهدة مهندس.</p></div><div class="acts" style="margin:0"><button class="p" id="gaNew">+ مصروف إداري</button></div></div>
  <div class="kpis"><div class="kpi"><b>${money(tot)}</b><span>إجمالي المعتمد بالفلتر<br><small>${ok.length} قيد</small></span></div>${Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([c, v]) => `<div class="kpi"><b>${money(v)}</b><span>${esc(lcat(c))}</span></div>`).join('')}</div>
  <div class="filters" style="margin-top:12px"><select id="gCat"><option value="">كل الأنواع</option>${GACAT.map(c => `<option value="${c}"${c === F.cat ? ' selected' : ''}>${lcat(c)}</option>`).join('')}</select><select id="gMon"><option value="">كل الشهور</option>${mons.map(m => `<option${m === F.mon ? ' selected' : ''}>${m}</option>`).join('')}</select><input id="gQ" type="search" placeholder="بحث" value="${esc(F.q)}"></div>
  <div class="card" style="padding:0;margin-top:10px"><div class="scroll"><table class="stack"><thead><tr><th>التاريخ</th><th>النوع</th><th>البيان</th><th>المستفيد</th><th class="n">القيمة</th><th>اتدفع من</th><th></th></tr></thead><tbody>
  ${R.slice(0, 500).map(r => `<tr class="${r.status !== 'approved' ? 'dim' : ''}"><td data-l="التاريخ">${fmtD(r.entry_date)}</td><td data-l="النوع">${esc(lcat(r.category))}${r.sub_category ? `<div class="mut" style="font-size:12px">${esc(r.sub_category)}</div>` : ''}</td><td data-l="البيان">${esc(r.description || '')}</td><td data-l="المستفيد">${esc(r.supplier || '–')}</td><td class="n" data-l="القيمة"><b>${nf(r.expense, 0)}</b></td><td data-l="اتدفع من"><span class="mut" style="font-size:12px">${r.source === 'custody' ? 'عهدة – ' + esc(nm(r.custody_user)) : esc(accName(r.account_id) || r.pay_method || '–')}</span>${r.status !== 'approved' ? ` <span class="st ${LEST[r.status][0]}">${LEST[r.status][1]}</span>` : ''}</td><td class="qa">${r.source === 'manual' ? `<button data-ged="${r.id}">تعديل</button><button class="danger" data-gdl="${r.id}">حذف</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">مفيش مصروفات إدارية متسجلة.</td></tr>'}</tbody></table></div></div>`;
  [['gCat', 'cat'], ['gMon', 'mon']].forEach(([id, k]) => $('#' + id).onchange = e => { F[k] = e.target.value; re(); }); $('#gQ').onchange = e => { F.q = e.target.value.trim(); re(); };
  $('#gaNew').onclick = () => ledgerForm(null, 'acct', sugg, re, { ga: true });
  $('#main').onclick = async e => { const a = e.target.closest('[data-ged]'); if (a) return ledgerForm(R.find(r => String(r.id) === a.dataset.ged), 'acct', sugg, re, { ga: true });
    const b = e.target.closest('[data-gdl]'); if (b) { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('ledger_entries').delete().eq('id', b.dataset.gdl); return error ? toast(error.message) : re(); } };
}

async function renderInv() {
  const P = S.P, ed = can('invEdit', P.id), V = S.iv ||= { id: null };
  if (V.pid !== P.id) { V.pid = P.id; V.id = null; }
  if (V.id) return renderInvOne();
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const { data, error } = await S.sb.from('owner_invoices').select('*').eq('project_id', P.id).order('no');
  if (error) return $('#main').innerHTML = `<div class="note">${esc(error.message)}</div>`;
  const I = data || [], last = I[I.length - 1], tot = I.reduce((a, i) => { Object.keys(ICAT).forEach(k => a[k] += +i['amt_' + k]); return a; }, { design: 0, contract: 0, supply: 0, extra: 0 }), all = I.reduce((s, i) => s + invSum(i), 0), adjT = I.reduce((s, i) => s + (+i.owner_adj || 0), 0);
  const paidNet = I.filter(i => i.status !== 'draft').reduce((s, i) => s + invPay(i).net, 0);
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">مستخلصات المالك</h2><p class="mut" style="margin:2px 0 0;font-size:13px">بنظام التكلفة + أتعاب الشركة. كل مستخلص بيكمّل كميات اللي قبله تلقائياً.</p></div>${ed ? '<button id="ivNew" class="p">+ مستخلص جديد</button>' : ''}</div>
  <div class="kpis"><div class="kpi"><b>${I.length}</b><span>مستخلص</span></div><div class="kpi"><b>${nf(all / 1e6, 2)}<small> م</small></b><span>إجمالي الأعمال</span></div><div class="kpi k-ok"><b>${nf(paidNet / 1e6, 2)}<small> م</small></b><span>إجمالي المستحق صرفه</span></div><div class="kpi"><b>${last ? nf(invPay(last).net, 0) : '–'}</b><span>صافي آخر مستخلص${last ? ' (' + last.no + ')' : ''}</span></div></div>
  ${I.length ? `<div class="card" style="padding:0"><div class="scroll"><table class="ivsum"><thead><tr><th>البند</th>${I.map(i => `<th class="n"><a href="#" data-iv="${i.id}">مستخلص ${i.no}</a></th>`).join('')}<th class="n">الإجمالي</th></tr></thead><tbody>
    ${Object.entries(ICAT).map(([k, l]) => `<tr><td>${l}</td>${I.map(i => `<td class="n">${nf(i['amt_' + k], 0)}</td>`).join('')}<td class="n"><b>${nf(tot[k], 0)}</b></td></tr>`).join('')}
    ${adjT || I.some(i => +i.owner_adj) ? `<tr><td title="الفرق بين المقدّم واللي المالك اعتمده في كشفه">تعديل المالك</td>${I.map(i => `<td class="n"${i.owner_adj_note ? ` title="${esc(i.owner_adj_note)}"` : ''} style="color:${+i.owner_adj < 0 ? 'var(--bad)' : 'inherit'}">${Math.abs(+i.owner_adj) >= 1 ? nf(i.owner_adj, 0) : '–'}</td>`).join('')}<td class="n"><b>${nf(adjT, 0)}</b></td></tr>` : ''}
    <tr class="tot"><td>إجمالي الأعمال المعتمد</td>${I.map(i => `<td class="n">${nf(invSum(i), 0)}</td>`).join('')}<td class="n">${nf(all, 0)}</td></tr>
    <tr><td class="mut">المستحق صرفه</td>${I.map(i => `<td class="n mut">${nf(invPay(i).net, 0)}</td>`).join('')}<td class="n mut">${nf(paidNet, 0)}</td></tr></tbody></table></div></div>` : '<div class="note">لسه مفيش مستخلصات للمشروع ده.</div>'}
  <div class="ivlist">${[...I].reverse().map(i => { const p = invPay(i); return `<a href="#" class="ivcard" data-iv="${i.id}"><div class="ivno">${i.no}</div><div style="flex:1;min-width:0"><b>${esc(i.title || 'مستخلص جاري ' + i.no)}</b> <span class="st ${IST[i.status][0]}">${IST[i.status][1]}</span><div class="mut" style="font-size:12px">${i.inv_date ? fmtD(i.inv_date) : 'بدون تاريخ'}${i.legacy ? ' · مستخلص سابق (إجماليات بس)' : ''}${Math.abs(+i.owner_adj) >= 1 ? ` · <span style="color:${+i.owner_adj < 0 ? 'var(--bad)' : 'var(--ok)'}">تعديل المالك ${nf(i.owner_adj, 0)}</span>` : ''}</div></div><div style="text-align:left"><div class="mut" style="font-size:11px">الأعمال ${nf(p.works, 0)}</div><b>${nf(p.net, 0)}</b><div class="mut" style="font-size:11px">مستحق صرفه</div></div></a>`; }).join('')}</div>`;
  $('#main').onclick = e => { const a = e.target.closest('[data-iv]'); if (!a) return; e.preventDefault(); V.id = a.dataset.iv; V.tab = 'summary'; V.edit = false; renderInv(); };
  $('#ivNew') && ($('#ivNew').onclick = async () => {
    const no = (last?.no || 0) + 1; $('#ivNew').disabled = true;
    const { data: nw, error } = await S.sb.from('owner_invoices').insert({ project_id: P.id, no, title: 'مستخلص جاري ' + no, inv_date: today(), period_from: last?.period_to || last?.inv_date || null, period_to: today(), pay_pct: last?.pay_pct ?? 0.5, fee_pct: last?.fee_pct ?? 0.15, status: 'draft' }).select().single();
    if (error) { $('#ivNew').disabled = false; return toast(error.message); }
    if (last) { const { data: LL } = await S.sb.from('owner_invoice_lines').select('*').eq('invoice_id', last.id).order('sort');
      const rows = (LL || []).filter(l => ICUM(l.cat)).map(l => ({ invoice_id: nw.id, cat: l.cat, kind: l.kind, name: l.name, description: l.description, unit: l.unit, rate: l.rate, prev_qty: +l.prev_qty + +l.cur_qty, cur_qty: 0, pct: l.pct, prev_value: lnVal(l), notes: null, item_id: l.item_id, phase_n: l.phase_n, line_key: l.line_key, sort: l.sort }));
      for (let k = 0; k < rows.length; k += 300) { const { error: e2 } = await S.sb.from('owner_invoice_lines').insert(rows.slice(k, k + 300)); if (e2) toast(e2.message); }
      toast(rows.length ? `اتعمل مستخلص ${no} واتنقلت ${rows.filter(r => r.kind === 'line').length} بند من مستخلص ${last.no}` : `اتعمل مستخلص ${no}`); }
    V.id = nw.id; V.tab = 'contract'; V.edit = true; renderInv(); });
}

/* invoice: pick lines from BOQ items by phase */
function invPick(cat, L, done) {
  const P = S.P, used = new Set(L.filter(l => l.cat === cat && l.item_id).map(l => l.item_id)), cum = ICUM(cat), F = (S.ivPick ||= { ph: '', q: '' });
  const d = document.createElement('dialog'); d.className = 'adlg wide';
  const list = () => { const ph = +F.ph || null, q = normAr(F.q); const R = P.items.filter(i => (!ph || i.phase_n === ph) && (!q || normAr(i.code + ' ' + i.name + ' ' + (i.building || '')).includes(q)));
    return R.length ? `<div class="pklist">${R.map(i => `<label class="pkrow${used.has(i.id) ? ' used' : ''}"><input type="checkbox" value="${esc(i.id)}"${used.has(i.id) ? ' disabled' : ''}><span class="pkc">${esc(i.code)}</span><span class="pkn">${esc(i.name.length > 110 ? i.name.slice(0, 110) + '…' : i.name)}${i.building ? ` <small class="mut">– ${esc(i.building)}</small>` : ''}${used.has(i.id) ? ' <small class="mut">(موجود في المستخلص)</small>' : ''}</span><span class="pkq">${+i.qty ? nf(i.qty) + ' ' + esc(i.unit || '') : esc(i.unit || 'مقطوعية')}${i.ex > 0 ? `<br><small>منفذ ${nf(i.ex)}</small>` : ''}</span><span class="pkr">${i.rate > 0 ? nf(i.rate, 0) : '<small class="mut">مش متسعّر</small>'}</span></label>`).join('')}</div>` : '<p class="mut">مفيش بنود.</p>'; };
  d.innerHTML = `<div class="dh"><div><h3 style="margin:0;font-size:17px">إضافة بنود من المقايسة – ${ICAT[cat]}</h3><div class="mut" style="font-size:13px">اختار المرحلة وعلّم على البنود. الاسم والوحدة والسعر هيتنقلوا من المقايسة${cum ? '، والكمية الحالية = المنفذ من التقارير المعتمدة' : ''}، وتقدر تعدّلهم بعد الإضافة.</div></div><button type="button" class="dx">✕</button></div>
    <div class="filters" style="margin:12px 0 8px"><select id="pkPh"><option value="">كل المراحل</option>${P.phaseProg.map(x => `<option value="${x.n}"${String(x.n) === F.ph ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select><input id="pkQ" type="search" placeholder="بحث بالكود أو الاسم" value="${esc(F.q)}"><label class="chk"><input type="checkbox" id="pkAll"> تحديد الكل</label></div>
    <div id="pkBox">${list()}</div><div class="acts"><button class="p" id="pkGo">إضافة البنود المختارة</button><span class="mut" id="pkN"></span></div>`;
  document.body.append(d); d.showModal();
  const cnt = () => { const n = d.querySelectorAll('#pkBox input:checked').length; d.querySelector('#pkN').textContent = n ? `${n} بند مختار` : ''; };
  const redraw = () => { d.querySelector('#pkBox').innerHTML = list(); d.querySelector('#pkAll').checked = false; cnt(); };
  d.querySelector('#pkPh').onchange = e => { F.ph = e.target.value; redraw(); }; d.querySelector('#pkQ').oninput = e => { F.q = e.target.value; redraw(); };
  d.querySelector('#pkAll').onchange = e => { d.querySelectorAll('#pkBox input:not(:disabled)').forEach(c => c.checked = e.target.checked); cnt(); }; d.querySelector('#pkBox').onchange = cnt;
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  d.querySelector('#pkGo').onclick = () => { const ids = [...d.querySelectorAll('#pkBox input:checked')].map(c => c.value); if (!ids.length) return toast('علّم على بند واحد على الأقل');
    let mx = Math.max(0, ...L.filter(l => l.cat === cat).map(l => +l.sort || 0)); const byPh = {}; ids.map(id => P.items.find(i => i.id === id)).forEach(i => (byPh[i.phase_n] ||= []).push(i));
    Object.keys(byPh).sort((a, b) => a - b).forEach(n => { n = +n; const has = L.some(l => l.cat === cat && +l.phase_n === n);
      if (!has) L.push({ cat, kind: 'head1', name: `${n}. ${P.phaseProg.find(x => x.n === n)?.name || 'المرحلة ' + n}`, unit: '', rate: 0, prev_qty: 0, cur_qty: 0, pct: 1, prev_value: 0, phase_n: n, sort: mx += 10, _new: true });
      byPh[n].forEach(i => L.push({ cat, kind: 'line', name: i.name, unit: i.unit || 'مقطوعية', rate: i.rate > 0 ? Math.round(i.rate * 100) / 100 : 0, prev_qty: 0, cur_qty: cum ? Math.max(+i.ex || 0, 0) : (+i.qty || 1), pct: 1, prev_value: 0, item_id: i.id, phase_n: n, notes: null, sort: mx += 10, _new: true })); });
    d.close(); d.remove(); toast(`اتضاف ${ids.length} بند – راجع الفئة والكميات واحفظ`); done(); };
}
/* invoice: split by phase (this invoice + cumulative to date) */
async function invPhases(inv, L, useLines, amt) {
  const P = S.P, box = $('#ivBody'); const cats = Object.keys(ICAT);
  const { data: prevInv } = await S.sb.from('owner_invoices').select('*').eq('project_id', P.id).lt('no', inv.no).order('no');
  const ids = (prevInv || []).map(i => i.id); let PL = [];
  if (ids.length) { const { data } = await S.sb.from('owner_invoice_lines').select('invoice_id,cat,kind,rate,prev_qty,cur_qty,pct,prev_value,phase_n').in('invoice_id', ids); PL = data || []; }
  const M = {}, add = (n, k, cur, cum) => { const r = (M[n ?? 0] ||= { n: n ?? 0, cur: {}, cum: {} }); r.cur[k] = (r.cur[k] || 0) + cur; r.cum[k] = (r.cum[k] || 0) + cum; };
  if (useLines) L.filter(l => l.kind === 'line').forEach(l => add(l.phase_n, l.cat, lnCur(l), ICUM(l.cat) ? lnVal(l) : lnCur(l)));
  else cats.forEach(k => add(null, k, amt(k), 0));
  PL.filter(l => l.kind === 'line' && !ICUM(l.cat)).forEach(l => add(l.phase_n, l.cat, 0, lnCur(l)));
  (prevInv || []).filter(i => !PL.some(l => l.invoice_id === i.id)).forEach(i => cats.forEach(k => { if (!ICUM(k) || !useLines) add(null, k, 0, +i['amt_' + k]); }));
  const rows = Object.values(M).sort((a, b) => (a.n || 99) - (b.n || 99)), t = (r, w) => cats.reduce((s, k) => s + (r[w][k] || 0), 0), T = (w, k) => rows.reduce((s, r) => s + (k ? r[w][k] || 0 : t(r, w)), 0);
  const nm = n => n ? `${n}. ${esc(P.phaseProg.find(x => x.n === n)?.name || '')}` : '<span class="mut">غير موزّع على مرحلة</span>';
  box.innerHTML = `<div class="card" style="padding:0"><div class="scroll"><table class="stack ivph"><thead><tr><th rowspan="2">المرحلة</th><th colspan="${cats.length + 1}" class="c">المستخلص الحالي</th><th class="c" rowspan="2">التراكمي حتى المستخلص ده</th></tr><tr>${cats.map(k => `<th class="n">${ICAT[k]}</th>`).join('')}<th class="n">الإجمالي</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td data-l="المرحلة">${nm(r.n)}</td>${cats.map(k => `<td class="n" data-l="${ICAT[k]}">${r.cur[k] ? nf(r.cur[k], 0) : '–'}</td>`).join('')}<td class="n" data-l="الإجمالي"><b>${nf(t(r, 'cur'), 0)}</b></td><td class="n" data-l="التراكمي">${nf(t(r, 'cum'), 0)}</td></tr>`).join('')}
    <tr class="tot"><td>الإجمالي</td>${cats.map(k => `<td class="n" data-l="${ICAT[k]}">${nf(T('cur', k), 0)}</td>`).join('')}<td class="n" data-l="الإجمالي">${nf(T('cur'), 0)}</td><td class="n" data-l="التراكمي">${nf(T('cum'), 0)}</td></tr></tbody></table></div></div>
    ${rows.some(r => !r.n) ? '<p class="mut" style="font-size:12px">"غير موزّع" = بنود من غير مرحلة، أو مستخلصات سابقة متسجلة بالإجماليات بس. حدد المرحلة لكل بند من "تعديل" عشان التقسيم يكمل.</p>' : ''}`;
}
async function renderInvOne() {
  const P = S.P, V = S.iv, ed = can('invEdit', P.id);
  const [{ data: inv, error }, { data: LL }] = await Promise.all([S.sb.from('owner_invoices').select('*').eq('id', V.id).single(), S.sb.from('owner_invoice_lines').select('*').eq('invoice_id', V.id).order('sort').order('id')]);
  if (error) { V.id = null; return toast(error.message); }
  const lock = inv.status !== 'draft', canEd = ed && !lock;
  if (!V.L || V.loaded !== V.id) { V.L = (LL || []).map(l => ({ ...l })); V.loaded = V.id; V.del = []; }
  const L = V.L, T = invTot(L), useLines = L.length > 0 || !inv.legacy;
  const amt = k => useLines ? T[k] : +inv['amt_' + k], adj = +inv.owner_adj || 0, works = Object.keys(ICAT).reduce((s, k) => s + amt(k), 0) + adj, pay = works * +inv.pay_pct, fee = works * +inv.fee_pct, xtra = L.length ? Object.values(payExtraOf(L, +inv.pay_pct)).reduce((a, b) => a + b, 0) : pxTot(inv);
  const E = V.edit && canEd, inp = (l, f, w = 90, ty = 'number') => E ? `<input data-l="${l._i}" data-f="${f}" type="${ty}" step="any" value="${esc(l[f] ?? '')}" style="width:${w}px">` : '';
  L.forEach((l, k) => l._i = k);
  const catTable = c => { const R = L.filter(l => l.cat === c), cum = ICUM(c);
    const row = l => l.kind !== 'line' ? `<tr class="${l.kind}"><td colspan="${cum ? 10 : 8}">${E ? `<input data-l="${l._i}" data-f="name" value="${esc(l.name)}" style="width:70%;font-weight:700"> <button type="button" class="danger xs" data-ldel="${l._i}">✕</button>` : esc(l.name)}</td></tr>`
      : `<tr><td>${E ? `<textarea data-l="${l._i}" data-f="name" rows="1" style="width:100%;min-width:220px">${esc(l.name)}</textarea>` : esc(l.name)}${!E && l.item_id ? ` <span class="tag">${esc(P.items.find(i => i.id === l.item_id)?.code || '')}</span>` : ''}${!E && l.phase_n ? ` <span class="tag ph">م${l.phase_n}</span>` : ''}${E ? `<div class="lnmeta"><select data-l="${l._i}" data-f="phase_n" class="psel${l.phase_n ? '' : ' miss'}" title="المرحلة"><option value="">— المرحلة —</option>${P.phaseProg.map(x => `<option value="${x.n}"${x.n === +l.phase_n ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select><select data-l="${l._i}" data-f="item_id" class="isel"><option value="">— ربط ببند مقايسة —</option>${P.items.filter(i => !l.phase_n || i.phase_n === +l.phase_n || i.id === l.item_id).map(i => `<option value="${esc(i.id)}"${i.id === l.item_id ? ' selected' : ''}>${esc(i.code + ' ' + i.name.slice(0, 50))}</option>`).join('')}</select></div>` : ''}</td>
        <td>${E ? inp(l, 'unit', 60, 'text') : esc(l.unit || '')}</td><td class="n">${E ? inp(l, 'rate', 95) : nf(l.rate)}</td>
        ${cum ? `<td class="n">${E ? inp(l, 'prev_qty', 80) : nf(l.prev_qty)}</td>` : ''}<td class="n cur">${E ? inp(l, 'cur_qty', 80) : (+l.cur_qty ? nf(l.cur_qty) : '–')}</td>${cum ? `<td class="n">${nf(+l.prev_qty + +l.cur_qty)}</td>` : ''}
        <td class="n">${E ? `<input data-l="${l._i}" data-f="pct" type="number" step="any" value="${Math.round(l.pct * 1000) / 10}" style="width:62px">%` : Math.round(l.pct * 100) + '%'}</td><td class="n" id="lv${l._i}"><b>${nf(lnVal(l), 0)}</b>${cum && Math.abs(lnCur(l)) > 0.5 ? `<div class="cur" style="font-size:11px">الحالي ${nf(lnCur(l), 0)}</div>` : ''}</td>
        <td>${E ? inp(l, 'notes', 130, 'text') : esc(l.notes || '')}</td>${E ? `<td><button type="button" class="danger xs" data-ldel="${l._i}">✕</button></td>` : ''}</tr>`;
    return `<div class="scroll"><table class="ivt"><thead><tr><th>البند</th><th>الوحدة</th><th class="n">الفئة</th>${cum ? '<th class="n">السابق</th>' : ''}<th class="n">الحالي</th>${cum ? '<th class="n">إجمالي الكميات</th>' : ''}<th class="n">${cum ? 'نسبة الإنجاز' : 'نسبة الصرف'}</th><th class="n">قيمة الصرف</th><th>ملاحظات</th>${E ? '<th></th>' : ''}</tr></thead><tbody>${R.map(row).join('') || `<tr><td colspan="10" class="mut">مفيش بنود.</td></tr>`}</tbody></table></div>
      <div class="ivfoot">${cum ? `<span>الإجمالي التراكمي <b>${nf(c === 'contract' ? T.cumContract : T.cumDesign, 0)}</b></span><span>السابق <b>${nf(c === 'contract' ? T.prevContract : T.prevDesign, 0)}</b></span>` : ''}<span class="cur">الحالي <b id="ivCurT">${nf(T[c], 0)}</b></span></div>
      ${E ? `<div class="acts"><button type="button" class="p" data-pick="${c}">+ بنود من المقايسة</button><button type="button" data-add="line|${c}">+ بند يدوي</button><button type="button" data-add="head1|${c}">+ عنوان رئيسي</button><button type="button" data-add="head2|${c}">+ عنوان فرعي</button>${c === 'contract' ? '<button type="button" id="ivPull">⬇ الكميات الحالية من التقارير المعتمدة</button><button type="button" id="ivSubs">⬇ من مستخلصات المقاولين</button>' : ''}${c === 'supply' || c === 'extra' ? '<button type="button" id="ivLedger">⬇ من قيود الحسابات</button>' : ''}</div>` : ''}`; };
  const summary = `<div class="ivpay card"><table><tbody>${Object.entries(ICAT).map(([k, l]) => `<tr><td>${l}</td><td class="n">${nf(amt(k), 0)}</td></tr>`).join('')}${Math.abs(adj) >= 1 ? `<tr><td>تعديل المالك${inv.owner_adj_note ? `<div class="mut" style="font-size:11px">${esc(inv.owner_adj_note)}</div>` : ''}</td><td class="n" style="color:${adj < 0 ? 'var(--bad)' : 'inherit'}">${nf(adj, 0)}</td></tr>` : ''}<tr class="tot"><td>إجمالي الأعمال عن ${esc(inv.title || '')}</td><td class="n">${nf(works, 0)}</td></tr>
    <tr><td>نسبة الصرف من الأعمال ${E ? `<input id="ivPay" type="number" step="any" value="${Math.round(inv.pay_pct * 100)}" style="width:70px">%` : `<b>${Math.round(inv.pay_pct * 100)}%</b>`} <span class="mut" style="font-size:12px">(الباقي مخصوم من الدفعة المقدمة)</span></td><td class="n">${nf(pay, 0)}</td></tr>
    <tr><td>نسبة الشركة ${E ? `<input id="ivFee" type="number" step="any" value="${Math.round(inv.fee_pct * 1000) / 10}" style="width:70px">%` : `<b>${Math.round(inv.fee_pct * 1000) / 10}%</b>`} من الأعمال – تُصرف 100%</td><td class="n">${nf(fee, 0)}</td></tr>
    ${Math.abs(xtra) >= 1 ? `<tr><td>بنود مستجدة بنسبة صرف خاصة <span class="mut" style="font-size:12px">(من غير دفعة مقدمة – بتتصرف بنسبتها على البند)</span></td><td class="n">${nf(xtra, 0)}</td></tr>` : ''}<tr class="net"><td>المستحق صرفه</td><td class="n">${nf(pay + xtra + fee, 0)}</td></tr></tbody></table>
    ${inv.legacy && !L.length ? `<p class="mut" style="margin:8px 0 0;font-size:13px">ده مستخلص سابق متسجل بالإجماليات بس. عشان المستخلص الجاي يكمّل الكميات تلقائياً لازم بنوده التفصيلية تتسجل، ممكن ترفع إكسل المستخلص.</p>` : ''}</div>`;
  const tabs = [['summary', 'الملخص'], ['phases', 'حسب المراحل'], ...Object.entries(ICAT).map(([k, l]) => [k, `${l} <small>(${nf(amt(k) / 1000, 0)} ألف)</small>`])];
  $('#main').innerHTML = `<div class="sthead"><div><a href="#" id="ivBack" class="mut" style="font-size:13px">← كل المستخلصات</a><h2 style="margin:2px 0">${E ? `<input id="ivTitle" value="${esc(inv.title || '')}" style="font-size:20px;font-weight:700;max-width:320px">` : esc(inv.title || 'مستخلص ' + inv.no)} <span class="st ${IST[inv.status][0]}">${IST[inv.status][1]}</span></h2>
    <div class="mut" style="font-size:13px">${E ? `التاريخ <input id="ivDate" type="date" value="${inv.inv_date || ''}" style="width:auto"> · الفترة من <input id="ivFrom" type="date" value="${inv.period_from || ''}" style="width:auto"> لـ <input id="ivTo" type="date" value="${inv.period_to || ''}" style="width:auto">` : `${inv.inv_date ? fmtD(inv.inv_date) : ''}${inv.period_from ? ' · الفترة ' + fmtD(inv.period_from) + ' – ' + fmtD(inv.period_to) : ''}`}</div></div>
    <div class="acts" style="margin:0">${canEd && !V.edit ? '<button id="ivEd" class="p">تعديل</button>' : ''}${E ? '<button id="ivSave" class="p">حفظ</button><button id="ivCancel">إلغاء</button>' : ''}${!E ? '<button id="ivPrint">🖨 طباعة / PDF</button><button id="ivXls">⬇ Excel</button>' : ''}${ed && !E ? `<select id="ivSt" style="width:auto">${Object.entries(IST).map(([k, [, l]]) => `<option value="${k}"${k === inv.status ? ' selected' : ''}>${l}</option>`).join('')}</select>` : ''}${E ? '<label class="btn" style="margin:0">⬆ استيراد إكسل<input id="ivImp" type="file" accept=".xlsx,.xls" hidden></label>' : ''}</div></div>
  ${lock && ed ? '<div class="note" style="margin-top:8px">المستخلص اتقدّم – عشان تعدّل فيه رجّع حالته لـ"مسودة".</div>' : ''}
  <div class="sttabs"><div class="seg">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${V.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
  <div style="margin-top:12px" id="ivBody">${V.tab === 'summary' ? summary : V.tab === 'phases' ? '<p class="mut">جاري الحساب…</p>' : catTable(V.tab)}</div>`;
  if (V.tab === 'phases') invPhases(inv, L, useLines, amt);
  const keep = () => { document.querySelectorAll('[data-l][data-f]').forEach(x => { const l = L[+x.dataset.l]; if (!l) return; const f = x.dataset.f; l[f] = ['rate', 'prev_qty', 'cur_qty'].includes(f) ? (x.value === '' ? 0 : +x.value) : f === 'pct' ? (x.value === '' ? 1 : +x.value / 100) : f === 'item_id' ? x.value || null : f === 'phase_n' ? (x.value === '' ? null : +x.value) : x.value; }); };
  const meta = () => { const g = id => $('#' + id)?.value; const m = {}; if ($('#ivTitle')) m.title = g('ivTitle'); if ($('#ivDate')) { m.inv_date = g('ivDate') || null; m.period_from = g('ivFrom') || null; m.period_to = g('ivTo') || null; } if ($('#ivPay')) m.pay_pct = (+g('ivPay') || 0) / 100; if ($('#ivFee')) m.fee_pct = (+g('ivFee') || 0) / 100; return m; };
  if (E) { V.meta = { ...(V.meta || {}), ...{} }; }
  const re = () => { keep(); Object.assign(inv, meta()); V.metaPend = { ...(V.metaPend || {}), ...meta() }; renderInvOne(); };
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (E) keep(); V.metaPend = { ...(V.metaPend || {}), ...meta() }; V.tab = b.dataset.tab; renderInvOne(); });
  $('#ivBack').onclick = e => { e.preventDefault(); if (E && !confirm('في تعديلات مش محفوظة. تخرج من غير حفظ؟')) return; V.id = null; V.L = null; V.edit = false; V.metaPend = null; renderInv(); };
  $('#ivEd') && ($('#ivEd').onclick = () => { V.edit = true; renderInvOne(); });
  $('#ivCancel') && ($('#ivCancel').onclick = () => { V_subPulled = []; V.edit = false; V.L = null; V.metaPend = null; renderInvOne(); });
  if (E && V.metaPend) { const m = V.metaPend; if ('title' in m && $('#ivTitle')) $('#ivTitle').value = m.title; if (m.inv_date !== undefined && $('#ivDate')) { $('#ivDate').value = m.inv_date || ''; $('#ivFrom').value = m.period_from || ''; $('#ivTo').value = m.period_to || ''; } if ('pay_pct' in m && $('#ivPay')) $('#ivPay').value = Math.round(m.pay_pct * 100); if ('fee_pct' in m && $('#ivFee')) $('#ivFee').value = Math.round(m.fee_pct * 1000) / 10; }
  $('#main').onclick = async e => {
    const ad = e.target.closest('[data-add]'); if (ad) { keep(); const [kind, cat] = ad.dataset.add.split('|'); const mx = Math.max(0, ...L.filter(l => l.cat === cat).map(l => l.sort)); L.push({ cat, kind, name: kind === 'line' ? '' : (kind === 'head1' ? 'عنوان رئيسي' : 'عنوان فرعي'), unit: ICUM(cat) ? 'م3' : 'مقطوعية', rate: 0, prev_qty: 0, cur_qty: ICUM(cat) ? 0 : 1, pct: 1, prev_value: 0, sort: mx + 10, _new: true }); return renderInvOne(); }
    const pk = e.target.closest('[data-pick]'); if (pk) { keep(); return invPick(pk.dataset.pick, L, re); }
    if (e.target.closest('#ivSubs')) { keep(); return invFromSubs(inv, L, re); }
    const dl = e.target.closest('[data-ldel]'); if (dl) { keep(); const l = L[+dl.dataset.ldel]; if (l.id) V.del.push(l.id); L.splice(+dl.dataset.ldel, 1); return renderInvOne(); }
  };
  $('#main').oninput = e => { if (e.target.matches('[data-l][data-f]') && ['rate', 'prev_qty', 'cur_qty', 'pct'].includes(e.target.dataset.f)) { /* live total on blur */ } };
  $('#main').onchange = e => { if (!E) return; if (e.target.matches('#ivPay, #ivFee')) return re();
    if (e.target.matches('[data-f="item_id"],[data-f="phase_n"]')) { keep(); const l = L[+e.target.dataset.l], it = l.item_id && P.items.find(i => i.id === l.item_id);
      if (it && e.target.dataset.f === 'item_id') { l.phase_n = it.phase_n; if (!l.name?.trim()) l.name = it.name; if (!l.unit || l.unit === 'م3' || l.unit === 'مقطوعية') l.unit = it.unit || l.unit; if (!+l.rate && it.rate > 0) l.rate = it.rate; } return re(); }
    if (e.target.matches('[data-l][data-f]')) { keep(); const l = L[+e.target.dataset.l], c = $('#lv' + l._i); if (c) c.innerHTML = `<b>${nf(lnVal(l), 0)}</b>${ICUM(l.cat) && Math.abs(lnCur(l)) > 0.5 ? `<div class="cur" style="font-size:11px">الحالي ${nf(lnCur(l), 0)}</div>` : ''}`; const t = $('#ivCurT'); if (t) t.textContent = nf(invTot(L)[l.cat], 0); } };
  $('#ivPull') && ($('#ivPull').onclick = async () => { keep(); const ids = [...new Set(L.filter(l => l.cat === 'contract' && l.item_id).map(l => l.item_id))]; if (!ids.length) return toast('اربط بنود المستخلص ببنود المقايسة الأول');
    const { data: pe } = await S.sb.from('progress_entries').select('item_id,qty').in('item_id', ids); const ex = {}; (pe || []).forEach(x => ex[x.item_id] = (ex[x.item_id] || 0) + +x.qty);
    const grp = {}; L.filter(l => l.cat === 'contract' && l.item_id && l.kind === 'line').forEach(l => (grp[l.item_id] ||= []).push(l)); let n = 0;
    Object.entries(grp).forEach(([id, ls]) => { if (ls.length !== 1) return; const l = ls[0], c = Math.max(0, (ex[id] || 0) - +l.prev_qty); if (Math.abs(c - +l.cur_qty) > 1e-6) { l.cur_qty = Math.round(c * 1000) / 1000; n++; } });
    toast(n ? `اتحدّث الحالي في ${n} بند من المنفذ المعتمد` : 'مفيش كميات جديدة في التقارير المعتمدة'); renderInvOne(); });
  $('#ivLedger') && ($('#ivLedger').onclick = async () => { keep(); const cat = V.tab, m = { ...inv, ...meta() }; if (!m.period_from && !m.period_to) return toast('حدد فترة المستخلص الأول');
    const CM = { supply: ['توريدات', 'توريدوتركيب'], extra: ['نثريات', 'اكراميات_وعمالة', 'موقع', 'دعايا', 'تراخيص'], design: ['تصميمات', 'استشارات'], contract: ['مصنعيات'] }[cat] || [];
    const { data: tagged } = await S.sb.from('ledger_entries').select('*').eq('project_id', P.id).eq('status', 'approved').eq('owner_invoice_no', inv.no).gt('expense', 0).order('entry_date');
    let le = (tagged || []).filter(x => !x.category || CM.includes(x.category)), byNo = !!(tagged || []).length;
    if (!byNo) { let q = S.sb.from('ledger_entries').select('*').eq('project_id', P.id).eq('status', 'approved').is('owner_invoice_no', null).gt('expense', 0); if (m.period_from) q = q.gt('entry_date', m.period_from); if (m.period_to) q = q.lte('entry_date', m.period_to);
      const { data, error: er } = await q.order('entry_date'); if (er) return toast(er.message); le = (data || []).filter(x => !x.category || CM.includes(x.category)); }
    const have = new Set(L.map(l => l.notes || '').map(n => (n.match(/#قيد (\d+)/) || [])[1]).filter(Boolean)); le = le.filter(x => !have.has(String(x.id)));
    if (!le.length) return toast(byNo ? 'مفيش قيود جديدة من النوع ده على المستخلص ده' : 'مفيش قيود معتمدة في الفترة دي');
    const mx = Math.max(0, ...L.filter(l => l.cat === cat).map(l => l.sort)); le.forEach((x, k) => L.push({ cat, kind: 'line', name: x.description || x.supplier || 'مصروف', unit: x.unit || 'مقطوعية', rate: x.qty ? Math.round(+x.expense / +x.qty * 10000) / 10000 : +x.expense, prev_qty: 0, cur_qty: x.qty ? +x.qty : 1, pct: 1, prev_value: 0, item_id: x.item_id || null, phase_n: x.phase_n || null, notes: [x.supplier, x.entry_date && fmtD(x.entry_date), '#قيد ' + x.id].filter(Boolean).join(' · '), sort: mx + 10 * (k + 1) }));
    toast(`اتضاف ${le.length} قيد ${byNo ? 'متسجل على المستخلص ده' : 'من الفترة'} – راجعهم`); renderInvOne(); });
  $('#ivSave') && ($('#ivSave').onclick = async () => { keep(); const b = $('#ivSave'); b.disabled = true; const t = invTot(L);
    const head = { ...meta(), amt_design: t.design, amt_contract: t.contract, amt_supply: t.supply, amt_extra: t.extra, updated_at: new Date().toISOString() }; if (L.length) head.pay_extra = payExtraOf(L, 'pay_pct' in head ? head.pay_pct : +inv.pay_pct);
    if (inv.legacy && !L.length) { delete head.amt_design; delete head.amt_contract; delete head.amt_supply; delete head.amt_extra; }
    let { error: er } = await S.sb.from('owner_invoices').update(head).eq('id', inv.id);
    if (!er && V.del.length) ({ error: er } = await S.sb.from('owner_invoice_lines').delete().in('id', V.del));
    const clean = l => { const o = { invoice_id: inv.id }; ['cat', 'kind', 'name', 'description', 'unit', 'rate', 'prev_qty', 'cur_qty', 'pct', 'prev_value', 'notes', 'item_id', 'phase_n', 'sort'].forEach(k => o[k] = l[k] ?? (k === 'name' ? '' : null)); ['rate', 'prev_qty', 'cur_qty', 'prev_value'].forEach(k => o[k] = +o[k] || 0); o.pct = o.pct == null ? 1 : +o.pct; o.sort = +o.sort || 0; if (l.line_key) o.line_key = l.line_key; return o; };
    const up = L.filter(l => l.id).map(l => ({ id: l.id, ...clean(l) })), ins = L.filter(l => !l.id).map(clean);
    for (let k = 0; k < up.length && !er; k += 300) ({ error: er } = await S.sb.from('owner_invoice_lines').upsert(up.slice(k, k + 300)));
    for (let k = 0; k < ins.length && !er; k += 300) ({ error: er } = await S.sb.from('owner_invoice_lines').insert(ins.slice(k, k + 300)));
    if (!er && V_subPulled.length) { ({ error: er } = await S.sb.from('sub_invoices').update({ owner_invoice_id: inv.id }).in('id', V_subPulled)); if (!er) V_subPulled = []; }
    if (er) { b.disabled = false; return toast('مقدرتش أحفظ: ' + er.message); } toast('اتحفظ المستخلص'); V.edit = false; V.L = null; V.metaPend = null; renderInvOne(); });
  $('#ivSt') && ($('#ivSt').onchange = async e => { const { error: er } = await S.sb.from('owner_invoices').update({ status: e.target.value, updated_at: new Date().toISOString() }).eq('id', inv.id); if (er) return toast(er.message); toast('اتغيرت الحالة'); renderInvOne(); });
  $('#ivPrint') && ($('#ivPrint').onclick = async () => { const { data: all } = await S.sb.from('owner_invoices').select('*').eq('project_id', P.id).lte('no', inv.no).order('no'); printInv(inv, L, all || [inv]); });
  $('#ivXls') && ($('#ivXls').onclick = () => exportInv(inv, L));
  $('#ivImp') && ($('#ivImp').onchange = async e => { const f = e.target.files[0]; if (!f) return; keep(); const n = await importInvXlsx(f, L); if (n) { toast(`اتقرى ${n} سطر من الإكسل – راجعهم واضغط حفظ`); renderInvOne(); } });
}
function invHeadHtml(inv, sub) { const p = S.P.proj; return `<div class="ph"><table class="meta"><tr><td>المشروع :</td><td>${esc(p.name)}</td></tr><tr><td>اسم المالك :</td><td>${esc(p.owner_name || '')}</td></tr><tr><td>الموقع :</td><td>${esc(p.place || '')}</td></tr><tr><td>التاريخ :</td><td>${inv.inv_date ? new Date(inv.inv_date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</td></tr></table>${LOGO()}</div><h2 class="ttl">${sub}</h2>`; }
function printInv(inv, L, all) {
  const P = S.P, p = P.proj, T = invTot(L), useLines = L.length > 0;
  const amt = k => useLines ? T[k] : +inv['amt_' + k], works = Object.keys(ICAT).reduce((s, k) => s + amt(k), 0);
  const sig = '<div class="sig"><span>ممثل المقاول</span><span>ممثل الاستشاري</span><span>مسئول حسابات</span></div>';
  const hist = all.map(i => i.id === inv.id ? { ...i, amt_design: amt('design'), amt_contract: amt('contract'), amt_supply: amt('supply'), amt_extra: amt('extra') } : i);
  const tot = k => hist.reduce((s, i) => s + +i['amt_' + k], 0);
  const sheet = c => { const R = L.filter(l => l.cat === c), cum = ICUM(c); if (!R.length) return '';
    return `<section>${invHeadHtml(inv, `${esc(inv.title || '')} – ${ICAT[c]}${c === 'contract' ? ' <span class="red">(مصاريف تراكمية)</span>' : ''}`)}<table class="g"><thead><tr><th>م</th><th>البند</th><th>الوحدة</th><th>الفئة</th>${cum ? '<th>السابق</th>' : ''}<th>الحالي</th>${cum ? '<th>إجمالي الكميات</th><th>نسبة الإنجاز</th>' : '<th>نسبة الصرف</th>'}<th>قيمة الصرف</th><th>ملاحظات</th></tr></thead><tbody>
      ${(() => { let n = 0; return R.map(l => l.kind !== 'line' ? `<tr class="${l.kind}"><td></td><td colspan="${cum ? 9 : 7}">${esc(l.name)}</td></tr>` : `<tr class="${+l.cur_qty && cum ? 'hl' : ''}"><td>${++n}</td><td class="nm">${esc(l.name)}</td><td>${esc(l.unit || '')}</td><td>${nf(l.rate)}</td>${cum ? `<td>${nf(l.prev_qty)}</td>` : ''}<td class="red">${+l.cur_qty ? nf(l.cur_qty) : '-'}</td>${cum ? `<td>${nf(+l.prev_qty + +l.cur_qty)}</td>` : ''}<td>${Math.round(l.pct * 100)}%</td><td><b>${nf(lnVal(l), 0)}</b></td><td class="nt">${esc(l.notes || '')}</td></tr>`).join(''); })()}
      </tbody></table><table class="tt"><tr><th>إجمالي ${ICAT[c]}</th><td>${nf(cum ? (c === 'contract' ? T.cumContract : T.cumDesign) : T[c], 0)}</td></tr>${cum ? `<tr><th class="red">إجمالي الأعمال السابقة</th><td class="red">${nf(c === 'contract' ? T.prevContract : T.prevDesign, 0)}</td></tr><tr><th class="red">إجمالي الأعمال الحالية</th><td class="red">${nf(T[c], 0)}</td></tr>` : ''}</table>${sig}</section>`; };
  const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(p.name)} – ${esc(inv.title || '')}</title><base href="${location.href.split('#')[0]}"><style>
  @page{size:A4 landscape;margin:10mm}body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#111;margin:0;font-size:12px}section{page-break-after:always;padding:4mm}
  .logo .lk{display:none}.logo img{height:46px}.ph{display:flex;justify-content:space-between;align-items:flex-start}.meta td{padding:1px 6px;font-size:13px}.meta td:first-child{font-weight:700}
  .ttl{text-align:center;font-size:17px;margin:6px 0 10px;text-decoration:underline}.red{color:#c00}
  table.g{width:100%;border-collapse:collapse}table.g th{background:#203864;color:#fff;padding:6px 4px;font-size:12px;border:1px solid #203864}table.g td{border:1px solid #999;padding:3px 5px;text-align:center}
  table.g td.nm{text-align:right;white-space:pre-wrap;max-width:520px}table.g td.nt{text-align:right;font-size:11px}table.g tr.head1 td{background:#fbe5d6;font-weight:700;text-align:right;font-size:13px}table.g tr.head2 td{background:#d9d9d9;font-weight:700;text-align:right}table.g tr.hl td{background:#dce6f1}
  table.tt{margin-top:6px;border-collapse:collapse}table.tt th{background:#203864;color:#fff;padding:4px 10px;text-align:right}table.tt th.red,table.tt td.red{background:none;color:#c00}table.tt td{padding:4px 10px;font-weight:700}
  .sig{display:flex;justify-content:space-around;margin-top:22px;font-weight:700}.cover{display:flex;flex-direction:column;justify-content:center;height:165mm}.cover table{margin:0 auto;font-size:28px;font-weight:700}.cover td{padding:12px 40px}
  table.sm{width:100%;border-collapse:collapse;margin-top:30mm}table.sm th{background:#203864;color:#fff;padding:5px;border:1px solid #fff}table.sm td{border:1px solid #333;padding:5px;text-align:center}table.sm td:first-child{text-align:right}table.sm tr.tot td{font-weight:700}table.sm tr.tot td:first-child{color:#c00}
  table.pay{margin:14px 0 0 auto;border-collapse:collapse;font-size:14px}table.pay th{background:#203864;color:#fff;padding:5px 10px}table.pay td{border:1px solid #333;padding:5px 12px;text-align:center}table.pay td:first-child{text-align:right;font-weight:700}table.pay tr.net td{background:#b4c6e7;color:#c00;font-size:18px;font-weight:700}
  </style></head><body>
  <section class="cover"><table><tr><td>المشروع</td><td>${esc(p.name)}</td></tr><tr><td>الموقع</td><td>${esc(p.place || '')}</td></tr><tr><td>المالك</td><td>${esc(p.owner_name || '')}</td></tr><tr><td>الإستشاري</td><td>${esc(p.consultant_name || '')}</td></tr><tr><td>المقاول</td><td>${esc(p.contractor_name || 'شركة ريسان')}</td></tr><tr><td>المستخلص</td><td>${esc(inv.title || '')}</td></tr></table></section>
  <section>${invHeadHtml(inv, `إجمالي المنصرف ${esc(inv.title || '')} – مشروع ${esc(p.name)}`)}<table class="sm"><thead><tr><th>وصف البند</th>${hist.map(i => `<th>مستخلص ${i.no}<br>(جنيه)</th>`).join('')}<th>إجمالي<br>(جنيه)</th></tr></thead><tbody>
    ${Object.entries(ICAT).map(([k, l]) => `<tr><td>إجمالي ${l}${ICUM(k) ? ' <span class="red">(مصاريف تراكمية)</span>' : ''}</td>${hist.map(i => `<td>${nf(i['amt_' + k], 0)}</td>`).join('')}<td>${nf(tot(k), 0)}</td></tr>`).join('')}
    <tr class="tot"><td>إجمالي الأعمال</td>${hist.map(i => `<td>${nf(invSum(i), 0)}</td>`).join('')}<td>${nf(hist.reduce((s, i) => s + invSum(i), 0), 0)}</td></tr></tbody></table>
    <table class="pay"><tr><th></th><th>نسبة الصرف</th><th>القيمة</th><th>إجمالي المستحق صرفه</th></tr><tr><td>إجمالي الأعمال عن ${esc(inv.title || '')}</td><td>${Math.round(inv.pay_pct * 100)}%</td><td>${nf(works, 0)}</td><td>${nf(works * inv.pay_pct, 0)}</td></tr>${(() => { const x = L.length ? Object.values(payExtraOf(L, +inv.pay_pct)).reduce((a, b) => a + b, 0) : pxTot(inv); return Math.abs(x) >= 1 ? `<tr><td>بنود مستجدة بنسبة صرف خاصة</td><td>–</td><td></td><td>${nf(x, 0)}</td></tr>` : ''; })()}<tr><td>نسبة الشركة عن ${esc(inv.title || '')}</td><td>100%</td><td>${nf(works * inv.fee_pct, 0)}</td><td>${nf(works * inv.fee_pct, 0)}</td></tr><tr class="net"><td colspan="3">المستحق صرفه</td><td>${nf(works * inv.pay_pct + (L.length ? Object.values(payExtraOf(L, +inv.pay_pct)).reduce((a, b) => a + b, 0) : pxTot(inv)) + works * inv.fee_pct, 0)}</td></tr></table></section>
  ${['design', 'contract', 'supply', 'extra'].map(sheet).join('')}
  <script>window.onload=()=>setTimeout(()=>window.print(),400)<\/script></body></html>`;
  const w = window.open('', '_blank'); if (!w) return toast('المتصفح منع فتح نافذة الطباعة، اسمح بالنوافذ المنبثقة'); w.document.write(html); w.document.close();
}
function exportInv(inv, L) {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش');
  const wb = XLSX.utils.book_new();
  Object.entries(ICAT).forEach(([c, nm]) => { const cum = ICUM(c), R = L.filter(l => l.cat === c); if (!R.length) return;
    const rows = [['النوع', 'البند', 'الوحدة', 'الفئة', ...(cum ? ['السابق'] : []), 'الحالي', ...(cum ? ['إجمالي الكميات'] : []), cum ? 'نسبة الإنجاز' : 'نسبة الصرف', 'قيمة الصرف', 'ملاحظات', 'كود المقايسة']];
    R.forEach(l => rows.push([l.kind === 'line' ? '' : l.kind === 'head1' ? 'عنوان' : 'فرعي', l.name, l.unit || '', +l.rate, ...(cum ? [+l.prev_qty] : []), +l.cur_qty, ...(cum ? [+l.prev_qty + +l.cur_qty] : []), +l.pct, Math.round(lnVal(l)), l.notes || '', l.item_id ? (S.P.items.find(i => i.id === l.item_id)?.code || '') : '']));
    const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = [{ wch: 7 }, { wch: 60 }, { wch: 8 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 9 }, { wch: 12 }, { wch: 22 }, { wch: 10 }]; ws['!views'] = [{ RTL: true }];
    XLSX.utils.book_append_sheet(wb, ws, nm.slice(0, 30)); });
  if (!wb.SheetNames.length) return toast('المستخلص مفيهوش بنود'); XLSX.writeFile(wb, `${S.P.proj.name} - ${inv.title || 'مستخلص'}.xlsx`);
}
async function importInvXlsx(file, L) {
  if (!window.XLSX) { toast('مكتبة الإكسل لسه ماحمّلتش'); return 0; }
  const wb = XLSX.read(await file.arrayBuffer()), T = v => String(v ?? '').trim(), N = v => typeof v === 'number' ? v : +String(v).replace(/[,%\s]/g, '') || 0; let n = 0;
  const catOf = (sn, A) => { const t = sn + ' ' + A.slice(0, 8).flat().map(T).join(' '); return /تصميم/.test(t) ? 'design' : /توريد|مشتريات/.test(t) ? 'supply' : /اضاف|إضاف|أخرى|اخرى/.test(t) ? 'extra' : /تعاقد/.test(t) ? 'contract' : null; };
  for (const sn of wb.SheetNames) {
    const A = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' }); let hi = -1;
    for (let i = 0; i < Math.min(A.length, 25); i++) { const r = A[i].map(T); if (r.includes('البند') && r.some(x => /الفئة|الفئه/.test(x)) && r.some(x => /الحالي|الحالى/.test(x))) { hi = i; break; } }
    if (hi < 0) continue; const cat = catOf(sn, A); if (!cat) continue;
    const H = A[hi].map(T), c = re => H.findIndex(x => re.test(x)), cN = H.indexOf('البند'), cU = c(/الوحدة|الوحده/), cR = c(/الفئة|الفئه/), cP = c(/السابق/), cC = c(/الحالي|الحالى/), cX = c(/نسبة/), cNo = c(/ملاحظات/), cNum = c(/رقم البند/);
    let mx = Math.max(0, ...L.filter(l => l.cat === cat).map(l => l.sort)), desc = '';
    A.slice(hi + 1).forEach(r => { const name = T(r[cN]); if (!name) return; if (/^اجما|^أجما|^إجما/.test(name)) return; const rate = N(r[cR]), prev = cP >= 0 ? N(r[cP]) : 0, cur = cC >= 0 ? N(r[cC]) : 0, unit = cU >= 0 ? T(r[cU]) : '';
      let pct = cX >= 0 ? N(r[cX]) : 1; if (pct > 1) pct /= 100; if (!pct && (rate || prev || cur)) pct = 1;
      if (!rate && !prev && !cur && !unit) { if (name.length > 70) { desc = name; return; } L.push({ cat, kind: T(r[cNum]) ? 'head1' : 'head2', name, rate: 0, prev_qty: 0, cur_qty: 0, pct: 1, prev_value: 0, sort: (mx += 10) }); n++; return; }
      const l = { cat, kind: 'line', name: desc && name.length < 60 ? name : name, description: desc || null, unit, rate, prev_qty: ICUM(cat) ? prev : 0, cur_qty: cur, pct, prev_value: 0, notes: cNo >= 0 ? T(r[cNo]) || null : null, sort: (mx += 10) };
      if (ICUM(cat)) l.prev_value = prev * rate * pct; if (desc && l.kind === 'line' && !L.some(x => x.description === desc)) L.push({ cat, kind: 'head2', name: desc, rate: 0, prev_qty: 0, cur_qty: 0, pct: 1, prev_value: 0, sort: l.sort - 5 }); L.push(l); n++; });
  }
  if (!n) toast('مش لاقي في الملف جداول بأعمدة البند والفئة والحالي'); return n;
}

/* ---------------- documents ---------------- */
const DOC_ACCEPT = '.pdf,.xlsx,.xls,.xlsm,.csv,.docx,.doc,.jpg,.jpeg,.png,.webp';
const DOC_MIME = { pdf: 'application/pdf', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel', xlsm: 'application/vnd.ms-excel.sheet.macroEnabled.12', csv: 'text/csv', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const DOC_KIND = { report: 'تقارير', boq: 'مقايسات', quote: 'عروض أسعار', other: 'أخرى' };
const canUp = (pid, kind) => S.admin || (kind === 'report' ? can('docsUp', pid) : ['tech', 'management'].includes(role(pid)));
const fsize = b => b > 1048576 ? nf(b / 1048576, 1) + ' MB' : nf(b / 1024, 0) + ' KB';
const ftype = d => { const e = (d.file_name || d.path).split('.').pop().toLowerCase(); return /pdf/.test(e) ? ['PDF', 'pdf'] : /xls|csv/.test(e) ? ['XLS', 'xls'] : /doc/.test(e) ? ['DOC', 'doc'] : ['IMG', 'img']; };
const quoteBtn = d => { const P = S.P, i = d.kind === 'quote' && d.item_id && d.amount != null && P.items.find(x => x.id === d.item_id); if (!i || !['tech', 'management'].includes(role(P.id))) return '';
  return i.rdoc === d.id ? '<span class="st appr">السعر المحدّث للبند</span>' : `<button type="button" data-qapprove="${d.id}" title="يحط سعر العرض كسعر محدّث للبند ${esc(i.code)}">اعتماد كسعر محدّث</button>`; };
const docChip = d => { const [t, c] = ftype(d); return `<a href="#" class="dchip" data-open="${d.id}" title="${esc(d.file_name || '')}"><i class="fi ${c}">${t}</i>${esc(d.title)}</a>`; };
async function uploadDocs(files, meta) {
  const P = meta.P || S.P; let ok = 0;
  for (const f of files) {
    const ext = (f.name.split('.').pop() || '').toLowerCase(), mime = DOC_MIME[ext];
    if (!mime) { toast(`نوع الملف ${f.name} مش مسموح`); continue; } if (f.size > 25 * 1048576) { toast(`${f.name} أكبر من 25 ميجا`); continue; }
    toast(`جاري رفع ${f.name}…`); const path = `${P.id}/${meta.kind}/${crypto.randomUUID()}.${ext}`;
    const up = await S.sb.storage.from('docs').upload(path, f, { contentType: mime }); if (up.error) { toast('مقدرتش أرفع: ' + up.error.message); continue; }
    const { data: dr, error } = await S.sb.from('documents').insert({ project_id: P.id, path, file_name: f.name, mime, size: f.size, title: meta.title && files.length === 1 ? meta.title : f.name.replace(/\.[^.]+$/, ''), kind: meta.kind, doc_date: meta.doc_date || today(), report_id: meta.report_id || null, item_id: meta.item_id || null, supplier: meta.supplier || null, amount: meta.amount ?? null, notes: meta.notes || null }).select('id').single();
    if (error) { await S.sb.storage.from('docs').remove([path]); toast('مقدرتش أسجل الملف: ' + error.message); continue; } ok++; (meta.ids ||= []).push(dr?.id);
  }
  if (ok) toast(ok === 1 ? 'اترفع الملف' : `اترفع ${ok} ملف`); return ok;
}
async function docClick(e) {
  const o = e.target.closest('[data-open],[data-dl]'); if (!o) return; e.preventDefault(); const id = o.dataset.open || o.dataset.dl, d = S.P.docs.find(x => x.id === id); if (!d) return;
  const w = o.dataset.open ? window.open('', '_blank') : null;
  const { data, error } = await S.sb.storage.from('docs').createSignedUrl(d.path, 600, o.dataset.dl ? { download: d.file_name || true } : undefined);
  if (error) { w?.close(); return toast('مقدرتش أفتح الملف: ' + error.message); }
  if (w) w.location = data.signedUrl; else location.href = data.signedUrl;
}
function renderDocs() {
  const P = S.P, F = (S.docF ||= { kind: '', q: '', item: '' }), up = ['report', 'boq', 'quote', 'other'].filter(k => canUp(P.id, k)), D = P.docs;
  const itemOpt = (sel = '') => '<option value="">— من غير بند —</option>' + P.items.map(i => `<option value="${esc(i.id)}"${i.id === sel ? ' selected' : ''}>${esc(i.code + ' ' + (i.name.length > 60 ? i.name.slice(0, 60) + '…' : i.name) + (i.building ? ' – ' + i.building : ''))}</option>`).join('');
  const L = D.filter(d => (!F.kind || d.kind === F.kind) && (!F.item || d.item_id === F.item) && (!F.q || (d.title + ' ' + (d.supplier || '') + ' ' + (d.file_name || '') + ' ' + (d.notes || '')).includes(F.q)));
  const itemName = id => { const i = P.items.find(x => x.id === id); return i ? i.code + ' ' + (i.name.length > 40 ? i.name.slice(0, 40) + '…' : i.name) : ''; };
  const quotesBy = {}; D.filter(d => d.kind === 'quote' && d.item_id && d.amount != null).forEach(d => (quotesBy[d.item_id] ||= []).push(d));
  const cmp = Object.entries(quotesBy).filter(([, q]) => q.length > 1);
  $('#main').innerHTML = `<h2>المستندات</h2><p class="mut">التقارير والمقايسات وعروض الأسعار وأي ملفات تانية للمشروع. عروض الأسعار بتظهر للمكتب الفني والماليات والإدارة بس.</p>
  ${up.length ? `<details class="card"${D.length ? '' : ' open'}><summary><b>+ رفع مستند</b></summary><form id="dF" class="grid" style="margin-top:10px">
    <label>النوع<select name="kind">${up.map(k => `<option value="${k}"${k === (F.kind || 'quote') ? ' selected' : ''}>${DOC_KIND[k]}</option>`).join('')}</select></label>
    <label>العنوان<input name="title" placeholder="لو فاضي هياخد اسم الملف"></label><label>التاريخ<input type="date" name="date" value="${today()}"></label>
    <label data-for="report">تقرير يوم<select name="report"><option value="">—</option>${P.reports.slice(0, 120).map(r => `<option value="${r.id}">${r.report_date}</option>`).join('')}</select></label>
    <label data-for="quote boq" class="wide">بند المقايسة<select name="item">${itemOpt(F.item)}</select></label>
    <label data-for="quote">المورد / المقاول<input name="supplier" list="supL"><datalist id="supL">${[...new Set(D.map(d => d.supplier).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label data-for="quote">قيمة العرض (ج.م)<input name="amount" type="number" step="any" inputmode="decimal"></label>
    <label class="wide">ملاحظات<input name="notes"></label>
    <label class="wide">الملفات<input type="file" name="files" accept="${DOC_ACCEPT}" multiple required></label>
    <div class="acts" style="margin:0"><button class="p" id="dGo">رفع</button></div></form></details>` : ''}
  <div class="filters" style="margin-top:14px"><div class="seg" style="flex:0 0 auto"><button type="button" data-k="" class="${!F.kind ? 'on' : ''}">الكل (${D.length})</button>${Object.entries(DOC_KIND).map(([k, l]) => { const n = D.filter(d => d.kind === k).length; return n || up.includes(k) ? `<button type="button" data-k="${k}" class="${F.kind === k ? 'on' : ''}">${l} (${n})</button>` : ''; }).join('')}</div><input id="dQ" type="search" placeholder="بحث بالعنوان أو المورد" value="${esc(F.q)}">${F.item ? `<button id="dXi">✕ ${esc(itemName(F.item))}</button>` : ''}</div>
  ${cmp.length && (!F.kind || F.kind === 'quote') ? `<div class="card"><b>مقارنة عروض الأسعار</b>${cmp.map(([it, q]) => { const s2 = [...q].sort((a, b) => a.amount - b.amount), lo = s2[0].amount; return `<div style="margin-top:8px"><div class="mut">${esc(itemName(it))}</div><div class="scroll"><table><tbody>${s2.map((d, k) => `<tr><td>${k === 0 ? '<span class="st appr">الأقل</span> ' : ''}${esc(d.supplier || d.title)}</td><td class="n"><b>${nf(d.amount, 0)}</b>${k ? ` <small class="mut">(+${Math.round((d.amount - lo) / lo * 100)}%)</small>` : ''}</td><td>${fmtD(d.doc_date)}</td><td>${docChip(d)}</td><td>${quoteBtn(d)}</td></tr>`).join('')}</tbody></table></div></div>`; }).join('')}</div>` : ''}
  <div class="dlist">${L.length ? L.map(d => { const [t, c] = ftype(d), r = d.report_id && P.reports.find(x => x.id === d.report_id), mine = d.uploaded_by === S.user.id || role(P.id) === 'management';
    return `<div class="drow"><i class="fi ${c}">${t}</i><div class="dm"><a href="#" data-open="${d.id}"><b>${esc(d.title)}</b></a><div class="mut">${DOC_KIND[d.kind]} · ${fmtD(d.doc_date)}${d.supplier ? ' · ' + esc(d.supplier) : ''}${d.amount != null ? ' · <b>' + nf(d.amount, 0) + ' ج.م</b>' : ''}${r ? ' · تقرير ' + r.report_date : ''}${d.item_id ? ` · <a href="#" data-item="${esc(d.item_id)}">${esc(itemName(d.item_id))}</a>` : ''}${d.notes ? ' · ' + esc(d.notes) : ''}</div><div class="mut" style="font-size:12px">${esc(d.file_name || '')} · ${fsize(d.size || 0)}${S.names[d.uploaded_by] ? ' · رفعه ' + esc(S.names[d.uploaded_by]) : ''}</div></div>
    <div class="da">${quoteBtn(d)}<button data-dl="${d.id}">تحميل</button>${mine ? `<button class="danger" data-del="${d.id}">حذف</button>` : ''}</div></div>`; }).join('') : '<p class="mut">مفيش مستندات.</p>'}</div>`;
  const f = $('#dF'); if (f) { const sync = () => f.querySelectorAll('[data-for]').forEach(x => x.hidden = !x.dataset.for.split(' ').includes(f.kind.value)); f.kind.onchange = sync; sync();
    f.onsubmit = async e => { e.preventDefault(); const g = n => f[n].value, files = [...f.files.files]; if (!files.length) return; $('#dGo').disabled = true;
      const n = await uploadDocs(files, { kind: g('kind'), title: g('title').trim(), doc_date: g('date'), report_id: g('kind') === 'report' ? g('report') || null : null, item_id: ['quote', 'boq'].includes(g('kind')) ? g('item') || null : null, supplier: g('kind') === 'quote' ? g('supplier').trim() : null, amount: g('kind') === 'quote' && g('amount') !== '' ? +g('amount') : null, notes: g('notes').trim() });
      $('#dGo').disabled = false; if (n) { F.kind = g('kind'); await loadProject(P.id); renderDocs(); } }; }
  document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { F.kind = b.dataset.k; renderDocs(); });
  $('#dQ').onchange = e => { F.q = e.target.value.trim(); renderDocs(); }; $('#dXi') && ($('#dXi').onclick = () => { F.item = ''; renderDocs(); });
  $('#main').onclick = async e => { const it = e.target.closest('[data-item]'); if (it) { e.preventDefault(); F.item = it.dataset.item; return renderDocs(); }
    const qa = e.target.closest('[data-qapprove]'); if (qa) { const d = P.docs.find(x => x.id === qa.dataset.qapprove), i = P.items.find(x => x.id === d.item_id); if (!i) return; const rate = +i.qty > 0 ? d.amount / +i.qty : d.amount;
      if (qa.dataset.sure !== '1') { qa.dataset.sure = '1'; qa.textContent = `متأكد؟ السعر هيبقى ${nf(rate)} / ${i.unit || 'مقطوع'}`; return; }
      const { error } = await S.sb.from('boq_rates').upsert({ item_id: i.id, rate: Math.round(rate * 100) / 100, rate_source: 'quote', rate_doc_id: d.id, rate_updated_at: new Date().toISOString() }); if (error) return toast(error.message); toast('اتعتمد العرض كسعر محدّث للبند'); await loadProject(P.id); return renderDocs(); }
    const del = e.target.closest('[data-del]'); if (del) { if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'متأكد؟'; return; } const d = P.docs.find(x => x.id === del.dataset.del);
      const { error } = await S.sb.from('documents').delete().eq('id', d.id); if (error) return toast(error.message); await S.sb.storage.from('docs').remove([d.path]); toast('اتحذف'); await loadProject(P.id); return renderDocs(); }
    docClick(e); };
}

/* ---------------- quotes: fixed price per item + suppliers' offers, consultant review, owner view ---------------- */
const QST = { draft: ['', 'مسودة – مش ظاهرة للاستشاري'], submitted: ['pend', 'بانتظار الاستشاري'], approved: ['appr', 'معتمد من الاستشاري'], rejected: ['ret', 'مرفوض من الاستشاري'] };
const qVat = q => +q.unit_rate * (q.vat_included ? 1 : 1.14);
const RSRC = { quote: 'من عرض سعر', manual: 'سعر متسجل يدوي', sheet: 'من شيت الأسعار' };
function askNote(title, ph = '', need = true) {
  return new Promise(res => { const d = document.createElement('dialog'); d.className = 'adlg';
    d.innerHTML = `<form method="dialog"><h3 style="margin:0 0 10px;font-size:16px">${esc(title)}</h3><textarea name="t" rows="3" style="width:100%" placeholder="${esc(ph)}"></textarea><div class="acts"><button class="p" value="ok">تأكيد</button><button value="">إلغاء</button></div></form>`;
    document.body.append(d); d.showModal(); d.onclose = () => { const v = d.returnValue === 'ok' ? d.querySelector('textarea').value.trim() : null; d.remove(); res(v === null || (need && !v) ? null : v); }; });
}
function renderQuotes() {
  const P = S.P, F = (S.qF ||= { st: '', q: '', item: '', form: null }), ed = can('quoteEd', P.id), rev = can('quoteRev', P.id), Q = P.quotes || [], r0 = role(P.id);
  const itemOf = id => (P.qitems || []).find(x => x.id === id) || P.items.find(x => x.id === id) || { id, code: id, name: '', unit: '' };
  const byItem = {}; Q.forEach(q => (byItem[q.item_id] ||= []).push(q));
  const vis = it => (!F.ph || String(it.phase_n) === String(F.ph)) && (!F.item || it.id === F.item) && (!F.st || byItem[it.id].some(q => q.status === F.st)) && (!F.q || normAr(it.code + ' ' + it.name + ' ' + (it.building || '') + ' ' + byItem[it.id].map(q => (q.supplier || '') + ' ' + (q.option_label || '')).join(' ')).includes(normAr(F.q)));
  const items = Object.keys(byItem).map(id => { const it = itemOf(id); return { ...it, phase_n: it.phase_n ?? qPhOf(id) }; }).filter(vis).sort((a, b) => String(a.code).localeCompare(String(b.code), 'ar', { numeric: true }));
  const cnt = st => Q.filter(q => q.status === st).length, exp = q => q.valid_until && q.valid_until < today();
  const fixedOf = it => { const pi = P.items.find(x => x.id === it.id), rate = pi && P.showRates ? pi.rate : +it.rate || 0, src = pi && P.showRates ? pi.rsrc : it.rate_source, qid = pi?.rqid || it.rate_quote_id; return { rate, src, q: qid && Q.find(x => x.id === qid) }; };
  const intro = r0 === 'owner' ? 'عروض الأسعار اللي قدمتها الشركات لبنود المشروع، ورأي الاستشاري في كل عرض، والسعر اللي اتثبت للبند.' : rev && r0 === 'consultant' ? 'راجع كل عرض واعتمده أو ارفضه مع ذكر السبب. العروض اللي بانتظارك عليها علامة صفرا.' : 'لكل بند: سجّل عروض الشركات المقدمة، ابعتها للاستشاري يراجعها، وبعدين ثبّت سعر البند من العرض المناسب. الأسعار في المقارنة كلها شاملة ضريبة القيمة المضافة 14%.';
  const form = () => { const f = F.form, q = f.id ? Q.find(x => x.id === f.id) : {}, it = P.items.find(x => x.id === (q.item_id || f.item)), V = it ? [...vendorsFor(it), ...P.vendors.filter(v => !vendorsFor(it).includes(v))] : P.vendors;
    return `<div class="card qform"><b>${f.id ? 'تعديل عرض سعر' : '+ عرض سعر جديد'}</b><form id="qF" class="grid" style="margin-top:10px">
      <label class="wide">البند<select name="item" required><option value="">— اختار البند —</option>${P.phaseProg.map(ph => `<optgroup label="${ph.n}. ${esc(ph.name)}">${P.items.filter(i => i.phase_n === ph.n).map(i => `<option value="${esc(i.id)}"${i.id === (q.item_id || f.item) ? ' selected' : ''}>${esc(i.code + ' ' + (i.name.length > 70 ? i.name.slice(0, 70) + '…' : i.name) + (i.building ? ' – ' + i.building : ''))}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label>الشركة<select name="vendor"><option value="">— شركة مش في القائمة —</option>${V.map(v => `<option value="${v.id}"${v.id === q.vendor_id ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>
      <label>أو اسم الشركة<input name="supplier" value="${esc(q.vendor_id ? '' : q.supplier || '')}" placeholder="لو مش في القائمة"></label>
      <label>البديل / المواصفة<input name="opt" value="${esc(q.option_label || '')}" placeholder="مثلاً: أبواب إيطالي"></label>
      <label>السعر<input name="price" type="number" step="any" inputmode="decimal" required value="${q.unit_rate ?? ''}"></label>
      <label>السعر ده<select name="mode"><option value="u">للوحدة</option><option value="t">إجمالي العرض</option></select></label>
      <label>الكمية في العرض<input name="qty" type="number" step="any" value="${q.qty ?? (it ? +it.qty || '' : '')}"></label>
      <label class="chk"><input type="checkbox" name="vat"${q.id ? (q.vat_included ? ' checked' : '') : ''}> السعر شامل الضريبة 14%</label>
      <label>تاريخ العرض<input type="date" name="date" value="${q.quote_date || today()}"></label><label>صالح لحد<input type="date" name="valid" value="${q.valid_until || ''}"></label>
      <label class="wide">شروط الدفع والتوريد<input name="terms" value="${esc(q.terms || '')}"></label>
      <label class="wide">ملاحظات (اللي مش داخل في السعر، إضافات…)<input name="notes" value="${esc(q.notes || '')}"></label>
      <label class="wide">ملف العرض (PDF أو صورة)${q.doc_id ? ' – <span class="mut">فيه ملف مرفوع، ارفع جديد لو عاوز تغيّره</span>' : ''}<input type="file" name="file" accept="${DOC_ACCEPT}"></label>
      ${!q.id || q.status === 'draft' ? '<label class="chk wide"><input type="checkbox" name="send" checked> ابعته للاستشاري يراجعه</label>' : ''}
      <label class="chk wide"><input type="checkbox" name="adopt"${q.adopted ? ' checked disabled' : ''}> ثبّت السعر ده كسعر البند</label>
      <div class="acts wide" style="margin:0"><button class="p" id="qGo">حفظ</button><button type="button" id="qX">إلغاء</button></div></form></div>`; };
  const row = (q, lo, it, fx) => { const [c, l] = QST[q.status], vr = qVat(q), tot = vr * (+q.qty || +it.qty || 1), d = q.doc_id && P.docs.find(x => x.id === q.doc_id), mine = ed;
    const acts = [d ? docChip(d) : '', ed && q.status === 'draft' ? `<button data-qsend="${q.id}">إرسال للاستشاري</button>` : '', ed && !q.adopted && q.status !== 'rejected' ? `<button data-qadopt="${q.id}" class="p">تثبيت السعر</button>` : '',
      rev && q.status === 'submitted' ? `<button data-qok="${q.id}" class="p">✔ اعتماد</button><button data-qno="${q.id}" class="danger">✕ رفض</button>` : '', rev && r0 === 'management' && ['approved', 'rejected'].includes(q.status) ? `<button data-qback="${q.id}">رجّعه للمراجعة</button>` : '',
      mine ? `<button data-qed="${q.id}">تعديل</button><button data-qdel="${q.id}" class="danger">حذف</button>` : ''].filter(Boolean).join('');
    return `<tr class="${q.adopted ? 'qad' : ''}${q.status === 'submitted' && rev ? ' qwait' : ''}"><td><b>${esc(q.supplier || '—')}</b>${q.option_label ? `<div class="mut">${esc(q.option_label)}</div>` : ''}</td>
      <td class="n" data-l="سعر الوحدة"><b>${nf(vr, 0)}</b>${vr === lo && byItem[it.id].length > 1 ? ' <span class="st appr">الأقل</span>' : vr > lo ? ` <small class="mut">+${Math.round((vr - lo) / lo * 100)}%</small>` : ''}${q.vat_included ? '' : `<div class="mut" style="font-size:11px">${nf(q.unit_rate, 0)} + ض</div>`}</td>
      <td class="n" data-l="الإجمالي">${nf(tot, 0)}</td><td data-l="صالح لحد">${q.valid_until ? `<span${exp(q) ? ' style="color:var(--bad)"' : ''}>${fmtD(q.valid_until)}${exp(q) ? ' – منتهي' : ''}</span>` : '–'}</td>
      <td data-l="الحالة"><span class="st ${c}">${l}</span>${q.adopted ? ' <span class="st appr">✔ السعر المثبت</span>' : ''}${q.review_note ? `<div class="mut" style="font-size:12px">الاستشاري: ${esc(q.review_note)}</div>` : ''}</td><td class="qa">${acts}</td></tr>
      ${q.terms || q.notes ? `<tr class="qsub"><td colspan="6">${q.terms ? '📄 ' + esc(q.terms) : ''}${q.terms && q.notes ? '<br>' : ''}${q.notes ? '⚠ ' + esc(q.notes) : ''}</td></tr>` : ''}`; };
  const card = it => { const L = [...byItem[it.id]].sort((a, b) => qVat(a) - qVat(b)), lo = qVat(L[0]), fx = fixedOf(it), pi = P.items.find(x => x.id === it.id);
    const op = (F.openIt ||= new Set()).has(it.id) || F.item === it.id, wN = L.filter(q => q.status === 'submitted').length;
    return `<details class="card qcard qit" data-ik="${esc(it.id)}"${op ? ' open' : ''}><summary class="qsum"><span class="qarr">◂</span><div class="qsn"><small class="mut">${esc(it.code)}${it.building ? ' · ' + esc(it.building) : ''}</small><b>${esc(it.name.length > 90 ? it.name.slice(0, 90) + '…' : it.name)}</b></div><div class="qsi"><span class="qcnt">${L.length} ${L.length === 1 ? 'عرض' : 'عروض'}</span>${wN ? `<span class="st pend">${wN} عند الاستشاري</span>` : ''}<span class="qlo">أقل سعر <b>${nf(lo, 0)}</b></span>${fx.rate > 0 ? `<span class="st appr">مثبت ${nf(fx.rate, 0)}</span>` : '<span class="st imp">مش متثبت</span>'}</div></summary>
      <div class="qh"><div><div class="mut" style="font-size:13px">${it.group_name ? esc(it.group_name) + ' · ' : ''}${+it.qty ? 'الكمية ' + nf(it.qty) + ' ' + esc(it.unit || '') : 'مقطوعية'}</div></div>
      <div class="qfix${fx.rate > 0 ? '' : ' none'}">${fx.rate > 0 ? `<small>السعر المثبت للبند</small><b>${nf(fx.rate, 0)} ج.م</b><small>/ ${esc(it.unit || 'مقطوع')}${+it.qty ? ' · إجمالي ' + money(fx.rate * it.qty) : ''}</small><small>${fx.q ? 'من عرض ' + esc(fx.q.supplier || '') + (fx.q.option_label ? ' – ' + esc(fx.q.option_label) : '') + (fx.q.status === 'approved' ? ' ✔ معتمد' : fx.q.status === 'submitted' ? ' · لسه بانتظار الاستشاري' : fx.q.status === 'rejected' ? '<br><b style="color:var(--bad)">⚠ العرض ده اترفض – ثبّت عرض تاني</b>' : '') : RSRC[fx.src] || ''}</small>` : '<small>لسه ماتثبتش سعر للبند</small>'}</div></div>
      <div class="scroll"><table class="qt stack"><thead><tr><th>الشركة والبديل</th><th class="n">سعر الوحدة شامل الضريبة</th><th class="n">الإجمالي</th><th>صالح لحد</th><th>الحالة</th><th></th></tr></thead><tbody>${L.map(q => row(q, lo, it, fx)).join('')}</tbody></table></div>
      ${ed && pi ? `<div class="acts" style="margin-top:8px"><button data-qadd="${esc(it.id)}">+ عرض تاني للبند</button><button data-vend="${esc(it.id)}">🏢 الشركات المناسبة</button></div>` : ''}</details>`; };
  $('#main').innerHTML = `<h2>عروض الأسعار</h2><p class="mut">${intro}</p>
  <div class="kpis"><div class="kpi"><b>${Object.keys(byItem).length}</b><span>بند عليه عروض</span></div><div class="kpi${cnt('submitted') ? ' k-warn' : ''}" data-qst="submitted"><b>${cnt('submitted')}</b><span>بانتظار الاستشاري</span></div><div class="kpi" data-qst="approved"><b>${cnt('approved')}</b><span>معتمد</span></div><div class="kpi${cnt('rejected') ? ' k-bad' : ''}" data-qst="rejected"><b>${cnt('rejected')}</b><span>مرفوض</span></div></div>
  ${ed ? (F.form ? form() : '<div class="acts"><button class="p" id="qNew">+ عرض سعر جديد</button></div>') : ''}
  <div class="filters" style="margin-top:14px"><div class="sttabs" style="margin:0;max-width:100%"><div class="seg">${[['', 'الكل'], ['submitted', 'بانتظار الاستشاري'], ['approved', 'معتمد'], ['rejected', 'مرفوض'], ...(ed ? [['draft', 'مسودات']] : [])].map(([k, l]) => `<button type="button" data-qst="${k}" class="${F.st === k ? 'on' : ''}">${l}</button>`).join('')}</div></div><input id="qQ" type="search" placeholder="بحث بالبند أو الشركة" value="${esc(F.q)}"><button type="button" id="qAll">⇅ فتح / قفل الكل</button><select id="qPh"><option value="">كل المراحل</option>${P.phaseProg.filter(x => Q.some(q => qPhOf(q.item_id) === x.n)).map(x => `<option value="${x.n}"${String(x.n) === String(F.ph || '') ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select>${F.item ? `<button id="qXi">✕ ${esc(itemOf(F.item).code)}</button>` : ''}</div>
  ${items.length ? (() => { const ph = [...P.phaseProg, { n: null, name: 'بنود من غير مرحلة' }], cl = (F.closed ||= new Set());
    const auto = F.q || F.item || F.st || F.ph; return ph.map(x => { const L = items.filter(it => (it.phase_n ?? null) === x.n); if (!L.length) return ''; const QL = L.flatMap(it => byItem[it.id]), w = QL.filter(q => q.status === 'submitted').length, fixed = L.filter(it => QL.some(q => q.item_id === it.id && q.adopted)).length, groups = [...new Set(L.map(it => it.group_name || ''))];
      return `<details class="qph" data-qk="${x.n}"${(F.openPh ||= new Set()).has(String(x.n)) || (auto && !cl.has(String(x.n))) ? ' open' : ''}><summary><span class="num">${x.n ?? '–'}</span><div><b>${esc(x.name)}</b><div class="mut" style="font-size:13px">${L.length} بند · ${QL.length} عرض · ${fixed} بند سعره متثبت من عرض${w ? ` · <span class="st pend">${w} بانتظار الاستشاري</span>` : ''}</div></div></summary>
      ${groups.map(g => `${groups.length > 1 && g ? `<div class="qgrp">${esc(g)}</div>` : ''}${L.filter(it => (it.group_name || '') === g).map(card).join('')}`).join('')}</details>`; }).join(''); })() : `<p class="mut">${Q.length ? 'مفيش عروض بالفلتر ده.' : ed ? 'لسه مفيش عروض أسعار. دوس "+ عرض سعر جديد".' : 'لسه مفيش عروض أسعار معروضة.'}</p>`}`;
  const go = async msg => { if (msg) toast(msg); await loadProject(P.id); renderQuotes(); };
  $('#qNew') && ($('#qNew').onclick = () => { F.form = { item: F.item || '' }; renderQuotes(); });
  const f = $('#qF'); if (f) { $('#qX').onclick = () => { F.form = null; renderQuotes(); }; f.scrollIntoView({ block: 'start', behavior: 'smooth' });
    f.item.onchange = () => { F.form.item = f.item.value; const it = P.items.find(x => x.id === f.item.value); if (it && !f.qty.value) f.qty.value = +it.qty || ''; };
    f.onsubmit = async e => { e.preventDefault(); const g = n => f[n].value, it = P.items.find(x => x.id === g('item')); if (!it) return toast('اختار البند');
      const v = P.vendors.find(x => x.id === g('vendor')), sup = v ? v.name : g('supplier').trim(); if (!sup) return toast('اختار الشركة أو اكتب اسمها');
      const qty = +g('qty') || +it.qty || 1, price = +g('price'); if (!(price > 0)) return toast('اكتب السعر');
      const rec = { project_id: P.id, item_id: it.id, vendor_id: v ? v.id : null, supplier: sup, option_label: g('opt').trim() || null, unit_rate: g('mode') === 't' ? Math.round(price / qty * 100) / 100 : price, qty, vat_included: f.vat.checked, quote_date: g('date') || today(), valid_until: g('valid') || null, terms: g('terms').trim() || null, notes: g('notes').trim() || null };
      $('#qGo').disabled = true; const file = f.file.files[0];
      if (file) { const m = { kind: 'quote', title: 'عرض ' + sup + (rec.option_label ? ' – ' + rec.option_label : ''), doc_date: rec.quote_date, item_id: it.id, supplier: sup, amount: qVat(rec) * qty }; await uploadDocs([file], m); if (m.ids?.[0]) rec.doc_id = m.ids[0]; }
      const old = F.form.id && Q.find(x => x.id === F.form.id); if (!old || old.status === 'draft') rec.status = f.send?.checked ? 'submitted' : 'draft';
      const { data, error } = old ? await S.sb.from('quotes').update(rec).eq('id', old.id).select().single() : await S.sb.from('quotes').insert(rec).select().single();
      if (error) { $('#qGo').disabled = false; return toast(error.message); }
      if (f.adopt.checked && !f.adopt.disabled) { const { error: e2 } = await S.sb.rpc('adopt_quote', { p_id: data.id }); if (e2) toast(e2.message); }
      F.form = null; F.item = it.id; go(old ? 'اتحفظ التعديل' + (old.status !== 'draft' && old.status !== data.status ? ' ورجع للاستشاري يراجعه' : '') : 'اتسجل العرض' + (rec.status === 'submitted' ? ' واتبعت للاستشاري' : '')); }; }
  document.querySelectorAll('[data-qst]').forEach(b => b.onclick = () => { F.st = b.dataset.qst; renderQuotes(); });
  $('#qPh') && ($('#qPh').onchange = e => { F.ph = e.target.value; renderQuotes(); });
  document.querySelectorAll('details.qph').forEach(d => d.ontoggle = () => { const k = d.dataset.qk; d.open ? (F.closed.delete(k), F.openPh.add(k)) : (F.closed.add(k), F.openPh.delete(k)); });
  document.querySelectorAll('details.qit').forEach(d => d.ontoggle = () => { const k = d.dataset.ik; d.open ? F.openIt.add(k) : F.openIt.delete(k); });
  $('#qAll') && ($('#qAll').onclick = () => { const o = !document.querySelector('details.qph[open]'); document.querySelectorAll('details.qph').forEach(d => d.open = o); });
  $('#qQ').onchange = e => { F.q = e.target.value.trim(); renderQuotes(); }; $('#qXi') && ($('#qXi').onclick = () => { F.item = ''; renderQuotes(); });
  $('#main').onclick = async e => { const b = e.target.closest('button[data-qsend],button[data-qadopt],button[data-qok],button[data-qno],button[data-qback],button[data-qed],button[data-qdel],button[data-qadd]'); if (!b) return docClick(e);
    const k = Object.keys(b.dataset)[0], id = b.dataset[k], q = Q.find(x => x.id === id);
    if (k === 'qadd') { F.form = { item: id }; return renderQuotes(); }
    if (k === 'qed') { F.form = { id }; return renderQuotes(); }
    if (k === 'qsend') { const { error } = await S.sb.from('quotes').update({ status: 'submitted' }).eq('id', id); return error ? toast(error.message) : go('اتبعت للاستشاري'); }
    if (k === 'qadopt') { const it = itemOf(q.item_id); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `متأكد؟ ${nf(qVat(q), 0)} / ${it.unit || 'مقطوع'}`; return; } const { error } = await S.sb.rpc('adopt_quote', { p_id: id }); return error ? toast(error.message) : go('اتثبت سعر البند من العرض ده'); }
    if (k === 'qok') { const n = await askNote('اعتماد العرض – ملاحظة (اختياري)', 'مثلاً: مطابق للمواصفات', false); if (n === null) return; const { error } = await S.sb.rpc('review_quote', { p_id: id, p_status: 'approved', p_note: n || null }); return error ? toast(error.message) : go('اتعتمد العرض'); }
    if (k === 'qno') { const n = await askNote('سبب رفض العرض', 'مثلاً: المواصفات مش مطابقة / السعر أعلى من السوق'); if (!n) return; const { error } = await S.sb.rpc('review_quote', { p_id: id, p_status: 'rejected', p_note: n }); return error ? toast(error.message) : go('اترفض العرض'); }
    if (k === 'qback') { const { error } = await S.sb.rpc('review_quote', { p_id: id, p_status: 'submitted', p_note: null }); return error ? toast(error.message) : go('رجع للمراجعة'); }
    if (k === 'qdel') { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } if (q.adopted) return toast('ده السعر المثبت للبند – ثبّت عرض تاني الأول'); const { error } = await S.sb.from('quotes').delete().eq('id', id); return error ? toast(error.message) : go('اتحذف العرض'); }
  };
}

/* ---------------- staff & attendance (admin only) ---------------- */
const tmin = t => { if (!t) return null; const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); }, tfmt = m => m == null ? '–' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
function deriveAttendance(reports, staff) {
  const out = {}, put = (st, r, arr, how) => { const k = st.id + '|' + r.report_date, m = tmin(arr); if (m == null) return; if (!out[k] || m < out[k].m) out[k] = { staff_id: st.id, date: r.report_date, m, project_id: r.project_id, how, src: 'report' }; };
  const byWa = Object.fromEntries(staff.filter(x => x.wa_name).map(x => [x.wa_name, x]));
  reports.forEach(r => { const b = r.body || {}; if (!b.arrival) return;
    const txt = AR(b.wa?.text || ''), lines = txt.split('\n').map(l => l.replace(/\*/g, '').trim()), i = lines.findIndex(l => /وصول/.test(l)); let seg = '';
    if (i >= 0) { seg = lines[i].replace(/.*وصول/, '').replace(/[0-9]{1,2}[.:][0-9]{2}\s*(ص|صباح[اً]?)?/, ' '); const nx = lines[i + 1] || ''; if (nx && !/\d/.test(nx) && nx.length < 45 && /(^|\s)(م|ا|أ)[.\/]?\s/.test(nx)) seg += ' ' + nx; }
    const toks = [...seg.matchAll(/(?:^|\s)(?:م|ا|أ|مهندس|المهندس|استاذ|الاستاذ)\s*[.\/]?\s*([ء-ي]{3,}(?:\s+[ء-ي]{3,})?)/g)].map(x => x[1].trim());
    let hit = staff.filter(st => st.active && (st.aliases || []).some(a => toks.some(t => t === a || t.split(/\s+/)[0] === a || (a.includes(' ') && seg.includes(a)))));
    if (hit.length) hit.forEach(st => put(st, r, b.arrival, 'مذكور في سطر الوصول'));
    else if (b.wa?.from && byWa[b.wa.from]) put(byWa[b.wa.from], r, b.arrival, 'كاتب التقرير'); });
  return Object.values(out);
}
async function renderStaff() {
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const [st, at, lv, rp] = await Promise.all([S.sb.from('staff').select('*').order('sort'), S.sb.from('staff_attendance').select('*'), S.sb.from('staff_leaves').select('*').order('from_date', { ascending: false }), S.sb.from('daily_reports').select('id,project_id,report_date,body').gte('report_date', DS(TD(today()) - 200 * 864e5)).order('report_date')]);
  if (st.error) return $('#main').innerHTML = `<div class="note">${esc(st.error.message)}</div>`;
  S.staff = { list: st.data || [], manual: at.data || [], leaves: lv.data || [], reports: rp.data || [], tab: S.staff?.tab || 'eval', range: S.staff?.range || 60, open: S.staff?.open || null };
  drawStaff();
}
function staffRecords() {
  const T = S.staff, auto = deriveAttendance(T.reports, T.list), man = Object.fromEntries(T.manual.map(x => [x.staff_id + '|' + x.work_date, x]));
  const all = auto.filter(a => !man[a.staff_id + '|' + a.date]).concat(T.manual.map(x => ({ staff_id: x.staff_id, date: x.work_date, m: tmin(x.arrival), status: x.status, project_id: x.project_id, how: x.note || 'تسجيل يدوي', src: 'manual', id: x.id })));
  const have = new Set(all.map(r => r.staff_id + '|' + r.date));
  (T.leaves || []).filter(l => l.status === 'approved').forEach(l => { for (let d = l.from_date; d <= l.to_date; d = DS(TD(d) + 864e5)) if (!have.has(l.staff_id + '|' + d)) all.push({ staff_id: l.staff_id, date: d, m: null, status: l.kind === 'absent' ? 'absent' : l.kind === 'mission' ? 'mission' : 'leave', how: LVK[l.kind], src: 'leave' }); });
  return all;
}
const LVK = { annual: 'سنوية', casual: 'عارضة', sick: 'مرضي', unpaid: 'بدون أجر', absent: 'غياب', mission: 'مأمورية' }, LVS = { requested: ['pend', 'مطلوبة'], approved: ['appr', 'معتمدة'], rejected: ['ret', 'مرفوضة'] };
const workDaysBetween = (a, b) => { let n = 0; for (let d = a; d <= b; d = DS(TD(d) + 864e5)) if (new Date(d + 'T12:00:00Z').getUTCDay() !== 5) n++; return n; };
function leavesHtml() {
  const T = S.staff, yr = today().slice(0, 4), act = T.list.filter(x => x.active), Y = (T.leaves || []).filter(l => l.status === 'approved' && l.from_date.slice(0, 4) === yr);
  const used = (id, k) => Y.filter(l => l.staff_id === id && l.kind === k).reduce((s, l) => s + +l.days, 0), nm = id => T.list.find(x => x.id === id)?.full_name || '';
  const req = (T.leaves || []).filter(l => l.status === 'requested');
  return `${req.length ? `<div class="card shortbox"><b>طلبات مستنية اعتماد (${req.length})</b>${req.map(l => `<div class="srow">${esc(nm(l.staff_id))} – ${LVK[l.kind]} ${l.days} يوم (${fmtD(l.from_date)} – ${fmtD(l.to_date)}) <button type="button" class="xs p" data-lvst="approved|${l.id}">اعتماد</button> <button type="button" class="xs" data-lvst="rejected|${l.id}">رفض</button></div>`).join('')}</div>` : ''}
  <details class="card"${(T.leaves || []).length ? '' : ' open'}><summary><b>+ تسجيل إجازة / غياب</b></summary><form id="lvF" class="grid" style="margin-top:10px"><label>الاسم<select name="sid" required>${act.map(x => `<option value="${x.id}">${esc(x.full_name)}</option>`).join('')}</select></label><label>النوع<select name="kind">${Object.entries(LVK).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
    <label>من<input name="from" type="date" required value="${today()}"></label><label>إلى<input name="to" type="date" required value="${today()}"></label><label>عدد الأيام<input name="days" type="number" step="0.5" placeholder="تلقائي (من غير الجمع)"></label><label>الحالة<select name="st"><option value="approved">معتمدة</option><option value="requested">مطلوبة</option></select></label><label class="wide">ملاحظات<input name="notes"></label><div class="acts" style="margin:0"><button class="p">تسجيل</button></div></form></details>
  <h3>أرصدة ${yr}</h3><div class="scroll"><table class="stack"><thead><tr><th>الاسم</th><th class="n">سنوية (المستخدم / الرصيد)</th><th class="n">عارضة</th><th class="n">مرضي</th><th class="n">بدون أجر</th><th class="n">غياب</th><th class="n">مأمورية</th></tr></thead><tbody>${act.map(x => { const a = used(x.id, 'annual'), c = used(x.id, 'casual'), ab = used(x.id, 'absent');
    return `<tr><td data-l="الاسم"><b>${esc(x.full_name)}</b> <span class="mut" style="font-size:12px">${esc(x.title || '')}</span></td><td class="n" data-l="سنوية">${a} / <b style="color:${x.annual_leave - a < 0 ? 'var(--bad)' : 'var(--ok)'}">${x.annual_leave - a}</b></td><td class="n" data-l="عارضة">${c} / ${x.casual_leave - c}</td><td class="n" data-l="مرضي">${used(x.id, 'sick') || '–'}</td><td class="n" data-l="بدون أجر">${used(x.id, 'unpaid') || '–'}</td><td class="n" data-l="غياب" style="${ab ? 'color:var(--bad);font-weight:700' : ''}">${ab || '–'}</td><td class="n" data-l="مأمورية">${used(x.id, 'mission') || '–'}</td></tr>`; }).join('')}</tbody></table></div>
  <p class="mut" style="font-size:12px">الرصيد السنوي الافتراضي 21 يوم سنوية و6 عارضة – يتعدل لكل فرد من "الهيكل والبيانات". الإجازة المعتمدة بتظهر في تقييم المواعيد كإجازة ومش بتتحسب تأخير.</p>
  <h3>السجل</h3>${(T.leaves || []).length ? `<div class="vlist">${T.leaves.slice(0, 80).map(l => `<div class="vrow"><div style="flex:1"><b>${esc(nm(l.staff_id))}</b> – ${LVK[l.kind]} <span class="st ${LVS[l.status][0]}">${LVS[l.status][1]}</span><div class="mut" style="font-size:12px">${fmtD(l.from_date)}${l.to_date !== l.from_date ? ' – ' + fmtD(l.to_date) : ''} · ${l.days} يوم${l.notes ? ' · ' + esc(l.notes) : ''}</div></div><button type="button" class="danger xs" data-lvdel="${l.id}">✕</button></div>`).join('')}</div>` : '<p class="mut">مفيش إجازات مسجلة.</p>'}`;
}
function bindLeaves() {
  const f = $('#lvF'); if (f) f.onsubmit = async e => { e.preventDefault(); const g = n => f[n].value; if (g('to') < g('from')) return toast('تاريخ النهاية قبل البداية');
    const { error } = await S.sb.from('staff_leaves').insert({ staff_id: g('sid'), kind: g('kind'), from_date: g('from'), to_date: g('to'), days: g('days') ? +g('days') : workDaysBetween(g('from'), g('to')), status: g('st'), notes: g('notes').trim() || null }); if (error) return toast(error.message); toast('اتسجلت'); renderStaff(); };
  $('#main').querySelectorAll('[data-lvst]').forEach(b => b.onclick = async () => { const [st, id] = b.dataset.lvst.split('|'); const { error } = await S.sb.from('staff_leaves').update({ status: st }).eq('id', id); if (error) return toast(error.message); renderStaff(); });
  $('#main').querySelectorAll('[data-lvdel]').forEach(b => b.onclick = async () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('staff_leaves').delete().eq('id', b.dataset.lvdel); if (error) return toast(error.message); renderStaff(); });
}
function drawStaff() {
  const T = S.staff, from = DS(TD(today()) - T.range * 864e5), R = staffRecords().filter(r => r.date >= from), byS = {};
  R.forEach(r => (byS[r.staff_id] ||= []).push(r));
  const pj = id => S.projects.find(p => p.id === id)?.name || '—';
  const ev = T.list.filter(x => x.active).map(x => { const L = (byS[x.id] || []).filter(r => (r.status || 'present') === 'present' && r.m != null), lim = tmin(x.shift_start) + x.grace_min, start = tmin(x.shift_start);
    const late = L.filter(r => r.m > lim), on = L.length - late.length;
    return { x, L, days: L.length, on, late: late.length, pct: L.length ? on / L.length : null, avg: L.length ? L.reduce((s, r) => s + r.m, 0) / L.length : null, avgLate: late.length ? late.reduce((s, r) => s + (r.m - start), 0) / late.length : null, other: (byS[x.id] || []).filter(r => r.status && r.status !== 'present').length }; });
  const scored = ev.filter(e => e.days >= 3), team = scored.length ? scored.reduce((s, e) => s + e.on, 0) / scored.reduce((s, e) => s + e.days, 0) : null;
  const best = [...scored].sort((a, b) => b.pct - a.pct || a.avg - b.avg)[0], worst = [...scored].sort((a, b) => a.pct - b.pct || b.avg - a.avg)[0];
  const days30 = Array.from({ length: 30 }, (_, k) => DS(TD(today()) - (29 - k) * 864e5));
  const strip = e => { const m = Object.fromEntries((byS[e.x.id] || []).map(r => [r.date, r])), lim = tmin(e.x.shift_start) + e.x.grace_min;
    return `<div class="dstrip">${days30.map(d => { const r = m[d]; const c = !r ? 'no' : r.status && r.status !== 'present' ? 'lv' : r.m <= lim ? 'ok' : r.m <= lim + 30 ? 'lt' : 'vl'; return `<i class="${c}" title="${d}${r ? ' · ' + (r.status && r.status !== 'present' ? ({ absent: 'غياب', leave: 'إجازة', mission: 'مأمورية' })[r.status] : tfmt(r.m)) : ''}"></i>`; }).join('')}</div>`; };
  const sc = p => p == null ? '<span class="mut">–</span>' : `<b style="color:${p >= .85 ? 'var(--ok)' : p >= .6 ? 'var(--warn)' : 'var(--bad)'}">${Math.round(p * 100)}%</b>`;
  const evalHtml = `<div class="kp" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><div class="k"><b>${ev.length}</b><span>فرد نشط</span></div><div class="k"><b>${team == null ? '–' : Math.round(team * 100) + '%'}</b><span>الالتزام بالمواعيد للفريق</span></div><div class="k"><b>${best ? esc(best.x.full_name) : '–'}</b><span>الأكثر انضباطاً${best ? ' · ' + Math.round(best.pct * 100) + '%' : ''}</span></div><div class="k"><b>${worst && worst !== best ? esc(worst.x.full_name) : '–'}</b><span>محتاج متابعة${worst && worst !== best ? ' · ' + Math.round(worst.pct * 100) + '%' : ''}</span></div></div>
  <div class="scroll" style="margin-top:14px"><table class="stack sev"><thead><tr><th>الاسم</th><th>المشروع</th><th class="n">أيام مسجلة</th><th class="n">في الميعاد</th><th class="n">متوسط الوصول</th><th class="n">مرات التأخير</th><th class="n">متوسط التأخير</th><th>آخر 30 يوم</th></tr></thead><tbody>${ev.sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1)).map(e => `<tr class="pick" data-sid="${e.x.id}"><td data-l="الاسم"><b>${esc(e.x.full_name)}</b><div class="mut" style="font-size:12px">${esc(e.x.title || '')} · بداية ${String(e.x.shift_start).slice(0, 5)}</div></td><td data-l="المشروع">${esc(pj(e.x.project_id))}</td><td class="n" data-l="أيام">${e.days}${e.other ? ` <span class="mut">+${e.other}</span>` : ''}</td><td class="n" data-l="في الميعاد">${sc(e.pct)}</td><td class="n" data-l="متوسط الوصول">${tfmt(e.avg)}</td><td class="n" data-l="تأخير">${e.late}</td><td class="n" data-l="متوسط التأخير">${e.avgLate == null ? '–' : Math.round(e.avgLate) + ' د'}</td><td data-l="آخر 30 يوم">${strip(e)}</td></tr>${T.open === e.x.id ? `<tr class="sdet"><td colspan="8">${staffDetail(e, byS[e.x.id] || [])}</td></tr>` : ''}`).join('')}</tbody></table></div>
  <div class="leg"><span><i style="background:var(--ok)"></i>في الميعاد</span><span><i style="background:var(--warn)"></i>تأخير لحد 30 دقيقة</span><span><i style="background:var(--bad)"></i>تأخير أكتر</span><span><i style="background:#5b8def"></i>إجازة/غياب/مأمورية</span><span><i style="background:var(--conc)"></i>مفيش تسجيل</span></div>
  <p class="mut">مواعيد الوصول بتتسحب لوحدها من التقارير اليومية: اللي اسمه مذكور في سطر "الوصول"، ولو مفيش أسماء بتتحسب لكاتب التقرير. ايام الجمعة اللي مفيهاش تسجيل مش بتتحسب غياب. تقدر تصحح أو تضيف أي يوم يدوي من تفاصيل الشخص.</p>`;
  const opts = (sel, list, empty = '—') => `<option value="">${empty}</option>` + list.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`).join('');
  const tree = (pid, lvl = 0) => T.list.filter(x => (x.manager_id || null) === pid && x.active).map(x => `<div class="onode" style="--l:${lvl}"><div class="ocard"><b>${esc(x.full_name)}</b><span>${esc(x.title || '')}${x.project_id ? ' · ' + esc(pj(x.project_id)) : ''}</span></div>${tree(x.id, lvl + 1)}</div>`).join('');
  const structHtml = `<div class="otree">${tree(null) || '<p class="mut">مفيش أفراد.</p>'}</div>
  <h3>بيانات الأفراد</h3><p class="mut">"الأسماء في التقارير" = الطريقة اللي الاسم بيتكتب بيها في سطر الوصول (مثلاً: محمود، طارق). "اسم الواتساب" = اسمه في الجروب عشان التقارير اللي هو كاتبها.</p>
  <div class="scroll"><table class="stack sedt"><thead><tr><th>الاسم</th><th>الوظيفة</th><th>القسم</th><th>المشروع</th><th>المدير المباشر</th><th>الأسماء في التقارير</th><th>اسم الواتساب</th><th>بداية الدوام</th><th>سماح (د)</th><th>سنوية</th><th>عارضة</th><th>نشط</th><th></th></tr></thead><tbody>${T.list.map(x => `<tr data-sid="${x.id}"><td data-l="الاسم"><input data-k="full_name" value="${esc(x.full_name)}"></td><td data-l="الوظيفة"><input data-k="title" value="${esc(x.title || '')}"></td><td data-l="القسم"><input data-k="department" value="${esc(x.department || '')}" list="deptL"></td><td data-l="المشروع"><select data-k="project_id">${opts(x.project_id, S.projects.map(p => [p.id, p.name]), 'الشركة')}</select></td><td data-l="المدير"><select data-k="manager_id">${opts(x.manager_id, T.list.filter(y => y.id !== x.id).map(y => [y.id, y.full_name]))}</select></td><td data-l="أسماء التقارير"><input data-k="aliases" value="${esc((x.aliases || []).join('، '))}"></td><td data-l="واتساب"><input data-k="wa_name" value="${esc(x.wa_name || '')}" dir="ltr"></td><td data-l="بداية الدوام"><input data-k="shift_start" type="time" value="${String(x.shift_start).slice(0, 5)}"></td><td data-l="سماح"><input data-k="grace_min" type="number" min="0" value="${x.grace_min}" style="width:70px"></td><td data-l="سنوية"><input data-k="annual_leave" type="number" value="${x.annual_leave ?? 21}" style="width:60px"></td><td data-l="عارضة"><input data-k="casual_leave" type="number" value="${x.casual_leave ?? 6}" style="width:60px"></td><td data-l="نشط"><input data-k="active" type="checkbox"${x.active ? ' checked' : ''} style="width:auto;min-height:0"></td><td class="qa"><button type="button" class="danger xs" data-stdel="${x.id}">حذف</button></td></tr>`).join('')}</tbody></table></div>
  <datalist id="deptL">${[...new Set(T.list.map(x => x.department).filter(Boolean)).add('الإدارة').add('التنفيذ').add('المكتب الفني').add('الماليات')].map(d => `<option value="${esc(d)}">`).join('')}</datalist>
  <div class="acts"><button class="p" id="stSave">حفظ التعديلات</button><button id="stAdd">+ فرد جديد</button></div>`;
  $('#main').innerHTML = `<h2>فريق العمل</h2><p class="mut">🔒 الصفحة دي بتظهر لمدير النظام بس، ومحدش تاني يقدر يشوفها أو يقرا بياناتها.</p>
  <div class="filters"><div class="seg" style="flex:0 0 auto"><button type="button" data-tab="eval" class="${T.tab === 'eval' ? 'on' : ''}">تقييم المواعيد</button><button type="button" data-tab="leaves" class="${T.tab === 'leaves' ? 'on' : ''}">الإجازات والغياب</button><button type="button" data-tab="struct" class="${T.tab === 'struct' ? 'on' : ''}">الهيكل والبيانات</button></div>${T.tab === 'eval' ? `<select id="stR" style="max-width:200px">${[[30, 'آخر 30 يوم'], [60, 'آخر 60 يوم'], [90, 'آخر 90 يوم'], [180, 'آخر 6 شهور']].map(([v, l]) => `<option value="${v}"${v === T.range ? ' selected' : ''}>${l}</option>`).join('')}</select>` : ''}</div>
  ${T.tab === 'eval' ? evalHtml : T.tab === 'leaves' ? leavesHtml() : structHtml}`;
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { T.tab = b.dataset.tab; drawStaff(); });
  $('#stR') && ($('#stR').onchange = e => { T.range = +e.target.value; drawStaff(); });
  if (T.tab === 'leaves') return bindLeaves();
  if (T.tab === 'eval') {
    $('#main').querySelector('.sev').onclick = e => { const tr = e.target.closest('tr.pick'); if (tr && !e.target.closest('.sdet')) { T.open = T.open === tr.dataset.sid ? null : tr.dataset.sid; drawStaff(); } };
    const f = $('#manF'); if (f) f.onsubmit = async ev => { ev.preventDefault(); const d = new FormData(f), row = { staff_id: T.open, work_date: d.get('date'), status: d.get('status'), arrival: d.get('status') === 'present' ? d.get('arrival') || null : null, note: d.get('note') || null };
      const { error } = await S.sb.from('staff_attendance').upsert(row, { onConflict: 'staff_id,work_date' }); if (error) return toast(error.message); toast('اتسجل'); renderStaff(); };
    $('#main').querySelectorAll('[data-delman]').forEach(b => b.onclick = async () => { const { error } = await S.sb.from('staff_attendance').delete().eq('id', b.dataset.delman); if (error) return toast(error.message); toast('اتمسح التسجيل اليدوي'); renderStaff(); });
  } else {
    $('#main').querySelectorAll('[data-stdel]').forEach(b => b.onclick = async () => { const id = b.dataset.stdel, x = T.list.find(y => y.id === id);
      const { count } = await S.sb.from('person_txns').select('id', { count: 'exact', head: true }).eq('staff_id', id); if (count) return toast(`${x.full_name} ليه ${count} حركة مالية في حسابات الأفراد – شيل علامة "نشط" بدل الحذف عشان الحساب مايضيعش`);
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; toast(`حذف ${x.full_name} هيمسح معاه سجل الحضور والإجازات بتاعه. دوس "متأكد؟" للتأكيد`); return; }
      const { error } = await S.sb.from('staff').delete().eq('id', id); if (error) return toast(error.message); toast('اتحذف ' + x.full_name); renderStaff(); });
    $('#stAdd').onclick = async () => { const { error } = await S.sb.from('staff').insert({ full_name: 'فرد جديد', sort: Math.max(0, ...T.list.map(x => x.sort)) + 1 }); if (error) return toast(error.message); renderStaff(); };
    $('#stSave').onclick = async () => { const rows = [...document.querySelectorAll('.sedt tr[data-sid]')].map(tr => { const g = k => tr.querySelector(`[data-k=${k}]`);
        return { id: tr.dataset.sid, full_name: g('full_name').value.trim() || 'بدون اسم', title: g('title').value.trim() || null, department: g('department').value.trim() || null, project_id: g('project_id').value || null, manager_id: g('manager_id').value || null, aliases: g('aliases').value.split(/[،,]/).map(x => x.trim()).filter(Boolean), wa_name: g('wa_name').value.trim() || null, shift_start: g('shift_start').value || '08:00', grace_min: +g('grace_min').value || 0, annual_leave: +g('annual_leave').value || 0, casual_leave: +g('casual_leave').value || 0, active: g('active').checked }; });
      const { error } = await S.sb.from('staff').upsert(rows); if (error) return toast('مقدرتش أحفظ: ' + error.message); toast('اتحفظ الهيكل'); renderStaff(); };
  }
}
function staffDetail(e, recs) {
  const L = [...recs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40), lim = tmin(e.x.shift_start) + e.x.grace_min, pj = id => S.projects.find(p => p.id === id)?.name || '';
  return `<div class="sdbox"><form id="manF" class="grid"><label>اليوم<input type="date" name="date" value="${today()}" required></label><label>الحالة<select name="status"><option value="present">حضور</option><option value="absent">غياب</option><option value="leave">إجازة</option><option value="mission">مأمورية</option></select></label><label>موعد الوصول<input type="time" name="arrival"></label><label>ملاحظة<input name="note"></label><div class="acts" style="margin:0;align-self:end"><button class="p">تسجيل / تصحيح يوم</button></div></form>
  <div class="scroll" style="margin-top:10px;max-height:320px;overflow:auto"><table><thead><tr><th>اليوم</th><th>المشروع</th><th class="n">الوصول</th><th>المصدر</th><th></th></tr></thead><tbody>${L.map(r => `<tr><td>${r.date}</td><td>${esc(pj(r.project_id))}</td><td class="n" style="color:${r.status && r.status !== 'present' ? 'inherit' : r.m > lim ? 'var(--bad)' : 'var(--ok)'}">${r.status && r.status !== 'present' ? ({ absent: 'غياب', leave: 'إجازة', mission: 'مأمورية' })[r.status] : tfmt(r.m)}</td><td class="mut">${esc(r.how)}</td><td>${r.src === 'manual' ? `<button type="button" data-delman="${r.id}" style="min-height:30px;padding:0 10px;font-size:12px">مسح</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="5" class="mut">مفيش تسجيلات في الفترة دي.</td></tr>'}</tbody></table></div></div>`;
}

/* ---------------- admin: members ---------------- */
async function adminFn(body) { const { data, error } = await S.sb.functions.invoke('admin-users', { body }); if (error) { let m = error.message; try { m = (await error.context.json()).error || m; } catch {} return { error: m }; } return data || {}; }
const ORG = { resan: 'فريق ريسان', consultant: 'الاستشاري', owner: 'المالك', subcontractor: 'مقاول باطن', other: 'جهة أخرى' };
const MODS = { construction: { name: 'Construction – المقاولات', note: 'الدور بيتحدد لكل مشروع' }, ops: { name: 'إدارة التشغيل – المولات', pos: { manager: 'مدير التشغيل (صلاحية كاملة)', accountant: 'محاسب / تحصيل', viewer: 'متابعة فقط (قراءة)' } }, study: { name: 'دراسة المشروعات – دراسات الجدوى', pos: { editor: 'إعداد الدراسات (إضافة وتعديل)', viewer: 'اطلاع على الدراسات فقط' } }, sales: { name: 'المبيعات – الإنفنتوري والعملاء والحجز', pos: { manager: 'مدير المبيعات (صلاحية كاملة)', agent: 'مندوب مبيعات (عملاؤه وحجوزاته بس)', finance: 'ماليات / تحصيل', owner: 'المالك (اعتماد الأسعار ومتابعة)' } } };
const ORGROLES = { resan: ['site', 'exec', 'tech', 'finance', 'management', 'store'], consultant: ['consultant'], owner: ['owner'], subcontractor: ['site'], other: Object.keys(ROLE) };
function userModsForm(u, mem, um) {
  const org = u.org || 'resan', hasC = S.projects.some(p => mem[u.id + '|' + p.id]) || !u.id, opsPos = um[u.id] || (u.ops ? 'manager' : ''), stPos = (S.umStudy || {})[u.id] || '', saPos = (S.umSales || {})[u.id] || '';
  return `<label class="wide">الجهة<select name="org">${Object.entries(ORG).map(([k, l]) => `<option value="${k}"${org === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <div class="wide modbox"><label class="modh"><input type="checkbox" name="m_c"${hasC ? ' checked' : ''}> <b>1. ${MODS.construction.name}</b></label><div class="modb" data-mb="c">${S.projects.map(p => `<label>${esc(p.name)}<select name="r_${p.id}" data-rs><option value="">— ملوش دخول —</option>${Object.entries(ROLE).map(([k, l]) => `<option value="${k}"${mem[u.id + '|' + p.id] === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`).join('')}<p class="mut" style="margin:0;font-size:12px">${MODS.construction.note}</p></div></div>
  <div class="wide modbox"><label class="modh"><input type="checkbox" name="m_o"${opsPos ? ' checked' : ''}> <b>2. ${MODS.ops.name}</b></label><div class="modb" data-mb="o"><label>الوظيفة<select name="opos">${Object.entries(MODS.ops.pos).map(([k, l]) => `<option value="${k}"${opsPos === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
  <div class="wide modbox"><label class="modh"><input type="checkbox" name="m_s"${stPos ? ' checked' : ''}> <b>3. ${MODS.study.name}</b></label><div class="modb" data-mb="s"><label>الصلاحية<select name="spos">${Object.entries(MODS.study.pos).map(([k, l]) => `<option value="${k}"${stPos === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
  <div class="wide modbox"><label class="modh"><input type="checkbox" name="m_sa"${saPos ? ' checked' : ''}> <b>4. ${MODS.sales.name}</b></label><div class="modb" data-mb="sa"><label>الوظيفة<select name="sapos">${Object.entries(MODS.sales.pos).map(([k, l]) => `<option value="${k}"${saPos === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div></div>`;
}
function bindModsForm(f) {
  const sync = () => { f.querySelector('[data-mb=c]').hidden = !f.m_c.checked; f.querySelector('[data-mb=o]').hidden = !f.m_o.checked; f.querySelector('[data-mb=s]').hidden = !f.m_s.checked; f.querySelector('[data-mb=sa]').hidden = !f.m_sa.checked;
    const allowed = ORGROLES[f.org.value] || Object.keys(ROLE); f.querySelectorAll('[data-rs] option[value]').forEach(o => { if (o.value) o.hidden = !allowed.includes(o.value); }); };
  f.m_c.onchange = f.m_o.onchange = f.m_s.onchange = f.m_sa.onchange = sync; f.org.onchange = () => { const al = ORGROLES[f.org.value]; f.querySelectorAll('[data-rs]').forEach(s => { if (s.value && !al.includes(s.value)) s.value = ''; if (!s.value && al.length === 1 && f.m_c.checked) s.value = al[0]; }); sync(); }; sync();
}
const readMods = f => ({ org: f.org.value, roles: f.m_c.checked ? S.projects.map(p => ({ project_id: p.id, role: f['r_' + p.id].value })).filter(r => r.role) : [], ops: f.m_o.checked ? f.opos.value : null, study: f.m_s.checked ? f.spos.value : null, sales: f.m_sa.checked ? f.sapos.value : null });
function newUser(ctx) {
  const gen = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const d = document.createElement('dialog'); d.className = 'adlg';
  d.innerHTML = `<form><div class="dh"><h3 style="margin:0">مستخدم جديد</h3><button type="button" class="dx">✕</button></div><div class="grid">
    <label class="wide">الاسم<input name="n" required></label><label class="wide">الإيميل (اسم الدخول)<input name="e" type="email" dir="ltr" required></label>
    <label class="wide">كلمة السر<div style="display:flex;gap:6px"><input name="p" dir="ltr" required minlength="8" value="${gen()}" style="flex:1"><button type="button" id="pg" class="xs">توليد</button></div></label>
    ${userModsForm({}, ctx.mem, ctx.um)}</div><p class="mut" style="font-size:12px">اختار الأقسام اللي هيدخل عليها، وبعدين وظيفته في كل قسم. لو له قسم واحد بيفتح عليه على طول، ولو أكتر بتظهر له الشاشة الرئيسية بالأقسام بتاعته بس.</p><div class="acts"><button class="p">إنشاء المستخدم</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form'), close = () => { d.close(); d.remove(); }; bindModsForm(f);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.dx')) close(); if (e.target.id === 'pg') f.p.value = gen(); });
  f.onsubmit = async e => { e.preventDefault(); const m = readMods(f); if (!m.roles.length && !m.ops && !m.study && !m.sales) return toast('اختار قسم ووظيفة واحدة على الأقل'); const b = f.querySelector('button.p'); b.disabled = true;
    const r = await adminFn({ action: 'create', full_name: f.n.value.trim(), email: f.e.value.trim(), password: f.p.value, org: m.org, roles: m.roles, modules: [m.ops && { module: 'ops', position: m.ops }, m.study && { module: 'study', position: m.study }, m.sales && { module: 'sales', position: m.sales }].filter(Boolean) });
    if (r.error) { b.disabled = false; return toast(r.error); }
    const msg = `رابط النظام: ${location.origin}\nالإيميل: ${f.e.value.trim()}\nكلمة السر: ${f.p.value}`;
    f.innerHTML = `<div class="dh"><h3 style="margin:0">✓ اتعمل المستخدم</h3><button type="button" class="dx">✕</button></div><p>ابعت له البيانات دي:</p><pre class="cred" dir="auto">${esc(msg)}</pre><div class="acts"><button type="button" class="p" id="cp">نسخ</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">إرسال واتساب</a></div>`;
    d.querySelector('#cp').onclick = () => navigator.clipboard?.writeText(msg).then(() => toast('اتنسخ'));
    d.addEventListener('close', () => renderAdmin(), { once: true }); };
}
function editUser(u, ctx) {
  const d = document.createElement('dialog'); d.className = 'adlg';
  d.innerHTML = `<form><div class="dh"><div><h3 style="margin:0">${esc(u.full_name || u.email)}</h3><div class="mut" style="font-size:12px" dir="ltr">${esc(u.email || '')}</div></div><button type="button" class="dx">✕</button></div><div class="grid"><label class="wide">الاسم<input name="n" value="${esc(u.full_name || '')}"></label>${userModsForm(u, ctx.mem, ctx.um)}</div>
    <div class="acts"><button class="p">حفظ</button><button type="button" id="pw">تغيير كلمة السر</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form'), close = () => { d.close(); d.remove(); }; bindModsForm(f);
  d.addEventListener('click', async e => { if (e.target === d || e.target.closest('.dx')) close();
    if (e.target.id === 'pw') { const v = prompt('كلمة السر الجديدة (8 حروف على الأقل)'); if (v) toast((await adminFn({ action: 'password', user_id: u.id, password: v })).error || 'اتغيرت كلمة السر'); } });
  f.onsubmit = async e => { e.preventDefault(); const m = readMods(f), b = f.querySelector('button.p'); b.disabled = true; const errs = [];
    const r1 = await S.sb.rpc('admin_set_profile', { p_user: u.id, p_name: f.n.value.trim() || u.full_name, p_org: m.org || null, p_ops: false }); if (r1.error) errs.push(r1.error.message);
    for (const p of S.projects) { const role = m.roles.find(x => x.project_id === p.id)?.role, old = ctx.mem[u.id + '|' + p.id]; if (role === old) continue;
      const r = role ? await S.sb.from('project_members').upsert({ user_id: u.id, project_id: p.id, role }) : await S.sb.from('project_members').delete().eq('user_id', u.id).eq('project_id', p.id); if (r.error) errs.push(r.error.message); }
    const r2 = m.ops ? await S.sb.from('user_modules').upsert({ user_id: u.id, module: 'ops', position: m.ops }) : await S.sb.from('user_modules').delete().eq('user_id', u.id).eq('module', 'ops'); if (r2.error) errs.push(r2.error.message);
    const r3 = m.study ? await S.sb.from('user_modules').upsert({ user_id: u.id, module: 'study', position: m.study }) : await S.sb.from('user_modules').delete().eq('user_id', u.id).eq('module', 'study'); if (r3.error) errs.push(r3.error.message);
    const r4 = m.sales ? await S.sb.from('user_modules').upsert({ user_id: u.id, module: 'sales', position: m.sales }) : await S.sb.from('user_modules').delete().eq('user_id', u.id).eq('module', 'sales'); if (r4.error) errs.push(r4.error.message);
    if (errs.length) { b.disabled = false; return toast('مقدرتش أحفظ: ' + errs[0]); } toast('اتحفظ'); close(); renderAdmin(); };
}
async function renderAdmin() {
  const [{ data: users }, { data: mem }, { data: ums }] = await Promise.all([S.sb.from('profiles').select('*').order('email'), S.sb.from('project_members').select('*'), S.sb.from('user_modules').select('*')]);
  const M = {}; (mem || []).forEach(m => M[m.user_id + '|' + m.project_id] = m.role); const UM = {}; (ums || []).filter(x => x.module === 'ops').forEach(x => UM[x.user_id] = x.position); S.umStudy = {}; (ums || []).filter(x => x.module === 'study').forEach(x => S.umStudy[x.user_id] = x.position); S.umSales = {}; (ums || []).filter(x => x.module === 'sales').forEach(x => S.umSales[x.user_id] = x.position);
  const ctx = { mem: M, um: UM }, U = users || [];
  const chips = u => { const c = S.projects.filter(p => M[u.id + '|' + p.id]).map(p => `<span class="mchip c">🏗 ${esc(p.name)}: ${ROLE[M[u.id + '|' + p.id]]}</span>`), o = UM[u.id] || (u.ops ? 'manager' : '');
    return u.is_admin ? '<span class="mchip a">مدير النظام – كل الأقسام</span>' : (c.join('') + (o ? `<span class="mchip o">🏬 ${MODS.ops.pos[o].split(' (')[0]}</span>` : '') + (S.umStudy[u.id] ? `<span class="mchip s">📊 دراسة المشروعات${S.umStudy[u.id] === 'viewer' ? ' (اطلاع)' : ''}</span>` : '') + (S.umSales[u.id] ? `<span class="mchip s">🏷 ${MODS.sales.pos[S.umSales[u.id]].split(' (')[0]}</span>` : '')) || '<span class="mut">ملوش أقسام</span>'; };
  const groups = Object.keys(ORG).map(k => [k, U.filter(u => (u.org || 'resan') === k)]).filter(([, L]) => L.length);
  $('#main').innerHTML = `<div class="sthead"><h2 style="margin:0">المستخدمين والصلاحيات</h2><button id="uNew" class="p">+ مستخدم جديد</button></div>
  <p class="mut">كل مستخدم: الجهة اللي تبعها (فريق ريسان، الاستشاري، المالك…)، وبعدين الأقسام اللي يدخل عليها، ووظيفته في كل قسم. اضغط على أي مستخدم لتعديله.</p>
  ${groups.map(([k, L]) => `<h3>${ORG[k]} <span class="mut" style="font-size:14px">(${L.length})</span></h3><div class="vlist">${L.map(u => `<button type="button" class="vrow urow" data-ue="${u.id}"><div style="flex:1;min-width:0;text-align:right"><b>${esc(u.full_name || '')}</b> <span class="mut" style="font-size:12px" dir="ltr">${esc(u.email || '')}</span><div class="mchips">${chips(u)}</div></div><span class="mut">تعديل ›</span></button>`).join('')}</div>`).join('')}`;
  $('#uNew').onclick = () => newUser(ctx);
  $('#main').onclick = e => { const b = e.target.closest('[data-ue]'); if (!b) return; const u = U.find(x => x.id === b.dataset.ue); if (u.is_admin && u.id !== S.user.id) return toast('ده مدير النظام وله كل الصلاحيات'); if (u.is_admin) return toast('حسابك مدير النظام – كل الأقسام'); editUser(u, ctx); };
}

/* ---------------- BOQ & cost ---------------- */
const lacks = r => !(+r.qty > 0) || !(r.rate > 0) || !!r.reprice;
// حالة تسعير البند: متسعّر / ناقص التوريد / ناقص التركيب / ناقص الاتنين
const priceState = r => { if (!(r.rate > 0)) return r.scope === 'labor' ? 'labor' : r.scope === 'supply' ? 'supply' : 'both'; return r.price_need || (r.reprice ? 'supply' : 'ok'); };
const PSTATE = { ok: ['✓ متسعّر', 'var(--ok)'], supply: ['ناقص سعر التوريد', 'var(--bad)'], labor: ['ناقص سعر التركيب', 'var(--bad)'], both: ['ناقص سعر التوريد والتركيب', 'var(--bad)'] };
// السعر الاسترشادي من السوق صالح شهر بس من تاريخ تحديثه
const guideOld = r => r.rdate && (Date.now() - new Date(r.rdate).getTime()) > 31 * 864e5;
const guideLbl = r => guideOld(r) ? '<span class="gold">💡 استرشادي قديم – محتاج تحديث</span>' : '<span class="gnew">💡 سعر استرشادي من السوق</span>';
const priceTag = r => { if (r.rsrc === 'web' && r.rate > 0 && !r.price_need) return ` <a href="#" class="tag guidetag" data-pn="${esc(r.id)}" title="سعر استرشادي من السوق (توريد وتركيب + هامش أمان) – مش عرض سعر معتمد. صالح شهر من ${r.rdate ? r.rdate.slice(0, 10) : ''}">${guideOld(r) ? '💡 استرشادي قديم' : '💡 سعر استرشادي'}</a>`; const k = priceState(r), [t, c] = PSTATE[k]; return ` <a href="#" class="tag" data-pn="${esc(r.id)}" style="color:${c}" title="حالة التسعير – اضغط للتعديل">${t}</a>`; };
const SCOPE = { full: 'توريد ومصنعيات', labor: 'مصنعيات فقط', supply: 'توريد فقط' };
const updVal = r => r.rate > 0 ? (+r.qty > 0 ? +r.qty * r.rate : r.rate) : 0;
// المحدّث للمرحلة: اللي اتنفذ = تكلفته الفعلية، واللي لسه = سعره المحدّث على الجزء الباقي
const phDone = ns => ns.every(n => (+(S.P.phaseProg.find(x => x.n === n) || {}).pct || 0) >= 0.995);
const updPh = (L, a, ns) => { const rest = L.reduce((s, r) => s + updVal(r) * (1 - Math.min(Math.max(+r.pct || 0, 0), 1)), 0), full = L.reduce((s, r) => s + updVal(r), 0);
  if (!(a > 0)) return { u: full, ui: full, rest: full, done: false };
  const done = phDone(ns); return { u: done ? a : a + rest, ui: full, rest: done ? 0 : rest, done }; };
function boqSummary() {
  const P = S.P, rows = S.bq.b ? P.items.filter(r => r.building === S.bq.b) : P.items, upd = rows.reduce((s, r) => s + updVal(r), 0), pr = rows.filter(r => r.rate > 0).length;
  const CL = S.bq.b ? [] : P.contract || [], ctot = CL.reduce((s, l) => s + +l.value, 0);
  // comparison groups: contract sections can span several system phases → merge overlapping phase sets
  const grp = P.phaseProg.map(x => ({ ns: [x.n], c: 0 }));
  CL.forEach(l => { const ns = (l.phase_ns || []).map(Number); if (!ns.length) return; const hit = grp.filter(g => g.ns.some(n => ns.includes(n))); const m = { ns: [...new Set([...ns, ...hit.flatMap(g => g.ns)])].sort((a, b) => a - b), c: hit.reduce((s, g) => s + g.c, 0) + +l.value };
    hit.forEach(g => grp.splice(grp.indexOf(g), 1)); grp.push(m); });
  grp.sort((a, b) => a.ns[0] - b.ns[0]);
  const LG = S.bq.b ? [] : P.ledger || [], hasA = LG.length > 0, atot = LG.reduce((s, x) => s + x.expense, 0), unph = LG.filter(x => x.phase_n == null).reduce((s, x) => s + x.expense, 0), rtot = LG.reduce((s, x) => s + x.revenue, 0);
  const G = grp.map(g => { const L = rows.filter(r => g.ns.includes(r.phase_n)), a = LG.filter(x => g.ns.includes(x.phase_n)).reduce((s, x) => s + x.expense, 0), U = updPh(L, a, g.ns); return { ...g, name: g.ns.map(n => n + '. ' + (P.phaseProg.find(x => x.n === n)?.name || '')).join(' + '), L, ui: U.ui, a, u: U.u, byA: a > 0, done: U.done, rest: U.rest, pr: L.filter(r => r.rate > 0).length }; });
  const PB = n => +(P.phases || []).find(x => x.n === n)?.budget_rev || 0, PS = ns => [...new Set(ns.map(n => (P.phases || []).find(x => x.n === n)?.budget_rev_src).filter(Boolean))].join(' · ');
  G.forEach(g => { g.bg = S.bq.b ? 0 : g.ns.reduce((s, n) => s + PB(n), 0); g.bsrc = PS(g.ns); });
  const btot = G.reduce((s, g) => s + g.bg, 0), hasB = btot > 0;
  const updT = G.reduce((s, g) => s + g.u, 0), byAn = G.filter(g => g.byA).length;
  const dv = (a, c) => c ? `<span dir="ltr" style="unicode-bidi:isolate;color:${a > c ? 'var(--bad)' : 'var(--ok)'}">${a > c ? '+' : ''}${nf(a - c, 0)}<small> (${a > c ? '+' : ''}${Math.round((a - c) / c * 100)}%)</small></span>` : '–';
  const hasC = CL.length > 0, ci = rows.reduce((s2, r) => s2 + r.camt, 0), nz = rows.filter(r => !(r.camt > 0)).length;
  $('#bqSum').innerHTML = `<div class="kp" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
  ${hasC ? `<div class="k lyr c1"><i>1</i><b>${money(ctot)}</b><span>التسعير التعاقدي (قيمة العقد) · على مستوى المراحل بس</span></div>` : ''}
  ${hasB ? `<div class="k lyr cb"><i>★</i><b>${money(btot)}</b><span>الميزانية التقديرية المحدّثة${hasC ? ` · ${btot >= ctot ? '+' : ''}${Math.round((btot - ctot) / ctot * 100)}% عن العقد (العقد زي ما هو)` : ''}</span></div>` : ''}
  <div class="k lyr c2"><i>2</i><b>${money(updT)}</b><span>التسعير المحدّث${hasC ? ` · ${updT >= ctot ? '+' : ''}${Math.round((updT - ctot) / ctot * 100)}% عن العقد` : ''} · ${pr} من ${rows.length} بند متسعّر والباقي صفر${byAn ? ` · ${byAn} مرحلة محسوبة بالفعلي` : ''}</span></div>
  ${hasA ? `<div class="k lyr c3"><i>3</i><b>${money(atot)}</b><span>التكلفة الفعلية من الحسابات${hasC ? ` · ${Math.round(atot / ctot * 100)}% من العقد` : ''}${rtot ? ` · المحصّل ${money(rtot)}` : ''}</span></div>` : ''}</div>
  <div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>المرحلة</th><th class="n">البنود</th><th class="n">متحدّث</th>${hasC ? '<th class="n">التعاقدي</th>' : ''}${hasB ? `<th class="n">الميزانية التقديرية</th>${hasC ? '<th class="n">الميزانية عن العقد</th>' : ''}` : ''}<th class="n">المحدّث</th>${hasC ? '<th class="n">المحدّث عن العقد</th>' : ''}${hasA ? `<th class="n">الفعلي المصروف</th>${hasC ? '<th class="n">المصروف من العقد</th>' : ''}` : ''}</tr></thead><tbody>${G.map(x => `<tr class="pick${x.ns.length === 1 && String(x.ns[0]) === S.bq.ph ? ' on' : ''}" data-ph="${x.ns[0]}"><td data-l="المرحلة">${esc(x.name)}${x.ns.map(qChipPh).join('')}${x.ns.length > 1 ? ' <span class="tag">مجمّعة في العقد</span>' : ''}${hasC && !x.c ? ' <span class="tag">مش في العقد</span>' : ''}</td><td class="n" data-l="البنود">${x.L.length}</td><td class="n" data-l="متحدّث">${x.pr}</td>${hasC ? `<td class="n" data-l="التعاقدي">${x.c ? nf(x.c, 0) : '–'}</td>` : ''}${hasB ? `<td class="n" data-l="الميزانية التقديرية"${x.bsrc ? ` title="${esc(x.bsrc)}"` : ''}>${x.bg ? nf(x.bg, 0) : '–'}</td>${hasC ? `<td class="n" data-l="الميزانية عن العقد">${x.bg && x.c ? dv(x.bg, x.c) : '–'}</td>` : ''}` : ''}<td class="n" data-l="المحدّث">${x.u ? nf(x.u, 0) : '–'}${x.byA ? '<div class="rsrc" title="البنود بالأسعار المحدّثة ' + nf(x.ui, 0) + '">' + (x.done ? 'اتنفذت = الفعلي' : 'الفعلي + الباقي ' + nf(x.rest, 0)) + '</div>' : ''}</td>${hasC ? `<td class="n" data-l="المحدّث عن العقد">${x.u && x.c ? dv(x.u, x.c) : '–'}</td>` : ''}${hasA ? `<td class="n" data-l="الفعلي">${x.a ? nf(x.a, 0) : '–'}</td>${hasC ? `<td class="n" data-l="من العقد">${x.a && x.c ? pctTag(x.a / x.c) : '–'}</td>` : ''}` : ''}</tr>`).join('')}
  <tr class="tot"><td data-l="">الإجمالي</td><td class="n" data-l="البنود">${rows.length}</td><td class="n" data-l="متحدّث">${pr}</td>${hasC ? `<td class="n" data-l="التعاقدي">${nf(ctot, 0)}</td>` : ''}${hasB ? `<td class="n" data-l="الميزانية التقديرية">${nf(btot, 0)}</td>${hasC ? `<td class="n" data-l="الميزانية عن العقد">${dv(btot, ctot)}</td>` : ''}` : ''}<td class="n" data-l="المحدّث">${nf(updT, 0)}</td>${hasC ? `<td class="n" data-l="المحدّث عن العقد">${dv(updT, ctot)}</td>` : ''}${hasA ? `<td class="n" data-l="الفعلي">${nf(atot, 0)}</td>${hasC ? `<td class="n" data-l="من العقد">${pctTag(atot / ctot)}</td>` : ''}` : ''}</tr></tbody></table></div>
  <p class="mut" style="margin-top:6px">${hasB ? 'الميزانية التقديرية = الميزانية المحدّثة لكل مرحلة (من تقرير المشروع أو من إعدادات المرحلة)، ومالهاش أي تأثير على قيمة العقد. ' : ''}التعاقدي = قيمة العقد موزّعة على البنود. المحدّث = اللي اتنفذ بتكلفته الفعلية + اللي لسه متنفذش بسعره المحدّث (من التحديثات وعروض الأسعار المعتمدة). المرحلة اللي خلصت = المصروف الفعلي عليها بالظبط، والمرحلة اللي لسه متصرفش عليها = مجموع بنودها المحدّثة. الفعلي = المصروف من شيت الحسابات / أودو.</p>
  ${hasA ? actualDetails(LG, unph) : ''}
  ${hasC ? `<details class="card" style="margin-top:12px"><summary><b>تفاصيل قيمة العقد</b> <span class="mut">(${CL.length} بند)</span></summary><div class="scroll"><table><thead><tr><th>القسم</th><th>الأعمال</th><th class="n">القيمة</th><th>من</th><th>إلى</th><th class="n">دفعة مقدمة</th></tr></thead><tbody>${CL.map(l => `<tr><td>${l.sec}. ${esc(l.section)}</td><td>${esc(l.line || '')}</td><td class="n">${nf(l.value, 0)}</td><td>${l.start ? fmtD(l.start) : '–'}</td><td>${l.finish ? fmtD(l.finish) : '–'}</td><td class="n">${l.advance_pct != null ? +l.advance_pct + '%' : '–'}</td></tr>`).join('')}</tbody></table></div></details>` : ''}`;
}
const pctTag = r => `<span dir="ltr" style="unicode-bidi:isolate;color:${r > 1 ? 'var(--bad)' : r > 0.85 ? 'var(--warn)' : 'inherit'}">${Math.round(r * 100)}%</span>`;
function actualDetails(LG, unph) {
  const P = S.P, ph = [...new Set(LG.filter(x => x.expense).map(x => x.phase_n))].sort((a, b) => (a ?? 99) - (b ?? 99)), b = LG.find(x => x.batch)?.batch;
  return `<details class="card" style="margin-top:12px"><summary><b>تفاصيل التكلفة الفعلية من الحسابات</b> <span class="mut">${b ? '· ' + esc(b) : ''}</span></summary>
  <p class="mut">مقسّمة على المرحلة الأساسية والفرعية زي ما المحاسب صنّفها.${unph ? ` فيه ${nf(unph, 0)} ج.م مصروفة على المشروع من غير مرحلة.` : ''}</p>
  <div class="scroll"><table><thead><tr><th>المرحلة</th><th>المرحلة الفرعية في الحسابات</th><th class="n">القيود</th><th class="n">المصروف</th></tr></thead><tbody>${ph.map(n => { const L = LG.filter(x => x.phase_n === n && x.expense).sort((a, b) => b.expense - a.expense);
    return `<tr class="gh2"><td colspan="3"><b>${n ? n + '. ' + esc(P.phaseProg.find(x => x.n === n)?.name || '') : 'من غير مرحلة'}</b></td><td class="n"><b>${nf(L.reduce((s, x) => s + x.expense, 0), 0)}</b></td></tr>` + L.map(x => `<tr><td class="mut">${esc(x.main_phase || '')}</td><td>${esc(x.sub_phase || '—')}</td><td class="n">${x.lines}</td><td class="n">${nf(x.expense, 0)}</td></tr>`).join(''); }).join('')}</tbody></table></div>
  </details>`;
}
async function importLedger(file) {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش');
  const wb = XLSX.read(await file.arrayBuffer(), { cellDates: true }), box = $('#lgBox'), PM = { 'شيراتون': 'sheraton', 'مجاويش': 'sahlgate', 'سهل جيت': 'sahlgate' };
  const PH = { 'التصميم_والتراخيص': 1, 'اعمال_تجهيز_الموقع': 2, 'اسفل_منسوب_الارض': 3, 'الهيكل_الخرساني': 4, 'التشطيبات_الداخلية': 5, 'الواجهات_الخارجية': 6, 'الاعمال_الكهروميكانيكية': 7, 'الأعمال_الكهروميكانيكية': 7, 'اللاندسكيب': 8, 'اللاند_سكيب': 8, 'الاختبار_والتشغيل': 9, 'التشغيل_والتجريب': 9 };
  const T = v => String(v ?? '').trim(), num = v => typeof v === 'number' ? v : 0, out = [];
  for (const sn of wb.SheetNames) {
    const A = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' }); let hi = -1;
    for (let i = 0; i < Math.min(A.length, 15); i++) { const r = A[i].map(T); if (r.includes('المشروع') && r.includes('مرحلة اساسية') && r.includes('مصروفات') && r.includes('ايرادات')) hi = i; }
    if (hi < 0) continue; const H = A[hi].map(T), c = n => H.indexOf(n), cP = c('المشروع'), cM = c('مرحلة اساسية'), cS = c('مرحلة فرعية'), cE = c('مصروفات'), cR = c('ايرادات'), cD = c('بيان') >= 0 ? c('بيان') : c('البيان');
    const H0 = (A[1] || []).map(T), cDt = H0.indexOf('التاريخ'), cSup = H0.indexOf('مقاول/مورد');
    A.slice(hi + 1).forEach(r => { const pid = PM[T(r[cP])]; if (!pid) return; const e = num(r[cE]), rv = num(r[cR]); if (!e && !rv) return;
      const m = T(r[cM]), d = r[cDt]; let dt = null, alt = null; if (d instanceof Date) { dt = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); const [y, mo, da] = dt.split('-'); if (+da <= 12 && da !== mo) alt = `${y}-${da}-${mo}`; } else { const x = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(T(d)); if (x) dt = `${x[3]}-${x[2].padStart(2, '0')}-${x[1].padStart(2, '0')}`; }
      out.push({ project_id: pid, entry_date: dt, description: T(r[cD]).slice(0, 300) || null, supplier: cSup >= 0 ? T(r[cSup]) || null : null, main_phase: m && m !== '=' ? m : null, sub_phase: T(r[cS]) && T(r[cS]) !== '=' ? T(r[cS]) : null, expense: e, revenue: rv, phase_n: PH[m.replace(/\s+/g, '_')] ?? null, source: 'excel', batch: file.name + ' · ' + today(), _alt: alt }); });
    if (out.length) break;
  }
  if (!out.length) return box.innerHTML = '<div class="note">مش لاقي في الملف شيت فيه أعمدة المشروع والمرحلة الأساسية والإيرادات والمصروفات.</div>';
  // إكسل أحياناً بيخزّن التاريخ يوم/شهر مقلوب: التاريخ اللي يومه ≤ 12 بنختار له القراءة الأقرب للتواريخ الأكيدة حواليه
  const td = today(), ms = x => Date.parse(x); let swapped = 0;
  out.forEach((x, i) => { if (!x._alt) return; const nb = []; for (let j = Math.max(0, i - 15); j <= Math.min(out.length - 1, i + 15); j++) if (j !== i && out[j].entry_date && !out[j]._alt) nb.push(ms(out[j].entry_date));
    let pick = x.entry_date; if (pick > td && x._alt <= td) pick = x._alt; else if (nb.length && !(x._alt > td)) { nb.sort((a, b) => a - b); const md = nb[nb.length >> 1]; if (Math.abs(ms(x._alt) - md) < Math.abs(ms(x.entry_date) - md)) pick = x._alt; }
    if (pick !== x.entry_date) { x.entry_date = pick; swapped++; } });
  out.forEach(x => delete x._alt);
  const sum = pid => out.filter(x => x.project_id === pid), tot = (L, k) => nf(L.reduce((s, x) => s + x[k], 0), 0);
  box.innerHTML = `<div class="card">${S.projects.map(p => { const L = sum(p.id); return L.length ? `<div><b>${esc(p.name)}</b>: ${L.length} قيد · مصروف ${tot(L, 'expense')} · إيراد ${tot(L, 'revenue')}</div>` : ''; }).join('')}${swapped ? `<div class="mut">اتصحّح ${swapped} تاريخ كان متسجّل يوم/شهر مقلوب في الإكسل.</div>` : ''}<div class="acts"><button class="ok" id="lgGo">استبدال بيانات الحسابات</button><button id="lgNo">إلغاء</button></div></div>`;
  $('#lgNo').onclick = () => box.innerHTML = '';
  $('#lgGo').onclick = async () => { $('#lgGo').disabled = true; const pids = [...new Set(out.map(x => x.project_id))]; let err = null;
    for (const pid of pids) { if (!can('ledger', pid)) continue; const { error } = await S.sb.from('ledger_entries').delete().eq('project_id', pid).eq('source', 'excel'); err = err || error;
      const L = out.filter(x => x.project_id === pid); for (let k = 0; k < L.length && !err; k += 500) { const { error: e2 } = await S.sb.from('ledger_entries').insert(L.slice(k, k + 500)); err = e2; } }
    if (err) { $('#lgGo').disabled = false; return toast('حصلت مشكلة: ' + err.message); } toast('اتحدثت بيانات الحسابات'); S.P.contract = null; location.hash.endsWith('/acct') ? renderAcct() : renderBoq(); };
}
/* ---------------- الطلبيات (طلبيات توريد خامات بنود المقايسة) ---------------- */
const ORDS = { draft: ['تقديرية (مسودة)', ''], requested: ['مطلوبة للاعتماد', 'pend'], approved: ['معتمدة', 'run'], ordered: ['اتطلبت من المورد', 'run'], partial: ['وصل جزء', 'warn'], delivered: ['اتوردت بالكامل', 'appr'], cancelled: ['ملغية', 'ret'] };
const ordClean = n => String(n || '').replace(/^\s*(توريد\s*و\s*(تركيب|مصنعيات|تنفيذ)|توريد|تركيب)\s*(و\s*(تثبيت|زراعة|فرش))?\s*/, '').split(/،\s*شامل|\s+شاملاً|\s+شامل[ةه]?\s/)[0].trim();
// يحوّل بند المقايسة (توريد وتركيب) لخامات التوريد بس، حسب جدول المعدلات
const ORD_SUP = 0.7; // نصيب التوريد من سعر البند (توريد وتركيب) لما الخامة مالهاش سعر سوق ثابت
// اختيار معدل الخامات: بالاسم الأول، وبعدين بالمجموعة (لمعدلات الأعمال المدنية اللي ليها وحدة محددة بس)
function ordRec(r, R) { const t = (s, x) => { try { return new RegExp(x.pattern, 'i').test(s); } catch { return false; } }, nm = r.name || '';
  return R.find(x => x.project_id && (!x.item_unit || x.item_unit === r.unit) && t(nm, x)) || R.find(x => (!x.item_unit || x.item_unit === r.unit) && t(nm, x)) || R.find(x => x.item_unit && x.item_unit === r.unit && t(nm + ' ' + (r.group_name || ''), x)); }
const dscOf = g => (g || '').includes(' – ') ? g.split(' – ')[0].trim() : '';
const ordLump = u => /مقطوع|جملة|^lum|L\.?S|نظام|^بند$/i.test(u || '');
function ordMats(r, q, R, rate, lab) { const rc = ordRec(r, R);
  const nm = ordClean(r.name) || r.name, sup = +lab > 0 && +rate > +lab ? +rate - +lab : (+rate || 0) * ORD_SUP, // لو فيه مصنعية فعلية من عرض: التوريد = السعر − المصنعية
    rd = v => v > 0 ? Math.round(v * 100) / 100 : null;
  if (!rc) return [{ name: nm, unit: r.unit || 'عدد', f: 1, qty: q, rate: rd(sup), brands: '', guide: true, miss: true, lump: ordLump(r.unit) }];
  // بند مقطوعية/جملة: ماينفعش نحوّله لمتر أو عدد بمعدل، فبيطلع سطر واحد والكمية التفصيلية حسب الحصر
  if (ordLump(r.unit) && !rc.project_id && !(rc.materials || []).every(m => m[1] === 'نفس وحدة البند')) return [{ name: nm, unit: r.unit, f: 1, qty: q, rate: rd(sup), brands: (rc.materials || [])[0]?.[3] || '', guide: true, lump: true }];
  const M = rc.materials || [], one = M.length === 1 && +M[0][2] === 1, known = M.reduce((t, m) => t + (m[4] != null ? (+m[2] || 0) * +m[4] : 0), 0), nul = M.filter(m => m[4] == null), left = sup - known;
  return M.map(([m, u, f, b, p]) => { const unit = u === 'نفس وحدة البند' ? (r.unit || 'عدد') : u, name = (one || /حسب|بال(قطر|مقطع|مقاس|قدرة|سعة)|بالمقاس/.test(m)) && nm.length >= 14 ? nm : m, ff = +f || 0;
    const pr = p != null ? +p : ff ? (left > sup * 0.25 ? left : sup) / nul.length / ff : 0;
    return { name, unit, f: ff, qty: Math.round(q * ff * 1000) / 1000, rate: rd(pr), brands: b || '', guide: true, lump: ordLump(unit), tk: rc.project_id ? (rc.note || 'حصر تقريبي') : '' }; }); }
function ordBrands(r, R) { const rc = ordRec(r, R);
  return rc ? ((rc.materials || [])[0] || [])[3] || '' : ''; }
// تجميع الطلبيات: كل خامة بتتصنّف لطلبية رئيسية (مورد واحد) ومرحلة (تأسيس / تشطيب)
// الطلبيات: توريد خامات البنود، مقسّمة لطلبيات (تأسيس / تشطيب لكل تخصص) تختار منها اللي عايز تطلعها
const OPKG = { plbR: 'تأسيس السباكة (مواسير تغذية وصرف وقطع تركيب وبلاعات وجاليترابات ومحابس)', plbF: 'تشطيب الصحي (أطقم حمامات وأحواض وخلاطات وإكسسوارات وسخانات)', pump: 'غرف المضخات والخزانات',
  fireR: 'تأسيس الحريق (مواسير ومحابس ومحطات تحكم)', fireF: 'تشطيب الحريق (رشاشات وصناديق وطفايات وإطفاء بالغاز)',
  elecR: 'تأسيس الكهرباء (كيبل تراي وكابلات ولوحات أساسية ومواسير وعلب)', elecF: 'تشطيب الكهرباء (وشوش مفاتيح وبرايز وإضاءة وسبوتات)',
  lcR: 'تأسيس التيار الخفيف (مجاري وكابلات بيانات ومخارج)', lcF: 'تشطيب التيار الخفيف (كاميرات وإنذار حريق وصوت وداتا)',
  hvacR: 'تأسيس التكييف (مجاري هواء وعزل ودامبرات)', hvacF: 'تشطيب التكييف (وحدات وجريلات وناشرات ومراوح)',
  civil: 'المباني والبياض', iso: 'العزل', ceram: 'السيراميك والبورسلين', marble: 'الرخام والجرانيت', gyp: 'الجبس بورد والأسقف المعلقة', paint: 'الدهانات', doors: 'الأبواب الخشبية', fdoor: 'أبواب الحريق', alu: 'الألومنيوم والزجاج', deco: 'الديكور والتصميم الداخلي',
  lift: 'المصاعد', land: 'اللاندسكيب والموقع العام', test: 'الاختبارات والتشغيل', misc: 'توريدات أخرى' };
const OSTG = { a: ['', 'التوريدات'] };
const OFIT = new Set(['plbR', 'fireR']); // طلبيات بيتحسب لها فيتنج لو مش موجود
function ordCls(m, r) { const g = r.group_name || '', mn = m.name || '', x = mn + ' ' + (r.name || ''); let p;
  const lcX = /CAT6|ONU|Wi-Fi|كاميرا|NVR|سماعة|حساس|Monitor|Control Module|ODF|FDB|ألياف|حاجز|Auto Dialer|رف البيانات|Video Wall|Workstation|محطة عمل|FACP|إنذار|RJ45|الصوت|Volume|Access|قارئ/i;
  if (/اختبار/.test(g)) p = 'test';
  else if (/مصاعد/.test(g)) p = 'lift';
  else if (/طلمب|بوستر|Pressure Tank|خزان ضغط|عداد تدفق|جوكي|خزان مياه|خزانات المياه/.test(x) && /سباكة|حريق|خزان|مياه/.test(g + x)) p = 'pump';
  else if (/سباكة|شبكة المياه|شبكة الصرف|خزانات المياه/.test(g) || /قاعدة حمام|حوض حمام|خلاط|شطاف|مبولة|سخان/.test(x)) p = /قاعدة|حوض|خلاط|سيفون|مبولة|شطاف|إكسسوار|سخان|محبس دفق|الأجهزة الصحية/.test(x) ? 'plbF' : 'plbR';
  else if (/حريق/.test(g) && !/إنذار|أبواب|الأبواب/.test(g)) p = !/مواسير|قطع خاصة/.test(mn) && /رشاش|صندوق|صناديق|طفاي|Landing|خرطوم|سيامية|Clean Agent|FM200|CO2|اسطوانة|فوم|كابينة|دولاب|حنفية/i.test(x) ? 'fireF' : 'fireR';
  else if (/تكييف|HVAC/.test(g)) p = /وحدة تكييف|تكييف مخفي|تكييف سبليت|سبليت|VRF|FAHU|مناولة|وحدة تكثيف|وحدة هواء|مروحة|جريلة|ناشر|ستارة هوائية/.test(x) && !/مجاري|صاج|عزل|دامبر/.test(mn) ? 'hvacF' : 'hvacR';
  else if (/كهرب|تيار|إنذار الحريق|كاميرات|مراقبة|الإضاءة|الإنارة|UPS|تأريض|لوحات/.test(g)) {
    const lc = /تيار خفيف|التيار الخفيف|إنذار|كاميرات|مراقبة|صوت|داتا|التحكم في الدخول/.test(g) || lcX.test(x);
    const rough = /مخرج|مخارج|حامل|سلم كابلات|Tray|Ladder|Trunking|مجرى كابلات|مواسير|علب|خراطيم|تأريض|حفر وردم|كابل|سلك|أسلاك|ألياف ضوئية|منظومة الألياف|CAT6/i.test(mn) && !/كشاف|إضاءة حسب|وحدة إضاءة/.test(mn);
    if (lc && !/^لوحة (توزيع|مكتبية)/.test(mn)) p = rough ? 'lcR' : 'lcF';
    else p = rough || /لوحة|MCC|EMCC|ATS|MDB|SMDB|EMDB|بسبار|Busway|مركز تحكم|قواطع|UPS|مولد|محول|RMU|بيلر/i.test(x) && !/لوحة تحكم إضاءة|LCB/.test(x) ? 'elecR' : 'elecF'; }
  else if (/لاندسكيب|زراعة|طرق|مشايات|ساحات|الموقع العام|الأثاث|شبكة ري|حمام السباحة|اللوحات الإرشادية|البوابات|الأعمال الخارجية/.test(g)) p = 'land';
  else if (/باب|أبواب/.test(x) && /حريق/.test(x + g)) p = 'fdoor';
  else if (/[أا]لومنيوم|[أا]لمنيوم|زجاج|كيرتن|شباك|شبابيك|واجهة ستارة/.test(mn) || /[أا]لومنيوم|الشبابيك/.test(g)) p = 'alu';
  else if (/باب|ضلفة|حلق|كوالين|أبواب/.test(mn) || /الأبواب/.test(g)) p = 'doors';
  else if (/عزل|بيتومين|XPS/.test(mn)) p = 'iso';
  else if (/جبس|ستاد|قطاعات معدنية|شريط فواصل/.test(mn)) p = 'gyp';
  else if (/رخام|جرانيت|حجر/.test(mn)) p = 'marble';
  else if (/سيراميك|بورسلين|ترويب|لاصق بلاط/.test(mn)) p = 'ceram';
  else if (/معجون|سيلر|برايمر|دهان|إيبوكسي/.test(mn)) p = 'paint';
  else if (/طوب|أسمنت|رمل|شبك تسليح|خرسانة|حديد|شدات/.test(mn)) p = 'civil';
  else p = /دهان/.test(g) ? 'paint' : /رخام/.test(g) ? 'marble' : /سيراميك/.test(g) ? 'ceram' : /جبس/.test(g) ? 'gyp' : /بياض|مباني/.test(g) ? 'civil' : /عزل/.test(g) ? 'iso' : /الأتريوم|التصميم الداخلي|ديكور/.test(g) ? 'deco' : 'misc';
  return [p, 'a']; }
async function renderOrders() {
  const P = S.P, pid = P.id, ed = can('ordersEd', pid), V = (S.or ||= { tab: 'need', view: 'items', nv: 'pkg', pl: new Set(), fit: 15, pk: '', si: new Set(), f5: false, res: false, pq: '', pp: false, ph: '', b: '', q: '', st: 'live', due: '', lead: 30, sel: new Set() });
  $('#main').innerHTML = '<p class="mut">جاري التحميل…</p>';
  const [oq, lq, iq, aq, lk, rq, ...rtq] = await Promise.all([S.sb.from('supply_orders').select('*').eq('project_id', pid).order('no', { ascending: false }), S.sb.from('supply_order_lines').select('*, supply_orders!inner(project_id)').eq('supply_orders.project_id', pid).order('sort'),
    S.sb.from('supply_order_items').select('*, supply_orders!inner(project_id,status,pkg,stage,no)').eq('supply_orders.project_id', pid),
    S.sb.from('schedule_activities').select('id,phase_n,start,finish').eq('project_id', pid), S.sb.from('schedule_activity_items').select('activity_id,item_id'), S.sb.from('supply_recipes').select('*').or(`project_id.is.null,project_id.eq.${pid}`).order('sort'), ...[0, 1, 2].map(k => S.sb.from('boq_rates').select('item_id,rate,labor_rate').order('item_id').range(k * 1000, k * 1000 + 999))]);
  if (oq.error) return $('#main').innerHTML = `<div class="note">${esc(oq.error.message)}</div>`;
  const O = oq.data || [], L = lq.data || [], OI = iq.data || [], A = aq.data || [], LK = lk.data || [], T0 = today(), sum = (X, f) => X.reduce((t, x) => t + (+f(x) || 0), 0);
  const REC = (rq.data || []).sort((a, b) => (b.project_id ? 1 : 0) - (a.project_id ? 1 : 0) || (a.sort || 0) - (b.sort || 0));
  if (!(P.items || []).length) { const it = await S.sb.from('boq_progress').select('*').eq('project_id', pid).order('sort'); P.items = (it.data || []).map(i => ({ ...i, ex: +i.executed || 0, rate: 0, pct: +i.qty > 0 ? (+i.executed || 0) / +i.qty : 0 })); }
  if (!P.vendors?.length) P.vendors = (await S.sb.from('vendors').select('*').order('trade').order('name')).data || [];
  const RTD = rtq.flatMap(x => x.data || []), RT = Object.fromEntries(RTD.map(x => [x.item_id, +x.rate || 0])), LB = Object.fromEntries(RTD.filter(x => +x.labor_rate > 0).map(x => [x.item_id, +x.labor_rate])), rateOf = r => RT[r.id] || +r.rate || 0;
  const ordQ = id => sum(OI.filter(x => x.item_id === id && x.supply_orders.status !== 'cancelled'), x => x.qty);
  const phStart = n => A.filter(a => a.phase_n === n && a.start).map(a => a.start).sort()[0];
  const itStart = id => { const ids = LK.filter(k => k.item_id === id).map(k => k.activity_id); return A.filter(a => ids.includes(a.id) && a.start).map(a => a.start).sort()[0]; };
  const addD = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10), phDone = n => (P.phaseProg.find(x => x.n === n)?.pct || 0) >= 0.995;
  const structN = P.phaseProg.find(x => /هيكل/.test(x.name))?.n ?? 4;
  const is5 = r => !!r.on_hold && /الخامس/.test(r.hold_reason || ''), F5 = new Map(P.items.filter(r => /-5F$/.test(r.id) && is5(r)).map(r => [r.id.replace(/-5F$/, ''), r]));
  // المباني والمحارة والعزل بتتورّد من الموقع حسب الحاجة، فمش داخلين في الطلبيات
  const siteSup = r => { const n = r.name || '', g = r.group_name || ''; if (/اختبار|نافورة|تكييف|HVAC|مجاري|صرف|سباكة|حريق|كهرب|تيار|مواسير|كابل|صوف|دهان/.test(g + ' ' + n)) return false; if (/بلاط|تيرازو|وزرة|رخام|سيراميك/.test(n)) return false; return /مباني|مبانى|طوب|بياض|محار|لياسة|عزل|بيتومين|ميول/.test(n) || /^(أعمال |اعمال )?(المباني|البياض|العزل)|عزل الأسطح|العزل الداخلي/.test(g); };
  const rows = P.items.filter(r => +r.qty > 0 && r.phase_n > structN && !siteSup(r) && !phDone(r.phase_n) && !(+r.ex > 0) && !(+r.pct_override > 0) && !(/-5F$/.test(r.id) && is5(r) && P.items.some(p => p.id === r.id.replace(/-5F$/, '')))).map(r => { const w5 = is5(r), c5 = w5 ? r : F5.get(r.id), q = +r.qty, ord = ordQ(r.id), toOrd = w5 ? 0 : q, q5 = c5 ? +c5.qty : 0, ist = itStart(r.id), st = ist || phStart(r.phase_n), by = st ? addD(st, -V.lead) : null;
    const due = w5 ? 'held' : !toOrd ? 'ok' : !by ? 'nodate' : by < T0 ? (ist ? 'late' : 'now') : by <= addD(T0, 21) ? 'now' : 'later'; const mats = ordMats(r, toOrd, REC, rateOf(r), LB[r.id]), mats5 = c5 ? ordMats(c5, q5, REC, rateOf(c5), LB[c5.id]) : [];
    const ML = new Map(); mats.forEach(m => ML.set(m.name + '|' + m.unit, { ...m, q5: 0 })); mats5.forEach(m => { const k = m.name + '|' + m.unit, e = ML.get(k); if (e) { e.q5 = m.qty; e.rate = e.rate || m.rate; } else ML.set(k, { ...m, q5: m.qty, qty: 0 }); });
    return { r, q, ord, toOrd, q5, c5, st, by, due, nm: ordClean(r.name) || r.name, brands: ordBrands(r, REC), mats, ML: [...ML.values()], val: sum(mats, m => m.qty * (m.rate || 0)), val5: sum(mats5, m => m.qty * (m.rate || 0)) }; });
  const DUE = { late: ['فات ميعاد الطلب (حسب نشاط البند)', 'ret'], now: ['اطلب دلوقتي / خلال 3 أسابيع', 'warn'], later: ['لاحقاً', ''], nodate: ['مش في الجدول', 'pend'], ok: ['اتطلب بالكامل', 'appr'], held: ['الدور الخامس – معلّق', 'pend'] };
  const ordPS = (id, k, st) => OI.filter(x => x.item_id === id && x.supply_orders.status !== 'cancelled' && x.supply_orders.pkg === k && x.supply_orders.stage === st);
  const PK = new Map(); rows.filter(x => (!V.b || x.r.building === V.b) && (x.toOrd > 0 || x.q5 > 0)).forEach(x => x.ML.forEach(m => { const [k, st] = ordCls(m, x.r), key = k + '|' + st;
    const B = PK.get(key) || (PK.set(key, { key, k, st, phs: [], lines: new Map(), items: new Map(), by: null, ords: new Set() }), PK.get(key)), D = ordPS(x.r.id, k, st), done = sum(D, d => d.qty), left = Math.max(x.toOrd - done, 0), fr = x.toOrd > 0 ? left / x.toOrd : 0;
    D.forEach(d => B.ords.add(d.supply_orders.no)); if (x.toOrd > 0) B.items.set(x.r.id, left); B.phs.push(x.r.phase_n); if (left > 0 && x.by && (!B.by || x.by < B.by)) B.by = x.by;
    const lk = m.name + '|' + m.unit, e = B.lines.get(lk) || (B.lines.set(lk, { name: m.name, unit: m.unit, brands: m.brands, guide: m.guide, qty: 0, q5: 0, cq: 0, cv: 0, src: new Set() }), B.lines.get(lk));
    e.qty += m.qty * fr; e.q5 += m.q5 || 0; if (m.rate) { e.cq += m.qty + (m.q5 || 0); e.cv += (m.qty + (m.q5 || 0)) * m.rate; } e.src.add(x.r.code); }));
  const PKS = [...PK.values()].map(B => { const ls = [...B.lines.values()].filter(l => l.qty > 1e-6 || l.q5 > 1e-6).map(l => ({ ...l, rate: l.cq ? Math.round(l.cv / l.cq * 100) / 100 : null, qty: Math.round(l.qty * 1000) / 1000, q5: Math.round(l.q5 * 1000) / 1000, src: [...l.src] })).sort((a, b) => b.qty * (b.rate || 0) - a.qty * (a.rate || 0));
    if (OFIT.has(B.k) && V.fit > 0 && !ls.some(l => /قطع خاصة|فيتنج|fitting|كيعان|وصلات/i.test(l.name))) { const pp = ls.filter(l => /مواسير|ماسورة|pipe/i.test(l.name)), pv = sum(pp, l => l.qty * (l.rate || 0)), pv5 = sum(pp, l => l.q5 * (l.rate || 0));
      if (pv > 0 || pv5 > 0) { const base = pv || pv5; ls.push({ name: `قطع خاصة وفيتنج (كيعان، تيهات، جلب، مسلوب، حوامل) – تقدير ${V.fit}% من قيمة المواسير`, unit: 'مقطوعية', qty: pv ? 1 : 0, q5: Math.round(pv5 / base * 1000) / 1000, rate: Math.round(base * V.fit / 100), guide: true, brands: '', src: [...new Set(pp.flatMap(l => l.src))], fit: true }); } }
    return { ...B, ls, val: sum(ls, l => l.qty * (l.rate || 0)), val5: sum(ls, l => l.q5 * (l.rate || 0)), left: [...B.items.values()].some(v => v > 0) }; }).filter(B => !['civil', 'iso'].includes(B.k) && (B.ls.length || B.ords.size)); // المباني والمحارة بتتورّد من الموقع حسب الحاجة
  const home = {}; PKS.forEach(B => { const n = Math.min(...B.phs.filter(n => n !== 9), 99); home[B.k] = Math.min(home[B.k] ?? 99, n === 99 ? 9 : n); });
  const pkOrd = Object.keys(OPKG), PKF = PKS.filter(B => (!V.ph || String(home[B.k]) === V.ph) && (!V.q || B.ls.some(l => (l.name + ' ' + l.src.join(' ')).includes(V.q)) || OPKG[B.k].includes(V.q)));
  V.pl ||= new Set(); const plk = (B, l) => B.key + '|' + l.name + '|' + l.unit;
  const pdue = B => !B.left ? 'ok' : !B.by ? 'nodate' : B.by <= addD(T0, 21) ? 'now' : 'later';
  const flt = rows.filter(x => (!V.ph || String(x.r.phase_n) === V.ph) && (!V.b || x.r.building === V.b) && (!V.due || x.due === V.due || (V.due === 'held' && x.q5 > 0)) && (V.due === 'ok' || x.toOrd > 0 || x.q5 > 0) && (!V.q || (x.r.code + ' ' + x.r.name + ' ' + x.r.group_name).includes(V.q)));
  const keys = [...new Set(flt.map(x => x.r.phase_n + '|' + x.r.group_name))], phs = [...new Set(rows.map(x => x.r.phase_n))].sort((a, b) => a - b), bs = [...new Set(rows.map(x => x.r.building).filter(Boolean))];
  const pend = rows.filter(x => x.toOrd > 0), kpi = k => pend.filter(x => x.due === k), fq = v => nf(v, v >= 100 ? 0 : 2);
  const OL = O.filter(o => V.st === 'all' || (V.st === 'live' ? !['delivered', 'cancelled'].includes(o.status) : o.status === V.st)), oVal = o => sum(L.filter(l => l.order_id === o.id), l => l.qty * (l.rate || 0));
  const tabs = [['need', 'جدول الاحتياج'], ['list', `الطلبيات (${O.filter(o => !['delivered', 'cancelled'].includes(o.status)).length})`], ['rec', 'الأنواع والماركات']];
  let body = '';
  // ===== اختيار البنود → جدول توريد مبسّط (البند + الكمية + الأنواع) =====
  V.si ||= new Set();
  const PIK = rows.filter(x => (x.toOrd > 0 || x.q5 > 0) && (!V.b || x.r.building === V.b)).map(x => ({ x, k: ordCls(x.ML[0] || { name: x.nm }, x.r)[0] })).filter(o => !['civil', 'iso'].includes(o.k));
  const pikG = pkOrd.filter(k => PIK.some(o => o.k === k));
  const sheetLines = () => { const sel = PIK.filter(o => V.si.has(o.x.r.id)), mm = new Map();
    sel.forEach(({ x, k }) => x.ML.forEach(m => { const q = (m.qty || 0) + (V.f5 ? m.q5 || 0 : 0); if (!(q > 0)) return; const key = m.name + '|' + m.unit, e = mm.get(key) || (mm.set(key, { name: m.name, unit: m.unit, qty: 0, brands: m.brands || '', rate: m.rate, k, lump: !!m.lump, tk: m.tk || '', src: new Set() }), mm.get(key)); e.qty += q; e.src.add(x.r.code); }));
    const ls = [...mm.values()].map(l => ({ ...l, qty: Math.round(l.qty * 100) / 100, src: [...l.src] })).sort((a, b) => pkOrd.indexOf(a.k) - pkOrd.indexOf(b.k));
    [...new Set(ls.map(l => l.k))].filter(k => OFIT.has(k) && ls.some(l => l.k === k && /مواسير/.test(l.name)) && !ls.some(l => l.k === k && /قطع خاصة|فيتنج/.test(l.name))).forEach(k => { const at = ls.map(l => l.k).lastIndexOf(k); ls.splice(at + 1, 0, { name: 'قطع خاصة وفيتنج لزوم المواسير (كيعان، تيهات، جلب، مسلوب، حوامل) حسب الحصر', unit: 'مقطوعية', qty: 1, brands: '', k, src: [] }); });
    return { sel, ls }; };
  const sheetHTML = (ls, sel, withPrice) => { const proj = P.proj || S.projects.find(p => p.id === pid), ks = [...new Set(ls.map(l => l.k))]; let m = 0;
    return `<div class="rq"><div class="rqh"><div><div class="rqk">طلب عرض سعر توريد خامات</div><div class="rqt">${esc(proj?.name || '')}</div><div class="rqs">${esc(proj?.place || '')} · ${fmtD(T0)} · ${sel.length} بند من المقايسة · ${ls.length} خامة${V.f5 ? ' · شامل الدور الخامس' : ''}</div></div><div class="rqlogo">RESAN<small>On the go</small></div></div>
    <div class="rqchips">${ks.map(k => `<span>${esc(OPKG[k].replace(/ \(.*$/, ''))} <b>${ls.filter(l => l.k === k).length}</b></span>`).join('')}</div>
    <table class="rqtb"><thead><tr><th>م</th><th>الخامة المطلوبة</th><th>الوحدة</th><th>الكمية</th><th>الأنواع المقترحة</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>${ks.map(k => `<tr class="rqg"><td colspan="7">${esc(OPKG[k])}</td></tr>` + ls.filter(l => l.k === k).map(l => `<tr><td class="rqn">${++m}</td><td class="rqm">${esc(l.name)}${l.src.length ? `<small>البنود: ${esc(l.src.slice(0, 5).join('، ') + (l.src.length > 5 ? ` +${l.src.length - 5}` : ''))}</small>` : ''}</td><td>${esc(l.unit)}</td><td class="rqq">${l.lump ? `${nf(l.qty, 0)}<small class="rqlump">الأطوال والأعداد حسب الحصر والشوب دروينج</small>` : nf(l.qty, l.qty % 1 ? 2 : 0) + (l.tk ? `<small class="rqlump" style="color:#7a5a00">${esc(l.tk)}</small>` : '')}</td><td>${(l.brands || '').split(/[،,]/).map(b => b.trim()).filter(Boolean).slice(0, 3).map(b => `<span class="rqb">${esc(b)}</span>`).join('') || '<span class="mut">حسب المواصفات</span>'}</td><td class="rqp">${withPrice && l.rate ? nf(l.rate, l.rate < 100 ? 2 : 0) : ''}</td><td class="rqp">${withPrice && l.rate ? nf(l.qty * l.rate, 0) : ''}</td></tr>`).join('')).join('')}</tbody></table>
    <div class="rqf"><b>ملاحظات:</b> الأسعار شاملة التوريد حتى الموقع ${esc(proj?.place || '')} · برجاء توضيح الماركة وبلد المنشأ ومدة التوريد وصلاحية العرض · الكميات تقديرية وقابلة للزيادة والنقص حسب الحصر النهائي.</div></div>`; };
  const RQCSS = `.rq{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#14213d;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e3e8f0}.rqh{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;background:linear-gradient(120deg,#14213d,#26457a);color:#fff}.rqk{font-size:12px;letter-spacing:.5px;opacity:.85}.rqt{font-size:22px;font-weight:800;margin:2px 0}.rqs{font-size:12.5px;opacity:.85}.rqlogo{font-weight:900;font-size:20px;letter-spacing:2px;text-align:center;border:2px solid rgba(255,255,255,.5);border-radius:12px;padding:6px 12px}.rqlogo small{display:block;font-size:9px;letter-spacing:1px;font-weight:600;opacity:.8}
.rqchips{display:flex;flex-wrap:wrap;gap:6px;padding:12px 22px;background:#f4f7fb;border-bottom:1px solid #e3e8f0}.rqchips span{background:#fff;border:1px solid #d6deea;border-radius:20px;padding:3px 10px;font-size:12.5px}.rqchips b{color:#eb6834;margin-inline-start:4px}
.rqtb{width:100%;border-collapse:collapse;font-size:13px}.rqtb th{background:#eef2f8;color:#26457a;font-weight:700;padding:9px 8px;text-align:right;border-bottom:2px solid #d6deea;white-space:nowrap}.rqtb td{padding:8px;border-bottom:1px solid #edf0f5;vertical-align:middle}.rqtb tbody tr:nth-child(even):not(.rqg) td{background:#fafbfd}.rqg td{background:#fff4ec!important;color:#b4471a;font-weight:800;font-size:13.5px;border-top:2px solid #f6c9ad;padding:7px 10px}
.rqn{color:#8a97ab;width:28px;text-align:center}.rqm{font-weight:600}.rqm small{display:block;font-weight:400;color:#8a97ab;font-size:10.5px;margin-top:2px}.rqq{font-weight:800;font-size:14px;white-space:nowrap}.rqb{display:inline-block;background:#e9f1fb;color:#26457a;border-radius:6px;padding:2px 7px;margin:2px;font-size:11.5px;white-space:nowrap}.rqp{min-width:80px;border-inline-start:1px dashed #d6deea}.rqlump{display:block;font-weight:400;font-size:10.5px;color:#b4471a;white-space:normal;max-width:140px}.rqf{padding:12px 22px;font-size:12px;color:#55637a;background:#f9fafc;border-top:1px solid #e3e8f0}`;
  const printSheet = () => { const { sel, ls } = sheetLines(); if (!ls.length) return toast('اختار بنود الأول'); const w = open('', '_blank'); if (!w) return toast('افتح النوافذ المنبثقة');
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>طلب عرض سعر – ${esc(P.proj?.name || '')}</title><style>@page{size:A4;margin:10mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;padding:8mm;background:#fff}${RQCSS}.rq{border:0}tr{page-break-inside:avoid}thead{display:table-header-group}.bar{text-align:center;margin-bottom:10px}.bar button{font:inherit;padding:8px 20px;border:0;border-radius:8px;background:#14213d;color:#fff}@media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">🖨️ طباعة / حفظ PDF</button></div>${sheetHTML(ls, sel, V.pp)}</body></html>`); w.document.close(); };
  if (V.tab === 'need' && V.nv !== 'items') {
    const PH2 = [...new Set(PKF.map(B => home[B.k]))].sort((a, b) => a - b), dd = v => v ? nf(v, 0) : '–', pend2 = PKS.filter(B => B.left && B.val > 0);
    const lineRows = B => B.ls.map(l => `<tr><td class="ck"><input type="checkbox" data-pl="${esc(plk(B, l))}"${V.pl.has(plk(B, l)) ? ' checked' : ''} title="تحديد للطباعة"></td><td data-l="الخامة">${esc(l.name)}<div class="mut" style="font-size:10.5px">${esc(l.src.slice(0, 6).join('، ') + (l.src.length > 6 ? ` +${l.src.length - 6}` : ''))}</div></td><td data-l="الوحدة">${esc(l.unit)}</td><td class="n" data-l="الكمية الأساسية">${l.qty ? fq(l.qty) : '–'}</td><td class="n q5" data-l="كمية الخامس">${l.q5 ? fq(l.q5) : '–'}</td><td class="n${l.guide ? ' gdp' : ''}" data-l="سعر الوحدة">${l.rate ? nf(l.rate, l.rate < 100 ? 2 : 0) : '–'}</td><td class="n" data-l="الإجمالي">${l.rate && l.qty ? nf(l.qty * l.rate, 0) : '–'}</td><td class="n q5" data-l="إجمالي الخامس">${l.rate && l.q5 ? nf(l.q5 * l.rate, 0) : '–'}</td><td data-l="الأنواع" style="font-size:12px">${l.brands ? esc(l.brands) : '<span class="mut">–</span>'}</td></tr>`).join('');
    const dq = v => nf(v, v % 1 ? 2 : 0), selN = () => PIK.filter(o => V.si.has(o.x.r.id)).length;
    if (V.res && selN()) { const { sel, ls } = sheetLines();
      body = `<div class="acts" style="margin:6px 0 10px"><button type="button" id="pkBack">↩ رجوع لاختيار البنود</button><button type="button" class="p" id="pkPrint">🖨️ طباعة / PDF</button><button type="button" id="pkWa">واتساب</button>${ed ? '<button type="button" class="ok" id="pkSave">💾 حفظ كطلبية تقديرية</button>' : ''}<label class="edd"><input type="checkbox" id="pkPP"${V.pp ? ' checked' : ''}> إظهار الأسعار الاسترشادية</label><label class="edd"><input type="checkbox" id="pk5"${V.f5 ? ' checked' : ''}> شامل كميات الدور الخامس</label></div>${sheetHTML(ls, sel, V.pp)}`; }
    else { V.res = false; const q = V.pq;
      body = `<div class="pickh"><div><b>١. اختار البنود اللي عايز كمياتها</b><span class="mut">بند أو أكتر أو كل البنود، وبعدين «تمام» يطلعلك جدول بالخامة والكمية والأنواع تبعته للتسعير أو للمورد.</span></div>
      <div class="pickbar"><input type="search" id="pkQ" placeholder="بحث باسم البند أو رقمه" value="${esc(q)}">${bs.length > 1 ? `<select id="orB"><option value="">كل المباني</option>${bs.map(b => `<option${b === V.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}<button type="button" id="pkAll">اختيار الكل</button><button type="button" id="pkNone">مسح الاختيار</button><label class="edd"><input type="checkbox" id="pk5"${V.f5 ? ' checked' : ''}> شامل الدور الخامس</label><button type="button" class="ok big" id="pkGo">تمام – اطلع الجدول (<span id="pkN">${selN()}</span>)</button></div></div>
      <div class="pickg">${pikG.map(k => { const G = PIK.filter(o => o.k === k && (!q || (o.x.r.code + ' ' + o.x.nm).includes(q))); if (!G.length) return ''; const n = G.filter(o => V.si.has(o.x.r.id)).length;
        return `<details class="pgk"${n || q ? ' open' : ''}><summary><input type="checkbox" data-pga="${k}"${n === G.length ? ' checked' : ''}> <b>${esc(OPKG[k].replace(/ \(.*$/, ''))}</b><span class="pgs">${esc((OPKG[k].match(/\((.*)\)/) || [])[1] || '')}</span><span class="pgc" data-pgc="${k}">${n ? n + ' / ' : ''}${G.length} بند</span></summary><div class="pgl">${G.map(({ x }) => `<label class="pit${V.si.has(x.r.id) ? ' on' : ''}"><input type="checkbox" data-pi="${esc(x.r.id)}" data-pk="${k}"${V.si.has(x.r.id) ? ' checked' : ''}><code>${esc(x.r.code)}</code><span class="pin">${esc(x.nm)}${bs.length > 1 && x.r.building ? ` <small class="tag">${esc(x.r.building)}</small>` : ''}</span><span class="piq">${x.toOrd ? dq(x.toOrd) : '–'} <small>${esc(x.r.unit || '')}</small>${x.q5 ? `<small class="q5t">+${dq(x.q5)} خامس</small>` : ''}</span></label>`).join('')}</div></details>`; }).join('') || '<div class="note">مفيش بنود بالبحث ده.</div>'}</div>`; } }
  else if (V.tab === 'need') {
    body = (ed => `<div class="acts" style="margin:4px 0"><button type="button" class="xs p" data-nv="pkg">↩ رجوع للطلبيات المجمّعة</button></div><div class="kpis">${['late', 'now', 'later', 'nodate'].map(k => `<button type="button" class="kpi${k === 'late' && kpi(k).length ? ' k-bad' : k === 'now' && kpi(k).length ? ' k-warn' : ''}${V.due === k ? ' on' : ''}" data-due="${k}" style="text-align:right"><b>${kpi(k).length}</b><span>${DUE[k][0]}<br><small>بند – ${nf(sum(kpi(k), x => x.val), 0)} ج</small></span></button>`).join('')}<div class="kpi" style="text-align:right"><b>${nf(sum(pend.filter(x => x.due !== 'ok'), x => x.val) / 1e6, 2)} م</b><span>التوريدات الأساسية (حتى الرابع)<br><small>${pend.length} بند – جنيه</small></span></div><button type="button" class="kpi${V.due === 'held' ? ' on' : ''}" data-due="held" style="text-align:right"><b>${nf(sum(rows, x => x.val5) / 1e6, 2)} م</b><span>توريدات الدور الخامس<br><small>${rows.filter(x => x.q5 > 0).length} بند – معلّقة للترخيص</small></span></button></div>
    <div class="filters"><select id="orPh"><option value="">كل المراحل بعد الهيكل الخرساني</option>${phs.map(n => `<option value="${n}"${String(n) === V.ph ? ' selected' : ''}>${n}. ${esc(P.phaseProg.find(x => x.n === n)?.name || '')}</option>`).join('')}</select>${bs.length > 1 ? `<select id="orB"><option value="">كل المباني</option>${bs.map(b => `<option${b === V.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}<select id="orDue"><option value="">كل المواعيد</option>${Object.entries(DUE).map(([k, l]) => `<option value="${k}"${k === V.due ? ' selected' : ''}>${l[0]}</option>`).join('')}</select><input id="orQ" type="search" placeholder="بحث في البنود" value="${esc(V.q)}"><label class="edd">مدة التوريد (يوم)<input type="number" id="orLead" value="${V.lead}" style="width:70px"></label></div>
    <p class="mut" style="font-size:12px;margin:4px 0">طلبات توريد خامات فقط (بدون تركيب) لبنود المراحل اللي بعد الهيكل الخرساني، ومن غير البنود اللي بدأ تنفيذها. كل بند متفصّل لخاماته: الكمية × سعر الوحدة = الإجمالي. <span class="gdp">الأسعار الملوّنة استرشادية</span> (سعر سوق للخامة، أو 70% من سعر البند لو الخامة بالمقاس) وبتتعدّل بسعر المورد في الطلبية. الأنواع والأسعار تتعدّل من تاب «الأنواع والماركات».</p>
    ${ed ? `<div class="editbar" id="orBar"${V.sel.size ? '' : ' hidden'}><span>${V.sel.size} بند متعلّم</span><button class="ok" id="orMk">+ عمل طلب توريد بالبنود دي</button><button id="orClr">إلغاء التعليم</button></div>` : ''}
    ${!flt.length ? '<div class="note">مفيش بنود محتاجة طلبات توريد بالفلتر ده.</div>' : `<div class="card" style="padding:0"><div class="scroll"><table class="stack it ordt"><thead><tr>${ed ? '<th></th>' : ''}<th>رقم البند</th><th>البند / الخامة</th><th>الوحدة</th><th class="n">الكمية الأساسية<br><small>حتى الدور الرابع</small></th><th class="n">كمية الدور الخامس<br><small>معلّقة للترخيص</small></th><th class="n">سعر الوحدة</th><th class="n">الإجمالي الأساسي</th><th class="n">إجمالي الخامس</th><th>الأنواع (أكبر 3 شركات)</th><th>اطلب قبل</th><th>الحالة</th></tr></thead><tbody>
    ${keys.map(k => { const G = flt.filter(x => x.r.phase_n + '|' + x.r.group_name === k), ids = G.filter(x => x.toOrd > 0).map(x => x.r.id), allSel = ids.length && ids.every(i => V.sel.has(i));
      return `<tr class="gh"><td colspan="${7 + (ed ? 1 : 0)}">${ed && ids.length ? `<input type="checkbox" data-gsel="${esc(k)}"${allSel ? ' checked' : ''}> ` : ''}${G[0].r.phase_n}. ${esc(P.phaseProg.find(x => x.n === G[0].r.phase_n)?.name || '')} – ${esc(G[0].r.group_name)} <span class="mut">(${G.length} بند)</span></td><td class="n"><b>${nf(sum(G, x => x.val), 0)}</b></td><td class="n mut">${sum(G, x => x.val5) ? nf(sum(G, x => x.val5), 0) : ''}</td><td colspan="3"></td></tr>` +
      G.map(x => `<tr class="oir${x.r.on_hold ? ' mut' : ''}">${ed ? `<td>${x.toOrd > 0 ? `<input type="checkbox" data-sel="${esc(x.r.id)}"${V.sel.has(x.r.id) ? ' checked' : ''}>` : ''}</td>` : ''}<td data-l="رقم البند"><b>${esc(x.r.code)}</b></td><td data-l="البند"><b>${esc(x.nm)}</b>${bs.length > 1 && x.r.building ? ` <span class="tag">${esc(x.r.building)}</span>` : ''}${x.r.on_hold ? ' <span class="tag">⏸ معلّق</span>' : ''}${x.ord ? `<div class="mut" style="font-size:11px">في طلبات سابقة ${nf(x.ord)}</div>` : ''}</td><td data-l="الوحدة">${esc(x.r.unit || '')}</td><td class="n" data-l="الكمية الأساسية">${x.toOrd ? nf(x.toOrd) : '–'}</td><td class="n q5" data-l="كمية الدور الخامس">${x.q5 ? nf(x.q5) : '–'}</td><td></td><td class="n" data-l="الإجمالي الأساسي"><b>${x.val ? nf(x.val, 0) : '–'}</b></td><td class="n q5" data-l="إجمالي الخامس">${x.val5 ? nf(x.val5, 0) : '–'}</td><td></td><td data-l="اطلب قبل">${x.by ? fmtD(x.by) : '–'}</td><td data-l="الحالة"><span class="tag ${DUE[x.due][1]}">${DUE[x.due][0]}</span></td></tr>` +
        (x.toOrd > 0 || x.q5 > 0 ? x.ML.map(m => `<tr class="omr">${ed ? '<td></td>' : ''}<td></td><td data-l="الخامة">↳ ${esc(m.name)}</td><td data-l="الوحدة">${esc(m.unit)}</td><td class="n" data-l="الكمية الأساسية">${m.qty ? fq(m.qty) : '–'}</td><td class="n q5" data-l="كمية الخامس">${m.q5 ? fq(m.q5) : '–'}</td><td class="n${m.guide ? ' gdp' : ''}" data-l="سعر الوحدة">${m.rate ? nf(m.rate, m.rate < 100 ? 2 : 0) : '–'}</td><td class="n" data-l="الإجمالي الأساسي">${m.rate && m.qty ? nf(m.qty * m.rate, 0) : '–'}</td><td class="n q5" data-l="إجمالي الخامس">${m.rate && m.q5 ? nf(m.q5 * m.rate, 0) : '–'}</td><td data-l="الأنواع" style="font-size:12px">${m.brands ? esc(m.brands) : '<span class="mut">لسه متحددتش</span>'}</td><td></td><td></td></tr>`).join('') : '')).join(''); }).join('')}
    <tr class="otot">${ed ? '<td></td>' : ''}<td colspan="6"><b>إجمالي التوريدات (بالفلتر ده)</b></td><td class="n"><b>${nf(sum(flt, x => x.val), 0)}</b></td><td class="n q5"><b>${nf(sum(flt, x => x.val5), 0)}</b></td><td colspan="3" class="mut" style="font-size:11px">جنيه – أسعار استرشادية للخامات</td></tr></tbody></table></div></div>`}`)(false); }
  else if (V.tab === 'list') body = `<div class="acts" style="margin:6px 0">${[['live', 'الجارية'], ['ordered', 'اتطلبت'], ['delivered', 'اتوردت'], ['cancelled', 'ملغية'], ['all', 'الكل']].map(([k, l]) => `<button class="${V.st === k ? 'p' : ''}" data-ost="${k}">${l}</button>`).join('')}</div>
    ${OL.length ? `<div class="card" style="padding:0"><div class="scroll"><table class="actb stack"><thead><tr><th>رقم</th><th>الطلبية</th><th>المورد</th><th class="n">الخامات</th><th class="n">القيمة</th><th>مطلوبة يوم</th><th>الحالة</th><th></th></tr></thead><tbody>
    ${OL.map(o => { const ls = L.filter(l => l.order_id === o.id), rq2 = sum(ls, l => l.qty), rc = sum(ls, l => l.received_qty), late = o.need_date && o.need_date < T0 && !['delivered', 'cancelled'].includes(o.status);
      return `<tr><td data-l="رقم"><b>${o.no}</b></td><td data-l="الطلبية"><b>${esc(o.title)}</b>${o.phase_n ? `<div class="mut" style="font-size:11px">مرحلة ${o.phase_n}</div>` : ''}</td><td data-l="المورد">${esc(o.vendor_name || '–')}</td><td class="n" data-l="الخامات">${ls.length}${rq2 ? `<div class="mut" style="font-size:11px">وصل ${Math.round(rc / rq2 * 100)}%</div>` : ''}</td><td class="n" data-l="القيمة">${oVal(o) ? nf(oVal(o), 0) : '–'}</td><td data-l="مطلوبة يوم" class="${late ? 'bad' : ''}">${o.need_date ? fmtD(o.need_date) : '–'}</td><td data-l="الحالة"><span class="tag ${ORDS[o.status][1]}">${ORDS[o.status][0]}</span></td><td class="qa"><button class="xs" data-ord="${o.id}">فتح</button></td></tr>`; }).join('')}</tbody></table></div></div>` : '<div class="note">مفيش طلبيات بالفلتر ده. اعمل طلبية من «جدول الاحتياج» بزرار «عمل الطلبية» جنب توريدات التأسيس أو التشطيب.</div>'}`;
  else body = `<p class="mut" style="font-size:13px">كل سطر بيحدد إزاي بند المقايسة (توريد وتركيب) يتحوّل لخامات توريد: أول سطر الكلمات بتاعته تطابق اسم البند أو مجموعته (والوحدة لو محددة) هو اللي بيتطبق. المعدل = كمية الخامة لكل وحدة من البند شامل الهالك.${ed ? '' : ' (التعديل للمكتب الفني والإدارة)'}</p>${ed ? '<div class="acts"><button class="p" id="rcNew">+ معدل جديد</button></div>' : ''}
    <div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>الكلمات (بند / مجموعة)</th><th>وحدة البند</th><th>الخامات (المعدل لكل وحدة)</th><th>سعر الوحدة (ج)</th><th>الماركات</th><th></th></tr></thead><tbody>${REC.map(x => `<tr><td data-l="الكلمات" style="font-size:12px">${esc(x.pattern.split('|').slice(0, 5).join(' / '))}${x.project_id ? ' <span class="tag">للمشروع</span>' : ''}</td><td data-l="الوحدة">${esc(x.item_unit || 'أي وحدة')}</td><td data-l="الخامات" style="font-size:12px">${(x.materials || []).map(m => `${esc(m[0])}: <b>${m[2]}</b> ${esc(m[1])}`).join('<br>')}</td><td data-l="سعر الوحدة" style="font-size:12px">${(x.materials || []).map(m => m[4] != null ? `<span class="gdp">${nf(+m[4])}</span> / ${esc(m[1])}` : '<span class="mut">من سعر البند</span>').join('<br>')}</td><td data-l="الماركات" style="font-size:12px">${(x.materials || []).map(m => esc(m[3] || '–')).join('<br>')}</td><td class="qa">${ed ? `<button class="xs" data-rc="${x.id}">تعديل</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
  $('#main').innerHTML = `<div class="sthead"><div><h2 style="margin:0">طلبات التوريد – ما بعد الهيكل الخرساني</h2><p class="mut" style="margin:2px 0 0;font-size:13px">بعد الهيكل الخرساني ومن غير البنود المنفذة. كمية التوريد = كمية البند − المطلوب في طلبات سابقة. ميعاد الطلب = بداية النشاط في الجدول الزمني − مدة التوريد.</p></div><div class="acts" style="margin:0">${tabs.map(([k, l]) => `<button class="${V.tab === k ? 'p' : ''}" data-tab="${k}">${l}</button>`).join('')}<button id="orPrint" title="طباعة التاب الحالي – من نافذة الطباعة اختار حفظ PDF">🖨️ طباعة</button></div></div>${body}`;
  const re = () => renderOrders(), M = $('#main'), bar = () => { const b = $('#orBar'); if (b) { b.hidden = !V.sel.size; b.querySelector('span').textContent = `${V.sel.size} بند متعلّم`; } };
  const form = (o, pk = null) => { const d = document.createElement('dialog'); d.className = 'adlg'; d.style.maxWidth = '1050px';
    let lines = o ? L.filter(l => l.order_id === o.id).map(l => ({ ...l, name: l.description })) : pk.ls.filter(l => l.qty > 0).map(l => ({ name: l.name, unit: l.unit, qty: l.qty, brands: l.brands, src: 'البنود: ' + l.src.join('، '), rate: l.rate, received_qty: 0 }));
    const cover = o ? OI.filter(x => x.order_id === o.id) : [...pk.items].filter(([, q]) => q > 0).map(([item_id, qty]) => ({ item_id, qty }));
    const it0 = cover[0] && P.items.find(r => r.id === cover[0].item_id), sug = it0 ? vendorsFor(it0) : [], ph0 = o?.phase_n ?? (pk ? home[pk.k] : it0?.phase_n) ?? null, need0 = o?.need_date || pk?.by || '';
    const pkg0 = o ? o.pkg : pk.k, stg0 = o ? o.stage : pk.st, title0 = o?.title || pk?.title || (pk ? 'طلبية تقديرية – ' + OPKG[pk.k] : '');
    const tot = () => sum(lines, l => l.qty * (l.rate || 0));
    const draw = () => { d.querySelector('#olT').innerHTML = lines.map((l, k) => `<tr><td class="ck"><input type="checkbox" data-lpr="${k}"${l.np ? '' : ' checked'} title="يدخل في الطباعة والواتساب"></td><td><input data-ln="${k}" value="${esc(l.name)}" style="width:100%;min-width:220px"${ed ? '' : ' disabled'}><div class="mut" style="font-size:11px">${esc(l.src || '')}</div></td><td>${esc(l.unit || '')}</td><td class="n"><input type="number" step="any" data-lq="${k}" value="${+l.qty}" style="width:90px"${ed ? '' : ' disabled'}></td><td class="n"><input type="number" step="any" data-lp="${k}" value="${l.rate ?? ''}" placeholder="سعر الوحدة" style="width:90px"${ed ? '' : ' disabled'}></td><td class="n" data-lt="${k}"><b>${l.rate ? nf(l.qty * l.rate, 0) : '–'}</b></td><td><input data-lb="${k}" value="${esc(l.brands || '')}" style="width:100%;min-width:170px"${ed ? '' : ' disabled'}></td><td class="n"><input type="number" step="any" data-lr="${k}" value="${+l.received_qty || 0}" style="width:80px"${ed ? '' : ' disabled'}></td><td>${ed ? `<button type="button" class="xs" data-ldel="${k}">✕</button>` : ''}</td></tr>`).join('') + `<tr class="tot"><td colspan="5">إجمالي الطلبية</td><td class="n" id="olTot">${tot() ? nf(tot(), 0) : '–'}</td><td colspan="3"></td></tr>`; };
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${o ? 'طلبية توريد رقم ' + o.no : '+ طلبية توريد جديدة'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    <label style="grid-column:1/-1">عنوان الطلبية<input name="title" required value="${esc(title0)}"></label>
    <label>المورد<input name="vn" list="orVL" value="${esc(o?.vendor_name || '')}" placeholder="${sug.length ? 'مقترح: ' + esc(sug.slice(0, 3).map(v => v.name).join('، ')) : 'اسم المورد'}"><datalist id="orVL">${[...sug, ...P.vendors.filter(v => !sug.includes(v))].map(v => `<option value="${esc(v.name)}">`).join('')}</datalist></label>
    <label>مطلوبة في الموقع يوم<input type="date" name="need" value="${need0}"></label><label>تاريخ الطلب من المورد<input type="date" name="od" value="${o?.order_date || ''}"></label>
    <label>الحالة<select name="st">${Object.entries(ORDS).map(([k, l]) => `<option value="${k}"${k === (o?.status || 'draft') ? ' selected' : ''}>${l[0]}</option>`).join('')}</select></label>
    <label style="grid-column:1/-1">ملاحظات / مواصفات<input name="notes" value="${esc(o?.notes || 'توريد فقط بدون تركيب – المواصفات والعينات حسب المعتمد من الاستشاري')}"></label>
    <div style="grid-column:1/-1" class="scroll"><table class="stack"><thead><tr><th class="ck" title="يدخل في الطباعة والواتساب">🖨️</th><th>الخامة</th><th>الوحدة</th><th class="n">الكمية</th><th class="n">سعر الوحدة</th><th class="n">الإجمالي</th><th>الأنواع (أكبر 3 شركات)</th><th class="n">الوارد</th><th></th></tr></thead><tbody id="olT"></tbody></table></div>
    ${ed ? '<div style="grid-column:1/-1"><button type="button" id="olAdd" class="xs">+ بند</button></div>' : ''}
    <div class="acts" style="grid-column:1/-1">${ed ? '<button class="p">حفظ</button>' : ''}${o ? `<button type="button" id="olPr">🖨️ طباعة</button><button type="button" id="olWa">واتساب للمورد</button>${ed ? '<button type="button" class="danger" id="olDel">حذف</button>' : ''}` : ''}</div></form>`;
    document.body.append(d); d.showModal(); draw(); const f = d.querySelector('form');
    d.oninput = e => { const t = e.target.dataset, v = e.target.value; if (t.ln != null) lines[t.ln].name = v; if (t.lb != null) lines[t.lb].brands = v; if (t.lq != null) lines[t.lq].qty = +v || 0; if (t.lp != null) lines[t.lp].rate = v === '' ? null : +v; if (t.lr != null) lines[t.lr].received_qty = +v || 0; if (t.lpr != null) lines[t.lpr].np = !e.target.checked; if (t.lq != null || t.lp != null) { const k2 = t.lq ?? t.lp, l2 = lines[k2], c2 = d.querySelector(`[data-lt="${k2}"]`); if (c2) c2.innerHTML = `<b>${l2.rate ? nf(l2.qty * l2.rate, 0) : '–'}</b>`; const x = d.querySelector('#olTot'); if (x) x.textContent = tot() ? nf(tot(), 0) : '–'; } };
    const printO = () => { if (!lines.some(l => !l.np)) return toast('علّم خامة واحدة على الأقل للطباعة'); const w = open('', '_blank'); if (!w) return toast('افتح النوافذ المنبثقة'); const proj = P.proj || S.projects.find(p => p.id === pid);
      w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>طلبية توريد ${o.no}</title><style>body{font-family:"Segoe UI",Tahoma,sans-serif;margin:24px;color:#111}h1{font-size:19px;margin:0}table{border-collapse:collapse;width:100%;margin-top:12px}th,td{border:1px solid #999;padding:6px 8px;font-size:12.5px}th{background:#f3f1ec}.n{text-align:left}.hd{display:flex;justify-content:space-between;gap:12px;margin:10px 0}.sig{display:flex;justify-content:space-around;margin-top:50px;font-weight:700}@page{size:A4;margin:14mm}</style></head><body>
      <h1>طلب توريد رقم ${o.no} – ${esc(proj.name)}</h1><div class="hd"><div><b>${esc(f.title.value)}</b><br>المورد: ${esc(f.vn.value || '–')}</div><div>التاريخ: ${fmtD(f.od.value || T0)}<br>مطلوبة في الموقع: ${f.need.value ? fmtD(f.need.value) : '–'}</div></div>
      <table><thead><tr><th>م</th><th>الخامة</th><th>الوحدة</th><th class="n">الكمية</th><th class="n">سعر الوحدة</th><th class="n">الإجمالي</th><th>الأنواع المقبولة (أكبر 3 شركات)</th></tr></thead><tbody>${lines.filter(l => !l.np).map((l, k) => `<tr><td>${k + 1}</td><td>${esc(l.name)}${l.src ? `<div style="font-size:10.5px;color:#666">${esc(l.src)}</div>` : ''}</td><td>${esc(l.unit || '')}</td><td class="n">${fq(l.qty)}</td><td class="n">${l.rate ? nf(l.rate, l.rate < 100 ? 2 : 0) : '–'}</td><td class="n">${l.rate ? nf(l.qty * l.rate, 0) : '–'}</td><td>${esc(l.brands || '')}</td></tr>`).join('')}<tr><td colspan="5"><b>إجمالي الطلبية</b></td><td class="n"><b>${nf(sum(lines.filter(l => !l.np), l => l.qty * (l.rate || 0)), 0)}</b></td><td>جنيه</td></tr></tbody></table>
      <p><b>ملاحظات:</b> ${esc(f.notes.value || '')}</p><div class="sig"><span>المكتب الفني</span><span>مدير المشروع</span><span>المشتريات</span></div><script>onload=()=>print()<\/script></body></html>`); w.document.close(); };
    d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); return; }
      const x = e.target.closest('[data-ldel]'); if (x) { lines.splice(+x.dataset.ldel, 1); draw(); return; }
      if (e.target.id === 'olAdd') { lines.push({ name: '', unit: 'عدد', qty: 0, brands: '', rate: null, received_qty: 0 }); draw(); return; }
      if (e.target.id === 'olPr') return printO();
      if (e.target.id === 'olWa') { const v = P.vendors.find(v => v.name === f.vn.value), ph = (v?.whatsapp || v?.phone || '').replace(/\D/g, '').replace(/^0/, '20'); const txt = `طلبية توريد رقم ${o.no} – ${(P.proj || {}).name || ''}\n${f.title.value}\n` + lines.filter(l => !l.np).map((l, k) => `${k + 1}. ${l.name} – ${fq(l.qty)} ${l.unit || ''}${l.brands ? ` (${l.brands})` : ''}`).join('\n') + (f.need.value ? `\nمطلوبة في الموقع يوم ${fmtD(f.need.value)}` : '') + '\nتوريد فقط بدون تركيب'; open(`https://wa.me/${ph}?text=${encodeURIComponent(txt)}`, '_blank'); return; }
      if (e.target.id === 'olDel' && confirm(`تحذف طلبية رقم ${o.no}؟`)) { const { error } = await S.sb.from('supply_orders').delete().eq('id', o.id); if (error) return toast(error.message); d.close(); d.remove(); toast('اتحذفت'); re(); } };
    f.onsubmit = async e => { e.preventDefault(); lines = lines.filter(l => l.name.trim()); if (!lines.length) return toast('الطلب مفيهوش بنود');
      const vn = f.vn.value.trim(), vd = P.vendors.find(v => v.name === vn) || (vn ? await vendEnsure(vn, 'supply') : null), rc = sum(lines, l => l.received_qty), rq2 = sum(lines, l => l.qty);
      let st = f.st.value; if (!['cancelled', 'draft', 'requested'].includes(st) && rq2 > 0) st = rc >= rq2 ? 'delivered' : rc > 0 ? 'partial' : st;
      const v = { project_id: pid, pkg: pkg0 || null, stage: stg0 || null, title: f.title.value.trim(), vendor_id: vd?.id || null, vendor_name: vn || null, phase_n: ph0, status: st, need_date: f.need.value || null, order_date: f.od.value || (st === 'ordered' ? T0 : null), notes: f.notes.value.trim() || null, updated_at: new Date().toISOString() };
      let oid = o?.id; if (o) { const { error } = await S.sb.from('supply_orders').update(v).eq('id', oid); if (error) return toast(error.message); const { error: e1 } = await S.sb.from('supply_order_lines').delete().eq('order_id', oid); if (e1) return toast(e1.message); }
      else { v.no = (Math.max(0, ...O.map(x => x.no)) || 0) + 1; const { data, error } = await S.sb.from('supply_orders').insert(v).select('id').single(); if (error) return toast(error.message); oid = data.id;
        const { error: e3 } = await S.sb.from('supply_order_items').insert(cover.map(c => ({ order_id: oid, item_id: c.item_id, qty: c.qty }))); if (e3) return toast(e3.message); }
      const { error: e2 } = await S.sb.from('supply_order_lines').insert(lines.map((l, k) => ({ order_id: oid, description: l.name.trim(), unit: l.unit || null, qty: +l.qty || 0, rate: l.rate ?? null, received_qty: +l.received_qty || 0, brands: l.brands || null, src: l.src || null, sort: k })));
      if (e2) return toast(e2.message); d.close(); d.remove(); if (!o) { V.sel.clear(); V.tab = 'list'; } toast(o ? 'اتحفظت الطلبية' : 'اتعملت طلبية التوريد رقم ' + v.no); re(); }; };
  const rcForm = x => { const d = document.createElement('dialog'); d.className = 'adlg'; d.style.maxWidth = '820px';
    d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x ? 'تعديل معدل خامات' : '+ معدل خامات جديد'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    <label style="grid-column:1/-1">الكلمات اللي في اسم البند أو مجموعته (مفصولة بـ |)<input name="pat" required value="${esc(x?.pattern || '')}"></label>
    <label>وحدة البند (فاضي = أي وحدة)<input name="u" value="${esc(x?.item_unit || '')}"></label><label>الترتيب (الأصغر بيتطبق الأول)<input name="s" type="number" value="${x?.sort ?? 5}"></label>
    <label class="chk"><input type="checkbox" name="pj"${x?.project_id ? ' checked' : ''}> للمشروع ده بس</label>
    <label style="grid-column:1/-1">الخامات – كل سطر: الخامة | الوحدة | المعدل لكل وحدة بند | الماركات | سعر الوحدة (فاضي = يتحسب من سعر البند) – اكتب «نفس وحدة البند» لو الخامة بنفس وحدته<textarea name="m" rows="6" style="width:100%;direction:rtl">${esc((x?.materials || []).map(m => m.map(v => v ?? '').join(' | ')).join('\n'))}</textarea></label>
    <div class="acts" style="grid-column:1/-1"><button class="p">حفظ</button>${x ? '<button type="button" class="danger" id="rcDel">حذف</button>' : ''}</div></form>`;
    document.body.append(d); d.showModal(); const f = d.querySelector('form');
    d.onclick = async e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } if (e.target.id === 'rcDel' && confirm('تحذف المعدل ده؟')) { const { error } = await S.sb.from('supply_recipes').delete().eq('id', x.id); if (error) return toast(error.message); d.close(); d.remove(); re(); } };
    f.onsubmit = async e => { e.preventDefault(); try { new RegExp(f.pat.value); } catch { return toast('الكلمات فيها رمز غلط'); }
      const mats = f.m.value.split('\n').map(s => s.split('|').map(t => t.trim())).filter(a => a[0]).map(([n, u, r, b, p]) => [n, u || 'عدد', +r || 1, b || '', p && +p > 0 ? +p : null]); if (!mats.length) return toast('اكتب خامة واحدة على الأقل');
      const v = { pattern: f.pat.value.trim(), item_unit: f.u.value.trim() || null, sort: +f.s.value || 0, materials: mats, project_id: f.pj.checked ? pid : null, updated_at: new Date().toISOString() };
      const { error } = x ? await S.sb.from('supply_recipes').update(v).eq('id', x.id) : await S.sb.from('supply_recipes').insert(v); if (error) return toast(error.message); d.close(); d.remove(); toast('اتحفظ'); re(); }; };
  const printTab = (only = false) => { const proj = P.proj || S.projects.find(p => p.id === pid), w = open('', '_blank'); if (!w) return toast('افتح النوافذ المنبثقة');
    const phL = V.ph ? ' – مرحلة ' + V.ph + '. ' + (P.phaseProg.find(x => String(x.n) === V.ph)?.name || '') : '';
    let title, head, rowsH;
    if (V.tab === 'need' && V.nv !== 'items') { const SEL = only && V.pl.size, PKP = PKF.map(B => SEL ? { ...B, ls: B.ls.filter(l => V.pl.has(plk(B, l))) } : B).filter(B => B.ls.length).map(B => SEL ? { ...B, val: sum(B.ls, l => l.qty * (l.rate || 0)), val5: sum(B.ls, l => l.q5 * (l.rate || 0)) } : B);
      title = (SEL ? 'طلب توريد – خامات مختارة' : 'الطلبيات المجمّعة بالقيم الإجمالية') + phL; head = ['م', 'الخامة', 'الوحدة', 'الكمية الأساسية (حتى الرابع)', 'كمية الدور الخامس', 'سعر الوحدة', 'الإجمالي', 'إجمالي الخامس', 'الأنواع (أكبر 3 شركات)'];
      const d0 = v => v ? nf(v, 0) : '–'; rowsH = []; [...new Set(PKP.map(B => home[B.k]))].sort((a, b) => a - b).forEach(n => PKP.filter(B => home[B.k] === n).sort((a, b) => pkOrd.indexOf(a.k) - pkOrd.indexOf(b.k) || (a.st < b.st ? 1 : -1)).forEach(B => {
        rowsH.push(['', `<b>${n}. ${esc(OPKG[B.k])}</b>${B.by && B.left ? ` <small>(اطلب قبل ${fmtD(B.by)})</small>` : ''}`, '', '', '', '', `<b>${d0(B.val)}</b>`, `<b>${d0(B.val5)}</b>`, B.ords.size ? 'طلبية رقم ' + [...B.ords].join('، ') : '']);
        B.ls.forEach((l, k) => rowsH.push([k + 1, esc(l.name), esc(l.unit), l.qty ? fq(l.qty) : '–', l.q5 ? fq(l.q5) : '–', l.rate ? nf(l.rate, l.rate < 100 ? 2 : 0) : '–', l.rate ? d0(l.qty * l.rate) : '–', l.rate ? d0(l.q5 * l.rate) : '–', esc(l.brands || '–')])); }));
      rowsH.push(['', '<b>الإجمالي</b>', '', '', '', '', `<b>${nf(sum(PKP, B => B.val), 0)}</b>`, `<b>${nf(sum(PKP, B => B.val5), 0)}</b>`, 'جنيه – أسعار استرشادية']); }
    else if (V.tab === 'need') { title = 'طلبات التوريد المطلوبة – ما بعد الهيكل الخرساني (بدون البنود المنفذة)' + phL; head = ['م', 'رقم البند', 'البند / الخامة', 'الوحدة', 'الكمية الأساسية (حتى الرابع)', 'كمية الدور الخامس', 'سعر الوحدة', 'الإجمالي الأساسي', 'إجمالي الخامس', 'الأنواع (أكبر 3 شركات)', 'اطلب قبل'];
      const FX = flt.filter(x => x.toOrd > 0 || x.q5 > 0), d0 = v => v ? nf(v, 0) : '–'; rowsH = FX.flatMap((x, k) => [[`<b>${k + 1}</b>`, `<b>${esc(x.r.code)}</b>`, `<b>${esc(x.nm)}</b>`, esc(x.r.unit || ''), x.toOrd ? nf(x.toOrd) : '–', x.q5 ? nf(x.q5) : '–', '', `<b>${d0(x.val)}</b>`, d0(x.val5), '', x.by ? fmtD(x.by) : '–'],
        ...x.ML.map(m => ['', '', '↳ ' + esc(m.name), esc(m.unit), m.qty ? fq(m.qty) : '–', m.q5 ? fq(m.q5) : '–', m.rate ? nf(m.rate, m.rate < 100 ? 2 : 0) : '–', m.rate ? d0(m.qty * m.rate) : '–', m.rate ? d0(m.q5 * m.rate) : '–', esc(m.brands || '–'), ''])]);
      rowsH.push(['', '', '<b>الإجمالي</b>', '', '', '', '', `<b>${nf(sum(FX, x => x.val), 0)}</b>`, `<b>${nf(sum(FX, x => x.val5), 0)}</b>`, 'جنيه – أسعار استرشادية', '']); }
    else if (V.tab === 'list') { title = 'الطلبيات'; head = ['رقم', 'الطلبية', 'المورد', 'الخامات (الكمية × السعر)', 'القيمة', 'مطلوبة يوم', 'الحالة'];
      rowsH = OL.map(o => [o.no, esc(o.title), esc(o.vendor_name || '–'), L.filter(l => l.order_id === o.id).map(l => `${esc(l.description)}: <b>${fq(+l.qty)}</b> ${esc(l.unit || '')}${l.rate ? ` × ${nf(+l.rate, l.rate < 100 ? 2 : 0)}` : ''}${l.brands ? ` <small>(${esc(l.brands)})</small>` : ''}`).join('<br>'), nf(oVal(o), 0), o.need_date ? fmtD(o.need_date) : '–', ORDS[o.status][0]]); }
    else { title = 'الخامات والماركات المعتمدة لكل نوع بند'; head = ['نوع البند (الكلمات)', 'وحدة البند', 'الخامة', 'المعدل لكل وحدة', 'سعر الوحدة', 'الماركات'];
      rowsH = REC.flatMap(x => (x.materials || []).map((m, i) => [i ? '' : esc(x.pattern.split('|').slice(0, 4).join(' / ')), i ? '' : esc(x.item_unit || 'أي وحدة'), esc(m[0]), m[2] + ' ' + esc(m[1]), m[4] != null ? nf(+m[4]) : 'من سعر البند', esc(m[3] || '–')])); }
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:"Segoe UI",Tahoma,sans-serif;margin:20px;color:#111}h1{font-size:18px;margin:0 0 4px}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #999;padding:5px 7px;font-size:12px;vertical-align:top}th{background:#f3f1ec}small{color:#555}@page{size:A4 landscape;margin:12mm}</style></head><body><h1>${esc(title)} – ${esc(proj.name)}</h1><div style="font-size:12px;color:#555">${fmtD(T0)} · توريد فقط بدون تركيب · ${rowsH.length} سطر</div>
      <table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rowsH.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table><script>onload=()=>print()<\/script></body></html>`); w.document.close(); };
  const plBar = () => { const b = $('#plBar'); if (b) { b.hidden = !V.pl.size; b.querySelector('span').textContent = `${V.pl.size} خامة محددة للطباعة`; } };
  M.onclick = e => { if (e.target.id === 'orPrint' && V.tab === 'need' && V.nv !== 'items') return V.res ? printSheet() : toast('اختار البنود ودوس «تمام» الأول');
    if (e.target.id === 'orPrint') return printTab();
    if (e.target.closest('#pkGo')) { if (!PIK.some(o => V.si.has(o.x.r.id))) return toast('اختار بند واحد على الأقل'); V.res = true; return re(); }
    if (e.target.id === 'pkBack') { V.res = false; return re(); }
    if (e.target.id === 'pkPrint') return printSheet();
    if (e.target.id === 'pkAll' || e.target.id === 'pkNone') { const on = e.target.id === 'pkAll'; PIK.filter(o => !V.pq || (o.x.r.code + ' ' + o.x.nm).includes(V.pq)).forEach(o => on ? V.si.add(o.x.r.id) : V.si.delete(o.x.r.id)); return re(); }
    if (e.target.id === 'pkWa') { const { ls } = sheetLines(); const t = `طلب عرض سعر توريد – ${P.proj?.name || ''}\n` + ls.map((l, i) => `${i + 1}. ${l.name} – ${nf(l.qty, l.qty % 1 ? 2 : 0)} ${l.unit}${l.brands ? ` (${l.brands})` : ''}`).join('\n') + '\nبرجاء إرسال سعر الوحدة والماركة ومدة التوريد.'; return open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); }
    if (e.target.id === 'pkSave') { const { sel, ls } = sheetLines(); const cnt = {}; sel.forEach(o => cnt[o.k] = (cnt[o.k] || 0) + 1); const k = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0] || 'misc';
      return form(null, { k, st: 'a', title: 'طلبية تقديرية – ' + [...new Set(sel.map(o => OPKG[o.k].replace(/ \(.*$/, '')))].join(' + '), ls: ls.map(l => ({ ...l, rate: V.pp ? l.rate : null })), items: new Map(sel.map(o => [o.x.r.id, o.x.toOrd + (V.f5 ? o.x.q5 : 0)])), by: sel.map(o => o.x.by).filter(Boolean).sort()[0] || '' }); } if (e.target.id === 'plPr') return printTab(true); if (e.target.id === 'plClr') { V.pl.clear(); M.querySelectorAll('[data-pl],[data-plall]').forEach(c => c.checked = false); return plBar(); } const t = e.target.closest('[data-tab]'); if (t) { V.tab = t.dataset.tab; return re(); }
    const vw = e.target.closest('[data-view]'); if (vw) { V.view = vw.dataset.view; return re(); }
    const du = e.target.closest('[data-due]'); if (du) { V.due = V.due === du.dataset.due ? '' : du.dataset.due; return re(); }
    const os = e.target.closest('[data-ost]'); if (os) { V.st = os.dataset.ost; return re(); }
    const od = e.target.closest('[data-ord]'); if (od) return form(O.find(o => o.id === od.dataset.ord));
    const rc = e.target.closest('[data-rc]'); if (rc) return rcForm(REC.find(x => x.id === rc.dataset.rc));
    if (e.target.id === 'rcNew') return rcForm(null);
    const pg = e.target.closest('[data-pkgo]'); if (pg) { V.pk = pg.dataset.pkgo; V.pl.clear(); re(); return scrollTo({ top: 0, behavior: 'smooth' }); }
    if (e.target.id === 'pkPr') { const B = PKS.find(x => x.key === V.pk); if (B) { const keep = new Set(V.pl); V.pl = new Set(B.ls.map(l => plk(B, l))); printTab(true); V.pl = keep; } return; }
    const ob = e.target.closest('[data-ord]'); if (ob) { const o = O.find(x => x.id === ob.dataset.ord); if (o) return form(o); }
    const mk = e.target.closest('[data-mkp]'); if (mk) { e.preventDefault(); return form(null, PKS.find(B => B.key === mk.dataset.mkp)); }
    const nv = e.target.closest('[data-nv]'); if (nv) { V.nv = nv.dataset.nv; return re(); }
    if (e.target.id === 'orClr') { V.sel.clear(); return re(); } };
  M.onchange = e => { const s = e.target.dataset.sel, g = e.target.dataset.gsel, pl = e.target.dataset.pl, pa = e.target.dataset.plall;
    const upd = k => { const n = PIK.filter(o => V.si.has(o.x.r.id)).length, nb = $('#pkN'); if (nb) nb.textContent = n; if (k) { const G = PIK.filter(o => o.k === k), c = G.filter(o => V.si.has(o.x.r.id)).length, el = M.querySelector(`[data-pgc="${k}"]`), ga = M.querySelector(`[data-pga="${k}"]`); if (el) el.textContent = (c ? c + ' / ' : '') + G.length + ' بند'; if (ga) ga.checked = c === G.length; } };
    if (e.target.dataset.pi) { const id = e.target.dataset.pi; e.target.checked ? V.si.add(id) : V.si.delete(id); e.target.closest('.pit').classList.toggle('on', e.target.checked); return upd(e.target.dataset.pk); }
    if (e.target.dataset.pga) { const k = e.target.dataset.pga; e.target.closest('details').querySelectorAll('[data-pi]').forEach(c => { c.checked = e.target.checked; c.closest('.pit').classList.toggle('on', c.checked); e.target.checked ? V.si.add(c.dataset.pi) : V.si.delete(c.dataset.pi); }); return upd(k); }
    if (e.target.id === 'pk5') { V.f5 = e.target.checked; return V.res ? re() : undefined; }
    if (e.target.id === 'pkPP') { V.pp = e.target.checked; return re(); }
    if (pl) { e.target.checked ? V.pl.add(pl) : V.pl.delete(pl); return plBar(); }
    if (pa) { e.target.closest('table').querySelectorAll('[data-pl]').forEach(c => { c.checked = e.target.checked; e.target.checked ? V.pl.add(c.dataset.pl) : V.pl.delete(c.dataset.pl); }); return plBar(); }
    if (s) { e.target.checked ? V.sel.add(s) : V.sel.delete(s); return bar(); }
    if (g) { flt.filter(x => x.r.phase_n + '|' + x.r.group_name === g && x.toOrd > 0).forEach(x => e.target.checked ? V.sel.add(x.r.id) : V.sel.delete(x.r.id)); return re(); }
    if (e.target.id === 'orPk') { V.pk = e.target.value; V.pl.clear(); return re(); }
    if (e.target.id === 'pkQ') { V.pq = e.target.value.trim(); return re(); }
    if (e.target.id === 'orPh') { V.ph = e.target.value; re(); } if (e.target.id === 'orB') { V.b = e.target.value; re(); } if (e.target.id === 'orDue') { V.due = e.target.value; re(); }
    if (e.target.id === 'orQ') { V.q = e.target.value.trim(); re(); } if (e.target.id === 'orFit') { V.fit = Math.max(+e.target.value || 0, 0); return re(); } if (e.target.id === 'orLead') { V.lead = Math.max(+e.target.value || 0, 0); re(); } };
}
// رسم التدفق المالي الشهري: أعمدة المطلوب من المالك (مقسّمة بالمراحل) + خط الطلبيات المستحقة للموردين + جدول زمني للمراحل
const MPAL = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];
function meetFlowChart({ flows, openInv, orders, nM, T0, own, PP, FEE, phName }) {
  const D = s => Date.parse(s), d0 = new Date(T0.slice(0, 7) + '-01T00:00:00Z'), MS = [];
  for (let k = 0; k <= nM; k++) { const d = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + k, 1)); MS.push(d.toISOString().slice(0, 10)); }
  const mi = s => { if (!s || D(s) < D(MS[0])) return 0; for (let k = 0; k < nM; k++) if (D(s) < D(MS[k + 1])) return k; return -1; };
  const AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], mLbl = k => { const d = new Date(MS[k]); return AR[d.getUTCMonth()] + ' ' + String(d.getUTCFullYear()).slice(2); };
  const col = n => MPAL[(n - 1) % 8], M = Array.from({ length: nM }, () => ({ ph: {}, adv: {}, oi: 0, ord: 0, ordEst: false, ordN: 0 }));
  flows.forEach(f => { const n = f.x.n, rem = f.B * (1 - Math.min(f.x.pct, 1)); if (f.ask > 1) { M[0].adv[n] = (M[0].adv[n] || 0) + f.ask; }
    if (!f.s0 || !f.s1) return; const from = D(f.s1) < D(T0) ? null : (D(f.s0) > D(T0) ? f.s0 : T0);
    if (!from) { M[0].ph[n] = (M[0].ph[n] || 0) + rem * (PP + FEE); if (f.advRem > 1) M[0].adv[n] = (M[0].adv[n] || 0) + f.advRem; return; }
    const tot = Math.max((D(f.s1) - D(from)) / 864e5, 1);
    for (let k = 0; k < nM; k++) { const a = Math.max(D(MS[k]), D(from)), b = Math.min(D(MS[k + 1]), D(f.s1)); if (b > a) M[k].ph[n] = (M[k].ph[n] || 0) + rem * ((b - a) / 864e5 / tot) * (PP + FEE); }
    const ka = mi(from); if (ka >= 0 && f.advRem > 1) M[ka].adv[n] = (M[ka].adv[n] || 0) + f.advRem; });
  M[0].oi = openInv.reduce((t, o) => t + o.due, 0);
  orders.forEach(o => { const k = mi(o.date); if (k < 0) return; M[k].ord += o.val; M[k].ordN++; if (o.est) M[k].ordEst = true; });
  const PHN = [...new Set(flows.map(f => f.x.n))].filter(n => M.some(m => (m.ph[n] || 0) + (m.adv[n] || 0) > 1)).sort((a, b) => a - b);
  const own_ = m => PHN.reduce((t, n) => t + (m.ph[n] || 0) + (m.adv[n] || 0), 0) + m.oi;
  const mm = v => v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + ' م' : v >= 1e3 ? Math.round(v / 1e3) + ' ألف' : '0';
  const pv = (m, n) => (m.ph[n] || 0) + (m.adv[n] || 0), LAY = [...(M.some(m => m.oi > 1) ? [{ k: 'oi', c: '#8a8f98', l: 'مستخلصات مقدمة', v: m => m.oi }] : []), ...PHN.map(n => ({ k: n, c: col(n), l: n + '. ' + phName(n), v: m => pv(m, n) }))];
  // 1) شريط الشهور: كارت لكل شهر بالإجمالي وتقسيمه
  const totM = M.map(own_), mxM = Math.max(1, ...totM);
  const cards = `<div class="mcards">${M.map((m, k) => { const t = totM[k], top = LAY.map(l => [l, l.v(m)]).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]);
    return `<div class="mcard2${k === M.reduce((b, _, i) => totM[i] > totM[b] ? i : b, 0) ? ' peak' : ''}"><div class="mmon">${mLbl(k)}</div><div class="mtot">${mm(t)}<small> ج.م</small></div>
    <div class="mstrip">${top.map(([l, v]) => `<i style="width:${v / Math.max(t, 1) * 100}%;background:${l.c}" title="${esc(l.l + ': ' + nf(v, 0))}"></i>`).join('')}</div>
    <div class="mtop">${top.slice(0, 3).map(([l, v]) => `<div><i style="background:${l.c}"></i><span>${esc(l.l.replace(/^\d+\.\s*/, ''))}</span><b>${mm(v)}</b></div>`).join('')}${top.length > 3 ? `<div class="mut">+ ${top.length - 3} تاني</div>` : ''}</div>
    ${!own && m.ord > 1 ? `<div class="mord">📦 طلبيات للموردين ${mm(m.ord)}${m.ordEst ? '*' : ''}</div>` : ''}</div>`; }).join('<div class="marr">‹</div>')}</div>`;
  // 2) منحنى انسيابي مكدّس بالمراحل
  const W = 960, L = 160, R = 64, T = 22, H = 230, X = k => W - R - (W - L - R) * (nM === 1 ? 0.5 : k / (nM - 1)), y = v => T + H - v / mxM * H;
  const smooth = P2 => P2.reduce((d, p, i, a) => { if (!i) return `M${p[0]},${p[1]}`; const p0 = a[i - 2] || a[i - 1], p1 = a[i - 1], p3 = a[i + 1] || p; const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6], c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6]; return d + ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p[0]},${p[1]}`; }, '');
  let base = M.map(() => 0), area = `<svg viewBox="0 0 ${W} ${T + H + 34}" class="mflow" role="img" aria-label="منحنى التدفق المطلوب بالشهر" dir="ltr">`;
  [0, .5].forEach(t => area += `<line x1="${L}" x2="${W - R}" y1="${y(t * mxM)}" y2="${y(t * mxM)}" class="g"/><text x="${W - R + 10}" y="${y(t * mxM) + 4}" text-anchor="start" class="ax">${t ? mm(t * mxM) : '0'}</text>`);
  const labs = [];
  LAY.forEach(l => { const top = M.map((m, k) => base[k] + l.v(m)); if (Math.max(...M.map(l.v)) <= 1) return;
    const up = top.map((v, k) => [X(k), y(v)]), dn = base.map((v, k) => [X(k), y(v)]).reverse();
    area += `<path d="${smooth(up)} L${dn[0][0]},${dn[0][1]} ${smooth(dn).slice(1).replace(/^[^C]*/, '')} Z" fill="${l.c}" fill-opacity=".82" stroke="var(--card,#fff)" stroke-width="2"><title>${esc(l.l)}</title></path>`;
    const k = M.map(l.v).reduce((b, v, i, a) => v > a[b] ? i : b, 0); labs.push([l, (y(top[nM - 1]) + y(base[nM - 1])) / 2, M.map(l.v)[nM - 1]]); base = top; });
  M.forEach((m, k) => area += `<line x1="${X(k)}" x2="${X(k)}" y1="${T}" y2="${T + H}" class="g" stroke-dasharray="2 4"/><text x="${X(k)}" y="${T + H + 18}" text-anchor="middle" class="ax">${mLbl(k)}</text><text x="${X(k)}" y="${y(totM[k]) - 8}" text-anchor="middle" class="vl">${mm(totM[k])}</text><circle cx="${X(k)}" cy="${y(totM[k])}" r="3.5" fill="var(--ink,#222)"><title>${esc(mLbl(k) + ': ' + nf(totM[k], 0) + ' ج.م')}</title></circle>`);
  let ly = -99; labs.sort((a, b) => a[1] - b[1]).forEach(([l, yy, v]) => { yy = Math.max(yy, ly + 15); ly = yy; area += `<text x="${L - 10}" y="${yy + 4}" text-anchor="start" direction="rtl" class="gl" style="font-size:11px"><tspan fill="${l.c}">●</tspan> ${esc(l.l.replace(/^\d+\.\s*/, ''))}</text>`; });
  if (!own && M.some(m => m.ord > 1)) area += `<path d="${smooth(M.map((m, k) => [X(k), y(m.ord)]))}" class="oline"/>` + M.map((m, k) => m.ord > 1 ? `<circle cx="${X(k)}" cy="${y(m.ord)}" r="4" class="odot"><title>${esc(mLbl(k) + ' – طلبيات للموردين: ' + nf(m.ord, 0))}</title></circle>` : '').join('');
  area += `<line x1="${L}" x2="${W - R}" y1="${T + H}" y2="${T + H}" class="base"/></svg>`;
  // 3) التراكمي
  let cum = 0; const CU = totM.map(v => cum += v), mxC = Math.max(1, cum), H2 = 120, y2 = v => 26 + H2 - v / mxC * H2, cp = CU.map((v, k) => [X(k), y2(v)]);
  const cumSvg = `<svg viewBox="0 0 ${W} ${H2 + 56}" class="mflow" role="img" aria-label="المطلوب تراكمياً" dir="ltr"><path d="${smooth([[X(0), y2(0)], ...cp].slice(1))} L${X(nM - 1)},${y2(0)} L${X(0)},${y2(0)} Z" fill="#2a78d6" fill-opacity=".12"/><path d="${smooth(cp)}" fill="none" stroke="#2a78d6" stroke-width="2.5"/>${cp.map((p, k) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#2a78d6" stroke="var(--card,#fff)" stroke-width="2"/><text x="${p[0]}" y="${p[1] - 9}" text-anchor="middle" class="vl">${mm(CU[k])}</text><text x="${p[0]}" y="${H2 + 46}" text-anchor="middle" class="ax">${mLbl(k)}</text>`).join('')}<line x1="${L}" x2="${W - R}" y1="${y2(0)}" y2="${y2(0)}" class="base"/></svg>`;
  // الجدول الزمني للمراحل
  const GW = 960, GR = 200, GM = 16, gw = GW - GR - GM, gc = gw / nM, rh = 30, FL = flows.filter(f => f.s0 && f.s1 && D(f.s1) >= D(MS[0]) && D(f.s0) < D(MS[nM]));
  const gx = s => GW - GR - Math.min(Math.max((D(s) - D(MS[0])) / (D(MS[nM]) - D(MS[0])), 0), 1) * gw;
  let g = `<svg viewBox="0 0 ${GW} ${FL.length * rh + 34}" class="mflow" role="img" aria-label="الجدول الزمني للمراحل" dir="ltr">`;
  for (let k = 0; k < nM; k++) g += `<rect x="${GW - GR - gc * (k + 1)}" y="0" width="${gc}" height="${FL.length * rh + 22}" class="${k % 2 ? 'gz' : 'gz2'}"/><text x="${GW - GR - gc * k - gc / 2}" y="14" text-anchor="middle" class="ax">${mLbl(k)}</text>`;
  FL.forEach((f, i) => { const yy = 22 + i * rh, x1 = gx(f.s1), x2 = gx(f.s0), c = col(f.x.n), late = D(f.s1) < D(T0) && f.x.pct < 0.995;
    g += `<text x="${GW - GR + 10}" y="${yy + 19}" text-anchor="end" direction="rtl" class="gl">${esc(f.x.n + '. ' + phName(f.x.n))}</text>`;
    g += `<rect x="${x1}" y="${yy + 7}" width="${Math.max(x2 - x1, 3)}" height="16" rx="4" fill="${c}" fill-opacity=".22"><title>${esc(phName(f.x.n) + ': ' + fmtD(f.s0) + ' ← ' + fmtD(f.s1))}</title></rect>`;
    const xp = x2 - (x2 - x1) * Math.min(f.x.pct, 1); if (xp < x2 - 1) g += `<rect x="${xp}" y="${yy + 7}" width="${x2 - xp}" height="16" rx="4" fill="${c}"/>`;
    g += `<text x="${Math.max(x1, GM) + 4}" y="${yy + 19}" text-anchor="start" class="gp">${Math.round(f.x.pct * 100)}%${late ? ' ⚠' : ''}</text>`;
    if (!own) orders.filter(o => o.ph === f.x.n && o.date && D(o.date) >= D(MS[0]) && D(o.date) < D(MS[nM])).forEach(o => { const ox = gx(o.date); g += `<path d="M${ox} ${yy + 3} l6 6 -6 6 -6 -6z" class="odia"><title>${esc('طلبية ' + o.no + ' – ' + o.title + ' – مطلوبة ' + fmtD(o.date))}</title></path>`; }); });
  const tx = gx(T0); g += `<line x1="${tx}" x2="${tx}" y1="18" y2="${FL.length * rh + 22}" class="today"/><text x="${tx - 4}" y="${FL.length * rh + 32}" text-anchor="start" direction="rtl" class="ax">النهارده</text></svg>`;
  const leg = `<div class="mleg">${LAY.map(l => `<span><i style="background:${l.c}"></i>${esc(l.l)}</span>`).join('')}${!own && M.some(m => m.ord > 1) ? '<span><i class="ln"></i>طلبيات توريد مستحقة للموردين</span>' : ''}</div>`;
  const tbl = `<details class="gp"><summary><span>جدول الأرقام بالشهر</span></summary><table class="stack"><thead><tr><th>الشهر</th>${PHN.map(n => `<th class="n">${n}. ${esc(phName(n))}</th>`).join('')}<th class="n">مستخلصات مقدمة</th><th class="n">المطلوب من المالك</th>${own ? '' : '<th class="n">طلبيات للموردين</th>'}</tr></thead><tbody>${M.map((m, k) => `<tr><td>${mLbl(k)}</td>${PHN.map(n => `<td class="n">${(m.ph[n] || 0) + (m.adv[n] || 0) > 1 ? nf((m.ph[n] || 0) + (m.adv[n] || 0), 0) : '–'}</td>`).join('')}<td class="n">${m.oi > 1 ? nf(m.oi, 0) : '–'}</td><td class="n"><b>${nf(own_(m), 0)}</b></td>${own ? '' : `<td class="n">${m.ord > 1 ? nf(m.ord, 0) + (m.ordEst ? '*' : '') : '–'}</td>`}</tr>`).join('')}</tbody></table>${own ? '' : '<p class="mut" style="font-size:11px">* قيمة تقديرية: الطلبية لسه مالهاش أسعار مورد، فاتحسبت 65% من قيمة بنودها في المقايسة.</p>'}</details>`;
  const tot = M.reduce((t, m) => t + own_(m), 0), otot = M.reduce((t, m) => t + m.ord, 0), peak = M.reduce((b, m, k) => own_(m) > own_(M[b]) ? k : b, 0);
  const kp = `<div class="kpis"><div class="kpi k-warn"><b>${money(tot)}</b><span>المطلوب من المالك خلال ${nM} شهور</span></div><div class="kpi"><b>${mLbl(peak)}</b><span>أعلى شهر<br><small>${money(own_(M[peak]))} ج.م</small></span></div>${own ? '' : `<div class="kpi"><b>${money(otot)}</b><span>طلبيات توريد مستحقة للموردين<br><small>${orders.length} طلبية مفتوحة</small></span></div>`}</div>`;
  return `${kp}${cards}<div class="card mfwrap"><h4 style="margin:0 0 6px">منحنى المطلوب من المالك بالشهر – مقسّم بالمراحل</h4>${leg}${area}</div><div class="card mfwrap"><h4 style="margin:0 0 6px">المطلوب تراكمياً</h4>${cumSvg}</div><div class="card mfwrap"><h4 style="margin:0 0 6px">المراحل على الجدول الزمني${own ? '' : ' ومواعيد الطلبيات (◆)'}</h4>${g}</div>${tbl}`;
}
/* ---------------- تقرير الاجتماع ---------------- */
// تقرير بيتعرض في اجتماع المشروع: الإنجاز المنفذ (بدل التركيز على النسبة الكلية) + جاهزية التسعير للمراحل الجاية + التدفقات المطلوبة مربوطة بالمراحل
// الجدول الزمني المختصر في تقرير الاجتماع: المخطط × الفعلي لكل مرحلة
function meetGantt(PH, A, T0) {
  const R = PH.map(x => { const L = A.filter(a => a.phase_n === x.n && a.start && a.finish); if (!L.length) return null; const s0 = L.map(a => a.start).sort()[0], s1 = L.map(a => a.finish).sort().pop(); return { x, s0, s1 }; }).filter(Boolean);
  if (!R.length) return '<p class="mut">مفيش جدول زمني متسجل للمراحل.</p>';
  const D = d => Date.parse(d), lo = Math.min(...R.map(r => D(r.s0))), hi = Math.max(...R.map(r => D(r.s1)), D(T0) + 30 * 864e5), span = hi - lo, X = d => Math.max(0, Math.min(100, (D(d) - lo) / span * 100));
  const months = []; for (let d = new Date(lo); d.getTime() <= hi; d.setMonth(d.getMonth() + 1, 1)) months.push(new Date(d));
  const step = Math.max(1, Math.ceil(months.length / (innerWidth < 600 ? 4 : 12))), mn = ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'];
  let late = 0, ahead = 0, ok = 0;
  const rows = R.map(({ x, s0, s1 }) => { const act = Math.min(x.pct, 1), pl = Math.max(0, Math.min(1, (D(T0) - D(s0)) / Math.max(D(s1) - D(s0), 864e5))), dv = act - pl, done = act >= 0.995;
    const [c, t] = done ? ['ok', '✓ خلصت'] : pl === 0 && act === 0 ? ['', 'لسه'] : dv < -0.05 ? ['bad', `متأخرة ${Math.round(-dv * 100)}%`] : dv > 0.05 ? ['ok', `متقدمة ${Math.round(dv * 100)}%`] : ['ok', 'في الميعاد'];
    if (!done && c === 'bad') late++; else if (!done && dv > 0.05) ahead++; else if (!done && t !== 'لسه') ok++;
    const l = X(s0), w = Math.max(X(s1) - l, 1.2);
    return `<div class="gtr"><div class="gtn"><b>${x.n}. ${esc(x.name)}</b><span>${fmtD(s0)} ← ${fmtD(s1)}</span></div><div class="gtt"><div class="gtb${done ? ' done' : ''}" style="inset-inline-start:${l}%;width:${w}%"><i style="width:${act * 100}%"></i></div></div><div class="gts"><b>${Math.round(act * 100)}%</b><span class="${c}">${t}</span></div></div>`; }).join('');
  return `<div class="gtsum"><span class="bad">${late} متأخرة</span><span class="ok">${ok} في الميعاد</span>${ahead ? `<span class="ok">${ahead} متقدمة</span>` : ''}<span class="mut">البرتقالي = المنفذ من مدة المرحلة · الخط الأحمر = النهارده (لو البرتقالي موصلش للخط تبقى متأخرة)</span></div>
  <div class="gant card"><div class="gtr gth"><div class="gtn"></div><div class="gtt">${months.map((m, k) => k % step ? '' : `<span style="inset-inline-start:${X(m.toISOString().slice(0, 10))}%">${mn[m.getMonth()]}${m.getMonth() === 0 || k === 0 ? ' ' + String(m.getFullYear()).slice(2) : ''}</span>`).join('')}</div><div class="gts"></div></div>
  ${rows}<div class="gtoday" style="--x:${X(T0)}"></div></div>`;
}
async function renderMeet() {
  const P = S.P, pid = P.id, M = S.mt ||= { from: '', h: 90, own: false };
  if (!M.from) { const d = new Date(Date.now() - 14 * 864e5); M.from = d.toISOString().slice(0, 10); }
  $('#main').innerHTML = '<p class="mut">جاري تجهيز تقرير الاجتماع…</p>';
  const T0 = today(), T1 = new Date(Date.parse(T0) + M.h * 864e5).toISOString().slice(0, 10);
  const [pe, pj, py, iv, sa, fp, rq, so, sl, si] = await Promise.all([
    S.sb.from('progress_entries').select('item_id,qty,stage,entry_date').eq('project_id', pid).gte('entry_date', M.from).lte('entry_date', T0),
    S.sb.from('projects').select('adv_pct,fee_rate').eq('id', pid).single(),
    S.sb.from('owner_payments').select('kind,status,invoice_id,phase_ns,amount').eq('project_id', pid),
    S.sb.from('owner_invoices').select('*').eq('project_id', pid).in('status', ['submitted', 'approved']),
    S.sb.from('schedule_activities').select('phase_n,start,finish,is_summary').eq('project_id', pid).not('phase_n', 'is', null),
    can('ledger', pid) ? S.sb.from('fin_pending').select('*').eq('project_id', pid).eq('status', 'open') : Promise.resolve({ data: [] }),
    S.sb.from('rfqs').select('id,vendor_name,item_ids,status,due_date,subject').eq('project_id', pid),
    S.sb.from('supply_orders').select('id,no,title,phase_n,status,need_date,order_date').eq('project_id', pid).not('status', 'in', '(cancelled,delivered)'),
    S.sb.from('supply_order_lines').select('order_id,qty,rate,supply_orders!inner(project_id)').eq('supply_orders.project_id', pid),
    S.sb.from('supply_order_items').select('order_id,item_id,qty,supply_orders!inner(project_id)').eq('supply_orders.project_id', pid)]);
  const sum = (A, f) => A.reduce((s, x) => s + (+f(x) || 0), 0), pc = v => Math.round(v * 100) + '%', I = P.items.filter(r => !heldOut(r)), PH = P.phaseProg;
  const done = x => x.pct >= 0.995, PHd = PH.filter(done), PHr = PH.filter(x => x.pct > 0 && !done(x));
  // ── 1) الإنجاز
  const st = I.filter(r => r.pct > 0), stPct = groupPct(st), fin = I.filter(r => r.pct >= 0.999);
  const per = {}; (pe.data || []).forEach(e => { const k = e.item_id; (per[k] ||= { q: 0, st: new Set() }).q += +e.qty || 0; per[k].st.add(e.stage || 'pour'); });
  const perR = Object.entries(per).map(([id, v]) => { const r = P.items.find(x => x.id === id); return r && Math.abs(v.q) > 0 ? { r, q: v.q, gain: +r.qty > 0 ? v.q / +r.qty : 0, val: (v.st.has('pour') ? v.q : 0) * r.rate, stg: [...v.st] } : null; }).filter(Boolean).sort((a, b) => b.val - a.val || b.gain - a.gain);
  const perVal = sum(perR, x => x.val), conc = sum(perR.filter(x => x.stg.includes('pour') && /م3|م³/.test(x.r.unit || '') && /خرسان|اساس|أساس|اعمد|أعمد|حوائط|اسقف|أسقف|دك|سقف/.test(x.r.group_name + x.r.name)), x => x.q);
  const runCards = PHr.map(x => { const L = I.filter(r => r.phase_n === x.n), s = L.filter(r => r.pct > 0), d = L.filter(r => r.pct >= 0.999);
    const gs = [...new Set(L.map(r => r.group_name))].map(g => ({ g, p: groupPct(L.filter(r => r.group_name === g)), n: L.filter(r => r.group_name === g).length })).filter(g => g.p > 0).sort((a, b) => b.p - a.p);
    return `<div class="mcard"><div class="mh"><b>${x.n}. ${esc(x.name)}</b><span class="mbig">${pc(x.pct)}</span></div><div class="bar${x.pct >= 1 ? ' full' : ''}"><u style="width:${Math.min(x.pct, 1) * 100}%"></u></div><div class="mut" style="font-size:12px;margin:4px 0">${d.length} خلص · ${s.length - d.length} جاري · ${L.length - s.length} لسه</div>${gs.slice(0, 3).map(g => `<div class="mrow"><span>${esc(g.g)}</span><b class="${g.p >= 0.995 ? 'ok' : ''}">${g.p >= 0.995 ? '✓ خلص' : pc(g.p)}</b></div>`).join('')}</div>`; }).join('');
  // ── 2) جاهزية التسعير للمراحل الجاية
  const curN = (PHr[0] || PH.find(x => !done(x)) || {}).n || 1, UP = PH.filter(x => !done(x) && x.n >= curN);
  const Q = P.quotes || [], qOf = n => Q.filter(q => P.items.find(r => r.id === q.item_id)?.phase_n === n), CH = (P.check || []).filter(c => c.category === 'pricing' || /سعر|تسعير/.test(c.title || ''));
  const prepRows = UP.map(x => { const L = I.filter(r => r.phase_n === x.n), pr = L.filter(r => r.rate > 0 && !r.reprice), miss = L.filter(r => !(r.rate > 0) || r.reprice), qs = qOf(x.n);
    const prep = qs.filter(q => !q.adopted && !['rejected', 'submitted'].includes(q.status)), adp = qs.filter(q => q.adopted), rf = (rq.data || []).filter(f => f.status !== 'closed' && (f.item_ids || []).some(id => L.some(r => r.id === id)));
    const wq = miss.filter(r => qIt(r.id).length), noq = miss.filter(r => !qIt(r.id).length);
    return { x, L, pr, miss, prep, adp, rf, wq, noq, rdy: L.length ? pr.length / L.length : 1 }; }).filter(p => p.L.length);
  // ── 3) التدفقات المطلوبة
  const AP = +(pj.data?.adv_pct ?? 0.5), FEE = +(pj.data?.fee_rate ?? 0.15), PP = +(iv.data?.[0]?.pay_pct ?? 0.5), PHS = P.phases;
  const bud = n => { const p = PHS.find(z => z.n === n) || {}; return +p.budget_rev || +p.budget || 0; };
  const adv = { got: {}, ask: {} }; (py.data || []).filter(y => y.kind === 'advance').forEach(y => { const ns = (y.phase_ns || []).filter(n => PHS.some(p => p.n === n)); if (!ns.length) return; const b = sum(ns, n => bud(n) || 1);
    ns.forEach(n => { const k = y.status === 'received' ? 'got' : y.status === 'requested' ? 'ask' : null; if (k) adv[k][n] = (adv[k][n] || 0) + +y.amount * (bud(n) || 1) / b; }); });
  const D = s => Date.parse(s), ov = (a, b) => Math.max(0, Math.min(D(b), D(T1)) - Math.max(D(a), D(T0))) / 864e5;
  const flows = PH.filter(x => !done(x)).map(x => { const A = (sa.data || []).filter(a => a.phase_n === x.n && a.start && a.finish), B = bud(x.n), rem = B * (1 - Math.min(x.pct, 1));
    let share = 0, s0 = null, s1 = null; if (A.length) { s0 = A.map(a => a.start).sort()[0]; s1 = A.map(a => a.finish).sort().pop(); const from = D(s1) < D(T0) ? null : (D(s0) > D(T0) ? s0 : T0); share = !from ? 1 : ov(from, s1) / Math.max((D(s1) - D(from)) / 864e5, 1); }
    const works = rem * share, active = works > 1, advRem = Math.max(AP * B - (adv.got[x.n] || 0) - (adv.ask[x.n] || 0), 0), advNeed = active ? advRem : 0, invNeed = works * PP + works * FEE;
    const pend = (fp.data || []).filter(f => f.phase_n === x.n && f.kind === 'payable' && (!f.due_date || f.due_date <= T1));
    return { x, B, s0, s1, works, active, advRem, advNeed, invNeed, ask: adv.ask[x.n] || 0, pend, pendT: sum(pend, f => f.amount) }; }).filter(f => f.B || f.pend.length);
  const paidOf = i => sum((py.data || []).filter(y => y.kind === 'invoice' && y.invoice_id === i.id && y.status === 'received'), y => y.amount);
  const openInv = (iv.data || []).map(i => ({ i, due: Math.max(invPay(i).net - paidOf(i), 0) })).filter(o => o.due > 1);
  const askT = sum(flows, f => f.ask), advT = sum(flows, f => f.advNeed), invT = sum(flows, f => f.invNeed), oiT = sum(openInv, o => o.due), reqT = askT + advT + invT + oiT;
  const pendNo = (fp.data || []).filter(f => f.kind === 'payable' && !f.phase_n && (!f.due_date || f.due_date <= T1)), pendT = sum(flows, f => f.pendT) + sum(pendNo, f => f.amount);
  const ORD = (so.data || []).map(o => { const ls = (sl.data || []).filter(l => l.order_id === o.id), v = sum(ls, l => l.qty * (l.rate || 0)), est = !(v > 0);
    return { no: o.no, title: o.title, ph: o.phase_n, date: o.need_date || o.order_date || T0, est, val: est ? 0.65 * sum((si.data || []).filter(x => x.order_id === o.id), x => x.qty * (P.items.find(r => r.id === x.item_id)?.rate || 0)) : v }; });
  const nM = Math.max(6, Math.min(12, Math.ceil(M.h / 30))), phName = n => PH.find(x => x.n === n)?.name || '';
  const own = M.own, notesK = 'meet-notes-' + pid; let notes = ''; try { notes = localStorage.getItem(notesK) || ''; } catch (e) { }
  $('#main').innerHTML = `<div class="meet">
  <div class="sthead noprint"><div><h2 style="margin:0">تقرير الاجتماع</h2></div>
  <div class="acts" style="margin:0"><label class="edd">المنفذ من تاريخ<input type="date" id="mtF" value="${M.from}"></label><label class="edd">التدفقات لمدة<select id="mtH">${[30, 60, 90, 180].map(h => `<option value="${h}"${h === M.h ? ' selected' : ''}>${h} يوم</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="mtO"${own ? ' checked' : ''}> نسخة المالك</label><button class="p" id="mtP">🖨️ طباعة / PDF</button></div></div>
  <div class="mhead"><h2>تقرير اجتماع – ${esc(P.proj.name)}</h2><span>${fmtD(T0)} · الفترة من ${fmtD(M.from)}</span></div>

  <div class="secT">1. اللي اتنفذ <span class="sbadge">الإنجاز الكلي ${pc(overall(PH))}</span></div>
  <div class="kpis">
    <div class="kpi k-ok"><b>${PHd.length} / ${PH.length}</b><span>مراحل خلصت<br><small>${PHd.map(x => esc(x.name)).join(' · ') || '–'}</small></span></div>
    <div class="kpi k-ok"><b>${pc(stPct)}</b><span>إنجاز الأعمال اللي بدأت<br><small>${st.length} بند بدأ تنفيذه</small></span></div>
    <div class="kpi"><b>${fin.length}</b><span>بند اتنفذ بالكامل<br><small>من ${I.length} بند في المقايسة</small></span></div>
    <div class="kpi"><b>${perR.length}</b><span>بند اتشغل عليه في الفترة${conc ? `<br><small>منها ${nf(conc, 1)} م3 خرسانة</small>` : ''}${!own && perVal ? `<br><small>قيمة أعمال ${money(perVal)}</small>` : ''}</span></div></div>
  ${runCards ? `<div class="mgrid">${runCards}</div>` : '<p class="mut">مفيش مرحلة جارية دلوقتي.</p>'}
  ${perR.length ? `<details class="gp mtop"${perR.length <= 8 ? ' open' : ''}><summary><span>البنود اللي اتشغل عليها من ${fmtD(M.from)} (${perR.length})</span></summary><div class="scroll"><table class="stack"><thead><tr><th>البند</th><th>المرحلة</th><th class="n">المنفذ في الفترة</th><th class="n">زيادة النسبة</th><th class="n">نسبة البند الآن</th></tr></thead><tbody>${perR.slice(0, 40).map(x => `<tr><td data-l="البند"><b>${esc(x.r.code)}</b> ${esc(x.r.name)}${x.r.building ? ` <span class="mut">– ${esc(x.r.building)}</span>` : ''}${x.stg.some(s => s !== 'pour') ? ` <span class="tag">${x.stg.map(s => STG[s] || s).join(' + ')}</span>` : ''}</td><td data-l="المرحلة">${x.r.phase_n}</td><td class="n" data-l="المنفذ">${nf(x.q)} ${esc(x.r.unit || '')}</td><td class="n ok" data-l="الزيادة">${x.gain ? '+' + pc(x.gain) : '–'}</td><td class="n" data-l="الآن">${pc(Math.min(x.r.pct, 1))}</td></tr>`).join('')}</tbody></table></div></details>` : `<p class="mut">مفيش منفذ متسجل من ${fmtD(M.from)}.</p>`}

  <div class="secT">2. الجدول الزمني</div>
  ${meetGantt(PH, sa.data || [], T0)}
  <div class="secT">3. التدفقات النقدية – ${M.h} يوم (لحد ${fmtD(T1)})</div>
  <div class="kpis">
    <div class="kpi k-warn"><b>${money(reqT)}</b><span>إجمالي المطلوب من المالك<br><small>${[askT && 'مطالبات قائمة ' + money(askT), advT && 'دفعات مقدمة ' + money(advT), invT && 'مستخلصات متوقعة ' + money(invT), oiT && 'مستخلصات مقدمة ' + money(oiT)].filter(Boolean).join(' · ') || '–'}</small></span></div>
    ${own ? '' : `<div class="kpi"><b>${money(pendT)}</b><span>مستحقات مقاولين وموردين خلال الفترة<br><small>من المستحقات المفتوحة في الحسابات</small></span></div>`}</div>
  ${meetFlowChart({ flows, openInv, orders: ORD, nM, T0, own: M.own, PP, FEE, phName })}
  <details class="gp mtop"><summary><span>تفاصيل التدفقات لكل مرحلة</span></summary>
  <div class="scroll"><table class="actb"><thead><tr><th>المرحلة</th><th>التوقيت في الجدول</th><th class="n">السعر التقديري</th><th class="n">أعمال مخططة في الفترة</th><th class="n">مطالبات مقدم قائمة</th><th class="n">مقدم مطلوب (${Math.round(AP * 100)}%)</th><th class="n">مستخلصات متوقعة</th>${own ? '' : '<th class="n">مستحقات مقاولين/موردين</th>'}<th class="n">المطلوب من المالك</th></tr></thead><tbody>
  ${flows.map(f => { const tot = f.ask + f.advNeed + f.invNeed; return `<tr${f.active ? '' : ' class="mut"'}><td><b>${f.x.n}. ${esc(f.x.name)}</b> <span class="mut">${pc(f.x.pct)}</span></td><td style="font-size:12px">${f.s0 ? fmtD(f.s0) + ' ← ' + fmtD(f.s1) : '<span class="mut">مش في الجدول</span>'}${f.s1 && f.s1 < T0 ? ' <span class="tag">متأخرة عن الجدول</span>' : ''}</td><td class="n">${f.B ? nf(f.B, 0) : '–'}</td><td class="n">${f.works > 1 ? nf(f.works, 0) : '–'}</td><td class="n">${f.ask > 1 ? nf(f.ask, 0) : '–'}</td><td class="n">${f.advNeed > 1 ? nf(f.advNeed, 0) : f.advRem > 1 ? `<span class="mut" title="المرحلة مش داخلة في الفترة">${nf(f.advRem, 0)} لاحقاً</span>` : '–'}</td><td class="n">${f.invNeed > 1 ? nf(f.invNeed, 0) : '–'}</td>${own ? '' : `<td class="n">${f.pendT ? nf(f.pendT, 0) : '–'}</td>`}<td class="n"><b>${tot > 1 ? nf(tot, 0) : '–'}</b></td></tr>`; }).join('')}
  ${openInv.length ? `<tr><td colspan="2"><b>مستخلصات مقدمة ولسه ماتصرفتش</b><div class="mut" style="font-size:12px">${openInv.map(o => 'مستخلص ' + o.i.no).join(' · ')}</div></td><td colspan="${own ? 4 : 5}"></td><td class="n"><b>${nf(oiT, 0)}</b></td></tr>` : ''}
  <tr class="tot"><td colspan="2">الإجمالي</td><td class="n">${nf(sum(flows, f => f.B), 0)}</td><td class="n">${nf(sum(flows, f => f.works), 0)}</td><td class="n">${nf(askT, 0)}</td><td class="n">${nf(advT, 0)}</td><td class="n">${nf(invT, 0)}</td>${own ? '' : `<td class="n">${nf(pendT, 0)}</td>`}<td class="n">${nf(reqT, 0)}</td></tr></tbody></table></div>
  <p class="mut" style="font-size:12px">المطلوب = باقي قيمة كل مرحلة حسب جدولها × ${Math.round(PP * 100)}% + أتعاب ${Math.round(FEE * 100)}%، والمقدم للمراحل اللي بتبدأ في الفترة.</p>
  ${!own && pendNo.length ? `<p class="mut" style="font-size:12px">مستحقات مش مربوطة بمرحلة: ${pendNo.map(f => esc(f.description || f.party || '') + ' ' + nf(f.amount, 0)).join(' · ')}</p>` : ''}

  </details>
  <div class="secT">4. جاهزية التسعير للمراحل الجاية</div>
  <details class="gp"><summary><span>المراحل الجاية: البنود المتسعّرة والعروض</span></summary><div class="scroll"><table class="stack"><thead><tr><th>المرحلة</th><th class="n">البنود</th><th class="n">متسعّرة</th><th>جاهزية التسعير</th><th class="n">عروض تحت الإعداد</th><th class="n">عروض معتمدة</th><th class="n">طلبات أسعار مفتوحة</th><th class="n">بنود محتاجة عروض</th></tr></thead><tbody>
  ${prepRows.map(p => `<tr><td data-l="المرحلة"><b>${p.x.n}. ${esc(p.x.name)}</b></td><td class="n" data-l="البنود">${p.L.length}</td><td class="n" data-l="متسعّرة">${p.pr.length}</td><td data-l="الجاهزية">${bar(p.rdy)}</td><td class="n" data-l="تحت الإعداد">${p.prep.length || '–'}</td><td class="n" data-l="معتمدة">${p.adp.length || '–'}</td><td class="n" data-l="طلبات">${p.rf.length || '–'}</td><td class="n ${p.noq.length ? 'bad' : ''}" data-l="محتاجة عروض">${p.noq.length || '–'}</td></tr>`).join('')}</tbody></table></div></details>
  ${prepRows.filter(p => p.prep.length).map(p => `<details class="gp" open><summary><span>${p.x.n}. ${esc(p.x.name)} – عروض جاري إعدادها (${p.prep.length})</span></summary><table class="stack"><tbody>${p.prep.map(q => { const r = P.items.find(z => z.id === q.item_id); return `<tr><td>${esc(r?.code || '')} ${esc(r?.name || '')}</td><td>${esc(q.supplier || P.vendors.find(v => v.id === q.vendor_id)?.name || '')}</td><td>${QST[q.status]?.[1] || q.status}</td>${own ? '' : `<td class="n">${q.unit_rate ? nf(q.unit_rate) : ''}</td>`}</tr>`; }).join('')}</tbody></table></details>`).join('')}
  ${prepRows.filter(p => p.noq.length).length ? `<details class="gp"><summary><span>البنود اللي لسه محتاجة عروض أسعار (${sum(prepRows, p => p.noq.length)})</span></summary>${prepRows.filter(p => p.noq.length).map(p => `<div style="margin:6px 0"><b>${p.x.n}. ${esc(p.x.name)}</b><div class="mut" style="font-size:12px">${p.noq.slice(0, 40).map(r => esc(r.code + ' ' + r.name)).join(' · ')}${p.noq.length > 40 ? ` … و ${p.noq.length - 40} بند` : ''}</div></div>`).join('')}</details>` : ''}

  <div class="secT">5. القرارات والمطلوب</div>
  <textarea id="mtN" rows="5" style="width:100%" placeholder="اكتب القرارات والمطلوب من كل طرف… (بتتحفظ على الجهاز ده وبتطلع في الطباعة)">${esc(notes)}</textarea>
  <div class="mprint" id="mtNp"></div></div>`;
  const re = () => renderMeet();
  $('#mtF').onchange = e => { M.from = e.target.value || M.from; re(); }; $('#mtH').onchange = e => { M.h = +e.target.value; re(); }; $('#mtO').onchange = e => { M.own = e.target.checked; re(); };
  const nt = $('#mtN'), sync = () => { $('#mtNp').textContent = nt.value; try { localStorage.setItem(notesK, nt.value); } catch (e) { } }; nt.oninput = sync; sync();
  $('#mtP').onclick = () => { sync(); const cl = [...document.querySelectorAll('.meet details:not([open])')]; cl.forEach(d => d.open = true); const pg = document.createElement('style'); pg.textContent = '@page{size:A4 landscape;margin:8mm}'; document.head.append(pg); document.body.classList.add('meetpr'); const done = () => { cl.forEach(d => d.open = false); pg.remove(); document.body.classList.remove('meetpr'); removeEventListener('afterprint', done); }; addEventListener('afterprint', done); print(); };
}
async function renderBoq() {
  if (!S.P.contract) { const [c, l] = await Promise.all([S.sb.from('contract_lines').select('*').eq('project_id', S.P.id).order('sort'), S.sb.rpc('ledger_summary', { p_project: S.P.id })]); S.P.contract = c.data || []; S.P.ledger = (l.data || []).map(x => ({ ...x, expense: +x.expense, revenue: +x.revenue })); }
  const P = S.P, multi = (P.proj.buildings || []).length > 1, ed = can('editBoq', P.id), F = S.bq;
  $('#main').innerHTML = `<h2>المقايسة والتكلفة</h2><p class="mut">كل البنود محسوبة <b>توريد ومصنعيات</b> – بند متكامل بالخامات والمصنعية – والسعر المحدّث لازم يكون سعر الوحدة المتكامل. كل بند عليه حالة تسعيره: <b>✓ متسعّر</b>، أو <b>ناقص سعر التوريد</b> (السعر المسجّل مصنعية بس)، أو <b>ناقص سعر التركيب</b> (السعر المسجّل توريد بس)، أو <b>ناقص سعر التوريد والتركيب</b>. اضغط على الحالة لتعديلها.</p>${ed ? (() => { const w = stW(); return `<details class="cfg"><summary>⚙️ أوزان مراحل الخرسانة (نجارة / حدادة / صب)</summary><div class="phset" id="stgW" style="margin:8px 0 0"><b style="align-self:center">وزن كل مرحلة في نسبة إنجاز بند الخرسانة:</b><label>نجارة %<input type="number" step="1" data-w="form" value="${Math.round(w.form * 100)}"></label><label>حدادة %<input type="number" step="1" data-w="rebar" value="${Math.round(w.rebar * 100)}"></label><label>صب %<input type="number" step="1" data-w="pour" value="${Math.round(w.pour * 100)}"></label><button id="stgSave">حفظ الأوزان</button></div></details>`; })() : ''}<div id="bqSum"></div>
  <div class="filters" style="margin-top:16px"><select id="bqPh"><option value="">كل المراحل</option>${P.phaseProg.map(x => `<option value="${x.n}"${String(x.n) === F.ph ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select>${multi ? `<select id="bqB"><option value="">كل المباني</option>${P.proj.buildings.map(b => `<option${b === F.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}<input id="bqQ" type="search" placeholder="بحث في البنود أو الكود" value="${esc(F.q)}"><label class="chk"><input type="checkbox" id="bqM"${F.miss ? ' checked' : ''}> الناقص سعر أو كمية بس</label></div>
  <div class="acts" style="margin-top:0">${ed ? `<button id="bqE" class="p"${F.edit ? ' hidden' : ''}>تعديل الكميات والأسعار</button>` : ''}<button id="bqPr" class="p" title="بيطبع المقايسة بالفلتر الحالي – من نافذة الطباعة اختار حفظ PDF">🖨️ طباعة / PDF</button><button id="bqFold">طي / فتح المجموعات</button><details class="more"><summary>⋯ المزيد</summary><div class="menu"><button id="bqX">⬇️ تحميل المقايسة Excel</button>${ed ? `<button id="bqDist" title="بيوزّع قيمة العقد لكل مرحلة على بنودها اللي ملهاش سعر تعاقدي، بنسبة قيمتها الحالية، وبيحدّث أوزان المراحل من العقد">توزيع قيمة العقد على البنود</button>` : ''}${ed ? '<label class="btn">رفع ملف أسعار<input type="file" id="bqF" accept=".xlsx,.xls" hidden></label>' : ''}${can('ledger', P.id) ? '<label class="btn" title="شيت الحسابات بنفس شكل شيت الغردقة: المشروع والمرحلة الأساسية والفرعية والإيرادات والمصروفات. بيستبدل بيانات الإكسل القديمة.">رفع شيت الحسابات<input type="file" id="lgF" accept=".xlsx,.xls" hidden></label>' : ''}</div><div id="lgBox"></div></details></div>
  <div id="bqImp"></div>${ed ? addItemForm() : ''}<div id="bqT"></div>${ed ? `<div class="editbar" id="bqBar"${F.edit ? '' : ' hidden'}><span id="bqN"></span><label class="edd">تاريخ المنفذ<input type="date" id="bqD" value="${today()}"></label><button class="ok" id="bqS">حفظ التعديلات</button><button id="bqC">إلغاء</button></div>` : ''}`;
  boqSummary(); boqTable();
  $('#stgSave') && ($('#stgSave').onclick = async () => { const g = k => (+$(`#stgW [data-w=${k}]`).value || 0) / 100, f = g('form'), r = g('rebar'), p = g('pour'); if (Math.abs(f + r + p - 1) > 0.001) return toast('مجموع الأوزان لازم يساوي 100%');
    const { error } = await S.sb.rpc('set_stage_weights', { p_project: P.id, p_form: f, p_rebar: r, p_pour: p }); if (error) return toast(error.message); P.proj.stage_weights = { form: f, rebar: r, pour: p }; toast('اتحفظت الأوزان – النسب هتتحدث'); refresh(); });
  $('#bqPr').onclick = () => printBoq();
  $('#bqFold').onclick = () => { F.fold ||= new Set(); const ks = [...new Set(bqRows().map(r => r.phase_n + '|' + r.group_name))]; if (ks.every(k => F.fold.has(k))) F.fold.clear(); else ks.forEach(k => F.fold.add(k)); boqTable(); };
  $('#bqT').addEventListener('click', e => { const a = e.target.closest('[data-uni]'); if (a) { e.preventDefault(); uniRate(a.dataset.uni); } });
  $('#bqT').addEventListener('click', e => { const g = e.target.closest('tr.gh[data-g]'); if (!g || e.target.closest('a,button,input')) return; F.fold ||= new Set(); const k = g.dataset.g; F.fold.has(k) ? F.fold.delete(k) : F.fold.add(k); boqTable(); });
  $('#lgF') && ($('#lgF').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importLedger(f); });
  const set = (k, v) => { F[k] = v; if (k === 'b') boqSummary(); boqTable(); };
  $('#bqPh').onchange = e => set('ph', e.target.value); $('#bqB') && ($('#bqB').onchange = e => set('b', e.target.value));
  $('#bqQ').onchange = e => set('q', e.target.value.trim()); $('#bqM').onchange = e => set('miss', e.target.checked);
  $('#bqSum').onclick = e => { const t = e.target.closest('tr[data-ph]'); if (!t) return; F.ph = F.ph === t.dataset.ph ? '' : t.dataset.ph; $('#bqPh').value = F.ph; boqSummary(); boqTable(); };
  $('#addF') && bindAddItem(); $('#bqT').addEventListener('click', boqRowOps, true);
  $('#bqT').addEventListener('click', e => { const a = e.target.closest('[data-docitem]'); if (a) { (S.docF ||= { kind: '', q: '', item: '' }).item = a.dataset.docitem; S.docF.kind = ''; } });
  $('#bqT').addEventListener('click', async e => { const a = e.target.closest('[data-pn]'); if (!a) return; e.preventDefault(); if (!can('boq', P.id)) return;
    const it = P.items.find(x => x.id === a.dataset.pn); if (!(it.rate > 0)) return toast('البند لسه مالوش سعر – حط السعر الأول من وضع التعديل أو اعتمد عرض سعر');
    const v = prompt(`حالة تسعير ${it.code}:\n1 = متسعّر توريد وتركيب\n2 = السعر الحالي مصنعية بس (ناقص التوريد)\n3 = السعر الحالي توريد بس (ناقص التركيب)`, { ok: 1, supply: 2, labor: 3 }[priceState(it)] || 1); if (!['1', '2', '3'].includes(String(v).trim())) return;
    const pn = { 1: null, 2: 'supply', 3: 'labor' }[String(v).trim()], { error } = await S.sb.from('boq_items').update({ price_need: pn, reprice: false }).eq('id', it.id); if (error) return toast(error.message);
    it.price_need = pn; it.reprice = !!pn; toast(`${it.code}: ${PSTATE[priceState(it)][0]}`); boqTable(); });
  $('#bqT').addEventListener('click', async e => { const a = e.target.closest('[data-pr]'); if (!a) return; e.preventDefault(); if (!can('boq', P.id)) return toast('تعديل نسبة الصرف للمكتب الفني والإدارة');
    const it = P.items.find(x => x.id === a.dataset.pr), cur = Math.round((it.pay_ratio ?? 1) * 100), v = prompt(`نسبة صرف البند ${it.code} في المستخلص %\n100 = مالوش دفعة مقدمة. لو اتحوّل عليه مقدم نزّلها لنسبة المستخلص (مثلاً 50).`, cur); if (v == null || v === '' || isNaN(+v)) return;
    const r = Math.min(Math.max(+v, 0), 100) / 100, { error } = await S.sb.from('boq_items').update({ pay_ratio: r }).eq('id', it.id); if (error) return toast(error.message); it.pay_ratio = r; toast(`نسبة صرف ${it.code} بقت ${Math.round(r * 100)}% – المستخلصات المفتوحة هتتحسب بيها عند الحفظ`); boqTable(); });
  $('#bqDist') && ($('#bqDist').onclick = async e => { const b = e.target; if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟ اضغط تاني للتوزيع'; return; } b.disabled = true;
    const { data, error } = await S.sb.rpc('distribute_contract', { p_project: P.id, p_overwrite: false }); if (error) { b.disabled = false; return toast(error.message); }
    toast(`اتوزعت قيمة العقد: ${data.reduce((s, x) => s + x.filled, 0)} بند ليه سعر تعاقدي`); S.P.contract = null; await refresh(); });
  $('#bqX').onclick = exportBoq; $('#bqF') && ($('#bqF').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importBoq(f); });
  const bar = () => { const n = F.pend.size; if ($('#bqN')) $('#bqN').textContent = n ? `${n} بند متعدّل ومش محفوظ` : 'وضع التعديل: اكتب الكميات والأسعار وبعدين احفظ'; if ($('#bqS')) $('#bqS').disabled = !n; };
  const mode = on => { F.edit = on; if (!on) F.pend.clear(); $('#bqE') && ($('#bqE').hidden = on); $('#bqBar') && ($('#bqBar').hidden = !on); boqTable(); bar(); };
  $('#bqE') && ($('#bqE').onclick = () => mode(true)); $('#bqC') && ($('#bqC').onclick = () => mode(false)); bar();
  $('#bqT').addEventListener('input', e => {
    const i = e.target.closest('input[data-f]'); if (!i) return; const tr = i.closest('tr'), r = P.items.find(x => x.id === tr.dataset.id), f = i.dataset.f, v = i.value === '' ? 0 : +i.value;
    const orig = f === 'rate' ? r.rate : f === 'crate' ? Math.round(r.crate * 100) / 100 : f === 'ex' ? Math.round(r.ex * 1000) / 1000 : f === 'pov' ? (r.pct_override != null ? Math.round(+r.pct_override * 1000) / 10 : null) : +r.qty || 0, pe = { ...(F.pend.get(r.id) || {}) };
    const nv = f === 'pov' && i.value === '' ? null : v; if (nv === orig) delete pe[f]; else pe[f] = nv; Object.keys(pe).length ? F.pend.set(r.id, pe) : F.pend.delete(r.id);
    i.closest('td').classList.toggle('chg', f in pe); const q = pe.qty ?? (+r.qty || 0), rt = pe.rate ?? r.rate, cr = pe.crate ?? r.crate; tr.querySelector('.tot').textContent = q * rt ? nf(q * rt, 0) : '–'; tr.querySelector('.ctot') && (tr.querySelector('.ctot').textContent = (q > 0 ? q * cr : cr) ? nf(q > 0 ? q * cr : cr, 0) : '–'); bar();
  });
  $('#bqS') && ($('#bqS').onclick = async () => {
    const btn = $('#bqS'); btn.disabled = true; btn.textContent = 'جاري الحفظ…'; const ch = [...F.pend.entries()]; let err = null;
    const R = ch.filter(([, v]) => 'rate' in v).map(([item_id, v]) => ({ item_id, rate: v.rate, rate_source: 'manual', rate_doc_id: null, rate_updated_at: new Date().toISOString() })); if (R.length) { const { error } = await S.sb.from('boq_rates').upsert(R); err = error; }
    const camtOf = (id, v) => { const r = P.items.find(x => x.id === id), q = v.qty ?? (+r.qty || 0), cr = v.crate ?? r.crate; return Math.round((q > 0 ? q * cr : cr) * 100) / 100; };
    const CR = ch.filter(([, v]) => 'crate' in v).map(([item_id, v]) => ({ item_id, contract_amount: camtOf(item_id, v) })); if (CR.length && !err) { // التعاقدي ثابت من العقد على مستوى المرحلة: نحذّر لو التعديل هيغيّر إجمالي مرحلة
      const nw = new Map(CR.map(x => [x.item_id, x.contract_amount])), _dif = [...new Set(CR.map(x => P.items.find(i => i.id === x.item_id).phase_n))].map(n => { const L = P.items.filter(i => i.phase_n === n), o = L.reduce((t, i) => t + i.camt, 0), m = L.reduce((t, i) => t + (nw.has(i.id) ? nw.get(i.id) : i.camt), 0); return Math.abs(m - o) > 1 ? `المرحلة ${n}: ${nf(o, 0)} ← ${nf(m, 0)}` : ''; }).filter(Boolean);
      // التعاقدي بقى على مستوى المرحلة من العقد بس – تعديل الكميات والأسعار مش بيلمسه
      const { error } = await S.sb.from('boq_rates').upsert(CR); err = error; }
    const ad = $('#bqD')?.value || today(), EX = ch.filter(([, v]) => 'ex' in v); for (const [id, v] of EX) { if (err) break; const { error } = await S.sb.rpc('adjust_executed', { p_item: id, p_total: v.ex, p_date: ad }); err = error; }
    const PO = ch.filter(([, v]) => 'pov' in v); for (const [id, v] of PO) { if (err) break; const { error } = await S.sb.from('boq_items').update({ pct_override: v.pov == null ? null : Math.min(Math.max(v.pov, 0), 100) / 100 }).eq('id', id); err = error; }
    const Q = ch.filter(([, v]) => 'qty' in v); for (let k = 0; k < Q.length && !err; k += 10) { const res = await Promise.all(Q.slice(k, k + 10).map(([id, v]) => S.sb.from('boq_items').update({ qty: v.qty }).eq('id', id))); err = res.find(x => x.error)?.error; }
    btn.textContent = 'حفظ التعديلات'; if (err) { btn.disabled = false; return toast('مقدرتش أحفظ: ' + err.message); }
    if (EX.length || PO.length) { toast(`اتحفظ تعديل ${ch.length} بند`); F.edit = false; F.pend.clear(); return refresh(); }
    ch.forEach(([id, v]) => { const r = P.items.find(x => x.id === id); if ('crate' in v) r.camt = camtOf(id, v); if ('rate' in v) r.rate = v.rate; if ('qty' in v) { r.qty = v.qty; r.rem = v.qty - r.ex; r.pct = v.qty > 0 ? r.ex / v.qty : 0; r.known = v.qty > 0 || r.pct_override != null; } r.val = (+r.qty || 0) * r.rate; r.crate = +r.qty > 0 ? r.camt / +r.qty : r.camt; r.w = r.camt > 0 ? r.camt : r.val; });
    toast(`اتحفظ تعديل ${ch.length} بند`); mode(false); boqSummary();
  });
}
// سعر وحدة موحد للمجموعة: إجمالي المجموعة التعاقدي ÷ إجمالي كمياتها، ويتضرب في كمية كل بند
const uniBtn = (k, L) => { return ''; if (!can('editBoq', S.P.id) || !S.P.showRates) return ''; const Q = L.filter(r => +r.qty > 0); return Q.length && new Set(Q.map(r => r.unit)).size === 1 && L.some(r => r.camt > 0) ? ` <a href="#" class="tag" data-uni="${esc(k)}" title="يوزّع إجمالي المجموعة التعاقدي على البنود بسعر وحدة واحد × كمية كل بند بدل التوزيع بالتساوي">⚖️ سعر وحدة موحد</a>` : ''; };
async function uniRate(k) { const P = S.P, L = P.items.filter(r => r.phase_n + '|' + r.group_name === k), T = L.reduce((s, r) => s + r.camt, 0), Q = L.reduce((s, r) => s + (+r.qty > 0 ? +r.qty : 0), 0); if (!(T > 0 && Q > 0)) return;
  const rt = Math.round(T / Q * 100) / 100, u = L.find(r => +r.qty > 0).unit; if (!confirm(`إجمالي المجموعة التعاقدي ${nf(T, 0)} ÷ ${nf(Q)} ${u}\n= سعر وحدة ${nf(rt)} لكل ${u}، ويتضرب في كمية كل بند.${L.some(r => !(+r.qty > 0)) ? '\nالبنود اللي كميتها صفر هتبقى قيمتها صفر.' : ''}\nتطبيق؟`)) return;
  const { error } = await S.sb.from('boq_rates').upsert(L.map(r => ({ item_id: r.id, contract_amount: +r.qty > 0 ? Math.round(+r.qty * rt * 100) / 100 : 0 }))); if (error) return toast('مقدرتش أحفظ: ' + error.message);
  L.forEach(r => { r.camt = +r.qty > 0 ? +r.qty * rt : 0; r.crate = +r.qty > 0 ? rt : 0; r.w = r.camt > 0 ? r.camt : r.val; }); toast(`اتثبّت سعر ${nf(rt)} / ${u} على ${L.length} بند`); boqSummary(); boqTable(); }
const bqRows = () => { const P = S.P, F = S.bq; return P.items.filter(r => (!F.ph || String(r.phase_n) === F.ph) && (!F.b || r.building === F.b) && (!F.miss || lacks(r)) && (!F.q || (r.code + ' ' + r.name + ' ' + (r.description || '')).includes(F.q))); };
function printBoq() {
  const P = S.P, p = P.proj, F = S.bq, sr = P.showRates, rows = bqRows(); if (!rows.length) return toast('مفيش بنود بالفلتر ده');
  const multi = (p.buildings || []).length > 1, phN = n => P.phaseProg.find(x => x.n === n)?.name || '', ctot = r => +r.qty > 0 ? +r.qty * r.crate : r.camt;
  const flt = [F.ph && 'المرحلة: ' + F.ph + '. ' + phN(+F.ph), F.b && 'المبنى: ' + F.b, F.q && 'بحث: ' + F.q, F.miss && 'الناقص سعر أو كمية بس'].filter(Boolean).join(' · ');
  const st = r => { if (r.rsrc === 'web' && r.rate > 0 && !r.price_need) return '<span class="gd">💡 سعر استرشادي</span>'; const k = priceState(r); return k === 'ok' ? '✓' : `<span class="bad">${PSTATE[k][0]}</span>`; };
  const nc = 6 + (multi ? 1 : 0) + (sr ? 3 : 0), phs = [...new Set(rows.map(r => r.phase_n))];
  const sumOf = L => ({ c: L.reduce((s, r) => s + ctot(r), 0), u: L.reduce((s, r) => s + r.val, 0) });
  // التعاقدي ثابت من العقد على مستوى المرحلة بس (مش متوزع على البنود)
  const phC = n => (P.contract || []).filter(l => (l.phase_ns || []).map(Number).includes(n)).reduce((s, l) => s + +l.value / Math.max((l.phase_ns || []).length, 1), 0);
  const totRow = (lbl, L, cls, c) => { const t = sumOf(L); return sr ? `<tr class="${cls}"><td colspan="${nc - 2}">${lbl}${c ? ` <span class="ct">· الإجمالي التعاقدي ${nf(c, 0)}</span>` : ''}</td><td>${t.u ? nf(t.u, 0) : '–'}</td><td></td></tr>` : ''; };
  const hd = ['م', 'الكود', 'البند', ...(multi ? ['المبنى'] : []), 'الوحدة', 'الكمية', 'الإنجاز', ...(sr ? ['السعر المحدّث', 'الإجمالي المحدّث', 'حالة السعر'] : [])];
  const xs = h => h === 'حالة السعر' ? ' class="xs"' : '', chRow = `<tr class="ch">${hd.map(h => `<td${xs(h)}>${h}</td>`).join('')}</tr>`;
  let m = 0; const sumMode = sr;
  const body = phs.map(n => { const PL = rows.filter(r => r.phase_n === n), gs = [...new Set(PL.map(r => r.group_name))];
    const DS = [...new Set(gs.map(dscOf))], multiD = DS.length > 1 && DS.every(Boolean); let pd = null;
    return `<tr class="ph"><td colspan="${nc}">${n}. ${esc(phN(n))}</td></tr>` + gs.map(g => { const L = PL.filter(r => r.group_name === g), d = dscOf(g), DL = multiD && d !== pd ? PL.filter(r => dscOf(r.group_name) === d) : null; pd = d;
      return (DL ? `<tr class="dc"><td colspan="${nc}">${esc(d)} <small>(${DL.length} بند)</small>${sr ? `<span class="dct">${nf(sumOf(DL).u, 0)}</span>` : ''}</td></tr>` : '') + `<tr class="gr"><td colspan="${nc}">${esc(g || '—')} <small>(${L.length} بند)</small></td></tr>` + chRow + L.map(r => `<tr class="it${r.rsrc === 'web' && r.rate > 0 ? ' guide' : ''}"><td>${++m}</td><td class="cd">${esc(r.code)}</td><td class="nm">${esc(r.name)}${r.is_new ? ' <small class="nw">مستجد</small>' : ''}</td>${multi ? `<td>${esc(r.building || '')}</td>` : ''}<td>${esc(r.unit || '')}</td><td>${+r.qty ? nf(+r.qty) : '–'}</td><td>${r.known ? Math.round(r.pct * 100) + '%' : '–'}</td>${sr ? `<td>${r.rate ? nf(r.rate) : '–'}</td><td><b>${r.val ? nf(r.val, 0) : '–'}</b></td><td class="st">${st(r)}</td>` : ''}</tr>`).join('') + (sr ? totRow('إجمالي ' + esc(g || '') + ` <small class="cnt">(${L.length} بند)</small>`, L, 'gt') : ''); }).join('') + (sr ? totRow(`إجمالي المرحلة ${n}. ${esc(phN(n))}`, PL, 'pt', F.b ? 0 : phC(n)) : ''); }).join('') + (sr ? totRow('الإجمالي الكلي', rows, 'all', F.b ? 0 : phs.reduce((s, n) => s + phC(n), 0)) : '');
  const summ = sr ? `<table class="sm"><thead><tr><th>المرحلة</th><th>عدد البنود</th><th>الإجمالي التعاقدي</th><th>الإجمالي المحدّث</th><th class="xs">ناقص سعر</th><th class="xs">سعر استرشادي</th></tr></thead><tbody>${phs.map(n => { const L = rows.filter(r => r.phase_n === n), t = sumOf(L); return `<tr><td>${n}. ${esc(phN(n))}</td><td>${L.length}</td><td>${F.b ? '–' : nf(phC(n), 0)}</td><td>${nf(t.u, 0)}</td><td class="xs">${L.filter(r => priceState(r) !== 'ok' && !(r.rsrc === 'web' && r.rate > 0 && !r.price_need)).length || '–'}</td><td class="xs">${L.filter(r => r.rsrc === 'web' && r.rate > 0).length || '–'}</td></tr>`; }).join('')}<tr class="all"><td>الإجمالي</td><td>${rows.length}</td><td>${F.b ? '–' : nf(phs.reduce((s, n) => s + phC(n), 0), 0)}</td><td>${nf(sumOf(rows).u, 0)}</td><td class="xs"></td><td class="xs"></td></tr></tbody></table>` : '';
  const html = `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مقايسة ${esc(p.name)} – ${today()}</title><base href="${location.href.split('#')[0]}"><style>
  @page{size:A4 landscape;margin:10mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#111;margin:0;padding:6mm;font-size:11px}
  .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #203864;padding-bottom:6px;margin-bottom:8px}.hd img{height:42px}.hd h1{font-size:18px;margin:0;color:#203864}.hd .mt{font-size:12px;color:#444}
  table{width:100%;border-collapse:collapse}thead{display:table-header-group}tr{page-break-inside:avoid}
  table.b th{background:#203864;color:#fff;padding:5px 3px;font-size:11px;border:1px solid #203864}table.b td{border:1px solid #bbb;padding:3px 4px;text-align:center;vertical-align:top}
  table.b td.nm{text-align:right;max-width:330px}table.b td.cd{white-space:nowrap;font-size:10px;color:#333}table.b td.st{font-size:10px;white-space:nowrap}
  tr.ph td{background:#203864;color:#fff;font-weight:700;font-size:13px;text-align:right!important}tr.gr td{background:#dce6f1;font-weight:700;text-align:right!important}tr.dc td{background:#2e5c8a;color:#fff;font-weight:700;font-size:12.5px;text-align:right!important}tr.dc .dct{float:left}tr.dc small{color:#dbe6f3;font-weight:400}body.sum tr.dc{display:table-row}
  tr.pt .ct,tr.all .ct{font-weight:400;font-size:11px;opacity:.85;margin-inline-start:8px}
  tr.ch td{background:#f7f9fc;color:#6b7a90;font-size:9.5px;font-weight:600;padding:2px 4px;border-color:#dde3ec}
  @media screen{table.b thead th{position:sticky;top:46px;z-index:2}}
  tr.gt td{background:#f2f2f2;font-weight:700}tr.pt td{background:#b4c6e7;font-weight:700}tr.all td{background:#203864;color:#fff;font-weight:700;font-size:13px}
  tr.gt td:first-child,tr.pt td:first-child,tr.all td:first-child{text-align:left}tr.guide td{background:#fff3cf}.gd{color:#a86b00;font-weight:700}.bad{color:#c00}.nw{color:#2a6;font-weight:700}
  table.sm{width:auto;min-width:60%;margin:0 0 12px}table.sm th{background:#203864;color:#fff;padding:5px 10px}table.sm td{border:1px solid #999;padding:4px 10px;text-align:center}table.sm td:first-child{text-align:right}
  .lg{font-size:10px;color:#444;margin:8px 0}.ft{position:fixed;bottom:0;left:0;font-size:9px;color:#888}
  .bar{position:sticky;top:0;background:#fff;padding:6px 0;text-align:center}.bar button{font:inherit;font-size:15px;padding:8px 22px;border-radius:8px;border:0;background:#203864;color:#fff}@media print{.bar{display:none}}
  .sw{display:inline-flex;margin-inline-end:10px;border:1px solid #203864;border-radius:8px;overflow:hidden;vertical-align:middle}.bar .sw button{background:#fff;color:#203864;border-radius:0;padding:8px 16px}.bar .sw button.on{background:#203864;color:#fff}
  body.simple .xs,body.simple td.st,body.simple .lg{display:none}body.simple tr.guide td{background:none}body.pdf .bar{display:none}body.pdf table.b thead th{position:static}.bar #waB{background:#1f9e55;margin-inline-start:8px}body.sum tr.it,body.sum tr.ch,body.sum tr.gr,body.sum table.b thead{display:none}body.sum tr.gt td{background:#fff;font-weight:600}body.sum tr.gt td:first-child{text-align:right}.cnt{font-weight:400;color:#555}body:not(.sum) .cnt{display:none}
  </style></head><body${sumMode ? ' class="sum"' : ''}>
  <div class="bar">${sr ? `<span class="sw"><button id="mS"${sumMode ? ' class="on"' : ''} onclick="mode('s')">المراحل مجمّعة</button><button id="mD"${sumMode ? '' : ' class="on"'} onclick="mode('d')">تفصيلي بالبنود</button><button id="mP" onclick="mode('p')">نسخة مبسطة</button></span>` : ''}<button onclick="print()">🖨️ طباعة / حفظ PDF</button><button id="waB" onclick="waPdf()">📤 PDF واتساب</button></div>
  <div class="hd"><div><h1>المقايسة${sr ? ' والتكلفة' : ''} – ${esc(p.name)}</h1><div class="mt">${esc(p.place || '')}${p.owner_name ? ' · المالك: ' + esc(p.owner_name) : ''} · بتاريخ ${today().split('-').reverse().join('/')} · ${rows.length} بند${flt ? ' · ' + esc(flt) : ''}</div></div><img src="logo-dark.png" alt="ريسان"></div>
  ${summ}
  <table class="b"><thead><tr>${hd.map(h => `<th${xs(h)}>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>
  ${sr ? '<div class="lg">الأسعار توريد وتركيب. الصفوف الصفرا «💡 سعر استرشادي»: سعر من السوق + هامش أمان، مش عرض سعر معتمد وصالح شهر من تاريخ تحديثه.</div>' : ''}
  <div class="ft">ريسان On the go · ${new Date().toLocaleString('en-GB')}</div>
  <script>
function mode(m){var B=document.body.classList;B.toggle('sum',m==='s');B.toggle('simple',m==='p');[['mS','s'],['mD','d'],['mP','p']].forEach(function(x){var b=document.getElementById(x[0]);if(b)b.classList.toggle('on',x[1]===m);});}
function sendPdf(f){if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:document.title});var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){window.open('https://wa.me/?text='+encodeURIComponent(document.title+' – الملف اتنزل على جهازك، ارفقه في المحادثة'),'_blank');},900);return Promise.resolve();}
async function waPdf(){var b=document.getElementById('waB'),M=document.body.className;if(window._pf&&window._pm===M){try{await sendPdf(window._pf);}catch(e){}return;}b.disabled=true;b.textContent='⏳ بيجهز الـPDF…';var ready=false;
try{if(!window.html2pdf){await new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';s.onload=ok;s.onerror=function(){no(new Error('مفيش اتصال بالإنترنت'));};document.head.appendChild(s);});}
document.body.classList.add('pdf');var name=document.title.split('/').join('-')+'.pdf';
var blob=await html2pdf().set({margin:[8,6,10,6],filename:name,image:{type:'jpeg',quality:0.92},html2canvas:{scale:1.6,useCORS:true,scrollY:0},jsPDF:{unit:'mm',format:'a4',orientation:'landscape'},pagebreak:{mode:['css','legacy'],avoid:'tr'}}).from(document.body).outputPdf('blob');
document.body.classList.remove('pdf');var f=new File([blob],name,{type:'application/pdf'});window._pf=f;window._pm=M;ready=true;
await sendPdf(f);
}catch(e){if(e&&e.name==='NotAllowedError'&&ready){b.disabled=false;b.textContent='✅ الملف جاهز – اضغط للإرسال';return;}if(!e||e.name!=='AbortError')alert('ماقدرتش أجهز الـPDF: '+((e&&e.message)||e));}
finally{document.body.classList.remove('pdf');if(b.textContent.indexOf('جاهز')<0){b.disabled=false;b.textContent='📤 PDF واتساب';}}}
<\/script></body></html>`;
  const w = window.open('', '_blank'); if (!w) return toast('المتصفح منع فتح نافذة الطباعة، اسمح بالنوافذ المنبثقة'); w.document.write(html); w.document.close();
}
function boqTable() {
  const P = S.P, F = S.bq, multi = (P.proj.buildings || []).length > 1, ed = can('editBoq', P.id) && F.edit;
  const rows = bqRows(); F.fold ||= new Set();
  if (!rows.length) return $('#bqT').innerHTML = '<p class="mut">مفيش بنود بالفلتر ده.</p>';
  const cols = 7 + (multi ? 1 : 0), keys = [...new Set(rows.map(r => r.phase_n + '|' + r.group_name))];
  const base = (r, f) => f === 'qty' ? +r.qty : f === 'crate' ? Math.round(r.crate * 100) / 100 : f === 'ex' ? Math.round(r.ex * 1000) / 1000 : f === 'pov' ? (r.pct_override != null ? Math.round(+r.pct_override * 1000) / 10 : '') : r.rate;
  const pv = (r, f) => { const pe = F.pend.get(r.id); return pe && f in pe ? pe[f] : base(r, f); }, chg = (r, f) => F.pend.get(r.id) && f in F.pend.get(r.id);
  const cell = (r, f) => ed ? `<input type="number" step="any" inputmode="decimal" data-f="${f}" value="${pv(r, f) || ''}">` : (base(r, f) ? nf(base(r, f)) + (f === 'crate' && !(+r.qty > 0) ? ' <small class="mut">مقطوع</small>' : '') : '–');
  const exCell = r => { const lump = !(pv(r, 'qty') > 0), f = lump ? 'pov' : 'ex';
    if (ed) return `<td class="n ed${chg(r, f) ? ' chg' : ''}" data-l="المنفذ"><input type="number" step="any" min="0" inputmode="decimal" data-f="${f}" value="${pv(r, f) === '' ? '' : pv(r, f)}" placeholder="${lump ? '%' : 'كمية'}">${lump ? '<small class="mut"> %</small>' : ''}</td>`;
    return `<td class="n" data-l="المنفذ">${lump ? (r.pct_override != null ? Math.round(r.pct_override * 100) + '%' : '–') : r.ex ? nf(r.ex) : '–'}</td>`; };
  const ctot = r => { const q = pv(r, 'qty') || 0, c = pv(r, 'crate') || 0; return q > 0 ? q * c : c; };
  $('#bqT').innerHTML = `<div class="scroll"><table class="stack it bq"><thead><tr><th>الكود</th><th>البند</th>${multi ? '<th>المبنى</th>' : ''}<th>الوحدة</th><th class="n">الكمية</th><th class="n">المنفذ</th><th class="n">السعر المحدّث</th><th class="n">الإجمالي المحدّث</th></tr></thead><tbody>${keys.map((k, ki) => { const L = rows.filter(r => r.phase_n + '|' + r.group_name === k), [n, g] = [L[0].phase_n, L[0].group_name], sub = L.reduce((s, r) => s + r.val, 0), csub = L.reduce((s, r) => s + r.camt, 0);
    const d = dscOf(g), pk = keys[ki - 1], pr = pk && rows.find(r => r.phase_n + '|' + r.group_name === pk), PG = [...new Set(rows.filter(r => r.phase_n === n).map(r => dscOf(r.group_name)))], DL = d && PG.length > 1 && PG.every(Boolean) && (!pr || pr.phase_n !== n || dscOf(pr.group_name) !== d) ? rows.filter(r => r.phase_n === n && dscOf(r.group_name) === d) : null;
    return (DL ? `<tr class="dch"><td colspan="${cols - 1}">${esc(d)} <span class="mut">(${DL.length} بند)</span></td><td class="n">${nf(DL.reduce((s, r) => s + r.val, 0), 0)}</td></tr>` : '') + `<tr class="gh" data-g="${esc(k)}" title="اضغط لطي أو فتح المجموعة"><td colspan="${cols - 1}"><span class="fold">${F.fold.has(k) ? '▸' : '▾'}</span> ${n}. ${esc(P.phaseProg.find(x => x.n === n)?.name || '')} – ${esc(g)} <span class="mut">(${L.length})</span>${uniBtn(k, L)}${(() => { const c = L.reduce((t, r) => t + qIt(r.id).length, 0); return c ? ` <span class="qchip">📑 ${c} عرض</span>` : ''; })()}</td><td class="n">${sub ? nf(sub, 0) : ''}</td></tr>` + (F.fold.has(k) ? '' : L.map(r => `<tr data-id="${esc(r.id)}" class="${lacks(r) ? 'lack' : ''}${r.rsrc === 'web' && r.rate > 0 ? ' guide' : ''}"><td data-l="الكود">${esc(r.code)}${ed ? `<span class="bqops"><button type="button" class="mini" data-badd="${esc(r.id)}" title="إضافة بند جديد بعد البند ده">＋</button><button type="button" class="mini" data-bdel="${esc(r.id)}" title="حذف البند">🗑</button></span>` : ''}</td><td data-l="البند" title="${esc(r.description || '')}">${esc(r.name)}${(() => { const n = (P.docs || []).filter(d => d.item_id === r.id).length; return n ? ` <a href="#p/${P.id}/docs" class="clip" data-docitem="${esc(r.id)}" title="مستندات وعروض أسعار البند">📎${n}</a>` : ''; })()}${vendLink(r)}${lacks(r) ? gChip(r) : ''}${P.showRates ? priceTag(r) : ''}${r.is_new ? ` <a href="#" class="tag" data-pr="${esc(r.id)}" style="color:var(--acc,#2a6)" title="بند مستجد – نسبة الصرف في المستخلص (اضغط للتعديل لو اتحوّل عليه مقدم)">مستجد · صرف ${Math.round((r.pay_ratio ?? 1) * 100)}%</a>` : ''}${r.scope && r.scope !== 'full' ? ` <span class="tag">${SCOPE[r.scope]}</span>` : ''}${r.note ? `<div class="mut" style="font-size:12px">${esc(r.note)}</div>` : ''}</td>${multi ? `<td data-l="المبنى">${esc(r.building)}</td>` : ''}<td data-l="الوحدة">${esc(r.unit)}</td><td class="n${ed ? ' ed' : ''}${ed && chg(r, 'qty') ? ' chg' : ''}" data-l="الكمية">${cell(r, 'qty')}</td>${exCell(r)}<td class="n${ed ? ' ed' : ''}${ed && chg(r, 'rate') ? ' chg' : ''}" data-l="السعر المحدّث">${cell(r, 'rate')}${!ed && r.rate > 0 && r.rsrc ? `<div class="rsrc" title="${r.rdate ? 'آخر تحديث ' + r.rdate.slice(0, 10) : ''}">${r.rsrc === 'web' ? guideLbl(r) : ({ invoice: 'من المستخلص', actual: 'من التكلفة الفعلية', quote: 'من عرض سعر', manual: 'تحديث يدوي', excel: 'من ملف إكسل', sheet: 'من الشيت الأصلي' })[r.rsrc] || ''}</div>` : ''}</td><td class="n tot" data-l="الإجمالي المحدّث">${(ed ? pv(r, 'qty') * pv(r, 'rate') : r.val) ? nf(ed ? pv(r, 'qty') * pv(r, 'rate') : r.val, 0) : '–'}</td></tr>`).join('')); }).join('')}</tbody></table></div>`;
}
function addItemForm() {
  const P = S.P, bs = P.proj.buildings || [], grp = [...new Set(P.items.map(r => r.group_name))];
  return `<details class="card addi"><summary><b>+ إضافة بند جديد للمقايسة</b></summary><form id="addF" class="grid" style="margin-top:10px">
  <label>المرحلة<select name="phase" required>${P.phaseProg.map(x => `<option value="${x.n}"${String(x.n) === S.bq.ph ? ' selected' : ''}>${x.n}. ${esc(x.name)}</option>`).join('')}</select></label>
  <label>المجموعة<input name="group" list="grpL" required placeholder="مثلاً: خرسانة الأسقف"><datalist id="grpL">${grp.map(g => `<option value="${esc(g)}">`).join('')}</datalist></label>
  ${bs.length > 1 ? `<label>المبنى<select name="building"><option value="">— عام —</option>${bs.map(b => `<option>${esc(b)}</option>`).join('')}</select></label>` : ''}
  <label class="wide">بيان البند<input name="name" required></label>
  <label>الوحدة<input name="unit" list="unitL" required><datalist id="unitL">${['م3', 'م2', 'م.ط', 'طن', 'عدد', 'مقطوعية'].map(u => `<option value="${u}">`).join('')}</datalist></label>
  <label>الكمية<input name="qty" type="number" step="any" inputmode="decimal"></label><label>السعر<input name="rate" type="number" step="any" inputmode="decimal"></label>
  <label class="wide chk"><input type="checkbox" name="isnew" checked> بند مستجد – بيتصرف <b>100%</b> في المستخلص لأنه مالوش دفعة مقدمة (لو اتحوّل عليه مقدم بعدين تقدر تغيّر النسبة من على البند)</label>
  <p class="wide mut" id="addCode" style="margin:0"></p><div class="acts" style="margin:0;align-self:end"><button class="p">إضافة</button></div></form><p class="mut" style="margin:6px 0 0">الكود والترتيب بيتعملوا لوحدهم: البند بيتحط في آخر القسم بتاعه جوه المرحلة وبياخد الكود اللي بعد آخر كود في القسم.</p></details>`;
}
// كود البند الجديد حسب ترتيبه في المرحلة والقسم: بعد آخر كود في نفس القسم (بنفس البادئة) أو بعد آخر رقم في المرحلة
function nextItemCode(n, g, after) {
  const P = S.P, pre = (P.items[0]?.code || P.id.slice(0, 2).toUpperCase()).split('-')[0], base = `${pre}-${n}-`, ph = P.items.filter(r => r.phase_n === n).sort((a, b) => (+a.sort || 0) - (+b.sort || 0)), G = ph.filter(r => r.group_name === g);
  const cnt = {}; G.forEach(r => { const m = String(r.code).match(/^(.*?)(\d+)$/); if (m) (cnt[m[1]] ||= []).push(m[2]); });
  let pfx = Object.keys(cnt).sort((a, b) => cnt[b].length - cnt[a].length)[0];
  if (!pfx || pfx === base) pfx = base;
  const pool = P.items.map(r => String(r.code).match(new RegExp('^' + pfx.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\d+)$'))).filter(Boolean), w = Math.max(2, ...pool.map(m => m[1].length));
  let k = pool.length ? Math.max(...pool.map(m => +m[1])) + 1 : 1, code; do code = pfx + String(k++).padStart(w, '0'); while (P.items.some(r => r.id === code || r.code === code));
  let sort; const A = after && G.find(r => r.id === after); if (A) { const nx = ph.find(r => (+r.sort || 0) > (+A.sort || 0)); sort = nx ? ((+A.sort || 0) + (+nx.sort || 0)) / 2 : (+A.sort || 0) + 1; }
  else if (G.length) { const last = G[G.length - 1], nx = ph.find(r => (+r.sort || 0) > (+last.sort || 0)); sort = nx ? ((+last.sort || 0) + (+nx.sort || 0)) / 2 : (+last.sort || 0) + 1; }
  else sort = ph.length ? (+ph[ph.length - 1].sort || 0) + 1 : Math.max(0, ...P.items.map(r => +r.sort || 0)) + 1;
  return { code, sort };
}
function bindAddItem() {
  const P = S.P;
  $('#addF').onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target), n = +f.get('phase'), g = f.get('group').trim(), { code, sort } = nextItemCode(n, g, S.bq.after), isNew = !!f.get('isnew');
    const row = { id: code, project_id: P.id, phase_n: n, group_name: g, building: f.get('building') || null, code, name: f.get('name').trim(), unit: f.get('unit').trim(), qty: +f.get('qty') || 0, sort, is_new: isNew, pay_ratio: isNew ? 1 : null, qty_status: isNew ? 'بند مستجد' : null };
    const btn = e.target.querySelector('button'); btn.disabled = true;
    const { error } = await S.sb.from('boq_items').insert(row); if (error) { btn.disabled = false; return toast('مقدرتش أضيف: ' + error.message); }
    const rate = +f.get('rate'); if (rate > 0) { const r2 = await S.sb.from('boq_rates').upsert({ item_id: code, rate }); if (r2.error) toast('البند اتضاف بس السعر ماتحفظش: ' + r2.error.message); }
    toast('اتضاف البند ' + code); S.bq.after = null; S.bq.ph = String(n); await refresh();
  };
  const fm = $('#addF'), prev = () => { const n = +fm.phase.value, g = fm.group.value.trim(), A = S.bq.after && P.items.find(r => r.id === S.bq.after);
    if (A && (A.phase_n !== n || A.group_name !== g)) S.bq.after = null;
    $('#addCode').innerHTML = g ? `البند هياخد الكود <b>${esc(nextItemCode(n, g, S.bq.after).code)}</b>${S.bq.after ? ` ويتحط بعد <b>${esc(A.code)}</b>` : ' ويتحط في آخر المجموعة'}` : 'اختار المجموعة علشان يظهر الكود'; };
  fm.phase.onchange = prev; fm.group.oninput = prev; prev();
}
// إضافة بند بعد بند معيّن / حذف بند (وضع التعديل)
async function boqRowOps(e) {
  const P = S.P, a = e.target.closest('[data-badd]'), d = e.target.closest('[data-bdel]'); if (!a && !d) return; e.preventDefault(); e.stopPropagation();
  if (a) { const r = P.items.find(x => x.id === a.dataset.badd), fm = $('#addF'); if (!r || !fm) return; S.bq.after = r.id;
    fm.closest('details').open = true; fm.phase.value = String(r.phase_n); fm.group.value = r.group_name; if (fm.building) fm.building.value = r.building || ''; if (r.unit) fm.unit.value = r.unit;
    fm.phase.onchange(); fm.closest('details').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => fm.name.focus(), 300); return; }
  const r = P.items.find(x => x.id === d.dataset.bdel); if (!r) return;
  if (!confirm(`حذف البند ${r.code}\n${r.name}\n\nالحذف نهائي. البند مش هيتحذف لو عليه منفذ أو داخل في مستخلص أو عليه مصروفات أو حركة مخزن.`)) return;
  const { data, error } = await S.sb.rpc('delete_boq_item', { p_id: r.id }); if (error) return toast(error.message);
  if (!data.ok) return alert(`مينفعش يتحذف ${r.code}:\n- ${data.reasons.join('\n- ')}\n\nلو مش داخل في الشغل خلّي كميته صفر بدل الحذف.`);
  S.bq.pend?.delete(r.id); toast('اتحذف البند ' + r.code); await refresh();
}
const BQH = ['المعرّف', 'المرحلة', 'المجموعة', 'الكود', 'البند', 'المبنى', 'الوحدة', 'الكمية', 'السعر التعاقدي', 'السعر الحالي', 'الإجمالي التعاقدي', 'الإجمالي الحالي'];
function exportBoq() {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش');
  const X = XLSX, P = S.P, aoa = [BQH, ...P.items.map(r => [r.id, r.phase_n, r.group_name, r.code, r.name, r.building || '', r.unit, +r.qty || '', r.crate ? Math.round(r.crate * 100) / 100 : '', r.rate || '', null, null])];
  const ws = X.utils.aoa_to_sheet(aoa); for (let k = 2; k <= aoa.length; k++) { ws['K' + k] = { t: 'n', f: `IF(H${k}>0,H${k}*I${k},I${k})` }; ws['L' + k] = { t: 'n', f: `H${k}*J${k}` }; }
  ws['!ref'] = 'A1:L' + aoa.length; ws['!cols'] = [{ hidden: true }, { wch: 7 }, { wch: 22 }, { wch: 10 }, { wch: 60 }, { wch: 10 }, { wch: 8 }, { wch: 12 }, { wch: 13 }, { wch: 13 }, { wch: 15 }, { wch: 15 }];
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'المقايسة'); wb.Workbook = { Views: [{ RTL: true }] }; X.writeFile(wb, 'مقايسة ' + P.proj.name + ' ' + today() + '.xlsx');
}
async function importBoq(file) {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش');
  const P = S.P, wb = XLSX.read(await file.arrayBuffer()), A = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
  const hi = A.findIndex(r => r.some(c => String(c).trim() === 'الكود')); if (hi < 0) return toast('مش لاقي عمود "الكود" في الملف');
  const H = A[hi].map(c => String(c).trim()), col = (...n) => H.findIndex(h => n.includes(h)), cI = col('المعرّف', 'المعرف'), cC = col('الكود'), cB = col('المبنى'), cQ = col('الكمية'), cR = col('السعر الحالي', 'السعر', 'سعر الوحدة'), cCR = col('السعر التعاقدي');
  if (cQ < 0 && cR < 0 && cCR < 0) return toast('مش لاقي عمود الكمية أو السعر');
  const num = v => { if (v === '' || v == null) return null; const x = +String(v).replace(/,/g, ''); return isFinite(x) ? x : null; };
  const ch = [], miss = [];
  A.slice(hi + 1).forEach(row => { const id = cI >= 0 ? String(row[cI]).trim() : '', code = String(row[cC] ?? '').trim(); if (!id && !code) return;
    const r = (id && P.items.find(x => x.id === id)) || P.items.find(x => x.code === code && (cB < 0 || !(P.proj.buildings || []).length || (x.building || '') === String(row[cB]).trim()));
    if (!r) return miss.push(code || id); const q = cQ >= 0 ? num(row[cQ]) : null, rt = cR >= 0 ? num(row[cR]) : null, cr = cCR >= 0 ? num(row[cCR]) : null;
    const c = { r }; if (q != null && q !== (+r.qty || 0)) c.qty = q; if (rt != null && rt !== r.rate) c.rate = rt; if (cr != null && Math.abs(cr - r.crate) > 0.005) c.crate = cr; if ('qty' in c || 'rate' in c || 'crate' in c) ch.push(c); });
  const box = $('#bqImp');
  if (!ch.length) { box.innerHTML = `<div class="note">مفيش تغييرات في الملف${miss.length ? ` · ${miss.length} كود مش موجود في المقايسة` : ''}.</div>`; return; }
  box.innerHTML = `<div class="card"><b>الملف فيه ${ch.length} تعديل</b> <span class="mut">(${ch.filter(c => 'rate' in c).length} سعر حالي · ${ch.filter(c => 'crate' in c).length} سعر تعاقدي · ${ch.filter(c => 'qty' in c).length} كمية)</span>${miss.length ? `<div class="mut">${miss.length} كود مش موجود في المقايسة واتجاهل: ${esc(miss.slice(0, 8).join('، '))}${miss.length > 8 ? '…' : ''}</div>` : ''}
  <div class="scroll" style="max-height:300px;overflow:auto"><table><thead><tr><th>الكود</th><th>البند</th><th class="n">الكمية</th><th class="n">السعر الحالي</th><th class="n">السعر التعاقدي</th></tr></thead><tbody>${ch.slice(0, 200).map(c => `<tr><td>${esc(c.r.code)}</td><td>${esc(c.r.name.slice(0, 60))}${c.r.building ? ' – ' + esc(c.r.building) : ''}</td><td class="n">${'qty' in c ? nf(+c.r.qty || 0) + ' ← <b>' + nf(c.qty) + '</b>' : ''}</td><td class="n">${'rate' in c ? nf(c.r.rate) + ' ← <b>' + nf(c.rate) + '</b>' : ''}</td><td class="n">${'crate' in c ? nf(c.r.crate) + ' ← <b>' + nf(c.crate) + '</b>' : ''}</td></tr>`).join('')}</tbody></table></div>
  <div class="acts"><button class="ok" id="impGo">تطبيق التعديلات</button><button id="impNo">إلغاء</button></div></div>`;
  $('#impNo').onclick = () => box.innerHTML = '';
  $('#impGo').onclick = async () => { $('#impGo').disabled = true; let err = null;
    const R = ch.filter(c => 'rate' in c).map(c => ({ item_id: c.r.id, rate: c.rate, rate_source: 'excel', rate_doc_id: null, rate_updated_at: new Date().toISOString() })); if (R.length) { const { error } = await S.sb.from('boq_rates').upsert(R); err = err || error; }
    const CR = ch.filter(c => 'crate' in c || ('qty' in c && c.r.camt)).map(c => { const q = c.qty ?? (+c.r.qty || 0), cr = c.crate ?? c.r.crate; return { item_id: c.r.id, contract_amount: Math.round((q > 0 ? q * cr : cr) * 100) / 100 }; }); if (CR.length) { const { error } = await S.sb.from('boq_rates').upsert(CR); err = err || error; }
    const Q = ch.filter(c => 'qty' in c); for (let k = 0; k < Q.length; k += 10) { const res = await Promise.all(Q.slice(k, k + 10).map(c => S.sb.from('boq_items').update({ qty: c.qty }).eq('id', c.r.id))); err = err || res.find(x => x.error)?.error; }
    if (err) toast('حصلت مشكلة في جزء من التعديلات: ' + err.message); else toast('اتطبقت ' + ch.length + ' تعديل'); await refresh(); };
}

/* ---------------- schedule (الجدول الزمني) ---------------- */
const DAY = 864e5, TD = s => s ? Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) : null, DS = t => t == null ? null : new Date(t).toISOString().slice(0, 10);
const isWork = t => new Date(t).getUTCDay() !== 5;   // الجمعة إجازة
const addWork = (t, n) => { if (!Number.isFinite(t)) return t; n = Math.round(+n || 0); const st = n < 0 ? -DAY : DAY; while (!isWork(t)) t += st; while (n) { t += st; if (isWork(t)) n -= Math.sign(n); } return t; };
const workDays = (a, b) => { if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return 0; const days = Math.round((b - a) / DAY) + 1, wk = Math.floor(days / 7); let n = wk * 6; for (let t = a + wk * 7 * DAY; t <= b; t += DAY) if (isWork(t)) n++; return n; };
const fmtD = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(2, 4) : '–';
const SCH = { rowH: 40, zoom: { 'المشروع كله': 0, 'شهر': 2.4, 'أسبوع': 7, 'يوم': 22 } };
const scdInit = () => (S.scd ||= { zoom: 'المشروع كله', closed: new Set(), late: false, q: '', b: '', view: innerWidth < 700 ? 'list' : 'gantt' });

async function loadSchedule() {
  const P = S.P, ed = can('editBoq', P.id);
  const [a, l, dl, pr, li] = await Promise.all([
    S.sb.from('schedule_activities').select('*').eq('project_id', P.id).order('sort'),
    S.sb.from('schedule_links').select('*').eq('project_id', P.id), S.sb.from('schedule_delays').select('*').eq('project_id', P.id).order('created_at'),
    S.sb.rpc('schedule_progress', { p_project: P.id }),
    ed ? S.sb.from('schedule_activity_items').select('activity_id,item_id') : Promise.resolve({ data: [] }),
  ]);
  if (a.error) toast('مقدرتش أحمّل الجدول: ' + a.error.message);
  const prog = Object.fromEntries((pr.data || []).map(x => [x.activity_id, x]));
  const A = (a.data || []).map(x => ({ ...x, s: TD(x.start), f: TD(x.finish), bs: TD(x.bl_start), bf: TD(x.bl_finish), pr: prog[x.id] || {}, kids: [] }));
  const byId = Object.fromEntries(A.map(x => [x.id, x]));
  A.forEach(x => { if (x.parent_id && byId[x.parent_id]) byId[x.parent_id].kids.push(x); });
  P.sch = { A, byId, links: l.data || [], items: {}, D: dl.data || [] };
  (li.data || []).forEach(r => (P.sch.items[r.activity_id] ||= []).push(r.item_id));
  schCompute();
}
function schCompute() {
  const { A } = S.P.sch, now = TD(today());
  const leafs = x => x.kids.length ? x.kids.flatMap(leafs) : [x];
  A.forEach(x => { x.dur = x.is_milestone ? 0 : (x.duration_days != null ? +x.duration_days : workDays(x.s, x.f)); });
  A.forEach(x => {
    const L = x.kids.length ? leafs(x) : [x], w = y => Math.max(y.dur, 1);
    const plan = y => y.s == null ? 0 : now < y.s ? 0 : now >= (y.f ?? y.s) ? 1 : (now - y.s + DAY) / ((y.f - y.s) + DAY);
    const W = L.reduce((s, y) => s + w(y), 0); x.plan = W ? L.reduce((s, y) => s + w(y) * plan(y), 0) / W : 0;
    const K = L.filter(y => y.pr.pct != null), WK = K.reduce((s, y) => s + w(y), 0);
    const phx = !x.kids.length && x.pr.pct == null && x.phase_n != null ? (S.P.phaseProg || []).find(p => p.n === x.phase_n) : null; if (phx) { x.pr = { ...x.pr, pct: Math.min(+phx.pct || 0, 1) }; x.fromPh = true; }
    x.act = x.kids.length ? (WK ? K.reduce((s, y) => s + w(y) * +y.pr.pct, 0) / WK : null) : (x.pr.pct != null ? +x.pr.pct : null);
    x.st = x.act != null && x.act >= 0.999 ? 'done' : x.s == null || now < x.s ? 'wait' : x.act == null ? 'nodata' : (x.f != null && now > x.f) || x.act < x.plan - 0.05 ? 'late' : 'run';
    x.slip = x.bf != null && x.f != null ? workDays(Math.min(x.f, x.bf), Math.max(x.f, x.bf)) * Math.sign(x.f - x.bf) : 0;
    x.exc = (S.P.sch.D || []).filter(d => d.activity_id === x.id && dExc(d)).reduce((t, d) => t + +d.days, 0);
    if (x.st === 'late' && x.exc > 0 && x.exc >= x.slip) x.st = role(S.P.id) === 'owner' ? 'run' : 'exc';
    if (role(S.P.id) === 'owner') { x.slip = Math.max(x.slip - x.exc, 0); x.exc = 0; }
  });
}
const SST = { done: ['appr', 'خلص'], run: ['run', 'شغال'], late: ['ret', 'متأخر'], exc: ['exc', 'معذور'], wait: ['imp', 'لسه'], nodata: ['imp', 'بدون ربط'] };
const DCAUSE = { dewatering: 'نزح ومياه جوفية', site: 'ظروف الموقع', owner: 'من المالك (قرارات / دفعات / تسليم)', permits: 'تراخيص وتصاريح', consultant: 'اعتمادات الاستشاري', design: 'تعديلات تصميم', force: 'قوة قاهرة', contractor: 'على الشركة (مش معذور)' };
const DST = { claimed: ['pend', 'مطالبة – مستنية الاستشاري'], approved: ['appr', 'معتمد من الاستشاري'], rejected: ['ret', 'مرفوض'] };
const dExc = d => d.status !== 'rejected' && d.cause !== 'contractor';

async function renderSchedule() {
  const P = S.P, ed = can('editBoq', P.id);
  $('#main').innerHTML = '<p class="mut">جاري تحميل الجدول الزمني…</p>';
  await loadSchedule(); const { A } = P.sch, F = scdInit();
  const top = A.filter(x => !x.parent_id), leafs = A.filter(x => !x.kids.length);
  const W = leafs.reduce((s, y) => s + Math.max(y.dur, 1), 0), plan = W ? leafs.reduce((s, y) => s + Math.max(y.dur, 1) * y.plan, 0) / W : 0;
  const K = leafs.filter(y => y.act != null), WK = K.reduce((s, y) => s + Math.max(y.dur, 1), 0), act = WK ? K.reduce((s, y) => s + Math.max(y.dur, 1) * y.act, 0) / WK : null, planK = WK ? K.reduce((s, y) => s + Math.max(y.dur, 1) * y.plan, 0) / WK : 0;
  const fin = Math.max(0, ...A.map(x => x.f || 0)), bfin = Math.max(0, ...A.map(x => x.bf || 0)), slip = fin && bfin ? workDays(Math.min(fin, bfin), Math.max(fin, bfin)) * Math.sign(fin - bfin) : 0;
  const lateN = leafs.filter(x => x.st === 'late').length, linked = leafs.filter(x => x.pr.items > 0 || x.manual_pct != null).length;
  const cnt = k => leafs.filter(x => x.st === k).length, gap = act == null ? null : act - planK, verdict = gap == null ? ['', 'مفيش بيانات فعلية'] : gap >= -.02 ? ['ok', gap > .02 ? 'متقدمين عن الخطة' : 'ماشيين حسب الخطة'] : gap >= -.1 ? ['warn', `متأخرين ${Math.round(-gap * 100)}% عن الخطة`] : ['bad', `متأخرين ${Math.round(-gap * 100)}% عن الخطة`];
  const srcN = leafs.filter(x => x.fromPh).length, D = P.sch.D || [], excP = D.filter(d => dExc(d) && d.affects_finish).reduce((t, d) => t + +d.days, 0), excA = D.filter(d => dExc(d) && d.affects_finish && d.status === 'approved').reduce((t, d) => t + +d.days, 0), cSlip = Math.max(slip - excP, 0), rv = can('quoteRev', P.id), own = role(P.id) === 'owner', abf = bfin && excP ? addWork(bfin, excP) : bfin;
  $('#main').innerHTML = `<div class="schead"><h2 style="margin:0">الجدول الزمني</h2><div class="acts" style="margin:0">${A.length ? '<button id="scX">⬇ Excel</button>' : ''}${ed ? '<button class="p" id="scAdd">+ نشاط</button>' : ''}</div></div>
  ${A.length ? `<div class="sckp">
    <div class="sck big"><div class="sclab">نسبة الإنجاز</div><div class="scbars"><div><span>الفعلي</span><div class="bar"><u style="width:${(act || 0) * 100}%"></u></div><b>${act == null ? '–' : Math.round(act * 100) + '%'}</b></div><div><span>المخطط</span><div class="bar pl"><u style="width:${planK * 100}%"></u></div><b>${Math.round(planK * 100)}%</b></div></div><div class="scv ${verdict[0]}">${verdict[1]}</div></div>
    <div class="sck"><div class="sclab">نهاية المشروع المتوقعة</div><b class="scbig">${fin ? fmtD(DS(fin)) : '–'}</b>${own ? (abf ? `<div class="scv ${cSlip > 0 ? 'bad' : 'ok'}">${cSlip > 0 ? `متأخرة ${cSlip} يوم عمل عن الخطة المعتمدة` : 'حسب الخطة المعتمدة ✓'}</div><small class="mut">الخطة المعتمدة: ${fmtD(DS(abf))}</small>` : '') : slip ? `<div class="scv ${slip > 0 ? (cSlip > 0 ? 'bad' : 'exc') : 'ok'}">${slip > 0 ? 'متأخرة' : 'أبدر'} ${Math.abs(slip)} يوم عمل عن خط الأساس</div>${slip > 0 && excP ? `<div class="scsplit"><span class="exc">${Math.min(excP, slip)} يوم ظروف خارجة عن الشركة${excA < excP ? ` <small>(${excA} معتمد)</small>` : ''}</span><span class="${cSlip > 0 ? 'bad' : 'ok'}">${cSlip > 0 ? cSlip + ' يوم على الشركة' : 'مفيش تأخير على الشركة ✓'}</span></div><small class="mut">خط الأساس ${fmtD(DS(bfin))} · بعد التمديد ${fmtD(DS(addWork(bfin, excP)))}</small>` : `<small class="mut">خط الأساس: ${fmtD(DS(bfin))}${slip > 0 && ed ? ' · لو التأخير بسبب ظروف الموقع سجّله تحت' : ''}</small>`}` : bfin ? '<div class="scv ok">زي خط الأساس</div>' : '<small class="mut">مفيش خط أساس محفوظ</small>'}</div>
    <div class="sck"><div class="sclab">الأنشطة (${leafs.length})</div><div class="scst">${[['done', 'خلصت'], ['run', 'شغالة'], ['late', 'متأخرة'], ...(cnt('exc') && !own ? [['exc', 'معذورة']] : []), ['wait', 'لسه']].map(([k, l]) => `<button type="button" data-stf="${k}" class="${k}${F.stf === k ? ' on' : ''}"><b>${cnt(k)}</b>${l}</button>`).join('')}</div></div></div>
  ${srcN && !own ? `<p class="mut" style="font-size:12px;margin:6px 0 0">${srcN} نشاط نسبتهم الفعلية جاية من نسبة إنجاز المرحلة المربوطين بيها (من الموقف التنفيذي). اربطهم ببنود المقايسة لو عاوز دقة أكتر.</p>` : ''}` : `<div class="note">لسه مفيش جدول زمني للمشروع ده.${ed ? ' ارفع ملف MS Project، أو ابدأ تضيف أنشطة.' : ' المكتب الفني هيرفعه قريب.'}</div>`}
  ${ed ? `<details class="sctools"${A.length ? '' : ' open'}><summary>⚙ أدوات الجدول</summary><div class="acts"><label class="btn">استيراد MS Project (XML)<input type="file" id="scImp" accept=".xml" hidden></label>${A.length ? '<button id="scCalc">إعادة حساب التواريخ</button><button id="scBase">حفظ خط الأساس</button>' : ''}</div><p class="mut" style="font-size:12px">من MS Project: Save As ← XML Format. لو رفعت نسخة أحدث، الأنشطة بتتحدّث وربطها بالبنود بيفضل زي ما هو. أيام العمل من السبت للخميس.</p></details>` : ''}<div id="scImpBox"></div>
  ${A.length ? `<div class="filters" style="margin-top:12px"><div class="seg"><button type="button" data-vw="gantt" class="${F.view === 'gantt' ? 'on' : ''}">📊 مخطط زمني</button><button type="button" data-vw="list" class="${F.view === 'list' ? 'on' : ''}">☰ قائمة</button></div>${(P.proj.buildings || []).length > 1 ? `<select id="scB"><option value="">كل المباني</option>${P.proj.buildings.map(b => `<option${b === F.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : ''}<input id="scQ" type="search" placeholder="بحث في الأنشطة" value="${esc(F.q)}">${F.view === 'gantt' ? `<div class="seg">${Object.keys(SCH.zoom).map(z => `<button type="button" data-z="${z}" class="${z === F.zoom ? 'on' : ''}">${z}</button>`).join('')}</div>` : ''}${F.stf ? `<button id="scXf">✕ ${SST[F.stf][1]} بس</button>` : ''}</div><div id="gantt"></div>
  ${own ? '' : `<div class="secT" style="display:flex;justify-content:space-between;align-items:center;gap:8px">⏱ أسباب التأخير والتمديد الزمني ${ed ? '<button class="p xs" id="dAdd">+ تأخير بسبب خارج عن الشركة</button>' : ''}</div>
  <p class="mut" style="font-size:12px;margin-top:-4px">التأخير اللي سببه ظروف الموقع (النزح والمياه)، أو المالك، أو التصاريح، أو الاستشاري، بيتسجل هنا بأيامه ومستنداته. أيامه بتتخصم من التأخير المحسوب على الشركة، وبتتعرض على الاستشاري يعتمدها كتمديد.</p>
  <div class="card" id="dBox" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>النشاط</th><th>السبب</th><th class="n">أيام</th><th>الفترة</th><th>الحالة</th><th></th></tr></thead><tbody>${D.map(d => { const x = P.sch.byId[d.activity_id], [c, l] = DST[d.status], doc = d.doc_id && (P.docs || []).find(y => y.id === d.doc_id); return `<tr><td data-l="النشاط">${x ? esc(x.name) : '<span class="mut">المشروع كله</span>'}</td><td data-l="السبب"><b class="${d.cause === 'contractor' ? 'bad' : ''}">${DCAUSE[d.cause]}</b>${d.description ? `<div class="mut" style="font-size:12px">${esc(d.description)}</div>` : ''}${doc ? docChip(doc) : ''}</td><td class="n" data-l="أيام"><b>${d.days}</b>${d.affects_finish ? '' : '<div class="mut" style="font-size:11px">مش مأثر على النهاية</div>'}</td><td data-l="الفترة">${d.from_date ? fmtD(d.from_date) + (d.to_date ? ' ← ' + fmtD(d.to_date) : '') : '–'}</td><td data-l="الحالة"><span class="st ${c}">${l}</span>${d.review_note ? `<div class="mut" style="font-size:12px">${esc(d.review_note)}</div>` : ''}</td><td class="qa">${rv && d.status === 'claimed' ? `<button class="p xs" data-dok="${d.id}">✔ اعتماد</button><button class="danger xs" data-dno="${d.id}">رفض</button>` : ''}${ed && d.status !== 'approved' ? `<button class="xs" data-ded="${d.id}">تعديل</button><button class="danger xs" data-ddl="${d.id}">حذف</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="6" class="mut">لسه مفيش تأخيرات متسجلة.${slip > 0 ? ' المشروع متأخر ' + slip + ' يوم عن خط الأساس.' : ''}</td></tr>`}</tbody></table></div></div>`}` : ''}`;
  if (A.length) drawGantt();
  const on = (id, ev, fn) => { const e = $(id); if (e) e[ev] = fn; };
  on('#scQ', 'onchange', e => { F.q = e.target.value.trim(); drawGantt(); }); on('#scXf', 'onclick', () => { F.stf = ''; renderSchedule(); });
  document.querySelectorAll('[data-stf]').forEach(b => b.onclick = () => { F.stf = F.stf === b.dataset.stf ? '' : b.dataset.stf; renderSchedule(); });
  document.querySelectorAll('[data-vw]').forEach(b => b.onclick = () => { F.view = b.dataset.vw; renderSchedule(); });
  on('#dAdd', 'onclick', () => delayForm(null));
  $('#dBox') && ($('#dBox').onclick = async e => { const b = e.target.closest('[data-dok],[data-dno],[data-ded],[data-ddl]'); if (!b) return; const D = P.sch.D, id = b.dataset.dok || b.dataset.dno || b.dataset.ded || b.dataset.ddl, d = D.find(x => x.id === id);
    if (b.dataset.ded) return delayForm(d);
    if (b.dataset.ddl) { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟'; return; } const { error } = await S.sb.from('schedule_delays').delete().eq('id', id); return error ? toast(error.message) : renderSchedule(); }
    const ok = !!b.dataset.dok, n = ok ? null : await askNote('سبب الرفض', 'مثلاً: المستندات مش كافية'); if (!ok && !n) return;
    const { error } = await S.sb.from('schedule_delays').update({ status: ok ? 'approved' : 'rejected', review_note: n }).eq('id', id); if (error) return toast(error.message); toast(ok ? 'اتعمد التمديد' : 'اترفض'); renderSchedule(); }); on('#scB', 'onchange', e => { F.b = e.target.value; drawGantt(); });
  document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { F.zoom = b.dataset.z; document.querySelectorAll('[data-z]').forEach(x => x.classList.toggle('on', x === b)); drawGantt(); });
  on('#scAdd', 'onclick', () => editActivity(null)); on('#scX', 'onclick', exportSchedule); on('#scCalc', 'onclick', recalcSchedule); on('#scBase', 'onclick', saveBaseline);
  on('#scImp', 'onchange', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importMsp(f); });
}

function delayForm(x) { x ||= {}; const P = S.P, A = P.sch.A, d = document.createElement('dialog'); d.className = 'adlg';
  d.innerHTML = `<div class="dh"><h3 style="margin:0;font-size:17px">${x.id ? 'تعديل تأخير' : 'تأخير بسبب خارج عن الشركة'}</h3><button type="button" class="dx">✕</button></div><form class="grid" style="margin-top:12px">
    <label class="wide">النشاط المتأثر<select name="act"><option value="">— المشروع كله —</option>${A.map(a => `<option value="${a.id}"${a.id === x.activity_id ? ' selected' : ''}>${esc((a.wbs ? a.wbs + ' ' : '') + a.name)}${a.slip > 0 ? ` (متأخر ${a.slip} يوم عن خط الأساس)` : ''}</option>`).join('')}</select></label>
    <label class="wide">السبب<select name="cause">${Object.entries(DCAUSE).map(([k, l]) => `<option value="${k}"${k === (x.cause || 'dewatering') ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label>من<input type="date" name="from" value="${x.from_date || ''}"></label><label>لحد<input type="date" name="to" value="${x.to_date || ''}"></label>
    <label>عدد أيام العمل المتأثرة<input type="number" name="days" min="0" step="1" required value="${x.days ?? ''}"></label>
    <label class="chk" style="align-self:end"><input type="checkbox" name="fin"${x.affects_finish === false ? '' : ' checked'}> بيأثر على نهاية المشروع</label>
    <label class="wide">الوصف والمستند<input name="desc" value="${esc(x.description || '')}" placeholder="مثلاً: ارتفاع منسوب المياه الجوفية – تشغيل طلمبات النزح 24 ساعة ووقف الحفر"></label>
    <label class="wide">مرفق (محضر / خطاب / صور)${x.doc_id ? ' – <span class="mut">فيه مرفق</span>' : ''}<input type="file" name="file" accept="${DOC_ACCEPT}"></label>
    <p class="mut wide" style="font-size:12px;margin:0">لو حددت "من" و"لحد" عدد الأيام بيتحسب لوحده (أيام عمل من السبت للخميس). بعد الحفظ بيتبعت للاستشاري يعتمده.</p>
    <div class="acts wide" style="margin:0"><button class="p">حفظ</button></div></form>`;
  document.body.append(d); d.showModal(); const f = d.querySelector('form'), calc = () => { if (f.from.value && f.to.value && f.to.value >= f.from.value) f.days.value = workDays(TD(f.from.value), TD(f.to.value)); }; f.from.onchange = f.to.onchange = calc;
  d.onclick = e => { if (e.target === d || e.target.closest('.dx')) { d.close(); d.remove(); } };
  f.onsubmit = async e => { e.preventDefault(); const rec = { project_id: P.id, activity_id: f.act.value || null, cause: f.cause.value, from_date: f.from.value || null, to_date: f.to.value || null, days: +f.days.value || 0, affects_finish: f.fin.checked, description: f.desc.value.trim() || null };
    const file = f.file.files[0]; if (file) { const m = { kind: 'other', title: 'تأخير – ' + DCAUSE[rec.cause], doc_date: rec.from_date || today() }; await uploadDocs([file], m); if (m.ids?.[0]) rec.doc_id = m.ids[0]; }
    if (x.id && x.status === 'rejected') rec.status = 'claimed';
    const { error } = x.id ? await S.sb.from('schedule_delays').update(rec).eq('id', x.id) : await S.sb.from('schedule_delays').insert(rec); if (error) return toast(error.message); d.close(); d.remove(); toast('اتسجل'); renderSchedule(); }; }
function drawGantt() {
  const P = S.P, { A } = P.sch, F = scdInit(), now = TD(today());
  const match = x => (!F.q || x.name.includes(F.q) || (x.wbs || '').startsWith(F.q)) && (!F.b || x.building === F.b || x.kids.length) && (!F.stf || x.st === F.stf);
  const keep = new Set(); const mark = x => { let ok = match(x); x.kids.forEach(k => { if (mark(k)) ok = true; }); if (ok && (F.q || F.late || F.b ? (match(x) || x.kids.some(k => keep.has(k.id))) : true)) keep.add(x.id); return keep.has(x.id); };
  A.filter(x => !x.parent_id).forEach(mark);
  const rows = []; const walk = x => { if (!keep.has(x.id)) return; rows.push(x); if (!F.closed.has(x.id) || F.q || F.late) x.kids.forEach(walk); };
  A.filter(x => !x.parent_id).forEach(walk);
  const ds = A.flatMap(x => [x.s, x.f, x.bs, x.bf]).filter(Boolean); if (!ds.length) return $('#gantt').innerHTML = '<p class="mut">الأنشطة مفيهاش تواريخ.</p>';
  if (F.view === 'list') { const one = x => { const d = x.bf && x.f ? workDays(Math.min(x.f, x.bf), Math.max(x.f, x.bf)) * Math.sign(x.f - x.bf) : 0, [c, l] = SST[x.st];
      return `<div class="scard ${x.st}${x.kids.length ? ' sum' : ''}" style="margin-inline-start:${(x.outline_level - 1) * 14}px" data-open="${x.id}"><div class="sct"><b>${x.wbs ? `<small class="mut">${esc(x.wbs)}</small> ` : ''}${esc(x.name)}</b><span class="st ${c}">${l}</span></div>
      <div class="scd">📅 ${fmtD(x.start)} ← ${fmtD(x.finish)}${x.dur ? ` <span class="mut">(${x.dur} يوم عمل)</span>` : ''}${role(P.id) === 'owner' ? (x.slip > 0 ? ` <span class="bad">+${x.slip} يوم عن الخطة المعتمدة</span>` : '') : d ? ` <span class="${d > 0 ? (x.exc >= d ? 'excu' : 'bad') : 'ok'}">${d > 0 ? '+' : ''}${d} يوم عن خط الأساس</span>` : ''}${x.exc ? ` <span class="excu">· ${x.exc} يوم معذور (${(P.sch.D || []).filter(z => z.activity_id === x.id && dExc(z)).map(z => DCAUSE[z.cause]).filter((v, i, a) => a.indexOf(v) === i).join('، ')})</span>` : ''}</div>
      <div class="scbars sm"><div><span>الفعلي</span><div class="bar"><u style="width:${(x.act || 0) * 100}%"></u></div><b>${x.act == null ? '–' : Math.round(x.act * 100) + '%'}</b></div><div><span>المخطط</span><div class="bar pl"><u style="width:${x.plan * 100}%"></u></div><b>${Math.round(x.plan * 100)}%</b></div></div>${x.fromPh && role(P.id) !== 'owner' ? '<small class="mut">النسبة من المرحلة المربوطة</small>' : ''}</div>`; };
    $('#gantt').innerHTML = `<div class="sclist">${rows.map(one).join('') || '<p class="mut">مفيش أنشطة بالفلتر ده.</p>'}</div>`;
    $('#gantt').onclick = e => { const o = e.target.closest('[data-open]'); if (o) editActivity(P.sch.byId[o.dataset.open]); }; return; }
  let t0 = Math.min(...ds, now), t1 = Math.max(...ds, now); t0 = Date.UTC(new Date(t0).getUTCFullYear(), new Date(t0).getUTCMonth(), 1); t1 = Date.UTC(new Date(t1).getUTCFullYear(), new Date(t1).getUTCMonth() + 1, 1);
  const iw = innerWidth < 700 ? 190 : 440, gw = ($('#gantt')?.clientWidth || 900) - iw - 4, px = F.zoom === 'المشروع كله' ? Math.max(gw / ((t1 - t0) / DAY), .25) : SCH.zoom[F.zoom] || 2.4;
  const TW = Math.round((t1 - t0) / DAY * px), X = t => Math.round((t - t0) / DAY * px);
  const months = []; for (let t = t0; t < t1;) { const d = new Date(t), n = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1); months.push([t, n]); t = n; }
  const MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const head = months.map(([a, b]) => { const w = X(b) - X(a), d = new Date(a), m = d.getUTCMonth(); return `<i style="right:${X(a)}px;width:${w}px"${m === 0 ? ' class="yr"' : ''}>${w > 46 ? MN[m] + ' ' + String(d.getUTCFullYear()).slice(2) : m === 0 ? (w > 30 ? d.getUTCFullYear() : '’' + String(d.getUTCFullYear()).slice(2)) : w > 18 ? m + 1 : ''}</i>`; }).join('');
  const grid = months.map(([a]) => `<b style="right:${X(a)}px"></b>`).join('');
  const bar = x => { if (x.s == null) return '';
    const r = X(x.s), w = Math.max(X((x.f ?? x.s) + DAY) - r, 3), bl = x.bs != null && role(P.id) !== 'owner' ? `<em class="bl" style="right:${X(x.bs)}px;width:${Math.max(X((x.bf ?? x.bs) + DAY) - X(x.bs), 3)}px"></em>` : '';
    if (x.is_milestone) return `${bl}<span class="ms ${x.st}" style="right:${r - 7}px" title="${esc(x.name)} ${fmtD(x.start)}"></span>`;
    if (x.kids.length) return `${bl}<span class="sm" style="right:${r}px;width:${w}px"><u style="width:${(x.act || 0) * 100}%"></u></span>`;
    return `${bl}<span class="br ${x.st}" style="right:${r}px;width:${w}px" title="${esc(x.name)}: ${fmtD(x.start)} → ${fmtD(x.finish)} · مخطط ${Math.round(x.plan * 100)}% · فعلي ${x.act == null ? '–' : Math.round(x.act * 100) + '%'}"><u style="width:${(x.act || 0) * 100}%"></u></span>`; };
  $('#gantt').innerHTML = `<div class="gwrap"><div class="gt" style="--tw:${TW}px">
  <div class="gr gh"><div class="gi"><span class="gn">النشاط</span><span class="gd">البداية</span><span class="gd">النهاية</span><span class="gp">الفعلي</span></div><div class="gl">${head}</div></div>
  ${rows.map(x => `<div class="gr${x.kids.length ? ' sum' : ''}" data-id="${x.id}"><div class="gi"><span class="gn" style="padding-inline-start:${(x.outline_level - 1) * 14 + 6}px">${x.kids.length ? `<button type="button" class="tg" data-tg="${x.id}">${F.closed.has(x.id) && !F.q && !F.late ? '◂' : '▾'}</button>` : ''}<a href="#" data-open="${x.id}" title="${esc(x.name)}">${x.wbs ? `<small>${esc(x.wbs)}</small> ` : ''}${esc(x.name)}</a></span><span class="gd">${fmtD(x.start)}</span><span class="gd">${fmtD(x.finish)}</span><span class="gp">${x.act == null ? '<span class="mut">–</span>' : `<b>${Math.round(x.act * 100)}%</b>`}${!x.kids.length ? ` <span class="st ${SST[x.st][0]}">${SST[x.st][1]}</span>` : ''}</span></div><div class="gl">${bar(x)}</div></div>`).join('')}
  <div class="gbg" style="height:${(rows.length + 1) * SCH.rowH}px">${grid}${now >= t0 && now <= t1 ? `<s style="right:${X(now)}px" title="النهارده"></s>` : ''}</div></div></div>
  <div class="leg"><span><i style="background:var(--acc)"></i>الفعلي</span><span><i style="background:var(--conc)"></i>المخطط</span><span><i style="background:var(--bad)"></i>متأخر</span>${role(P.id) === 'owner' ? '' : '<span><i style="background:#1f5fae"></i>معذور (ظروف خارجة عن الشركة)</span>'}${role(P.id) === 'owner' ? '' : '<span><i style="background:var(--mut);height:3px"></i>خط الأساس</span>'}<span><i style="background:var(--acc);width:2px"></i>النهارده</span></div>`;
  const wrap = $('#gantt .gwrap'); if (!F.scrolled) { wrap.scrollLeft = -(X(now) - wrap.clientWidth / 2); }
  $('#gantt').onclick = e => { const tg = e.target.closest('[data-tg]'); if (tg) { F.closed.has(tg.dataset.tg) ? F.closed.delete(tg.dataset.tg) : F.closed.add(tg.dataset.tg); return drawGantt(); }
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); editActivity(P.sch.byId[o.dataset.open]); } };
}

/* activity editor / details */
function editActivity(x) {
  const P = S.P, ed = can('editBoq', P.id), { A, links, items } = P.sch, sumOpts = A.filter(y => (y.kids.length || y.is_summary) && (!x || y.id !== x.id));
  const preds = x ? links.filter(l => l.succ_id === x.id) : [], sel = new Set(x ? items[x.id] || [] : []), bs = P.proj.buildings || [];
  const dlg = document.createElement('dialog'); dlg.className = 'adlg';
  const ro = !ed;
  dlg.innerHTML = `<form method="dialog" id="aF"><div class="dh"><h3 style="margin:0">${x ? esc(x.name) : 'نشاط جديد'}</h3><button value="x" type="button" class="dx">✕</button></div>
  ${x ? `<div class="mut">${x.wbs ? 'WBS ' + esc(x.wbs) + ' · ' : ''}مخطط ${Math.round(x.plan * 100)}% · فعلي ${x.act == null ? '–' : Math.round(x.act * 100) + '%'}${x.pr.act_start ? ' · أول كمية ' + fmtD(x.pr.act_start) : ''}${x.pr.act_finish ? ' · خلص ' + fmtD(x.pr.act_finish) : ''}${x.bs ? ' · خط الأساس ' + fmtD(x.bl_start) + ' → ' + fmtD(x.bl_finish) : ''}</div>` : ''}
  <div class="grid" style="margin-top:10px"><label class="wide">اسم النشاط<input name="name" required value="${esc(x?.name || '')}" ${ro ? 'disabled' : ''}></label>
  <label>تحت (نشاط رئيسي)<select name="parent" ${ro ? 'disabled' : ''}><option value="">— مستوى أول —</option>${sumOpts.map(y => `<option value="${y.id}"${x?.parent_id === y.id ? ' selected' : ''}>${esc((y.wbs ? y.wbs + ' ' : '') + y.name)}</option>`).join('')}</select></label>
  <label>البداية<input type="date" name="start" value="${x?.start || today()}" ${ro || x?.kids.length ? 'disabled' : ''}></label>
  <label>المدة (أيام عمل)<input type="number" name="dur" min="0" step="1" value="${x ? x.dur : 5}" ${ro || x?.kids.length ? 'disabled' : ''}></label>
  <label>النهاية<input type="date" name="finish" value="${x?.finish || ''}" disabled></label>
  ${bs.length > 1 ? `<label>المبنى<select name="building" ${ro ? 'disabled' : ''}><option value="">—</option>${bs.map(b => `<option${x?.building === b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>` : ''}
  <label>نسبة يدوية %<input type="number" name="manual" min="0" max="100" step="any" value="${x?.manual_pct ?? ''}" placeholder="من البنود" ${ro ? 'disabled' : ''}></label>
  <label class="chk" style="align-self:end"><input type="checkbox" name="ms"${x?.is_milestone ? ' checked' : ''} ${ro ? 'disabled' : ''}> حدث (Milestone)</label></div>
  ${x?.kids.length ? '<p class="mut">ده نشاط رئيسي: تواريخه ونسبته بتتحسب من الأنشطة اللي تحته.</p>' : `
  <h4>الأنشطة السابقة</h4><div id="pL">${preds.map(l => predRow(l, x)).join('')}</div>${ed ? '<button type="button" id="pAdd">+ نشاط سابق</button>' : ''}
  ${ed ? `<h4>بنود المقايسة المربوطة <span class="mut" id="iN">(${sel.size})</span></h4><p class="mut" style="margin-top:-6px">نسبة النشاط بتتحسب من الكميات المعتمدة للبنود دي.</p><input type="search" id="iQ" placeholder="بحث بالكود أو الاسم"><div class="ilist" id="iL"></div>` : `<p class="mut">${x?.pr.items || 0} بند مربوط بالنشاط.</p>`}`}
  <div class="acts">${ed ? `<button class="p" value="save" type="submit">حفظ</button>${x ? '<button type="button" id="aDel" class="danger">حذف النشاط</button>' : ''}` : ''}<button type="button" class="dx">إغلاق</button></div></form>`;
  document.body.append(dlg); dlg.showModal();
  const close = () => { dlg.close(); dlg.remove(); }; dlg.querySelectorAll('.dx').forEach(b => b.onclick = close); dlg.addEventListener('cancel', () => dlg.remove());
  const f = dlg.querySelector('form'), fin = () => { const s = f.start.value, d = +f.dur.value || 0; f.finish.value = s ? DS(f.ms.checked || d <= 1 ? addWork(TD(s), 0) : addWork(TD(s), d - 1)) : ''; };
  if (!x?.kids.length) { if (!x?.finish) fin(); f.start.oninput = fin; f.dur.oninput = fin; f.ms.onchange = () => { if (f.ms.checked) f.dur.value = 0; fin(); }; }
  if (!ed) return;
  const pA = dlg.querySelector('#pAdd'); if (pA) pA.onclick = () => dlg.querySelector('#pL').insertAdjacentHTML('beforeend', predRow({ type: 'FS', lag_days: 0 }, x));
  dlg.querySelector('#pL')?.addEventListener('click', e => { const b = e.target.closest('.prx'); if (b) b.closest('.prow').remove(); });
  const iL = dlg.querySelector('#iL'); if (iL) { const draw = () => { const q = dlg.querySelector('#iQ').value.trim(), L = P.items.filter(i => sel.has(i.id) || (q && (i.code + ' ' + i.name + ' ' + (i.building || '')).includes(q))).slice(0, 80);
    iL.innerHTML = L.length ? L.map(i => `<label class="chk"><input type="checkbox" value="${esc(i.id)}"${sel.has(i.id) ? ' checked' : ''}> <span><b>${esc(i.code)}</b> ${esc(i.name)}${i.building ? ' – ' + esc(i.building) : ''} <span class="mut">(${esc(i.unit || '')})</span></span></label>`).join('') : '<p class="mut">اكتب في البحث عشان تختار بنود.</p>'; };
    draw(); dlg.querySelector('#iQ').oninput = draw; iL.onchange = e => { const c = e.target; c.checked ? sel.add(c.value) : sel.delete(c.value); dlg.querySelector('#iN').textContent = `(${sel.size})`; }; }
  const del = dlg.querySelector('#aDel'); if (del) del.onclick = async () => { if (del.dataset.sure !== '1') { del.dataset.sure = '1'; del.textContent = 'متأكد؟ اضغط تاني للحذف'; return; }
    const { error } = await S.sb.from('schedule_activities').delete().eq('id', x.id); if (error) return toast('مقدرتش أحذف: ' + error.message); close(); toast('اتحذف النشاط'); renderSchedule(); };
  f.onsubmit = async e => { e.preventDefault(); const btn = f.querySelector('button.p'); btn.disabled = true;
    const id = x?.id || crypto.randomUUID(), par = f.parent.value || null, pa = par && P.sch.byId[par];
    const row = { id, project_id: P.id, name: f.name.value.trim(), parent_id: par, outline_level: pa ? pa.outline_level + 1 : 1, is_milestone: f.ms.checked, manual_pct: f.manual.value === '' ? null : +f.manual.value, building: f.building ? f.building.value || null : x?.building ?? null, updated_at: new Date().toISOString() };
    if (!x?.kids.length) Object.assign(row, { start: f.start.value || null, finish: f.finish.value || null, duration_days: f.ms.checked ? 0 : +f.dur.value || 0 });
    if (!x) row.sort = Math.max(0, ...A.map(y => y.sort)) + 1;
    let { error } = await S.sb.from('schedule_activities').upsert(row); if (error) { btn.disabled = false; return toast('مقدرتش أحفظ: ' + error.message); }
    if (pa && !pa.is_summary) await S.sb.from('schedule_activities').update({ is_summary: true }).eq('id', pa.id);
    if (!x?.kids.length) {
      const P2 = [...dlg.querySelectorAll('.prow')].map(r => ({ project_id: P.id, pred_id: r.querySelector('[data-p]').value, succ_id: id, type: r.querySelector('[data-t]').value, lag_days: +r.querySelector('[data-l]').value || 0 })).filter(l => l.pred_id && l.pred_id !== id);
      const uniq = Object.values(Object.fromEntries(P2.map(l => [l.pred_id, l])));
      if (x) await S.sb.from('schedule_links').delete().eq('succ_id', id); if (uniq.length) ({ error } = await S.sb.from('schedule_links').insert(uniq));
      if (error) toast('النشاط اتحفظ بس فيه مشكلة في السوابق: ' + error.message);
      if (x) await S.sb.from('schedule_activity_items').delete().eq('activity_id', id); if (sel.size) ({ error } = await S.sb.from('schedule_activity_items').insert([...sel].map(item_id => ({ activity_id: id, item_id }))));
      if (error) toast('النشاط اتحفظ بس فيه مشكلة في ربط البنود: ' + error.message);
    }
    close(); toast('اتحفظ النشاط'); renderSchedule(); };
}
function predRow(l, x) {
  const A = S.P.sch.A.filter(y => !y.kids.length && (!x || y.id !== x.id)), ro = !can('editBoq', S.P.id);
  return `<div class="prow"><select data-p ${ro ? 'disabled' : ''}><option value="">— اختار —</option>${A.map(y => `<option value="${y.id}"${l.pred_id === y.id ? ' selected' : ''}>${esc((y.wbs ? y.wbs + ' ' : '') + y.name)}</option>`).join('')}</select><select data-t ${ro ? 'disabled' : ''}>${[['FS', 'نهاية ← بداية'], ['SS', 'بداية ← بداية'], ['FF', 'نهاية ← نهاية'], ['SF', 'بداية ← نهاية']].map(([v, t]) => `<option value="${v}"${l.type === v ? ' selected' : ''}>${t}</option>`).join('')}</select><input data-l type="number" step="1" value="${+l.lag_days || 0}" title="تأخير بالأيام" ${ro ? 'disabled' : ''}>${ro ? '' : '<button type="button" class="prx">✕</button>'}</div>`;
}

/* CPM forward pass on working days, then roll summaries up */
async function recalcSchedule() {
  const P = S.P, { A, links, byId } = P.sch, leaves = A.filter(x => !x.kids.length), inN = {}, out = {};
  links.forEach(l => { inN[l.succ_id] = (inN[l.succ_id] || 0) + 1; (out[l.pred_id] ||= []).push(l); });
  const q = leaves.filter(x => !inN[x.id]), done = new Set(), ns = {}, nf = {};
  leaves.forEach(x => { ns[x.id] = x.s; nf[x.id] = x.f; });
  const pending = Object.fromEntries(leaves.map(x => [x.id, links.filter(l => l.succ_id === x.id)]));
  while (q.length) { const x = q.shift(); done.add(x.id); const P1 = pending[x.id], d = x.is_milestone ? 0 : Math.max(x.dur, 1);
    if (P1.length && P1.every(l => byId[l.pred_id])) { let st = null; P1.forEach(l => { const ps = ns[l.pred_id], pf = nf[l.pred_id], lag = +l.lag_days || 0; if (ps == null) return;
        let c = l.type === 'FS' ? addWork(pf, 1 + lag) : l.type === 'SS' ? addWork(ps, lag) : l.type === 'FF' ? addWork(addWork(pf, lag), -(d ? d - 1 : 0)) : addWork(addWork(ps, lag), -(d ? d - 1 : 0));
        if (byId[l.pred_id].is_milestone && l.type === 'FS') c = addWork(pf, lag); st = st == null ? c : Math.max(st, c); });
      if (st != null) { ns[x.id] = st; nf[x.id] = d ? addWork(st, d - 1) : st; } }
    else if (ns[x.id] != null && x.dur != null) nf[x.id] = d ? addWork(ns[x.id], d - 1) : ns[x.id];
    (out[x.id] || []).forEach(l => { if (--inN[l.succ_id] === 0 && byId[l.succ_id] && !byId[l.succ_id].kids.length) q.push(byId[l.succ_id]); }); }
  if (done.size < leaves.length) return toast('فيه حلقة في العلاقات بين الأنشطة، راجع السوابق');
  const ss = {}, sf = {}, roll = x => { if (!x.kids.length) return [ns[x.id], nf[x.id]]; const r = x.kids.map(roll).filter(v => v[0] != null); ss[x.id] = r.length ? Math.min(...r.map(v => v[0])) : x.s; sf[x.id] = r.length ? Math.max(...r.map(v => v[1])) : x.f; return [ss[x.id], sf[x.id]]; };
  A.filter(x => !x.parent_id).forEach(roll);
  const ch = A.map(x => { const s1 = x.kids.length ? ss[x.id] : ns[x.id], f1 = x.kids.length ? sf[x.id] : nf[x.id]; return s1 !== x.s || f1 !== x.f ? { x, start: DS(s1), finish: DS(f1) } : null; }).filter(Boolean);
  if (!ch.length) return toast('التواريخ مظبوطة، مفيش تغيير');
  const res = await Promise.all(ch.map(c => S.sb.from('schedule_activities').update({ start: c.start, finish: c.finish, ...(c.x.kids.length ? { duration_days: workDays(TD(c.start), TD(c.finish)) } : {}) }).eq('id', c.x.id)));
  const err = res.find(r => r.error); toast(err ? 'حصلت مشكلة: ' + err.error.message : `اتعدّلت تواريخ ${ch.length} نشاط`); renderSchedule();
}
async function saveBaseline() {
  const b = $('#scBase'); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'متأكد؟ هيستبدل خط الأساس القديم'; return; }
  const { A } = S.P.sch, res = await Promise.all(A.map(x => S.sb.from('schedule_activities').update({ bl_start: x.start, bl_finish: x.finish }).eq('id', x.id)));
  const err = res.find(r => r.error); toast(err ? 'حصلت مشكلة: ' + err.error.message : 'اتحفظ خط الأساس'); renderSchedule();
}

/* MS Project XML import */
async function importMsp(file) {
  const P = S.P, doc = new DOMParser().parseFromString(await file.text(), 'application/xml'), box = $('#scImpBox');
  if (doc.querySelector('parsererror') || !doc.getElementsByTagName('Task').length) return box.innerHTML = '<div class="note">الملف ده مش ملف MS Project XML. من MS Project اختار File ← Save As ← XML Format.</div>';
  const kid = (el, n) => { for (const c of el.children) if (c.localName === n) return c.textContent; return null; };
  const hrs = d => { const m = /PT(\d+(?:\.\d+)?)H(\d+)M/.exec(d || ''); return m ? +m[1] + +m[2] / 60 : 0; };
  const T = [...doc.getElementsByTagName('Task')].filter(t => kid(t, 'UID') !== '0' && kid(t, 'IsNull') !== '1' && kid(t, 'Name'));
  const old = Object.fromEntries(P.sch.A.filter(x => x.ext_uid).map(x => [x.ext_uid, x.id]));
  const stack = [], rows = [], ln = [], ids = {}; let usePct = 0;
  T.forEach((t, k) => { const uid = kid(t, 'UID'), lvl = +kid(t, 'OutlineLevel') || 1, id = old[uid] || crypto.randomUUID(); ids[uid] = id;
    while (stack.length && stack[stack.length - 1].lvl >= lvl) stack.pop(); const par = stack[stack.length - 1];
    let bs = null, bf = null; for (const b of t.children) if (b.localName === 'Baseline' && kid(b, 'Number') === '0') { bs = (kid(b, 'Start') || '').slice(0, 10) || null; bf = (kid(b, 'Finish') || '').slice(0, 10) || null; }
    const pc = +kid(t, 'PercentComplete') || 0; if (pc) usePct++;
    rows.push({ id, project_id: P.id, ext_uid: uid, wbs: kid(t, 'WBS') || kid(t, 'OutlineNumber'), outline_level: lvl, parent_id: par ? par.id : null, name: kid(t, 'Name').trim(), is_summary: kid(t, 'Summary') === '1', is_milestone: kid(t, 'Milestone') === '1',
      start: (kid(t, 'Start') || '').slice(0, 10) || null, finish: (kid(t, 'Finish') || '').slice(0, 10) || null, duration_days: Math.round(hrs(kid(t, 'Duration')) / 8 * 10) / 10, bl_start: bs, bl_finish: bf, sort: k + 1, updated_at: new Date().toISOString(), _pc: pc });
    stack.push({ lvl, id });
    for (const l of t.children) if (l.localName === 'PredecessorLink') ln.push({ pu: kid(l, 'PredecessorUID'), su: uid, type: ['FF', 'FS', 'SF', 'SS'][+kid(l, 'Type')] || 'FS', lag: Math.round((+kid(l, 'LinkLag') || 0) / 4800 * 10) / 10 }); });
  const gone = P.sch.A.filter(x => x.ext_uid && !rows.some(r => r.ext_uid === x.ext_uid)), fresh = rows.filter(r => !old[r.ext_uid]).length;
  box.innerHTML = `<div class="card"><b>${esc(file.name)}</b>: ${rows.length} نشاط و${ln.length} علاقة. <span class="mut">(${fresh} جديد · ${rows.length - fresh} تحديث${gone.length ? ` · ${gone.length} هيتشال لأنه مش في الملف` : ''})</span>
  ${usePct ? `<label class="chk" style="margin-top:8px"><input type="checkbox" id="impPct"> استخدم نسب الإنجاز اللي في الملف للأنشطة اللي مش مربوطة ببنود (${usePct} نشاط)</label>` : ''}
  <label class="chk"><input type="checkbox" id="impBl"${P.sch.A.some(x => x.bs) ? '' : ' checked'}> احفظ تواريخ الملف كخط أساس للأنشطة اللي ملهاش خط أساس في الملف</label>
  <div class="acts"><button class="ok" id="impGo2">استيراد</button><button id="impNo2">إلغاء</button></div></div>`;
  $('#impNo2').onclick = () => box.innerHTML = '';
  $('#impGo2').onclick = async () => { $('#impGo2').disabled = true; const pct = $('#impPct')?.checked, bl = $('#impBl').checked, items = P.sch.items;
    const up = rows.map(({ _pc, ...r }) => ({ ...r, ...(bl && !r.bl_start ? { bl_start: r.start, bl_finish: r.finish } : {}), ...(pct && _pc && !(items[r.id] || []).length ? { manual_pct: _pc } : {}) }));
    let { error } = await S.sb.from('schedule_activities').upsert(up, { onConflict: 'id' });
    if (!error && gone.length) ({ error } = await S.sb.from('schedule_activities').delete().in('id', gone.map(x => x.id)));
    if (!error) ({ error } = await S.sb.from('schedule_links').delete().eq('project_id', P.id));
    const L2 = Object.values(Object.fromEntries(ln.filter(l => ids[l.pu] && ids[l.su]).map(l => [l.pu + l.su, { project_id: P.id, pred_id: ids[l.pu], succ_id: ids[l.su], type: l.type, lag_days: l.lag }])));
    if (!error && L2.length) ({ error } = await S.sb.from('schedule_links').insert(L2));
    if (error) { $('#impGo2').disabled = false; return toast('الاستيراد وقف: ' + error.message); }
    toast(`اتستورد ${rows.length} نشاط`); renderSchedule(); };
}
function exportSchedule() {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش');
  const P = S.P, rows = [['WBS', 'النشاط', 'البداية', 'النهاية', 'المدة (أيام عمل)', 'بداية خط الأساس', 'نهاية خط الأساس', 'المخطط %', 'الفعلي %', 'الحالة', 'المبنى'], ...P.sch.A.map(x => [x.wbs || '', '  '.repeat(x.outline_level - 1) + x.name, x.start, x.finish, x.dur, x.bl_start, x.bl_finish, Math.round(x.plan * 100), x.act == null ? '' : Math.round(x.act * 100), x.kids.length ? '' : SST[x.st][1], x.building || ''])];
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'الجدول الزمني'); wb.Workbook = { Views: [{ RTL: true }] }; XLSX.writeFile(wb, 'جدول زمني ' + P.proj.name + ' ' + today() + '.xlsx');
}

/* ---------------- excel ---------------- */
function exportXlsx() {
  if (!window.XLSX) return toast('مكتبة الإكسل لسه ماحمّلتش');
  const X = XLSX, P = S.P, p = P.proj, wb = X.utils.book_new(), list = P.phaseProg;
  const head = [[p.name + ' – ' + p.place], ['المالك: ' + p.owner_name + ' · المقاول العام: ' + p.contractor_name + ' · الاستشاري: ' + p.consultant_name], ['بيان الموقف التنفيذي حتى ' + today() + ' – الإنجاز الكلي ' + Math.round(overall(list) * 1000) / 10 + '%'], []];
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([...head, ['م', 'المرحلة', 'الوزن', 'عدد البنود', 'نسبة الإنجاز'], ...list.map(x => [x.n, x.name, +(+x.weight).toFixed(4), x.items, +(+x.pct).toFixed(4)])]), 'المراحل');
  const cols = ['المرحلة', 'المجموعة', 'كود البند', 'بيان الأعمال', 'المبنى', 'الوحدة', 'الكمية', ...(P.showRates ? ['سعر الوحدة'] : []), 'المنفذ', 'المتبقي', 'النسبة', 'حالة الكمية'];
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([...head, cols, ...P.items.map(r => [r.phase_n, r.group_name, r.code, r.name, r.building, r.unit, +r.qty || '', ...(P.showRates ? [r.rate || ''] : []), +r.ex.toFixed(3), +r.qty > 0 ? +r.rem.toFixed(3) : '', r.known ? +r.pct.toFixed(4) : '', r.qty_status || ''])]), 'موقف تنفيذي');
  if (P.reports.length) X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([['التاريخ', 'الحالة', 'المبنى', 'التخصص', 'الأعمال', '%'], ...P.reports.flatMap(r => (r.body.acts || []).map(a => [r.report_date, r.imported ? 'مُرحّل' : ST[r.status][1], a.building, a.discipline, a.work, a.progress]))]), 'المتابعة اليومية');
  wb.Workbook = { Views: [{ RTL: true }] }; X.writeFile(wb, 'موقف تنفيذي ' + p.name + ' ' + today() + '.xlsx');
}


/* ---------------- notifications, PWA install & web push ---------------- */
async function updateBell() {
  if (!S.sb?.from) return; const { count } = await S.sb.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null);
  const b = $('#bellN'); if (b) { b.hidden = !count; b.textContent = count > 99 ? '99+' : count; }
  try { navigator.setAppBadge && (count ? navigator.setAppBadge(count) : navigator.clearAppBadge()); } catch { }
}
const NK = { ops_arrears: '💰', ops_ending: '📝', stock_short: '📦', report_missing: '📝', report_returned: '↩️', review_waiting: '🧾', checklist_overdue: '📐', consultant_waiting: '✍️', digest: '📊' };
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return toast(/iphone|ipad/i.test(navigator.userAgent) ? 'على الآيفون: ضيف التطبيق للشاشة الرئيسية الأول، وافتحه من الأيقونة' : 'المتصفح ده مابيدعمش الإشعارات');
  const perm = await Notification.requestPermission(); if (perm !== 'granted') return toast('الإشعارات اترفضت. تقدر تسمح بيها من إعدادات المتصفح');
  const reg = (await navigator.serviceWorker.getRegistration()) || await navigator.serviceWorker.register('sw.js'), { data: key } = await S.sb.rpc('vapid_public_key'); await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) });
  const j = sub.toJSON(), { error } = await S.sb.from('push_subscriptions').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) });
  if (error) return toast('مقدرتش أسجل الجهاز: ' + error.message); toast('✓ الإشعارات اتفعّلت على الجهاز ده'); renderAlerts();
}
async function pushState() { try { if (!('serviceWorker' in navigator) || !('PushManager' in window)) return 'unsupported'; if (Notification.permission === 'denied') return 'denied'; const reg = await navigator.serviceWorker.getRegistration(); if (!reg) return 'off'; const s = await reg.pushManager.getSubscription(); return s ? 'on' : 'off'; } catch { return 'off'; } }
async function renderAlerts() {
  const [{ data }, st] = await Promise.all([S.sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(80), pushState()]);
  const L = data || [], standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const pj = id => S.projects.find(p => p.id === id)?.name || '';
  $('#main').innerHTML = `<h2>التنبيهات</h2>
  <div class="card pushcard">${st === 'on' ? '<b>🔔 الإشعارات شغالة على الجهاز ده</b><span class="mut">هيوصلك ملخص الساعة 10 الصبح و6 بالليل لو فيه حاجة متأخرة تخصك.</span>' : st === 'denied' ? '<b>الإشعارات مقفولة من المتصفح</b><span class="mut">افتح إعدادات الموقع في المتصفح واسمح بالإشعارات.</span>' : st === 'unsupported' && ios && !standalone ? '<b>عشان توصلك إشعارات على الآيفون</b><span class="mut">اضغط زرار المشاركة ⬆️ تحت، واختار "إضافة إلى الشاشة الرئيسية"، وافتح التطبيق من الأيقونة، وارجع للصفحة دي.</span>' : `<b>فعّل الإشعارات على الجهاز ده</b><span class="mut">عشان يوصلك تنبيه لو فيه تقرير متأخر أو اعتماد مستني أو نشاط متأخر.</span><button class="p" id="pushOn">تفعيل الإشعارات</button>`}
  ${!standalone ? `<div class="mut" style="margin-top:6px">${S.installEvt ? '<button id="instBtn">⬇️ تثبيت التطبيق على الجهاز</button>' : ios ? 'لتثبيت التطبيق: زرار المشاركة ⬆️ ← إضافة إلى الشاشة الرئيسية.' : 'لتثبيت التطبيق: من قائمة المتصفح ← تثبيت التطبيق / إضافة للشاشة الرئيسية.'}</div>` : ''}</div>
  <div class="acts" style="margin-top:6px">${L.some(n => !n.read_at) ? '<button id="allRead">تعليم الكل كمقروء</button>' : ''}</div>
  <div class="nlist">${L.length ? L.map(n => `<a href="${esc(n.url || '#home')}" class="nrow${n.read_at ? '' : ' un'}" data-nid="${n.id}"><i>${NK[n.kind] || '🔔'}</i><div><b>${esc(n.title)}</b>${n.project_id ? ` <span class="mut">· ${esc(pj(n.project_id))}</span>` : ''}<div>${esc(n.body || '')}</div><small class="mut">${fmtD(n.day)}</small></div></a>`).join('') : '<p class="mut">مفيش تنبيهات. كل حاجة ماشية في ميعادها 👌</p>'}</div>`;
  $('#pushOn') && ($('#pushOn').onclick = enablePush);
  $('#instBtn') && ($('#instBtn').onclick = async () => { S.installEvt.prompt(); await S.installEvt.userChoice; S.installEvt = null; renderAlerts(); });
  $('#allRead') && ($('#allRead').onclick = async () => { await S.sb.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null); renderAlerts(); updateBell(); });
  $('#main').querySelector('.nlist').onclick = async e => { const a = e.target.closest('[data-nid]'); if (a && a.classList.contains('un')) S.sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', a.dataset.nid).then(updateBell); };
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; });
if ('serviceWorker' in navigator && !window.__SB_MOCK__ && !window.__MOCKDATA__) navigator.serviceWorker.register('sw.js').catch(() => { });
addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.user) updateBell(); });

addEventListener('beforeunload', e => { if (S.bq?.pend?.size) { e.preventDefault(); e.returnValue = ''; } });
boot();

/* ---------------- مهام الموقع: مدير التنفيذ ⇄ مهندسين الموقع ---------------- */
const STK = { open: ['imp', 'لسه متبدأتش'], in_progress: ['run', 'جاري التنفيذ'], delayed: ['ret', 'متأجلة'], done: ['appr', 'اتنفذت'], cancelled: ['imp', 'ملغية'] };
const STPR = { urgent: ['🔴', 'عاجل'], high: ['🟠', 'مهم'], normal: ['', 'عادي'], low: ['⚪', 'منخفض'] };
const stLate = t => !['done', 'cancelled'].includes(t.status) && t.due_date < today();
const stDays = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
async function renderSiteTasks(all = false) {
  const P = S.P, pids = all ? viewPids('stasks') : [P.id], mPids = pids.filter(p => can('stasksEd', p)), mgr = mPids.length > 0, V = (S.stv ||= { eng: '', st: 'act', q: '', pj: '' });
  const pnm = id => esc(S.projects.find(x => x.id === id)?.name || id);
  $('#main').innerHTML = '<p class="mut">بيحمّل المهام…</p>';
  const [tq, mq] = await Promise.all([S.sb.from('site_tasks').select('*').in('project_id', pids).order('due_date'), mPids.length ? S.sb.from('project_members').select('project_id,user_id,role').in('project_id', mPids) : Promise.resolve({ data: [] })]);
  if (tq.error) return $('#main').innerHTML = `<div class="note">${esc(tq.error.message)}</div>`;
  const T = (tq.data || []).filter(t => mPids.includes(t.project_id) || t.assignee === S.user.id), M = (mq.data || []).filter(m => ['site', 'tech', 'exec'].includes(m.role));
  const need = [...new Set([...T.flatMap(t => [t.assignee, t.created_by]), ...M.map(m => m.user_id)].filter(x => x && !(x in S.names)))];
  if (need.length) { const { data } = await S.sb.from('profiles').select('id,full_name,email').in('id', need); (data || []).forEach(u => S.names[u.id] = u.full_name || u.email); }
  // نسبة إنجاز البند المربوط بالمهمة (من المقايسة)
  const IT = {}; if (!all) (P.items || []).forEach(i => IT[i.id] = i); else { const ids = [...new Set(T.map(t => t.item_id).filter(Boolean))]; if (ids.length) { const { data } = await S.sb.from('boq_progress').select('id,code,name,qty,executed').in('id', ids); (data || []).forEach(i => IT[i.id] = { ...i, ex: +i.executed || 0 }); } }
  const itm = id => IT[id], ipct = i => i && +i.qty > 0 ? Math.min((+i.ex || +i.executed || 0) / +i.qty, 1) : null;
  const nm = id => id ? esc(S.names[id] || '—') : '<span class="mut">مش متحدد</span>';
  const flt = T.filter(t => (!V.pj || t.project_id === V.pj) && (!V.eng || t.assignee === V.eng) && (V.st === 'all' || (V.st === 'act' ? !['done', 'cancelled'].includes(t.status) : V.st === 'late' ? stLate(t) : V.st === 'post' ? t.due_date !== t.orig_due || t.proposed_due : t.status === V.st)) && (!V.q || (t.title + ' ' + (t.details || '')).includes(V.q)));
  const base = T.filter(t => !V.pj || t.project_id === V.pj), act = base.filter(t => !['done', 'cancelled'].includes(t.status)), late = base.filter(stLate), done = base.filter(t => t.status === 'done');
  const onTime = done.filter(t => t.done_at && t.done_at.slice(0, 10) <= t.orig_due).length, req = base.filter(t => t.proposed_due && !['done', 'cancelled'].includes(t.status));
  const kpi = (n, l, c, st) => `<button type="button" class="tkk ${c ? 'k-' + c : ''}" data-stf="${st}"><b>${n}</b><span>${l}</span></button>`;
  const engs = [...new Set(base.map(t => t.assignee).filter(Boolean))];
  const perEng = mgr && engs.length ? `<div class="card" style="padding:0"><div class="scroll"><table class="stack"><thead><tr><th>المهندس</th><th class="n">مفتوحة</th><th class="n">متأخرة</th><th class="n">اتنفذت</th><th class="n">في ميعادها</th><th class="n">مرات التأجيل</th></tr></thead><tbody>${engs.map(u => { const L = base.filter(t => t.assignee === u), D = L.filter(t => t.status === 'done'), ok = D.filter(t => t.done_at && t.done_at.slice(0, 10) <= t.orig_due).length;
    return `<tr data-steng="${u}" style="cursor:pointer"><td data-l="المهندس"><b>${nm(u)}</b>${all ? `<div class="mut" style="font-size:12px">${[...new Set(L.map(t => t.project_id))].map(pnm).join(' · ')}</div>` : ''}</td><td class="n" data-l="مفتوحة">${L.filter(t => !['done', 'cancelled'].includes(t.status)).length}</td><td class="n" data-l="متأخرة"${L.some(stLate) ? ' style="color:var(--bad);font-weight:700"' : ''}>${L.filter(stLate).length}</td><td class="n" data-l="اتنفذت">${D.length}</td><td class="n" data-l="في ميعادها">${D.length ? Math.round(ok / D.length * 100) + '%' : '–'}</td><td class="n" data-l="التأجيل">${L.filter(t => t.due_date !== t.orig_due).length}</td></tr>`; }).join('')}</tbody></table></div></div>` : '';
  const items = all ? [] : (P.items || []).filter(i => i.phase_n > 1);
  const engOpts = (sel, pj) => M.filter(m => !pj || m.project_id === pj).filter((m, k, A) => A.findIndex(x => x.user_id === m.user_id && x.project_id === m.project_id) === k).map(m => `<option value="${m.user_id}" data-p="${m.project_id}"${m.user_id === sel ? ' selected' : ''}>${nm(m.user_id)} – ${ROLE[m.role]}${all ? ' (' + pnm(m.project_id) + ')' : ''}</option>`).join('');
  const form = (t = {}) => { const pj = t.project_id || (all ? V.pj || mPids[0] : P.id), bl = S.projects.find(x => x.id === pj)?.buildings || [];
    return `<form id="stF" class="grid card" style="margin:10px 0">${t.id ? `<input type="hidden" name="id" value="${t.id}">` : ''}
    ${all && !t.id && mPids.length > 1 ? `<label>المشروع<select name="project" id="stP">${mPids.map(x => `<option value="${x}"${x === pj ? ' selected' : ''}>${pnm(x)}</option>`).join('')}</select></label>` : `<input type="hidden" name="project" value="${pj}">`}
    <label class="wide">المهمة<input name="title" required value="${esc(t.title || '')}" placeholder="مثلاً: صب سقف الدور الثالث – الجزء الشمالي"></label>
    <label>المهندس المسئول<select name="assignee" id="stA" required><option value="">— اختار —</option>${engOpts(t.assignee, pj)}</select></label>
    <label>الأولوية<select name="priority">${Object.entries(STPR).map(([k, v]) => `<option value="${k}"${(t.priority || 'normal') === k ? ' selected' : ''}>${v[1]}</option>`).join('')}</select></label>
    <label>تاريخ البدء<input type="date" name="start_date" value="${t.start_date || today()}"></label>
    <label>موعد التسليم<input type="date" name="due_date" required value="${t.due_date || ''}"></label>
    ${!all ? `<label class="wide">بند المقايسة (اختياري – المهمة بتتحدّث لما يتسجل عليه شغل في التقرير اليومي)<input name="item" list="stItems" value="${t.item_id && itm(t.item_id) ? esc(itm(t.item_id).code + ' – ' + itm(t.item_id).name.slice(0, 60)) : ''}" placeholder="اكتب الكود أو جزء من اسم البند"><datalist id="stItems">${items.map(i => `<option value="${esc(i.code + ' – ' + i.name.slice(0, 60))}">`).join('')}</datalist></label>` : ''}
    ${bl.length > 1 ? `<label>المبنى<select name="building"><option value="">— عام —</option>${bl.map(b => `<option${b === t.building ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label>` : ''}
    <label class="wide">التفاصيل والمطلوب<textarea name="details" rows="2">${esc(t.details || '')}</textarea></label>
    ${t.id ? '<label class="wide">سبب تعديل الموعد (لو اتغيّر)<input name="reason"></label>' : ''}
    <div class="acts wide"><button class="p">${t.id ? 'حفظ التعديل' : '+ إضافة المهمة'}</button>${t.id ? '<button type="button" data-stcancelf>إلغاء</button>' : ''}</div></form>`; };
  const card = t => { const it = itm(t.item_id), ip = ipct(it), lt = stLate(t), [c, l] = lt && t.status !== 'delayed' ? ['ret', 'متأخرة'] : STK[t.status], moved = t.due_date !== t.orig_due, me = t.assignee === S.user.id, tm = mPids.includes(t.project_id);
    const dl = lt ? stDays(t.due_date, today()) : 0, left = !['done', 'cancelled'].includes(t.status) && !lt ? stDays(today(), t.due_date) : null;
    return `<div class="card stk${lt ? ' late' : ''}${t.status === 'done' ? ' done' : ''}" data-st="${t.id}">
      <div class="stkh"><div><b>${STPR[t.priority]?.[0] || ''} ${esc(t.title)}</b><div class="mut" style="font-size:12.5px">${all ? `🏗️ ${pnm(t.project_id)} · ` : ''}👷 ${nm(t.assignee)}${it ? ` · <span class="tcode">${esc(it.code)}</span> ${esc((it.name || '').slice(0, 50))}` : ''}${t.building ? ' · ' + esc(t.building) : ''}</div></div><span class="st ${c}">${l}${t.status === 'in_progress' ? ' ' + t.progress + '%' : ''}</span></div>
      ${t.details ? `<div style="font-size:13.5px;margin:6px 0;white-space:pre-wrap">${esc(t.details)}</div>` : ''}
      <div class="stkd">📅 التسليم <b>${fmtD(t.due_date)}</b>${moved ? ` <s class="mut">${fmtD(t.orig_due)}</s> <span class="tag">اتأجلت ${stDays(t.orig_due, t.due_date)} يوم</span>` : ''}${lt ? ` <b style="color:var(--bad)">متأخرة ${dl} يوم</b>` : left != null ? ` <span class="mut">فاضل ${left} يوم</span>` : ''}${t.done_at ? ` · ✅ اتنفذت ${fmtD(t.done_at.slice(0, 10))}${t.done_at.slice(0, 10) > t.orig_due ? ` <span style="color:var(--bad)">(بعد الميعاد الأصلي بـ${stDays(t.orig_due, t.done_at.slice(0, 10))} يوم)</span>` : ' <span style="color:var(--ok)">في الميعاد</span>'}${t.verified_at ? ' · ✔ معتمدة من مدير التنفيذ' : ''}` : ''}${ip != null ? ` · <span class="tag" title="من التقارير اليومية المعتمدة">📊 البند وصل ${Math.round(ip * 100)}%</span>` : ''}</div>
      ${t.status === 'in_progress' || t.progress ? bar((t.progress || 0) / 100) : ''}
      ${t.delay_reason && t.status !== 'done' ? `<div class="note" style="margin:6px 0">⚠ سبب التأخير/التأجيل: ${esc(t.delay_reason)}</div>` : ''}
      ${t.proposed_due ? `<div class="note" style="margin:6px 0;border-color:var(--warn)">⏳ المهندس طالب مد الموعد لـ <b>${fmtD(t.proposed_due)}</b>${tm ? ` <button type="button" class="xs p" data-stok="${t.id}">موافقة</button> <button type="button" class="xs" data-stno="${t.id}">رفض</button>` : ''}</div>` : ''}
      <div class="acts" style="margin-top:8px">${me && !['done', 'cancelled'].includes(t.status) ? `<button type="button" class="xs" data-stprog="${t.id}">▶ تحديث التنفيذ</button><button type="button" class="xs p" data-stdone="${t.id}">✅ اتنفذت</button><button type="button" class="xs" data-stdelay="${t.id}">⏸ متأجلة / طلب مد</button>` : ''}
      ${tm ? `${t.status === 'done' && !t.verified_at ? `<button type="button" class="xs p" data-stver="${t.id}">✔ اعتماد التنفيذ</button><button type="button" class="xs" data-streopen="${t.id}">↩ رجّعها</button>` : ''}${!['done', 'cancelled'].includes(t.status) ? `<button type="button" class="xs" data-stdue="${t.id}">📅 تحديث الموعد</button>` : ''}<button type="button" class="xs" data-stedit="${t.id}">✏️ تعديل</button>${t.status !== 'cancelled' ? `<button type="button" class="xs" data-stcancel="${t.id}">إلغاء</button>` : ''}<button type="button" class="xs danger" data-stdel="${t.id}">حذف</button>` : ''}
      <button type="button" class="xs" data-sthist="${t.id}">🕓 السجل</button></div><div class="sthist" id="sh-${t.id}" hidden></div></div>`; };
  $('#main').innerHTML = `<h2>${all ? 'مهام المواقع – كل المشروعات' : 'مهام الموقع'}</h2><p class="mut">${mgr ? 'وزّع المهام على مهندسين المواقع بموعد تسليم، وتابع التنفيذ والتأخير وأسبابه.' : 'المهام المطلوبة منك. حدّث حالتها أول بأول، ولو هتتأخر اكتب السبب واطلب مد الموعد.'}</p>
    <div class="tkks">${kpi(act.length, 'مفتوحة', '', 'act')}${kpi(late.length, 'متأخرة', late.length ? 'bad' : '', 'late')}${kpi(req.length, 'طلبات مد', req.length ? 'warn' : '', 'post')}${kpi(done.length, 'اتنفذت', 'ok', 'done')}${kpi(done.length ? Math.round(onTime / done.length * 100) + '%' : '–', 'الالتزام بالمواعيد', '', 'done')}</div>
    ${all && pids.length > 1 ? `<div class="pjtabs"><button type="button" data-stpj=""${V.pj ? '' : ' class="on"'}>كل المشروعات <b>${T.filter(t => !['done', 'cancelled'].includes(t.status)).length}</b></button>${pids.map(x => { const L = T.filter(t => t.project_id === x), n = L.filter(t => !['done', 'cancelled'].includes(t.status)).length, lt = L.filter(stLate).length; return `<button type="button" data-stpj="${x}"${V.pj === x ? ' class="on"' : ''}>${pnm(x)} <b>${n}</b>${lt ? ` <em>${lt} متأخرة</em>` : ''}</button>`; }).join('')}</div>` : ''}
    ${perEng}
    ${mgr ? `<details class="card addi"${T.length ? '' : ' open'}><summary><b>+ مهمة جديدة</b></summary>${form()}</details>` : ''}
    <div class="phset" style="margin:10px 0">${mgr ? `<label>المهندس<select id="stE"><option value="">الكل</option>${[...new Set([...M.map(m => m.user_id), ...engs])].map(u => `<option value="${u}"${V.eng === u ? ' selected' : ''}>${nm(u)}</option>`).join('')}</select></label>` : ''}<label>الحالة<select id="stS">${[['act', 'المفتوحة'], ['late', 'المتأخرة'], ['post', 'اتأجلت / طالبة مد'], ['in_progress', 'جاري التنفيذ'], ['done', 'اتنفذت'], ['cancelled', 'ملغية'], ['all', 'الكل']].map(([k, l]) => `<option value="${k}"${V.st === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label><label>بحث<input id="stQ" value="${esc(V.q)}"></label></div>
    <div id="stL">${flt.length ? flt.sort((a, b) => (stLate(b) - stLate(a)) || a.due_date.localeCompare(b.due_date)).map(card).join('') : '<div class="note">مفيش مهام بالفلتر ده.</div>'}</div>`;
  const re = () => renderSiteTasks(all), M2 = $('#main'), up = async (id, patch, msg) => { const { error } = await S.sb.from('site_tasks').update(patch).eq('id', id); if (error) return toast(error.message); toast(msg || 'اتحدّث'); re(); };
  const itemOf = v => { const c = (v || '').split(' – ')[0].trim(); return c ? (all ? null : (P.items || []).find(i => i.code === c || i.id === c)?.id || null) : null; };
  const bindForm = () => { const f = $('#stF'); if (!f) return; const ps = $('#stP'); if (ps) ps.onchange = () => { const a = $('#stA'); a.innerHTML = '<option value="">— اختار —</option>' + engOpts('', ps.value); };
    f.onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)), row = { title: d.title.trim(), details: d.details?.trim() || null, assignee: d.assignee || null, priority: d.priority, start_date: d.start_date || null, due_date: d.due_date, building: d.building || null };
    if (!all) row.item_id = itemOf(d.item);
    if (d.start_date && d.due_date < d.start_date) return toast('موعد التسليم قبل تاريخ البدء');
    if (d.id) { const o = T.find(t => t.id === d.id); if (o.due_date !== row.due_date) row.delay_reason = d.reason?.trim() || o.delay_reason; const { error } = await S.sb.from('site_tasks').update(row).eq('id', d.id); if (error) return toast(error.message); toast('اتحفظ'); return re(); }
    const { error } = await S.sb.from('site_tasks').insert({ ...row, project_id: d.project, orig_due: row.due_date, created_by: S.user.id }); if (error) return toast(error.message); toast('المهمة اتضافت واتبعت إشعار للمهندس'); re(); }; };
  bindForm();
  ['stE', 'stS', 'stQ'].forEach(i => { const el = $('#' + i); if (el) el.onchange = () => { V.eng = $('#stE')?.value || ''; V.st = $('#stS').value; V.q = $('#stQ').value.trim(); re(); }; });
  M2.onclick = async e => { const b = e.target.closest('button,[data-steng]'); if (!b) return; const D = b.dataset; if ('stpj' in D) { V.pj = D.stpj; V.eng = ''; return re(); } const id = Object.values(D)[0], t = T.find(x => x.id === id);
    if (D.stf) { V.st = D.stf; return re(); }
    if (D.steng) { V.eng = D.steng; V.st = 'act'; return re(); }
    if (D.stprog) { const p = prompt('نسبة التنفيذ لحد دلوقتي (0 – 99)؟', t.progress || 10); if (p == null) return; const n = Math.max(0, Math.min(99, Math.round(+p || 0))); return up(id, { status: 'in_progress', progress: n, delay_reason: null }); }
    if (D.stdone) { if (!confirm('تأكيد إن المهمة اتنفذت بالكامل؟')) return; return up(id, { status: 'done', delay_reason: null, proposed_due: null }, 'اتسجلت إنها اتنفذت'); }
    if (D.stdelay) { const r = prompt('سبب التأخير أو التأجيل؟ (مثلاً: الخامات موصلتش، مستني اعتماد الاستشاري، العمالة ناقصة…)', t.delay_reason || ''); if (!r || !r.trim()) return toast('لازم تكتب السبب'); const nd = prompt('الموعد اللي تقدر تسلّم فيه (YYYY-MM-DD) – سيبه فاضي لو مش عارف', t.proposed_due || addDaysISO(t.due_date < today() ? today() : t.due_date, 3)); if (nd && !/^\d{4}-\d{2}-\d{2}$/.test(nd.trim())) return toast('اكتب التاريخ بالشكل 2026-12-05'); return up(id, { status: 'delayed', delay_reason: r.trim(), proposed_due: nd?.trim() || null }, 'اتبعت لمدير التنفيذ'); }
    if (D.stok) return up(id, { due_date: t.proposed_due, status: t.status === 'delayed' ? 'in_progress' : t.status }, 'الموعد اتمد');
    if (D.stno) { const r = prompt('سبب رفض المد؟ (هيتسجل)', ''); if (r == null) return; return up(id, { proposed_due: null, delay_reason: (t.delay_reason ? t.delay_reason + ' | ' : '') + 'المد اترفض' + (r.trim() ? ': ' + r.trim() : '') }, 'اترفض المد'); }
    if (D.stdue) { const nd = prompt('الموعد الجديد (YYYY-MM-DD)؟', t.due_date); if (!nd || nd === t.due_date) return; if (!/^\d{4}-\d{2}-\d{2}$/.test(nd.trim())) return toast('اكتب التاريخ بالشكل 2026-12-05'); const r = prompt('سبب تحديث الموعد؟', t.delay_reason || ''); if (r == null) return; return up(id, { due_date: nd.trim(), delay_reason: r.trim() || t.delay_reason }, 'الموعد اتحدّث'); }
    if (D.stver) return up(id, { verified_at: new Date().toISOString() }, 'اتعتمد التنفيذ');
    if (D.streopen) { const r = prompt('ليه بترجّعها؟ (هيتسجل ويوصل للمهندس)', ''); if (r == null) return; return up(id, { status: 'in_progress', progress: 90, delay_reason: 'اترجعت من مدير التنفيذ' + (r.trim() ? ': ' + r.trim() : '') }, 'اترجعت للمهندس'); }
    if (D.stcancel) { if (!confirm('إلغاء المهمة دي؟')) return; return up(id, { status: 'cancelled' }, 'اتلغت'); }
    if (D.stdel) { if (!confirm('حذف المهمة وسجلها نهائياً؟')) return; const { error } = await S.sb.from('site_tasks').delete().eq('id', id); if (error) return toast(error.message); toast('اتحذفت'); return re(); }
    if (D.stedit) { const c = b.closest('.stk'); c.insertAdjacentHTML('afterend', form(t)); c.hidden = true; bindForm(); $('[data-stcancelf]').onclick = re; return; }
    if (D.sthist) { const h = $('#sh-' + id); if (!h.hidden) return h.hidden = true; h.hidden = false; h.innerHTML = '<span class="mut">…</span>'; const { data, error } = await S.sb.from('site_task_events').select('*').eq('task_id', id).order('at'); if (error) return h.innerHTML = esc(error.message);
      const ids = [...new Set((data || []).map(x => x.by).filter(x => x && !(x in S.names)))]; if (ids.length) { const r = await S.sb.from('profiles').select('id,full_name,email').in('id', ids); (r.data || []).forEach(u => S.names[u.id] = u.full_name || u.email); }
      h.innerHTML = (data || []).map(x => `<div class="sthr"><span class="mut">${new Date(x.at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}</span> <b>${x.by ? nm(x.by) : '⚙️ النظام'}</b>: ${x.kind === 'created' ? `أنشأ المهمة · التسليم ${fmtD(x.to_due)}` : x.kind === 'reschedule' ? `غيّر الموعد من ${fmtD(x.from_due)} لـ ${fmtD(x.to_due)}${x.note ? ' – ' + esc(x.note) : ''}` : x.kind === 'report' ? esc(x.note || 'اتسجل شغل في التقرير اليومي') : `${STK[x.status]?.[1] || x.status}${x.status === 'in_progress' ? ' ' + x.progress + '%' : ''}${x.to_due ? ` · طلب مد لـ ${fmtD(x.to_due)}` : ''}${x.note ? ' – ' + esc(x.note) : ''}`}</div>`).join('') || '<span class="mut">مفيش سجل</span>'; }
  };
}
// مهامي المفتوحة جوه شاشة التقرير اليومي: المهندس يحدّث مهامه من نفس المكان
async function rpTasksMount() { const P = S.P, box = document.getElementById('rpTasks'); if (!box) return;
  const { data } = await S.sb.from('site_tasks').select('*').eq('project_id', P.id).eq('assignee', S.user.id).not('status', 'in', '(done,cancelled)').order('due_date'); const T = data || []; if (!T.length) return box.innerHTML = '';
  const draw = () => { box.innerHTML = `<div class="card rptk"><b>📋 مهامك المفتوحة (${T.length})</b> <span class="mut" style="font-size:12.5px">حدّثها مع التقرير – بتوصل لمدير التنفيذ</span>${T.map(t => { const it = P.items?.find(i => i.id === t.item_id), lt = stLate(t);
    return `<div class="rptr${lt ? ' late' : ''}"><div><b>${esc(t.title)}</b><div class="mut" style="font-size:12px">التسليم ${fmtD(t.due_date)}${lt ? ` · <b style="color:var(--bad)">متأخرة ${stDays(t.due_date, today())} يوم</b>` : ''}${it ? ` · ${esc(it.code)}` : ''}${t.status === 'in_progress' ? ` · ${t.progress}%` : ''}</div></div><div class="acts" style="margin:0"><button type="button" class="xs" data-rtp="${t.id}">▶ نسبة</button><button type="button" class="xs p" data-rtd="${t.id}">✅ اتنفذت</button><button type="button" class="xs" data-rtl="${t.id}">⏸ متأجلة</button></div></div>`; }).join('')}</div>`; };
  draw();
  box.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset, id = D.rtp || D.rtd || D.rtl, t = T.find(x => x.id === id); if (!t) return; let patch;
    if (D.rtp) { const p = prompt('نسبة التنفيذ لحد دلوقتي (0 – 99)؟', t.progress || 10); if (p == null) return; patch = { status: 'in_progress', progress: Math.max(0, Math.min(99, Math.round(+p || 0))), delay_reason: null }; }
    if (D.rtd) { if (!confirm('تأكيد إن المهمة اتنفذت بالكامل؟')) return; patch = { status: 'done', delay_reason: null, proposed_due: null }; }
    if (D.rtl) { const r = prompt('سبب التأخير أو التأجيل؟', t.delay_reason || ''); if (!r || !r.trim()) return toast('لازم تكتب السبب'); const nd = prompt('الموعد اللي تقدر تسلّم فيه (YYYY-MM-DD) – سيبه فاضي لو مش عارف', ''); if (nd && !/^\d{4}-\d{2}-\d{2}$/.test(nd.trim())) return toast('اكتب التاريخ بالشكل 2026-12-05'); patch = { status: 'delayed', delay_reason: r.trim(), proposed_due: nd?.trim() || null }; }
    const { error } = await S.sb.from('site_tasks').update(patch).eq('id', id); if (error) return toast(error.message); Object.assign(t, patch); if (patch.status === 'done') T.splice(T.indexOf(t), 1); toast('المهمة اتحدّثت'); draw(); };
}
