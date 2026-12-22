// RESAN On the go — قسم المبيعات: الإنفنتوري وقائمة الأسعار، العملاء والمتابعة، الحجز وخطط السداد، التحصيل والعمولات
const UST = { available: ['متاحة', '#1d7a4f'], hold: ['مستنية اعتماد', '#c98a12'], reserved: ['محجوزة', '#2e6f9e'], sold: ['مباعة', '#b3261e'], blocked: ['موقوفة', '#5b6b7a'] };
const LST = { new: ['جديد', '#5b6b7a'], contacted: ['اتكلمنا', '#2e6f9e'], visit: ['زيارة / معاينة', '#7a4fb0'], negotiating: ['تفاوض', '#c98a12'], won: ['اتباع', '#1d7a4f'], lost: ['مش مهتم', '#b3261e'] };
const DST = { pending: ['مستني اعتماد الخصم', '#c98a12'], reserved: ['حجز', '#2e6f9e'], contracted: ['متعاقد', '#1d7a4f'], cancelled: ['ملغي', '#5b6b7a'] };
const ACT = { call: '📞 مكالمة', whatsapp: '💬 واتساب', visit: '🏠 زيارة', meeting: '🤝 مقابلة', note: '📝 ملاحظة' };
const IK = { reserve: 'جدية حجز', down: 'باقي المقدم', inst: 'قسط', delivery: 'دفعة استلام', maint: 'وديعة صيانة', other: 'أخرى' };
const PM = { cash: 'نقدي', transfer: 'تحويل بنكي', cheque: 'شيك', card: 'فيزا' };
const SRC = ['فيسبوك', 'إنستجرام', 'واتساب', 'تيك توك', 'موقع', 'ترشيح عميل', 'بروكر', 'زيارة للموقع', 'إعلان', 'أخرى'];
const POS = { manager: 'مدير المبيعات', agent: 'مندوب مبيعات', finance: 'ماليات / تحصيل', owner: 'المالك' };

const CSS = `
.sl .flt{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;align-items:end;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:12px 0}
.sl .flt label{font-size:12px}.sl .flt input,.sl .flt select{min-height:40px;padding:6px 8px;font-size:15px}
.sl .flt .rng{display:flex;gap:4px}.sl .flt .rng input{width:50%}
.sl .chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.sl .chip{border:1px solid var(--line);border-radius:99px;padding:3px 12px;font-size:13px;cursor:pointer;background:var(--card);min-height:32px;font:inherit;color:inherit}
.sl .chip.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}.sl .chip i{font-style:normal;opacity:.7;margin-inline-start:4px}
.sl .utile .pr{font-weight:800;font-size:15px;margin-top:4px;font-variant-numeric:tabular-nums}.sl .utile .pm{font-size:11px;color:var(--mut)}
.sl table.st{width:100%;border-collapse:collapse;font-size:14px;border:0;border-radius:0;overflow:visible}.sl table.st th,.sl table.st td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}.sl table.st th{font-size:12px;color:var(--mut);background:var(--card);cursor:pointer}
.sl table.st tr>:first-child{padding-inline-start:16px}.sl table.st td.n,.sl table.st th.n{text-align:left;font-variant-numeric:tabular-nums}.sl table.st tr.pk{cursor:pointer}.sl table.st tr.pk:hover{background:var(--acc2)}
:is(.sl,.adlg) .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--c);margin-inline-end:5px}
.sl .pipe{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:10px 0}.sl .pipe button{border:1px solid var(--line);border-top:4px solid var(--c);border-radius:10px;padding:6px;background:var(--card);font:inherit;color:inherit;cursor:pointer;text-align:center;min-height:0}
.sl .pipe button b{display:block;font-size:22px}.sl .pipe button span{font-size:12px;color:var(--mut)}.sl .pipe button.on{outline:2px solid var(--acc)}
.sl .mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}.sl .mcard{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;background:var(--card);padding:0;overflow:hidden;cursor:pointer;font:inherit;color:inherit;text-align:right;min-height:0}
.sl .mcard img,.sl .mcard .mph{width:100%;aspect-ratio:4/3;object-fit:contain;background:#fff;border-bottom:1px solid var(--line)}.sl .mcard .mph{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:40px;background:var(--acc2)}.sl .mcard .mph small{font-size:11px;color:var(--mut)}
.sl .mcard .mct{display:flex;flex-direction:column;gap:2px;padding:8px 10px;font-size:13px}.sl .mcard .mct .ok{color:var(--ok)}
.adlg .uplans{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:12px}.adlg .uplans a{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:10px;overflow:hidden;color:inherit;text-decoration:none;background:#fff}.adlg .uplans img{width:100%;max-height:300px;object-fit:contain}.adlg .uplans small{padding:4px 8px;color:#5b6b7a;background:var(--card)}
.sl .lrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid var(--line);border-inline-start:4px solid var(--c);border-radius:10px;padding:8px 10px;background:var(--card);cursor:pointer}
.sl .lrow .lm{flex:1;min-width:180px}:is(.sl,.adlg) .due{color:var(--bad);font-weight:700}:is(.sl,.adlg) .soon{color:var(--warn);font-weight:700}
:is(.sl,.adlg) .pbox{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}:is(.sl,.adlg) .pbox div{border:1px solid var(--line);border-radius:10px;padding:8px 10px}:is(.sl,.adlg) .pbox b{display:block;font-size:18px;font-variant-numeric:tabular-nums}:is(.sl,.adlg) .pbox span{font-size:12px;color:var(--mut)}
:is(.sl,.adlg) .bar2{height:8px;border-radius:9px;background:var(--line);overflow:hidden}:is(.sl,.adlg) .bar2 u{display:block;height:100%;background:var(--ok)}
:is(.sl,.adlg) .tl{border-inline-start:2px solid var(--line);padding-inline-start:10px;display:flex;flex-direction:column;gap:6px;max-height:260px;overflow:auto}:is(.sl,.adlg) .tl div{font-size:13px}:is(.sl,.adlg) .tl small{color:var(--mut)}
.adlg .sched{width:100%;border-collapse:collapse;font-size:13px;border:0;border-radius:0;overflow:visible}.adlg .sched td,.adlg .sched th{padding:4px 6px;border-bottom:1px solid var(--line);text-align:right}.adlg .sched td.n{text-align:left;font-variant-numeric:tabular-nums}
@media(max-width:700px){.sl .flt:not(.open)>.adv{display:none}.sl .flt .ftog{display:inline-flex!important}.sl .pipe{grid-template-columns:repeat(3,1fr)}.sl .kpis{grid-template-columns:repeat(2,1fr)}}
@media print{body.slpr #app,body.slpr .msg{display:none!important}body.slpr #slPrint{display:block!important}}
#slPrint{display:none;font:13px/1.6 "IBM Plex Sans Arabic",Tahoma,sans-serif;color:#000;padding:10mm}#slPrint table{width:100%;border-collapse:collapse}#slPrint td,#slPrint th{border:1px solid #999;padding:4px 6px;text-align:right}#slPrint h2{margin:0 0 4px}
`;

export async function mount(root, ctx) {
  const { sb, toast, esc, uid } = ctx, pos = ctx.pos;
  if (!document.getElementById('sl-css')) { const st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS; document.head.append(st); }
  const MGR = pos === 'manager', AGT = pos === 'agent', FIN = pos === 'finance', OWN = pos === 'owner', SEE_ALL = MGR || FIN || OWN, CAN_SELL = MGR || AGT;
  const nf = (x, d = 0) => (+x || 0).toLocaleString('en-US', { maximumFractionDigits: d });
  const mn = v => Math.abs(v) >= 1e6 ? nf(v / 1e6, 2) + ' مليون' : nf(v);
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const fd = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const addM = (d, m) => { const x = new Date(d + 'T12:00:00Z'), day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + m); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return x.toISOString().slice(0, 10); };
  const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const dDiff = d => Math.round((new Date(d + 'T12:00:00Z') - new Date(today() + 'T12:00:00Z')) / 864e5);
  const wa = p => { const d = String(p || '').replace(/\D/g, ''); return d ? (d.startsWith('00') ? d.slice(2) : d.startsWith('0') ? '20' + d.slice(1) : d) : ''; };
  const num = v => { const x = parseFloat(String(v ?? '').replace(/[,،\s]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))); return isFinite(x) ? x : 0; };
  const V = ctx.state || {}; V.tab ??= 'inv'; V.proj ??= ''; V.f ??= { q: '', b: '', fl: '', t: '', st: 'available', a1: '', a2: '', p1: '', p2: '', v: '' }; V.view ??= 'grid'; V.sort ??= 'sort'; V.lf ??= { st: 'open', ag: '', q: '', src: '' };
  let D = {};

  /* ---------- تحميل ---------- */
  async function load() {
    root.innerHTML = '<p class="mut">جاري التحميل…</p>';
    const q = t => sb.from(t).select('*');
    const R = await Promise.all([q('sales_projects').order('sort').order('created_at'), q('sales_units').order('sort').order('code'), q('sales_plans').order('sort'), CAN_SELL ? q('sales_leads').order('created_at', { ascending: false }) : Promise.resolve({ data: [] }), q('sales_deals').order('created_at', { ascending: false }), q('sales_installments').order('due_date'), q('sales_payments').order('paid_on'), sb.rpc('sales_team')]);
    const e = R.find(x => x.error); if (e) { root.innerHTML = `<div class="note">${esc(e.error.message)}</div>`; return false; }
    const [p, u, pl, l, d, i, py, tm] = R.map(x => x.data || []);
    D = { P: p, U: u, PL: pl, L: l, D: d, I: i, PY: py, T: tm, M: [] };
    const mm = await sb.from('sales_media').select('*').order('sort').order('created_at'); D.M = mm.data || [];
    if (!V.proj || !p.some(x => x.id === V.proj)) V.proj = p.length === 1 ? p[0].id : '';
    return true;
  }
  const pOf = id => D.P.find(x => x.id === id), uOf = id => D.U.find(x => x.id === id), plOf = id => D.PL.find(x => x.id === id), lOf = id => D.L.find(x => x.id === id), dOf = id => D.D.find(x => x.id === id);
  const who = id => D.T.find(x => x.id === id)?.name || (id === uid ? ctx.name : '') || '—';
  const inP = x => !V.proj || x.project_id === V.proj;
  const plansOf = pid => D.PL.filter(x => x.project_id === pid && x.active !== false);
  const priceBy = (list, plan, extra) => Math.round(list * (1 - (+extra || 0) / 100) * (1 + ((+plan?.premium_pct || 0) - (+plan?.discount_pct || 0)) / 100));
  const paidOf = id => D.PY.filter(x => x.deal_id === id).reduce((s, x) => s + +x.amount, 0);
  function dealBal(dl) {
    const I = D.I.filter(x => x.deal_id === dl.id), paid = paidOf(dl.id), tot = I.reduce((s, x) => s + +x.amount, 0), due = I.filter(x => x.due_date < today()).reduce((s, x) => s + +x.amount, 0);
    let cum = 0, oldest = null; for (const x of I) { cum += +x.amount; if (x.due_date >= today()) break; if (cum > paid + 0.5) { oldest = x.due_date; break; } }
    const next = (() => { let c = 0; for (const x of I) { c += +x.amount; if (c > paid + 0.5 && x.due_date >= today()) return x; } return null; })();
    return { tot, paid, due, late: Math.max(due - paid, 0), oldest, next, rest: Math.max(tot - paid, 0) };
  }

  /* ---------- جدول السداد ---------- */
  function schedule(price, plan, p, start, maintBase) {
    const rows = [], res = Math.min(+p?.reserve_amount || 0, price), down = Math.round(price * (+plan?.down_pct || 0) / 100), deliv = Math.round(price * (+plan?.delivery_pct || 0) / 100);
    const cDate = addD(start, +p?.reserve_days || 14), ev = Math.max(+plan?.every_months || 3, 1), n = Math.round((+plan?.years || 0) * 12 / ev);
    if (res > 0) rows.push({ kind: 'reserve', due_date: start, amount: res });
    if (down - res > 0) rows.push({ kind: 'down', due_date: res > 0 ? cDate : start, amount: down - res });
    const rest = price - Math.max(down, res) - deliv;
    if (n > 0 && rest > 0) { const a = Math.floor(rest / n); for (let k = 1; k <= n; k++) rows.push({ kind: 'inst', due_date: addM(start, k * ev), amount: k === n ? rest - a * (n - 1) : a }); }
    else if (rest > 0) rows.push({ kind: 'down', due_date: cDate, amount: rest });
    if (deliv > 0) rows.push({ kind: 'delivery', due_date: addM(start, +plan.delivery_after_months || 0), amount: deliv });
    const mt = Math.round((maintBase || price) * (+plan?.maint_pct || 0) / 100);
    if (mt > 0) rows.push({ kind: 'maint', due_date: +plan?.delivery_after_months ? addM(start, +plan.delivery_after_months) : (rows.at(-1)?.due_date || cDate), amount: mt, note: 'خارج سعر الوحدة' });
    return rows.sort((a, b) => a.due_date.localeCompare(b.due_date) || (a.kind === 'maint') - (b.kind === 'maint')).map((r, k) => ({ ...r, n: k + 1 }));
  }
  const schedTbl = rows => `<table class="sched"><thead><tr><th>#</th><th>البند</th><th>التاريخ</th><th class="n">المبلغ</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.n}</td><td>${IK[r.kind] || r.kind}${r.note ? ` <small class="mut">${esc(r.note)}</small>` : ''}</td><td>${fd(r.due_date)}</td><td class="n">${nf(r.amount)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3"><b>الإجمالي</b></td><td class="n"><b>${nf(rows.reduce((s, r) => s + r.amount, 0))}</b></td></tr></tfoot></table>`;

  /* ---------- الرسم الرئيسي ---------- */
  function draw() {
    const P = D.P;
    if (!P.length) {
      root.innerHTML = MGR ? `<div class="sl"><div class="card" style="max-width:560px"><h3 style="margin-top:0">ابدأ بإضافة أول مشروع للبيع</h3><form id="pF" class="grid"><label class="wide">اسم المشروع<input name="name" required></label><label>المكان<input name="location"></label><label>المالك<input name="owner_name"></label><div class="acts wide" style="margin:0"><button class="p">إضافة</button></div></form></div></div>` : '<div class="note">لسه مفيش مشروعات للبيع.</div>';
      const f = root.querySelector('#pF'); if (f) f.onsubmit = async e => { e.preventDefault(); const { error } = await sb.from('sales_projects').insert({ name: f.name.value.trim(), location: f.location.value.trim() || null, owner_name: f.owner_name.value.trim() || null }); if (error) return toast(error.message); await reload(); };
      return;
    }
    const U = D.U.filter(inP), Dl = D.D.filter(inP), L = D.L.filter(x => !V.proj || !x.project_id || x.project_id === V.proj);
    const fu = D.L.filter(x => !['won', 'lost'].includes(x.status) && x.next_date && x.next_date <= today()).length;
    const lateN = Dl.filter(x => x.status !== 'cancelled' && dealBal(x).late > 0.5).length, pend = Dl.filter(x => x.status === 'pending').length;
    const tabs = [['dash', '📊 لوحة المبيعات'], ['inv', `🏢 الإنفنتوري (${U.filter(x => x.status === 'available').length}/${U.length})`], CAN_SELL && ['leads', `👥 العملاء${fu ? ` <span class="badge">${fu}</span>` : ` (${L.filter(x => !['won', 'lost'].includes(x.status)).length})`}`], ['deals', `📝 الحجوزات والعقود${pend && MGR ? ` <span class="badge">${pend}</span>` : ` (${Dl.filter(x => x.status !== 'cancelled').length})`}`], ['coll', `💰 التحصيل${lateN ? ` <span class="badge">${lateN}</span>` : ''}`], !OWN && ['comm', '💼 العمولات'], ['media', `📐 البروشور والمساقط${V.proj ? ` (${(D.M || []).filter(m => m.project_id === V.proj).length})` : ''}`], ['set', MGR ? '⚙️ الأسعار والإعدادات' : '📋 قائمة الأسعار']].filter(Boolean);
    if (!tabs.some(t => t[0] === V.tab)) V.tab = 'inv';
    const body = { dash: dashPane, inv: invPane, leads: leadsPane, deals: dealsPane, coll: collPane, comm: commPane, set: setPane, media: mediaPane }[V.tab]();
    root.innerHTML = `<div class="sl"><div class="sttabs" style="margin-top:0"><div class="seg">${P.length > 1 ? `<button type="button" data-proj="" class="${!V.proj ? 'on' : ''}">كل المشروعات</button>` : ''}${P.map(x => `<button type="button" data-proj="${x.id}" class="${V.proj === x.id ? 'on' : ''}">${esc(x.name)}</button>`).join('')}${MGR ? '<button type="button" id="pAdd">+ مشروع</button>' : ''}</div></div>
      <div class="sttabs"><div class="seg">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${V.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div></div><div style="margin-top:12px">${body}</div></div>`;
    root.querySelectorAll('[data-proj]').forEach(b => b.onclick = () => { V.proj = b.dataset.proj; draw(); });
    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { V.tab = b.dataset.tab; draw(); });
    const pa = root.querySelector('#pAdd'); if (pa) pa.onclick = () => projDlg({});
    ({ inv: bindInv, leads: bindLeads, set: bindSet, media: bindMedia }[V.tab] || (() => {}))();
    root.querySelectorAll('[data-unit]').forEach(b => b.onclick = () => unitDlg(uOf(b.dataset.unit)));
    root.querySelectorAll('[data-deal]').forEach(b => b.onclick = e => { if (e.target.closest('a,button[data-pay]')) return; dealDlg(dOf(b.dataset.deal)); });
    root.querySelectorAll('[data-lead]').forEach(b => b.onclick = e => { if (e.target.closest('a')) return; leadDlg(lOf(b.dataset.lead)); });
    root.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => payDlg(dOf(b.dataset.pay)));
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { const [t, st] = b.dataset.go.split(':'); V.tab = t; if (t === 'inv' && st != null) V.f.st = st; draw(); });
  }
  const reload = async () => { if (await load()) draw(); };

  /* ---------- لوحة المبيعات ---------- */
  function dashPane() {
    const U = D.U.filter(inP), Dl = D.D.filter(x => inP(x) && x.status !== 'cancelled'), by = k => U.filter(x => x.status === k);
    const soldV = Dl.reduce((s, x) => s + +x.price, 0), coll = Dl.reduce((s, x) => s + paidOf(x.id), 0), late = Dl.reduce((s, x) => s + dealBal(x).late, 0), avV = by('available').reduce((s, x) => s + +x.price, 0);
    const m30 = Dl.filter(x => dDiff(x.reserve_date) >= -30).length;
    const ag = {}; Dl.forEach(x => { const k = x.agent_id || '-'; (ag[k] ||= { n: 0, v: 0 }); ag[k].n++; ag[k].v += +x.price; });
    const types = [...new Set(U.map(x => x.utype || '—'))];
    return `<div class="kpis"><button type="button" class="kpi k-ok" data-go="inv:available"><b>${by('available').length}</b><span>وحدة متاحة · ${mn(avV)}</span></button><button type="button" class="kpi" data-go="inv:reserved"><b>${by('reserved').length + by('hold').length}</b><span>محجوزة / مستنية اعتماد</span></button><button type="button" class="kpi" data-go="inv:sold"><b>${by('sold').length}</b><span>مباعة من ${U.length} وحدة (${U.length ? Math.round(by('sold').length / U.length * 100) : 0}%)</span></button><div class="kpi"><b>${m30}</b><span>حجز في آخر 30 يوم</span></div></div>
    <div class="kpis"><div class="kpi"><b>${mn(soldV)}</b><span>قيمة المبيعات (حجز + تعاقد)</span></div><div class="kpi k-ok"><b>${mn(coll)}</b><span>المحصّل</span></div><button type="button" class="kpi${late > 0 ? ' k-bad' : ''}" data-go="coll"><b>${mn(late)}</b><span>متأخرات</span></button><div class="kpi"><b>${mn(Math.max(soldV - coll, 0))}</b><span>باقي التحصيل</span></div></div>
    <div class="card"><b>حالة الوحدات</b><div class="ustrip">${Object.entries(UST).map(([k, [l, c]]) => { const n = by(k).length; return n ? `<div style="flex:${n};background:${c}" title="${l}: ${n}">${l} ${n}</div>` : ''; }).join('')}</div></div>
    <div class="two2"><div class="card"><b>حسب نوع الوحدة</b><table class="whyt" style="width:100%"><thead><tr><th>النوع</th><th>متاح</th><th>محجوز</th><th>مباع</th><th>الإجمالي</th></tr></thead><tbody>${types.map(t => { const x = U.filter(u => (u.utype || '—') === t); return `<tr><td>${esc(t)}</td><td>${x.filter(u => u.status === 'available').length}</td><td>${x.filter(u => ['reserved', 'hold'].includes(u.status)).length}</td><td>${x.filter(u => u.status === 'sold').length}</td><td>${x.length}</td></tr>`; }).join('')}</tbody></table></div>
    <div class="card"><b>أداء فريق المبيعات</b>${Object.keys(ag).length ? `<table class="whyt" style="width:100%"><tbody>${Object.entries(ag).sort((a, b) => b[1].v - a[1].v).map(([k, v]) => `<tr><td>${esc(k === '-' ? '—' : who(k))}</td><td>${v.n} وحدة</td><td class="n"><b>${mn(v.v)}</b></td></tr>`).join('')}</tbody></table>` : '<p class="mut">لسه مفيش حجوزات.</p>'}</div></div>`;
  }

  /* ---------- الإنفنتوري بالفلاتر ---------- */
  function filtered() {
    const f = V.f, q = f.q.trim().toLowerCase();
    let U = D.U.filter(inP).filter(x => (!f.b || (x.building || '—') === f.b) && (!f.fl || (x.floor || '—') === f.fl) && (!f.t || (x.utype || '—') === f.t) && (!f.st || x.status === f.st || (f.st === 'reserved' && x.status === 'hold')) && (!f.v || (x.view || '').toLowerCase().includes(f.v.toLowerCase()))
      && (!f.a1 || +x.area >= num(f.a1)) && (!f.a2 || +x.area <= num(f.a2)) && (!f.p1 || +x.price >= num(f.p1)) && (!f.p2 || +x.price <= num(f.p2))
      && (!q || [x.code, x.view, x.notes, x.utype, x.building].some(s => String(s || '').toLowerCase().includes(q))));
    const k = V.sort.replace(/^-/, ''), dir = V.sort.startsWith('-') ? -1 : 1;
    return U.sort((a, b) => dir * (['area', 'price', 'sort'].includes(k) ? (+a[k] || 0) - (+b[k] || 0) : String(a[k] || '').localeCompare(String(b[k] || ''), 'ar', { numeric: true })));
  }
  function invPane() {
    const all = D.U.filter(inP), f = V.f, opt = k => [...new Set(all.map(x => x[k] || '—'))];
    const views = [...new Set(all.flatMap(x => String(x.view || '').toUpperCase().split(/[+&,]/).map(s => s.replace(/VIEW/g, '').trim()).filter(Boolean)))];
    const U = filtered(), sum = U.reduce((s, x) => s + +x.price, 0), ar = U.reduce((s, x) => s + +x.area, 0);
    const sel = (k, lab, list) => `<label class="adv">${lab}<select data-f="${k}"><option value="">الكل</option>${list.map(v => `<option${f[k] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
    const cnt = st => all.filter(x => !st || x.status === st || (st === 'reserved' && x.status === 'hold')).length;
    const pl = V.proj ? plansOf(V.proj)[0] : null;
    const tile = x => { const s = UST[x.status]; return `<button type="button" class="utile" data-unit="${x.id}" style="--c:${s[1]}"><div class="uh"><b>${esc(x.code)}</b><span>${s[0]}</span></div><div class="mut" style="font-size:12px">${esc(x.utype || '')}${x.floor ? ' · ' + esc(x.floor) : ''} · ${nf(x.area, 1)} م2${+x.garden_area ? ` + ${nf(x.garden_area)} خارجي` : ''}</div><div class="mut" style="font-size:11px">${esc(x.view || '')}</div><div class="pr">${nf(x.price)}</div>${+x.area ? `<div class="pm">${nf(x.price / x.area)} ج/م2</div>` : ''}</button>`; };
    const th = (k, l, n) => `<th data-sort="${k}" class="${n ? 'n' : ''}">${l}${V.sort.replace(/^-/, '') === k ? (V.sort.startsWith('-') ? ' ▼' : ' ▲') : ''}</th>`;
    const nAdv = ['b', 'fl', 't', 'v', 'a1', 'a2', 'p1', 'p2'].filter(k => f[k]).length;
    return `<div class="chips">${[['', 'الكل'], ['available', 'متاح'], ['reserved', 'محجوز'], ['sold', 'مباع'], ['blocked', 'موقوف']].map(([k, l]) => `<button type="button" class="chip${f.st === k ? ' on' : ''}" data-st="${k}">${k ? `<span class="dot" style="--c:${UST[k][1]}"></span>` : ''}${l}<i>${cnt(k)}</i></button>`).join('')}</div>
    <div class="flt${V.fOpen ? ' open' : ''}"><label style="grid-column:span 2">🔍 بحث<input data-f="q" value="${esc(f.q)}" placeholder="رقم الوحدة، الإطلالة، ملاحظة…"></label><button type="button" class="ftog" id="fTog" style="display:none">⚙ فلاتر${nAdv ? ` (${nAdv})` : ''} ${V.fOpen ? '▲' : '▼'}</button>${sel('b', 'المبنى', opt('building'))}${sel('fl', 'الدور', opt('floor'))}${sel('t', 'النوع', opt('utype'))}${sel('v', 'الإطلالة', views)}
      <label class="adv">المساحة م2<div class="rng"><input data-f="a1" inputmode="decimal" placeholder="من" value="${esc(f.a1)}"><input data-f="a2" inputmode="decimal" placeholder="إلى" value="${esc(f.a2)}"></div></label>
      <label class="adv">السعر<div class="rng"><input data-f="p1" inputmode="decimal" placeholder="من" value="${esc(f.p1)}"><input data-f="p2" inputmode="decimal" placeholder="إلى" value="${esc(f.p2)}"></div></label>
      <div class="acts adv" style="margin:0"><button type="button" id="fClr" class="xs">مسح الفلاتر</button></div></div>
    <div class="acts" style="margin-top:0"><b>${U.length} وحدة</b><span class="mut">${nf(ar, 1)} م2 · إجمالي ${mn(sum)}${pl && U.length ? ` · ${esc(pl.name)}` : ''}</span><span style="flex:1"></span>
      <div class="seg"><button type="button" data-vw="grid" class="${V.view === 'grid' ? 'on' : ''}">▦ كروت</button><button type="button" data-vw="tbl" class="${V.view === 'tbl' ? 'on' : ''}">☰ جدول</button></div>
      <button type="button" id="uXls">⬇ Excel</button>${MGR && V.proj ? '<button type="button" id="uAdd" class="p">+ وحدة</button><label class="btn" style="margin:0">⬆ استيراد إكسل<input id="uImp" type="file" accept=".xlsx,.xls,.csv" hidden></label>' : ''}${MGR && !V.proj ? '<span class="mut">اختار مشروع عشان تضيف وحدات</span>' : ''}</div>
    ${!U.length ? '<p class="mut">مفيش وحدات مطابقة للفلاتر.</p>' : V.view === 'grid' ? `<div class="ugrid" style="margin-top:10px">${U.map(tile).join('')}</div>`
      : `<div class="scroll card" style="padding:0;margin-top:10px"><table class="st"><thead><tr>${th('code', 'الوحدة')}${!V.proj ? '<th>المشروع</th>' : ''}${th('building', 'المبنى')}${th('floor', 'الدور')}${th('utype', 'النوع')}${th('area', 'المساحة', 1)}${th('view', 'الإطلالة')}${th('price', 'السعر', 1)}<th class="n">ج/م2</th>${pl ? '<th class="n">المقدم</th><th class="n">القسط</th>' : ''}${th('status', 'الحالة')}</tr></thead><tbody>${U.map(x => { const s = UST[x.status], sc = pl ? schedule(priceBy(+x.price, pl, 0), pl, pOf(x.project_id), today()) : [];
        return `<tr class="pk" data-unit="${x.id}"><td><b>${esc(x.code)}</b></td>${!V.proj ? `<td>${esc(pOf(x.project_id)?.name || '')}</td>` : ''}<td>${esc(x.building || '')}</td><td>${esc(x.floor || '')}</td><td>${esc(x.utype || '')}</td><td class="n">${nf(x.area, 1)}${+x.garden_area ? ` <small class="mut">+${nf(x.garden_area)}</small>` : ''}</td><td><small>${esc(x.view || '')}</small></td><td class="n"><b>${nf(x.price)}</b></td><td class="n">${+x.area ? nf(x.price / x.area) : ''}</td>${pl ? `<td class="n">${nf(sc.filter(r => ['reserve', 'down'].includes(r.kind)).reduce((s, r) => s + r.amount, 0))}</td><td class="n">${nf(sc.find(r => r.kind === 'inst')?.amount || 0)}</td>` : ''}<td><span class="dot" style="--c:${s[1]}"></span>${s[0]}</td></tr>`; }).join('')}</tbody></table></div>`}`;
  }
  function bindInv() {
    let t; const upd = () => { const a = document.activeElement, k = a?.dataset?.f, pos0 = a?.selectionStart; draw(); if (k) { const n = root.querySelector(`[data-f="${k}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos0, pos0); } catch {} } } };
    root.querySelectorAll('[data-f]').forEach(i => { const ev = i.tagName === 'SELECT' ? 'change' : 'input'; i.addEventListener(ev, () => { V.f[i.dataset.f] = i.value; clearTimeout(t); t = setTimeout(upd, i.tagName === 'SELECT' ? 0 : 300); }); });
    root.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { V.f.st = b.dataset.st; draw(); });
    root.querySelectorAll('[data-vw]').forEach(b => b.onclick = () => { V.view = b.dataset.vw; draw(); });
    root.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { const k = b.dataset.sort; V.sort = V.sort === k ? '-' + k : k; draw(); });
    root.querySelector('#fTog').onclick = () => { V.fOpen = !V.fOpen; draw(); };
    root.querySelector('#fClr').onclick = () => { V.f = { q: '', b: '', fl: '', t: '', st: '', a1: '', a2: '', p1: '', p2: '', v: '' }; draw(); };
    root.querySelector('#uXls').onclick = exportInv;
    const ad = root.querySelector('#uAdd'); if (ad) ad.onclick = () => unitEdit({ project_id: V.proj });
    const im = root.querySelector('#uImp'); if (im) im.onchange = () => importUnits(im.files[0]);
  }
  function exportInv() {
    if (!window.XLSX) return toast('مكتبة الإكسل لسه بتتحمل، جرب تاني');
    const pl = V.proj ? plansOf(V.proj) : [];
    const rows = filtered().map(x => { const r = { 'رقم الوحدة': x.code }; if (!V.proj) r['المشروع'] = pOf(x.project_id)?.name || ''; Object.assign(r, { 'المبنى': x.building || '', 'الدور': x.floor || '', 'النوع': x.utype || '', 'المساحة م2': +x.area, 'مساحة خارجية م2': +x.garden_area || '', 'الإطلالة': x.view || '', 'السعر': +x.price, 'سعر المتر': +x.area ? Math.round(x.price / x.area) : '' });
      pl.forEach(p => { const pr = priceBy(+x.price, p, 0), sc = schedule(pr, p, pOf(x.project_id), today()); r[p.name + ' – السعر'] = pr; if (+p.down_pct < 100) { r[p.name + ' – المقدم'] = sc.filter(s => ['reserve', 'down'].includes(s.kind)).reduce((s, y) => s + y.amount, 0); r[p.name + ' – القسط'] = sc.find(s => s.kind === 'inst')?.amount || ''; } });
      r['الحالة'] = UST[x.status][0]; return r; });
    const ws = XLSX.utils.json_to_sheet(rows); ws['!cols'] = Object.keys(rows[0] || {}).map(() => ({ wch: 16 })); ws['!views'] = [{ RTL: true }];
    const wb = XLSX.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, 'Inventory');
    XLSX.writeFile(wb, `Inventory ${V.proj ? pOf(V.proj).name : 'all'} ${today()}.xlsx`);
  }
  async function importUnits(file) {
    if (!file || !window.XLSX) return;
    const wb = XLSX.read(await file.arrayBuffer()), rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' });
    const pick = (r, ...ks) => { for (const k of Object.keys(r)) { const n = k.toLowerCase(); if (ks.some(x => n.includes(x))) return r[k]; } return ''; };
    const ex = new Set(D.U.filter(x => x.project_id === V.proj).map(x => x.code));
    const out = rows.map((r, i) => ({ project_id: V.proj, code: String(pick(r, 'رقم الوحدة', 'unit no', 'shop no', 'الوحدة', 'code', 'كود')).trim(), building: String(pick(r, 'المبنى', 'عمارة', 'building')).trim() || null, floor: String(pick(r, 'الدور', 'الطابق', 'floor')).trim() || null, utype: String(pick(r, 'النوع', 'type')).trim() || null, area: num(pick(r, 'المساحة', 'area')), garden_area: num(pick(r, 'خارج', 'outdoor', 'حديقة', 'garden')), view: String(pick(r, 'الإطلالة', 'view')).trim() || null, price: num(pick(r, 'السعر', 'price')), status: /sold|مباع/i.test(String(pick(r, 'الحالة', 'status'))) ? 'sold' : 'available', sort: 1000 + i, price_locked: true }))
      .filter(x => x.code && !/unit|رقم|shop/i.test(x.code));
    if (!out.length) return toast('مش لاقي أعمدة: رقم الوحدة، المبنى، الدور، النوع، المساحة، الإطلالة، السعر');
    const nw = out.filter(x => !ex.has(x.code)), up = out.filter(x => ex.has(x.code));
    if (!confirm(`هيتضاف ${nw.length} وحدة جديدة${up.length ? ` ويتحدث سعر ومواصفات ${up.length} وحدة موجودة` : ''}. نكمل؟`)) return;
    if (nw.length) { const { error } = await sb.from('sales_units').insert(nw); if (error) return toast(error.message); }
    for (const x of up) { const u = D.U.find(y => y.project_id === V.proj && y.code === x.code); const { status, sort, ...rest } = x; await sb.from('sales_units').update(rest).eq('id', u.id); }
    toast('اتستورد'); reload();
  }

  /* ---------- المواد التسويقية: البروشور والمساقط ومطابقتها بالوحدات ---------- */
  const MK = { brochure: ['📘', 'بروشور'], plan: ['📐', 'مسقط وحدة'], render: ['🖼', 'صورة / ريندر'], other: ['📄', 'صفحة / أخرى'] };
  const mUrl = p => !p ? '' : /^https?:/.test(p) ? p : p.startsWith('/') ? location.origin + p : sb.storage.from('sales-media').getPublicUrl(p).data.publicUrl;
  const mImg = m => mUrl(m.thumb_path || (/^image\//.test(m.mime || '') ? m.path : ''));
  const nrm = s => String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\s_\-.]+/g, '');
  const wild = pat => new RegExp('^' + nrm(pat).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
  function mScore(m, u) {
    if (m.project_id !== u.project_id || !['plan', 'render', 'other'].includes(m.kind)) return 0;
    const cs = (m.m_codes || []).filter(Boolean);
    if (cs.length) return cs.some(c => wild(c).test(nrm(u.code))) ? 10 : 0;
    const fs = [['m_building', 'building'], ['m_floor', 'floor'], ['m_utype', 'utype']].filter(([k]) => m[k]);
    if (!fs.length) return 0;
    return fs.every(([k, f]) => m[k].split(/[،,]/).some(v => nrm(v) === nrm(u[f]))) ? fs.length : 0;
  }
  const KR = { plan: 0, render: 1, other: 2 };
  const mediaOf = u => (D.M || []).map(m => [m, mScore(m, u)]).filter(x => x[1]).sort((a, b) => b[1] - a[1] || (KR[a[0].kind] ?? 3) - (KR[b[0].kind] ?? 3) || (a[0].sort || 0) - (b[0].sort || 0)).map(x => x[0]);
  const plansFor = u => { const all = mediaOf(u), pl = all.filter(m => m.kind === 'plan'); return [...pl.slice(0, 4), ...all.filter(m => m.kind === 'render').slice(0, pl.length ? 2 : 3)]; };
  const bookOf = u => mediaOf(u).find(m => /pdf/.test(m.mime || ''));
  const unitsOf = m => D.U.filter(u => mScore(m, u));
  const brochureOf = pid => (D.M || []).find(m => m.project_id === pid && m.kind === 'brochure');
  const mRule = m => (m.m_codes || []).length ? 'وحدات: ' + m.m_codes.join('، ') : [m.m_building, m.m_floor && 'الدور ' + m.m_floor, m.m_utype].filter(Boolean).join(' · ');
  async function pdfLib() {
    if (window.pdfjsLib) return window.pdfjsLib; const base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    await new Promise((ok, er) => { const s = document.createElement('script'); s.src = base + 'pdf.min.js'; s.onload = ok; s.onerror = er; document.head.append(s); });
    try { const t = await (await fetch(base + 'pdf.worker.min.js')).text(); pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([t], { type: 'text/javascript' })); } catch { pdfjsLib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.js'; }
    return pdfjsLib;
  }
  async function pdfPages(file, onp) {
    const L = await pdfLib(), doc = await L.getDocument({ data: await file.arrayBuffer() }).promise, out = [];
    for (let i = 1; i <= doc.numPages; i++) { onp?.(i, doc.numPages); const pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 }), sc = Math.min(2.5, 1800 / Math.max(v0.width, v0.height)), vp = pg.getViewport({ scale: sc });
      const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      await pg.render({ canvasContext: cx, viewport: vp }).promise; out.push(await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.86))); }
    return out;
  }
  const upFile = async (blob, ext, ctype) => { const p = `${V.proj}/${crypto.randomUUID()}.${ext}`; const { error } = await sb.storage.from('sales-media').upload(p, blob, { contentType: ctype, upsert: false }); if (error) throw error; return p; };
  function guess(name, pid) {
    const n = nrm(name.replace(/\.[a-z0-9]+$/i, '')), U = D.U.filter(u => u.project_id === pid), codes = U.filter(u => n.includes(nrm(u.code))).map(u => u.code);
    if (codes.length) return { m_codes: codes };
    const pick = f => [...new Set(U.map(u => u[f]).filter(Boolean))].sort((a, b) => b.length - a.length).find(v => n.includes(nrm(v))) || null;
    const g = { m_utype: pick('utype'), m_building: pick('building'), m_floor: null };
    return g.m_utype || g.m_building ? g : {};
  }
  function mediaPane() {
    if (!V.proj) return '<p class="mut">اختار مشروع من فوق علشان تشوف المواد التسويقية بتاعته.</p>';
    const M = (D.M || []).filter(m => m.project_id === V.proj), U = D.U.filter(inP), noPlan = U.filter(u => !mediaOf(u).some(m => m.kind === 'plan')), k = V.mk ?? '';
    const L = M.filter(m => !k || m.kind === k), card = m => { const im = mImg(m), n = ['brochure'].includes(m.kind) ? 0 : unitsOf(m).length;
      return `<button type="button" class="mcard" data-med="${m.id}">${im ? `<img loading="lazy" src="${esc(im)}" alt="">` : `<div class="mph">${MK[m.kind][0]}<small>${esc((m.mime || '').split('/').pop() || '')}</small></div>`}<div class="mct"><b>${esc(m.title || MK[m.kind][1])}</b><span class="mut">${MK[m.kind][0]} ${MK[m.kind][1]}${m.page_no ? ' · ص ' + m.page_no : ''}</span>${m.kind !== 'brochure' ? `<span class="${n ? 'ok' : 'mut'}">${n ? `مربوط بـ ${n} وحدة` : 'مش مربوط بوحدات'}</span>${mRule(m) ? `<small class="mut">${esc(mRule(m))}</small>` : ''}` : ''}</div></button>`; };
    return `<div class="acts" style="margin-top:0"><div class="chips" style="margin:0">${[['', 'الكل'], ...Object.entries(MK).map(([a, [i, l]]) => [a, i + ' ' + l])].map(([a, l]) => `<button type="button" class="chip${k === a ? ' on' : ''}" data-mk="${a}">${l}<i>${M.filter(m => !a || m.kind === a).length}</i></button>`).join('')}</div><span style="flex:1"></span>${MGR ? '<button type="button" class="p" id="mUp">⬆ رفع ملفات</button>' : ''}</div>
      <div class="note" style="margin:10px 0">${U.length ? (noPlan.length ? `⚠️ <b>${noPlan.length}</b> وحدة من ${U.length} لسه ملهاش مسقط: <span class="mut">${noPlan.slice(0, 30).map(u => esc(u.code)).join('، ')}${noPlan.length > 30 ? '…' : ''}</span>` : `✅ كل الوحدات (${U.length}) مربوطة بمساقط.`) : 'مفيش وحدات في المشروع لسه.'}${MGR ? ' <span class="mut">— اضغط على أي ملف وحدد هو لأي نوع / مبنى / دور، أو اكتب أرقام الوحدات (ينفع * زي B2-?02).</span>' : ''}</div>
      ${L.length ? `<div class="mgrid">${L.map(card).join('')}</div>` : `<p class="mut">مفيش ملفات${MGR ? ' – ارفع البروشور (PDF) أو صور المساقط. الـ PDF بيتقسم صفحات تلقائي وتقدر تربط كل صفحة بنوع الوحدة بتاعها.' : '.'}</p>`}`;
  }
  function bindMedia() {
    root.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { V.mk = b.dataset.mk; draw(); });
    root.querySelectorAll('[data-med]').forEach(b => b.onclick = () => medDlg((D.M || []).find(m => m.id === b.dataset.med)));
    const u = root.querySelector('#mUp'); if (u) u.onclick = upDlg;
  }
  const ruleFields = (m, pid) => { const U = D.U.filter(u => u.project_id === pid), o = f => [...new Set(U.map(u => u[f]).filter(Boolean))], sel = (n, l, f) => `<label>${l}<select name="${n}"><option value="">— أي —</option>${o(f).map(v => `<option${m[n] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}${m[n] && !o(f).includes(m[n]) ? `<option selected>${esc(m[n])}</option>` : ''}</select></label>`;
    return `${sel('m_utype', 'نوع الوحدة', 'utype')}${sel('m_building', 'المبنى', 'building')}${sel('m_floor', 'الدور', 'floor')}<label class="wide">أو أرقام وحدات محددة <small class="mut">(افصل بفاصلة، وينفع * و ?)</small><input name="m_codes" value="${esc((m.m_codes || []).join('، '))}" placeholder="B2-102، B2-?06، T-*"></label><div class="wide mut" id="mPrev" style="font-size:13px"></div>`; };
  const ruleRead = f => ({ m_utype: f.m_utype.value || null, m_building: f.m_building.value || null, m_floor: f.m_floor.value || null, m_codes: f.m_codes.value.split(/[،,\n]/).map(s => s.trim()).filter(Boolean) });
  const rulePrev = (f, pid, kind) => { const box = f.querySelector('#mPrev'); if (!box) return; const go = () => { if (f.kind && ['brochure'].includes(f.kind.value)) { box.textContent = 'البروشور بيتبعت مع كل عروض المشروع.'; return; } const m = { project_id: pid, kind: f.kind?.value || kind, ...ruleRead(f) }, us = D.U.filter(u => mScore(m, u)); box.innerHTML = us.length ? `هيتربط بـ <b>${us.length}</b> وحدة: ${us.slice(0, 40).map(u => esc(u.code)).join('، ')}${us.length > 40 ? '…' : ''}` : 'مش هيتربط بأي وحدة لسه.'; }; f.addEventListener('input', go); f.addEventListener('change', go); go(); };
  function upDlg() {
    const pid = V.proj, [d, close] = dlg(`${dh('رفع مواد تسويقية', esc(pOf(pid).name))}<form class="grid" style="margin-top:12px">
      <label>نوع الملفات<select name="kind">${Object.entries(MK).map(([k, [i, l]]) => `<option value="${k}"${k === 'plan' ? ' selected' : ''}>${i} ${l}</option>`).join('')}</select></label>
      <label class="wide">الملفات (صور أو PDF – ممكن كذا ملف مرة واحدة)<input type="file" name="files" multiple required accept="image/*,application/pdf"></label>
      <label class="wide" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" name="split" checked style="width:auto;min-height:0"> قسّم الـ PDF صفحات (كل صفحة تتربط بوحدات لوحدها)</label>
      <div class="wide note" style="font-size:13px">لو اسم الملف فيه رقم وحدة أو نوعها (مثلاً «B2-102.jpg» أو «غرفتين نوم.png») هيتربط تلقائي. أو حدد الربط هنا لكل الملفات:</div>
      ${ruleFields({}, pid)}
      <div class="wide mut" id="mProg"></div><div class="acts wide"><button class="p">رفع</button></div></form>`);
    const f = d.querySelector('form'), pr = d.querySelector('#mProg'); rulePrev(f, pid, 'plan');
    f.onsubmit = async e => { e.preventDefault(); const btn = f.querySelector('button.p'); btn.disabled = true; const kind = f.kind.value, R = ruleRead(f), manual = R.m_utype || R.m_building || R.m_floor || R.m_codes.length; let n = 0;
      try { for (const file of f.files.files) { const isPdf = /pdf/.test(file.type) || /\.pdf$/i.test(file.name), title = file.name.replace(/\.[a-z0-9]+$/i, ''), rule = kind === 'brochure' ? {} : manual ? R : guess(file.name, pid);
          pr.textContent = `جاري رفع ${file.name}…`; const path = await upFile(file, (file.name.split('.').pop() || 'bin').toLowerCase(), file.type || (isPdf ? 'application/pdf' : 'application/octet-stream'));
          let pages = []; if (isPdf) { try { pages = await pdfPages(file, (i, t) => pr.textContent = `${file.name}: تجهيز صفحة ${i} من ${t}…`); } catch (x) { console.warn(x); } }
          const thumb = pages[0] ? await upFile(pages[0], 'jpg', 'image/jpeg') : null;
          const { data: row, error } = await sb.from('sales_media').insert({ project_id: pid, kind, title, path, mime: file.type || (isPdf ? 'application/pdf' : null), thumb_path: thumb, sort: (D.M || []).length + n, ...(pages.length > 1 && f.split.checked ? {} : rule) }).select().single(); if (error) throw error; n++;
          if (pages.length > 1 && f.split.checked) { const kids = []; for (let i = 0; i < pages.length; i++) { pr.textContent = `${file.name}: رفع صفحة ${i + 1} من ${pages.length}…`; const p = await upFile(pages[i], 'jpg', 'image/jpeg'); kids.push({ project_id: pid, kind: kind === 'brochure' ? 'other' : kind, title: `${title} – صفحة ${i + 1}`, path: p, mime: 'image/jpeg', src_id: row.id, page_no: i + 1, sort: (D.M || []).length + n + i, ...(kind === 'brochure' ? {} : rule) }); }
            const { error: e2 } = await sb.from('sales_media').insert(kids); if (e2) throw e2; n += kids.length; } }
        close(); toast(`اترفع ${n} ملف`); await reload();
      } catch (x) { btn.disabled = false; pr.textContent = ''; toast(x.message || String(x)); } };
  }
  function medDlg(m) {
    const im = mImg(m), url = mUrl(m.path), us = unitsOf(m);
    const [d, close] = dlg(`${dh(`${MK[m.kind][0]} ${esc(m.title || MK[m.kind][1])}`, `${MK[m.kind][1]}${m.page_no ? ' · صفحة ' + m.page_no : ''}`)}
      ${im ? `<a href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(im)}" alt="" style="width:100%;max-height:60vh;object-fit:contain;border:1px solid var(--line);border-radius:10px;margin-top:10px;background:#fff"></a>` : ''}
      ${MGR ? `<form class="grid" style="margin-top:12px"><label class="wide">العنوان<input name="title" value="${esc(m.title || '')}"></label><label>النوع<select name="kind">${Object.entries(MK).map(([k, [i, l]]) => `<option value="${k}"${m.kind === k ? ' selected' : ''}>${i} ${l}</option>`).join('')}</select></label>${ruleFields(m, m.project_id)}
        <div class="acts wide"><button class="p">حفظ الربط</button><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">فتح الملف</a><button type="button" class="danger" id="mDel">حذف</button></div></form>`
      : `<p class="mut">${us.length ? 'الوحدات: ' + us.map(u => esc(u.code)).join('، ') : ''}</p><div class="acts"><a class="btn p" href="${esc(url)}" target="_blank" rel="noopener">فتح الملف</a></div>`}`, true);
    const f = d.querySelector('form'); if (!f) return; rulePrev(f, m.project_id, m.kind);
    f.onsubmit = async e => { e.preventDefault(); const { error } = await sb.from('sales_media').update({ title: f.title.value.trim() || null, kind: f.kind.value, ...(f.kind.value === 'brochure' ? { m_utype: null, m_building: null, m_floor: null, m_codes: [] } : ruleRead(f)) }).eq('id', m.id); if (error) return toast(error.message); close(); toast('اتحفظ'); reload(); };
    d.querySelector('#mDel').onclick = async () => { const kids = (D.M || []).filter(x => x.src_id === m.id); if (!confirm(`حذف الملف${kids.length ? ` و${kids.length} صفحة متقسمة منه` : ''}؟`)) return;
      const paths = [m, ...kids].flatMap(x => [x.path, x.thumb_path]).filter(Boolean); const { error } = await sb.from('sales_media').delete().eq('id', m.id); if (error) return toast(error.message); await sb.storage.from('sales-media').remove([...new Set(paths)]); close(); reload(); };
  }
  function printOffer(u, offer) {
    const p = pOf(u.project_id), pics = plansFor(u), br = brochureOf(u.project_id), w = window.open('', '_blank'); if (!w) return toast('اسمح بفتح النوافذ المنبثقة');
    const row = (l, v) => v ? `<tr><th>${l}</th><td>${v}</td></tr>` : '';
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>عرض ${esc(p.name)} – ${esc(u.code)}</title><style>
      body{font-family:"IBM Plex Sans Arabic",Tahoma,Arial,sans-serif;color:#1b2433;margin:0;padding:14mm 14mm 10mm;font-size:13px}h1{margin:0;font-size:22px;color:#1F3A5F}.sub{color:#5b6b7a;margin:2px 0 14px}
      .top{display:grid;grid-template-columns:1fr 1.35fr;gap:16px;align-items:start}table{width:100%;border-collapse:collapse}th,td{padding:6px 8px;border-bottom:1px solid #e3e8ef;text-align:right}th{color:#5b6b7a;font-weight:500;width:38%}
      .plan{border:1px solid #d6dde7;border-radius:10px;padding:6px;text-align:center;break-inside:avoid}.plan img{max-width:100%;max-height:120mm;object-fit:contain}.plan small{display:block;color:#5b6b7a}
      h2{font-size:15px;color:#fff;background:#1F3A5F;padding:6px 10px;border-radius:6px;margin:16px 0 8px}.pl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:8px}.pl div{border:1px solid #d6dde7;border-radius:8px;padding:6px 10px}.pl b{display:block;font-size:16px}.pl span{color:#5b6b7a;font-size:12px}
      .more{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ft{margin-top:14px;color:#5b6b7a;font-size:11px;border-top:1px solid #e3e8ef;padding-top:6px}a{color:#1F3A5F}@page{size:A4;margin:0}</style></head><body>
      <h1>${esc(p.name)}</h1><div class="sub">${esc(p.location || '')}${p.location ? ' · ' : ''}عرض وحدة ${esc(u.code)} · ${fd(today())}</div>
      <div class="top"><table>${row('رقم الوحدة', `<b>${esc(u.code)}</b>`)}${row('النوع', esc(u.utype || ''))}${row('المبنى', esc(u.building || ''))}${row('الدور', esc(u.floor || ''))}${row('المساحة', nf(u.area, 1) + ' م2')}${+u.garden_area ? row('مساحة خارجية', nf(u.garden_area, 1) + ' م2') : ''}${+u.roof_area ? row('روف', nf(u.roof_area, 1) + ' م2') : ''}${u.rooms ? row('عدد الغرف', u.rooms) : ''}${row('الإطلالة', esc(u.view || ''))}${row('السعر', `<b>${nf(u.price)} ج</b>`)}</table>
        ${pics[0] ? `<div class="plan"><img src="${esc(mImg(pics[0]) || mUrl(pics[0].path))}" alt=""><small>${esc(pics[0].title || '')}</small></div>` : '<div></div>'}</div>
      <h2>خطط السداد</h2>${offer.map(o => `<b>${esc(o.pl.name)} – ${nf(o.pr)} ج</b><div class="pl">${+o.pl.down_pct < 100 ? `<div><span>المقدم (${nf(o.pl.down_pct)}%)</span><b>${nf(o.dn)}</b></div><div><span>${o.ins.length} قسط كل ${o.pl.every_months} شهور</span><b>${nf(o.ins[0]?.amount || 0)}</b></div>` : `<div><span>خصم الكاش</span><b>${nf(o.pl.discount_pct)}%</b></div>`}${o.mt ? `<div><span>وديعة صيانة ${nf(o.pl.maint_pct)}%</span><b>${nf(o.mt.amount)}</b></div>` : ''}</div>`).join('')}
      ${pics.length > 1 ? `<div class="more">${pics.slice(1, 3).map(m => `<div class="plan"><img src="${esc(mImg(m) || mUrl(m.path))}" alt=""><small>${esc(m.title || '')}</small></div>`).join('')}</div>` : ''}
      <div class="ft">الأسعار سارية من تاريخ العرض وقابلة للتغيير حتى توقيع الحجز.${br ? ` · البروشور: <a href="${esc(mUrl(br.path))}">${esc(mUrl(br.path))}</a>` : ''}</div>
      <script>Promise.all([...document.images].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r}))).then(()=>setTimeout(()=>print(),300))<\/script></body></html>`);
    w.document.close();
  }

  /* ---------- نافذة ---------- */
  function dlg(html, wide) {
    const d = document.createElement('dialog'); d.className = 'adlg' + (wide ? ' wide' : ''); d.innerHTML = html; document.body.append(d); d.showModal();
    const close = () => { d.close(); d.remove(); }; d.addEventListener('click', e => { if (e.target === d || e.target.closest('.dx')) close(); }); d.addEventListener('cancel', () => d.remove()); return [d, close];
  }
  const dh = (t, sub = '') => `<div class="dh"><div><h3 style="margin:0">${t}</h3>${sub ? `<div class="mut" style="font-size:13px">${sub}</div>` : ''}</div><button type="button" class="dx">✕</button></div>`;

  /* ---------- الوحدة ---------- */
  function unitDlg(u) {
    const p = pOf(u.project_id), pls = plansOf(u.project_id), dl = D.D.find(x => x.unit_id === u.id && x.status !== 'cancelled'), s = UST[u.status];
    const offer = pls.map(pl => { const pr = priceBy(+u.price, pl, 0), sc = schedule(pr, pl, p, today()), dn = sc.filter(r => ['reserve', 'down'].includes(r.kind)).reduce((a, r) => a + r.amount, 0), ins = sc.filter(r => r.kind === 'inst'), mt = sc.find(r => r.kind === 'maint');
      return { pl, pr, dn, ins, mt, txt: `${pl.name}: ${nf(pr)} ج${+pl.down_pct < 100 ? ` – مقدم ${nf(dn)} و${ins.length} قسط ${nf(ins[0]?.amount || 0)} كل ${pl.every_months} شهور` : ''}${mt ? ` + وديعة صيانة ${nf(mt.amount)}` : ''}` }; });
    const pics = plansFor(u), br = brochureOf(u.project_id), bk = bookOf(u);
    const msg = `${p.name} – وحدة ${u.code}\n${u.utype || ''}${u.floor ? ' · الدور ' + u.floor : ''} · ${nf(u.area, 1)} م2${+u.garden_area ? ` + ${nf(u.garden_area)} م2 خارجي` : ''}\n${u.view ? 'الإطلالة: ' + u.view + '\n' : ''}${offer.map(o => o.txt).join('\n')}${pics[0] ? '\nالمسقط: ' + mUrl(/^image\//.test(pics[0].mime || '') ? pics[0].path : pics[0].thumb_path || pics[0].path) : ''}${bk ? '\nكتيب الوحدة: ' + mUrl(bk.path) : ''}${br ? '\nالبروشور: ' + mUrl(br.path) : ''}`;
    const [d, close] = dlg(`${dh(`${esc(u.code)} <span class="tag" style="color:${s[1]}">${s[0]}</span>`, `${esc(p.name)} · ${esc(u.building || '')}${u.floor ? ' · الدور ' + esc(u.floor) : ''}`)}
      <div class="pbox" style="margin-top:12px"><div><span>النوع</span><b>${esc(u.utype || '—')}</b></div><div><span>المساحة</span><b>${nf(u.area, 1)} م2</b>${+u.garden_area ? `<span>+ ${nf(u.garden_area)} م2 خارجي</span>` : ''}</div><div><span>السعر (قائمة)</span><b>${nf(u.price)}</b>${+u.area ? `<span>${nf(u.price / u.area)} ج/م2</span>` : ''}</div><div><span>الإطلالة</span><b style="font-size:14px">${esc(u.view || '—')}</b></div></div>
      ${pics.length ? `<div class="uplans">${pics.map(m => `<a href="${esc(mUrl(m.path))}" target="_blank" rel="noopener" title="${esc(m.title || '')}"><img src="${esc(mImg(m) || mUrl(m.path))}" alt="${esc(m.title || '')}" loading="lazy"><small>${MK[m.kind][0]} ${esc(m.title || MK[m.kind][1])}</small></a>`).join('')}</div>` : MGR ? '<p class="mut" style="font-size:13px">📐 الوحدة دي ملهاش مسقط لسه – ارفعه من تبويب «البروشور والمساقط».</p>' : ''}
      ${u.notes ? `<p class="mut">${esc(u.notes)}</p>` : ''}
      ${offer.map(o => `<h4>${esc(o.pl.name)} – ${nf(o.pr)} ج</h4><div class="pbox">${+o.pl.down_pct < 100 ? `<div><span>المقدم (${nf(o.pl.down_pct)}%)</span><b>${nf(o.dn)}</b></div><div><span>${o.ins.length} قسط كل ${o.pl.every_months} شهور</span><b>${nf(o.ins[0]?.amount || 0)}</b></div>` : `<div><span>خصم الكاش</span><b>${nf(o.pl.discount_pct)}%</b></div>`}${o.mt ? `<div><span>وديعة صيانة ${nf(o.pl.maint_pct)}%</span><b>${nf(o.mt.amount)}</b></div>` : ''}</div>`).join('')}
      ${dl ? `<div class="note" style="cursor:pointer" id="toDeal">${DST[dl.status][0]} باسم <b>${esc(dl.client_name)}</b> · ${fd(dl.reserve_date)} – اضغط للتفاصيل</div>` : ''}
      <div class="acts">${CAN_SELL && u.status === 'available' ? '<button class="p" id="res">حجز الوحدة</button>' : ''}<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">💬 إرسال العرض واتساب</a><button type="button" id="cp">نسخ العرض</button><button type="button" id="pOf">🖨 عرض PDF بالمسقط</button>${MGR ? '<button type="button" id="ed">تعديل الوحدة</button>' : ''}</div>`);
    d.querySelector('#pOf').onclick = () => printOffer(u, offer);
    d.querySelector('#cp').onclick = () => navigator.clipboard?.writeText(msg).then(() => toast('اتنسخ'));
    const r = d.querySelector('#res'); if (r) r.onclick = () => { close(); dealNew(u); };
    const e = d.querySelector('#ed'); if (e) e.onclick = () => { close(); unitEdit(u); };
    const t = d.querySelector('#toDeal'); if (t) t.onclick = () => { if (!dl) return; close(); dealDlg(dl); };
  }
  function unitEdit(u) {
    const [d, close] = dlg(`${dh(u.id ? 'تعديل الوحدة ' + esc(u.code) : 'وحدة جديدة')}<form class="grid" style="margin-top:12px">
      <label>رقم الوحدة<input name="code" required value="${esc(u.code || '')}"></label><label>المبنى<input name="building" value="${esc(u.building || '')}"></label><label>الدور<input name="floor" value="${esc(u.floor || '')}"></label><label>النوع<input name="utype" list="slTypes" value="${esc(u.utype || '')}"><datalist id="slTypes">${[...new Set(D.U.map(x => x.utype).filter(Boolean))].map(x => `<option>${esc(x)}</option>`).join('')}</datalist></label>
      <label>المساحة م2<input name="area" inputmode="decimal" value="${u.area ?? ''}"></label><label>مساحة خارجية / حديقة م2<input name="garden_area" inputmode="decimal" value="${u.garden_area ?? ''}"></label><label>عدد الغرف<input name="rooms" inputmode="numeric" value="${u.rooms ?? ''}"></label><label class="wide">الإطلالة<input name="view" value="${esc(u.view || '')}"></label>
      <label>السعر<input name="price" inputmode="decimal" value="${u.price ?? ''}"></label><label>الحالة<select name="status">${Object.entries(UST).map(([k, [l]]) => `<option value="${k}"${(u.status || 'available') === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="wide">ملاحظات<input name="notes" value="${esc(u.notes || '')}"></label>
      <div class="acts wide"><button class="p">حفظ</button>${u.id ? '<button type="button" class="danger" id="del">حذف الوحدة</button>' : ''}</div></form>`);
    const f = d.querySelector('form');
    f.onsubmit = async e => { e.preventDefault(); const row = { project_id: u.project_id, code: f.code.value.trim(), building: f.building.value.trim() || null, floor: f.floor.value.trim() || null, utype: f.utype.value.trim() || null, area: num(f.area.value), garden_area: num(f.garden_area.value), rooms: f.rooms.value ? num(f.rooms.value) : null, view: f.view.value.trim() || null, price: num(f.price.value), status: f.status.value, notes: f.notes.value.trim() || null };
      const { error } = u.id ? await sb.from('sales_units').update(row).eq('id', u.id) : await sb.from('sales_units').insert(row); if (error) return toast(/duplicate/.test(error.message) ? 'رقم الوحدة ده موجود' : error.message); close(); toast('اتحفظ'); reload(); };
    const dl = d.querySelector('#del'); if (dl) dl.onclick = async () => { if (!confirm('حذف الوحدة نهائياً؟')) return; const { error } = await sb.from('sales_units').delete().eq('id', u.id); if (error) return toast('مقدرش أحذفها: عليها حجز'); close(); reload(); };
  }

  /* ---------- الحجز ---------- */
  function dealNew(u, lead) {
    const p = pOf(u.project_id), pls = plansOf(u.project_id);
    if (!pls.length) return toast('لازم تتضاف خطة سداد للمشروع الأول (من الإعدادات)');
    const myLeads = D.L.filter(x => !['won', 'lost'].includes(x.status));
    const [d, close] = dlg(`${dh('حجز وحدة ' + esc(u.code), `${esc(p.name)} · سعر القائمة ${nf(u.price)}`)}<form class="grid" style="margin-top:12px">
      <label class="wide">العميل من قائمة العملاء<select name="lead"><option value="">— عميل جديد —</option>${myLeads.map(x => `<option value="${x.id}"${lead?.id === x.id ? ' selected' : ''}>${esc(x.name)}${x.phone ? ' – ' + esc(x.phone) : ''}</option>`).join('')}</select></label>
      <label>اسم العميل<input name="client_name" required value="${esc(lead?.name || '')}"></label><label>الموبايل<input name="phone" dir="ltr" inputmode="tel" value="${esc(lead?.phone || '')}"></label><label>الرقم القومي<input name="national_id" dir="ltr" inputmode="numeric"></label><label>العنوان<input name="address"></label>
      <label>خطة السداد<select name="plan">${pls.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label><label>خصم إضافي %<input name="disc" inputmode="decimal" value="0"></label><label>تاريخ الحجز<input name="reserve_date" type="date" value="${today()}"></label>
      ${MGR ? `<label>المندوب<select name="agent"><option value="">—</option>${D.T.filter(x => ['agent', 'manager'].includes(x.pos)).map(x => `<option value="${x.id}"${(lead?.agent_id || uid) === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}
      <label class="wide">ملاحظات<input name="notes"></label>
      <div class="wide" id="calc"></div><div class="acts wide"><button class="p">تأكيد الحجز</button></div></form>`, true);
    const f = d.querySelector('form'), calc = () => { const pl = plOf(f.plan.value), ex = num(f.disc.value), pr = priceBy(+u.price, pl, ex), sc = schedule(pr, pl, p, f.reserve_date.value || today(), +u.price), over = ex > (+p.max_discount_pct || 0);
      d.querySelector('#calc').innerHTML = `<div class="pbox"><div><span>السعر النهائي</span><b>${nf(pr)}</b></div><div><span>إجمالي الخصم</span><b>${nf(u.price - pr)}</b></div></div>${over && !MGR ? `<div class="note">الخصم الإضافي أكبر من المسموح (${nf(p.max_discount_pct)}%) – الحجز هيستنى اعتماد مدير المبيعات.</div>` : ''}<h4>جدول السداد</h4>${schedTbl(sc)}`; return { pl, pr, sc, ex }; };
    f.lead.onchange = () => { const l = lOf(f.lead.value); if (l) { f.client_name.value = l.name; f.phone.value = l.phone || ''; if (f.agent && l.agent_id) f.agent.value = l.agent_id; } };
    f.oninput = f.onchange = calc; calc();
    f.onsubmit = async e => { e.preventDefault(); const { pl, pr, sc, ex } = calc(), b = f.querySelector('button.p'); b.disabled = true;
      let leadId = f.lead.value || null;
      if (!leadId && CAN_SELL) { const { data, error } = await sb.from('sales_leads').insert({ project_id: p.id, name: f.client_name.value.trim(), phone: f.phone.value.trim() || null, status: 'won', agent_id: MGR ? (f.agent?.value || uid) : uid, source: 'حجز مباشر' }).select().single(); if (!error) leadId = data.id; }
      const row = { project_id: p.id, unit_id: u.id, lead_id: leadId, plan_id: pl.id, client_name: f.client_name.value.trim(), phone: f.phone.value.trim() || null, national_id: f.national_id.value.trim() || null, address: f.address.value.trim() || null, agent_id: MGR ? (f.agent.value || null) : uid, list_price: +u.price, discount_pct: ex, price: pr, status: MGR || ex <= (+p.max_discount_pct || 0) ? 'reserved' : 'pending', reserve_date: f.reserve_date.value || today(), notes: f.notes.value.trim() || null, approved_by: MGR && ex > (+p.max_discount_pct || 0) ? uid : null };
      const { data: dl, error } = await sb.from('sales_deals').insert(row).select().single();
      if (error) { b.disabled = false; return toast(/one_active|متاحة/.test(error.message) ? 'الوحدة اتحجزت لحد تاني' : error.message); }
      const r2 = await sb.from('sales_installments').insert(sc.map(x => ({ ...x, deal_id: dl.id }))); if (r2.error) toast(r2.error.message);
      if (leadId) await sb.from('sales_leads').update({ status: 'won' }).eq('id', leadId);
      close(); toast(dl.status === 'pending' ? 'اتسجل الحجز ومستني اعتماد الخصم' : 'تم الحجز ✓'); await reload(); dealDlg(dOf(dl.id));
    };
  }
  function dealDlg(dl) {
    if (!dl) return; const u = uOf(dl.unit_id), p = pOf(dl.project_id), pl = plOf(dl.plan_id), I = D.I.filter(x => x.deal_id === dl.id), PY = D.PY.filter(x => x.deal_id === dl.id), b = dealBal(dl), s = DST[dl.status];
    const exp = dl.status === 'reserved' ? dDiff(addD(dl.reserve_date, +p.reserve_days || 14)) : null;
    const canEd = MGR || (AGT && dl.agent_id === uid && ['pending', 'reserved'].includes(dl.status)), canPay = (MGR || FIN) && dl.status !== 'cancelled';
    let cum = 0; const paid = b.paid;
    const [d, close] = dlg(`${dh(`${esc(dl.client_name)} <span class="tag" style="color:${s[1]}">${s[0]}</span>`, `${esc(p.name)} · وحدة ${esc(u?.code || '')} · ${esc(u?.utype || '')} ${nf(u?.area, 1)} م2 · المندوب: ${esc(who(dl.agent_id))}`)}
      <div class="pbox" style="margin-top:12px"><div><span>سعر القائمة</span><b>${nf(dl.list_price)}</b></div><div><span>السعر النهائي${+dl.discount_pct ? ` (خصم إضافي ${nf(dl.discount_pct, 2)}%)` : ''}</span><b>${nf(dl.price)}</b></div><div><span>المدفوع</span><b style="color:var(--ok)">${nf(b.paid)}</b><div class="bar2"><u style="width:${b.tot ? Math.min(b.paid / b.tot * 100, 100) : 0}%"></u></div></div><div><span>المتأخر</span><b style="color:${b.late > 0.5 ? 'var(--bad)' : 'inherit'}">${nf(b.late)}</b>${b.oldest ? `<span>من ${fd(b.oldest)}</span>` : ''}</div></div>
      <p class="mut" style="margin:8px 0">${esc(pl?.name || '')} · حجز ${fd(dl.reserve_date)}${dl.contract_date ? ` · تعاقد ${fd(dl.contract_date)}` : ''}${dl.phone ? ` · <a href="tel:${esc(dl.phone)}" dir="ltr">${esc(dl.phone)}</a>` : ''}${dl.national_id ? ` · ق.ق ${esc(dl.national_id)}` : ''}</p>
      ${exp != null ? `<div class="note">${exp < 0 ? `⚠️ مهلة الحجز (${p.reserve_days} يوم) خلصت من ${-exp} يوم ومتعملش تعاقد` : `باقي ${exp} يوم على التعاقد (مهلة الحجز ${p.reserve_days} يوم)`}</div>` : ''}
      ${dl.notes ? `<p class="mut">${esc(dl.notes)}</p>` : ''}${dl.cancel_reason ? `<div class="note">سبب الإلغاء: ${esc(dl.cancel_reason)}</div>` : ''}
      <h4>جدول السداد</h4><table class="sched"><thead><tr><th>#</th><th>البند</th><th>التاريخ</th><th class="n">المبلغ</th><th>الحالة</th></tr></thead><tbody>${I.map(x => { cum += +x.amount; const ok = cum <= paid + 0.5, part = !ok && cum - +x.amount < paid - 0.5, late = !ok && x.due_date < today();
        return `<tr><td>${x.n}</td><td>${IK[x.kind] || ''}${x.note ? ` <small class="mut">${esc(x.note)}</small>` : ''}</td><td>${fd(x.due_date)}</td><td class="n">${nf(x.amount)}</td><td>${ok ? '<span style="color:var(--ok)">✓ مدفوع</span>' : part ? '<span class="soon">جزئي</span>' : late ? '<span class="due">متأخر</span>' : '<span class="mut">—</span>'}</td></tr>`; }).join('')}</tbody><tfoot><tr><td colspan="3"><b>الإجمالي</b></td><td class="n"><b>${nf(b.tot)}</b></td><td></td></tr></tfoot></table>
      <h4>الدفعات (${PY.length})</h4>${PY.length ? `<table class="sched"><tbody>${PY.map(x => `<tr><td>${fd(x.paid_on)}</td><td>${PM[x.method] || ''}${x.ref ? ' · ' + esc(x.ref) : ''}${x.note ? ` <small class="mut">${esc(x.note)}</small>` : ''}</td><td class="n"><b>${nf(x.amount)}</b></td>${MGR ? `<td><button type="button" class="xs x" data-delpay="${x.id}">✕</button></td>` : ''}</tr>`).join('')}</tbody></table>` : '<p class="mut">لسه مفيش دفعات.</p>'}
      <div class="acts">${canPay ? '<button class="p" id="pay">+ تسجيل دفعة</button>' : ''}${MGR && dl.status === 'pending' ? '<button class="ok" id="appr">اعتماد الخصم</button>' : ''}${MGR && dl.status === 'reserved' ? '<button class="ok" id="ctr">تسجيل التعاقد</button>' : ''}<button type="button" id="prn">🖨 طباعة استمارة الحجز</button>${dl.phone ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa(dl.phone)}">💬 واتساب</a>` : ''}${canEd && dl.status !== 'contracted' ? '<button type="button" id="resch">تعديل الخطة / الجدول</button>' : ''}${(canEd || MGR) && dl.status !== 'cancelled' ? '<button type="button" class="danger" id="cnl">إلغاء الحجز</button>' : ''}</div>`, true);
    const on = (id, fn) => { const x = d.querySelector(id); if (x) x.onclick = fn; };
    on('#pay', () => { close(); payDlg(dl); });
    on('#prn', () => printDeal(dl));
    on('#appr', async () => { const { error } = await sb.from('sales_deals').update({ status: 'reserved', approved_by: uid }).eq('id', dl.id); if (error) return toast(error.message); close(); toast('اتعتمد'); reload(); });
    on('#ctr', async () => { const v = prompt('تاريخ التعاقد', today()); if (!v) return; const { error } = await sb.from('sales_deals').update({ status: 'contracted', contract_date: v }).eq('id', dl.id); if (error) return toast(error.message); close(); toast('اتسجل التعاقد – الوحدة بقت مباعة'); reload(); });
    on('#cnl', async () => { const r = prompt('سبب الإلغاء؟'); if (r == null) return; const { error } = await sb.from('sales_deals').update({ status: 'cancelled', cancel_reason: r || null }).eq('id', dl.id); if (error) return toast(error.message); close(); toast('اتلغى الحجز والوحدة رجعت متاحة'); reload(); });
    on('#resch', () => { close(); reschedDlg(dl); });
    d.querySelectorAll('[data-delpay]').forEach(x => x.onclick = async () => { if (!confirm('حذف الدفعة؟')) return; const { error } = await sb.from('sales_payments').delete().eq('id', x.dataset.delpay); if (error) return toast(error.message); close(); await reload(); dealDlg(dOf(dl.id)); });
  }
  function reschedDlg(dl) {
    const u = uOf(dl.unit_id), p = pOf(dl.project_id), pls = plansOf(dl.project_id);
    const [d, close] = dlg(`${dh('تعديل خطة السداد – ' + esc(dl.client_name))}<form class="grid" style="margin-top:12px"><label>خطة السداد<select name="plan">${pls.map(x => `<option value="${x.id}"${x.id === dl.plan_id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><label>خصم إضافي %<input name="disc" inputmode="decimal" value="${+dl.discount_pct || 0}"></label><label>بداية الجدول<input type="date" name="start" value="${dl.reserve_date}"></label><div class="wide" id="calc"></div><p class="mut wide" style="margin:0">الجدول القديم هيتمسح ويتعمل جدول جديد. الدفعات المسجلة مش بتتأثر.</p><div class="acts wide"><button class="p">حفظ الجدول الجديد</button></div></form>`, true);
    const f = d.querySelector('form'), calc = () => { const pl = plOf(f.plan.value), ex = num(f.disc.value), pr = priceBy(+dl.list_price || +u.price, pl, ex), sc = schedule(pr, pl, p, f.start.value || dl.reserve_date, +dl.list_price || +u.price); d.querySelector('#calc').innerHTML = `<div class="pbox"><div><span>السعر النهائي</span><b>${nf(pr)}</b></div></div>${!MGR && ex > (+p.max_discount_pct || 0) ? '<div class="note">الخصم أكبر من المسموح – هيرجع يستنى اعتماد.</div>' : ''}${schedTbl(sc)}`; return { pl, pr, sc, ex }; };
    f.oninput = f.onchange = calc; calc();
    f.onsubmit = async e => { e.preventDefault(); const { pl, pr, sc, ex } = calc();
      const { error } = await sb.from('sales_deals').update({ plan_id: pl.id, discount_pct: ex, price: pr, ...(MGR ? {} : { status: ex <= (+p.max_discount_pct || 0) ? 'reserved' : 'pending' }) }).eq('id', dl.id); if (error) return toast(error.message);
      await sb.from('sales_installments').delete().eq('deal_id', dl.id); const r = await sb.from('sales_installments').insert(sc.map(x => ({ ...x, deal_id: dl.id }))); if (r.error) toast(r.error.message);
      close(); await reload(); dealDlg(dOf(dl.id)); };
  }
  function payDlg(dl) {
    const b = dealBal(dl);
    const [d, close] = dlg(`${dh('تسجيل دفعة – ' + esc(dl.client_name), `وحدة ${esc(uOf(dl.unit_id)?.code || '')} · متأخر ${nf(b.late)}${b.next ? ` · القسط الجاي ${nf(b.next.amount)} يوم ${fd(b.next.due_date)}` : ''}`)}<form class="grid" style="margin-top:12px"><label>المبلغ<input name="amount" inputmode="decimal" required value="${b.late > 0.5 ? Math.round(b.late) : b.next ? b.next.amount : ''}"></label><label>التاريخ<input type="date" name="paid_on" value="${today()}"></label><label>طريقة الدفع<select name="method">${Object.entries(PM).map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label>رقم الشيك / التحويل<input name="ref"></label><label class="wide">ملاحظة<input name="note"></label><div class="acts wide"><button class="p">حفظ</button></div></form>`);
    const f = d.querySelector('form'); f.onsubmit = async e => { e.preventDefault(); const { error } = await sb.from('sales_payments').insert({ deal_id: dl.id, amount: num(f.amount.value), paid_on: f.paid_on.value, method: f.method.value, ref: f.ref.value.trim() || null, note: f.note.value.trim() || null }); if (error) return toast(error.message); close(); toast('اتسجلت الدفعة'); reload(); };
  }
  function printDeal(dl) {
    const u = uOf(dl.unit_id), p = pOf(dl.project_id), pl = plOf(dl.plan_id), I = D.I.filter(x => x.deal_id === dl.id);
    let el = document.getElementById('slPrint'); if (!el) { el = document.createElement('div'); el.id = 'slPrint'; document.body.append(el); }
    el.innerHTML = `<h2>استمارة حجز وحدة – ${esc(p.name)}</h2><p>${esc(p.location || '')}${p.owner_name ? ' · المالك: ' + esc(p.owner_name) : ''} · تاريخ الحجز: ${fd(dl.reserve_date)}</p>
      <table><tbody><tr><th>اسم العميل</th><td>${esc(dl.client_name)}</td><th>الرقم القومي</th><td>${esc(dl.national_id || '')}</td></tr><tr><th>الموبايل</th><td dir="ltr">${esc(dl.phone || '')}</td><th>العنوان</th><td>${esc(dl.address || '')}</td></tr>
      <tr><th>الوحدة</th><td>${esc(u.code)} – ${esc(u.utype || '')}</td><th>المبنى / الدور</th><td>${esc(u.building || '')} ${u.floor ? '/ ' + esc(u.floor) : ''}</td></tr><tr><th>المساحة</th><td>${nf(u.area, 1)} م2${+u.garden_area ? ` + ${nf(u.garden_area)} م2 خارجي` : ''}</td><th>الإطلالة</th><td>${esc(u.view || '')}</td></tr>
      <tr><th>خطة السداد</th><td>${esc(pl?.name || '')}</td><th>السعر النهائي</th><td><b>${nf(dl.price)} جنيه</b></td></tr></tbody></table>
      <h3>جدول السداد</h3><table><thead><tr><th>#</th><th>البند</th><th>تاريخ الاستحقاق</th><th>المبلغ</th></tr></thead><tbody>${I.map(x => `<tr><td>${x.n}</td><td>${IK[x.kind] || ''}${x.note ? ' – ' + esc(x.note) : ''}</td><td>${fd(x.due_date)}</td><td>${nf(x.amount)}</td></tr>`).join('')}</tbody><tfoot><tr><th colspan="3">الإجمالي</th><th>${nf(I.reduce((s, x) => s + +x.amount, 0))}</th></tr></tfoot></table>
      <p style="margin-top:30px;display:flex;justify-content:space-between"><span>توقيع العميل: ..........................</span><span>المندوب: ${esc(who(dl.agent_id))} ..........................</span><span>اعتماد الإدارة: ..........................</span></p>`;
    document.body.classList.add('slpr'); setTimeout(() => { print(); document.body.classList.remove('slpr'); }, 50);
  }

  /* ---------- الحجوزات ---------- */
  function dealsPane() {
    const Dl = D.D.filter(inP), st = V.dst ?? '';
    const list = Dl.filter(x => st === '' ? x.status !== 'cancelled' : x.status === st);
    return `<div class="chips">${[['', 'الساري'], ['pending', 'مستني اعتماد'], ['reserved', 'حجز'], ['contracted', 'متعاقد'], ['cancelled', 'ملغي']].map(([k, l]) => `<button type="button" class="chip${st === k ? ' on' : ''}" data-dst="${k}">${l}<i>${Dl.filter(x => k === '' ? x.status !== 'cancelled' : x.status === k).length}</i></button>`).join('')}</div>
    ${list.length ? `<div class="scroll card" style="padding:0"><table class="st"><thead><tr><th>العميل</th><th>الوحدة</th><th>الحالة</th><th>تاريخ الحجز</th><th>المندوب</th><th class="n">السعر</th><th class="n">المدفوع</th><th class="n">المتأخر</th></tr></thead><tbody>${list.map(x => { const b = dealBal(x), s = DST[x.status], u = uOf(x.unit_id), exp = x.status === 'reserved' && dDiff(addD(x.reserve_date, +pOf(x.project_id)?.reserve_days || 14)) < 0;
      return `<tr class="pk" data-deal="${x.id}"><td><b>${esc(x.client_name)}</b></td><td>${esc(u?.code || '')} <small class="mut">${esc(u?.utype || '')}</small>${!V.proj ? ` <span class="tag">${esc(pOf(x.project_id)?.name || '')}</span>` : ''}</td><td><span class="dot" style="--c:${s[1]}"></span>${s[0]}${exp ? ' <span class="due">⚠ المهلة خلصت</span>' : ''}</td><td>${fd(x.reserve_date)}</td><td>${esc(who(x.agent_id))}</td><td class="n">${nf(x.price)}</td><td class="n">${nf(b.paid)}</td><td class="n${b.late > 0.5 ? ' due' : ''}">${b.late > 0.5 ? nf(b.late) : '—'}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="mut">مفيش حجوزات هنا.${CAN_SELL ? ' للحجز: افتح الوحدة من الإنفنتوري واضغط «حجز الوحدة».' : ''}</p>`}`;
  }
  root.onclick = e => { const b = e.target.closest('[data-dst]'); if (b) { V.dst = b.dataset.dst; draw(); } };

  /* ---------- التحصيل ---------- */
  function collPane() {
    const Dl = D.D.filter(x => inP(x) && x.status !== 'cancelled'), B = Dl.map(x => ({ x, b: dealBal(x) }));
    const late = B.filter(r => r.b.late > 0.5).sort((a, b) => a.b.oldest.localeCompare(b.b.oldest)), soon = B.filter(r => r.b.next && dDiff(r.b.next.due_date) <= 30 && r.b.late <= 0.5).sort((a, b) => a.b.next.due_date.localeCompare(b.b.next.due_date));
    const msg = (x, amt, d) => encodeURIComponent(`السلام عليكم ${x.client_name}،\nنذكّر حضرتك بقسط وحدة ${uOf(x.unit_id)?.code || ''} في ${pOf(x.project_id)?.name || ''} بقيمة ${nf(amt)} جنيه ${d < today() ? 'المستحق من' : 'المستحق يوم'} ${fd(d)}.\nشكراً لحضرتك.`);
    const row = (x, b, amt, d, cls) => `<div class="vrow" data-deal="${x.id}" style="cursor:pointer"><div style="flex:1;min-width:180px"><b>${esc(x.client_name)}</b> <span class="mut">· ${esc(uOf(x.unit_id)?.code || '')}</span>${!V.proj ? ` <span class="tag">${esc(pOf(x.project_id)?.name || '')}</span>` : ''}<div class="mut" style="font-size:12px">${cls === 'due' ? `متأخر من ${fd(d)} (${-dDiff(d)} يوم)` : `مستحق ${fd(d)} (بعد ${dDiff(d)} يوم)`} · مدفوع ${nf(b.paid)} من ${nf(b.tot)}</div></div><b class="${cls}" style="font-size:18px">${nf(amt)}</b><div class="vacts">${(MGR || FIN) ? `<button type="button" class="p" data-pay="${x.id}">تسجيل دفعة</button>` : ''}${x.phone ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa(x.phone)}?text=${msg(x, amt, d)}">واتساب تذكير</a>` : ''}</div></div>`;
    const tot = B.reduce((s, r) => s + r.b.tot, 0), paid = B.reduce((s, r) => s + r.b.paid, 0), m3 = D.I.filter(i => Dl.some(x => x.id === i.deal_id) && dDiff(i.due_date) > 0 && dDiff(i.due_date) <= 90).reduce((s, i) => s + +i.amount, 0);
    return `<div class="kpis"><div class="kpi"><b>${mn(tot)}</b><span>إجمالي جداول السداد</span></div><div class="kpi k-ok"><b>${mn(paid)}</b><span>المحصّل (${tot ? Math.round(paid / tot * 100) : 0}%)</span></div><div class="kpi${late.length ? ' k-bad' : ''}"><b>${mn(late.reduce((s, r) => s + r.b.late, 0))}</b><span>متأخرات على ${late.length} عميل</span></div><div class="kpi"><b>${mn(m3)}</b><span>مستحق خلال 90 يوم</span></div></div>
      <h3>المتأخرات</h3>${late.length ? `<div class="vlist">${late.map(r => row(r.x, r.b, r.b.late, r.b.oldest, 'due')).join('')}</div>` : '<div class="note">✓ مفيش متأخرات.</div>'}
      <h3>مستحق خلال 30 يوم</h3>${soon.length ? `<div class="vlist">${soon.map(r => row(r.x, r.b, r.b.next.amount, r.b.next.due_date, 'soon')).join('')}</div>` : '<p class="mut">مفيش أقساط مستحقة خلال 30 يوم.</p>'}`;
  }

  /* ---------- العمولات ---------- */
  function commPane() {
    const Dl = D.D.filter(x => inP(x) && ['reserved', 'contracted'].includes(x.status));
    const rows = Dl.map(x => { const p = pOf(x.project_id), b = dealBal(x), base = b.tot ? Math.min(b.paid / Math.max(+x.price, 1), 1) : 0; return { x, p, rc: +x.price * (+p.commission_pct || 0) / 100, ac: +x.price * (+p.agent_pct || 0) / 100, base }; });
    const S = k => rows.reduce((s, r) => s + r[k], 0), byA = {}; rows.forEach(r => { const k = r.x.agent_id || '-'; (byA[k] ||= { n: 0, v: 0, c: 0, cc: 0 }); byA[k].n++; byA[k].v += +r.x.price; byA[k].c += r.ac; byA[k].cc += r.ac * r.base; });
    return `${MGR || FIN ? `<div class="kpis"><div class="kpi"><b>${mn(S('rc'))}</b><span>عمولة ريسان على المبيعات</span></div><div class="kpi k-ok"><b>${mn(rows.reduce((s, r) => s + r.rc * r.base, 0))}</b><span>منها مستحق حسب المحصّل</span></div><div class="kpi"><b>${mn(S('ac'))}</b><span>عمولات المندوبين</span></div><div class="kpi k-ok"><b>${mn(rows.reduce((s, r) => s + r.ac * r.base, 0))}</b><span>منها حسب المحصّل</span></div></div>` : ''}
      <div class="card"><b>عمولات المندوبين</b>${Object.keys(byA).length ? `<table class="whyt" style="width:100%"><thead><tr><th>المندوب</th><th>وحدات</th><th>المبيعات</th><th>العمولة</th><th>حسب المحصّل</th></tr></thead><tbody>${Object.entries(byA).map(([k, v]) => `<tr><td>${esc(k === '-' ? '—' : who(k))}</td><td>${v.n}</td><td>${mn(v.v)}</td><td><b>${nf(v.c)}</b></td><td>${nf(v.cc)}</td></tr>`).join('')}</tbody></table>` : '<p class="mut">لسه مفيش مبيعات.</p>'}</div>
      ${rows.length ? `<div class="scroll card" style="padding:0"><table class="st"><thead><tr><th>العميل</th><th>الوحدة</th><th>المندوب</th><th class="n">السعر</th><th class="n">نسبة التحصيل</th>${MGR || FIN ? '<th class="n">عمولة ريسان</th>' : ''}<th class="n">عمولة المندوب</th></tr></thead><tbody>${rows.map(r => `<tr class="pk" data-deal="${r.x.id}"><td>${esc(r.x.client_name)}</td><td>${esc(uOf(r.x.unit_id)?.code || '')}</td><td>${esc(who(r.x.agent_id))}</td><td class="n">${nf(r.x.price)}</td><td class="n">${Math.round(r.base * 100)}%</td>${MGR || FIN ? `<td class="n">${nf(r.rc)}</td>` : ''}<td class="n">${nf(r.ac)}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <p class="mut">العمولة = سعر البيع النهائي × النسبة المحددة في إعدادات المشروع. «حسب المحصّل» = نفس العمولة × نسبة اللي اتحصل من سعر الوحدة.</p>`;
  }

  /* ---------- العملاء (CRM) ---------- */
  function leadsPane() {
    const lf = V.lf, q = lf.q.trim().toLowerCase(), L = D.L.filter(x => !V.proj || !x.project_id || x.project_id === V.proj);
    const list = L.filter(x => (lf.st === 'open' ? !['won', 'lost'].includes(x.status) : lf.st === 'due' ? !['won', 'lost'].includes(x.status) && x.next_date && x.next_date <= today() : !lf.st || x.status === lf.st) && (!lf.ag || x.agent_id === lf.ag) && (!lf.src || x.source === lf.src) && (!q || [x.name, x.phone, x.phone2, x.notes, x.utype].some(s => String(s || '').toLowerCase().includes(q))))
      .sort((a, b) => (a.next_date || '9') .localeCompare(b.next_date || '9') || b.created_at.localeCompare(a.created_at));
    const due = L.filter(x => !['won', 'lost'].includes(x.status) && x.next_date && x.next_date <= today()).length;
    return `<div class="pipe">${Object.entries(LST).map(([k, [l, c]]) => `<button type="button" data-lst="${k}" style="--c:${c}" class="${lf.st === k ? 'on' : ''}"><b>${L.filter(x => x.status === k).length}</b><span>${l}</span></button>`).join('')}</div>
      <div class="flt"><label style="grid-column:span 2">🔍 بحث<input data-lf="q" value="${esc(lf.q)}" placeholder="الاسم، الموبايل، ملاحظة…"></label><label>الحالة<select data-lf="st"><option value="open"${lf.st === 'open' ? ' selected' : ''}>الجاري (غير مقفول)</option><option value="due"${lf.st === 'due' ? ' selected' : ''}>متابعات النهارده والمتأخرة (${due})</option><option value=""${lf.st === '' ? ' selected' : ''}>الكل</option>${Object.entries(LST).map(([k, [l]]) => `<option value="${k}"${lf.st === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>المصدر<select data-lf="src"><option value="">الكل</option>${SRC.map(s => `<option${lf.src === s ? ' selected' : ''}>${s}</option>`).join('')}</select></label>${MGR ? `<label>المندوب<select data-lf="ag"><option value="">الكل</option>${D.T.map(x => `<option value="${x.id}"${lf.ag === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}</div>
      <div class="acts" style="margin-top:0"><b>${list.length} عميل</b><span style="flex:1"></span><button type="button" class="p" id="lAdd">+ عميل جديد</button></div>
      <div class="vlist" style="margin-top:10px">${list.map(x => { const s = LST[x.status], dd = x.next_date ? dDiff(x.next_date) : null;
        return `<div class="lrow" data-lead="${x.id}" style="--c:${s[1]}"><div class="lm"><b>${esc(x.name)}</b> <span class="tag" style="color:${s[1]}">${s[0]}</span>${x.source ? ` <span class="mut" style="font-size:12px">· ${esc(x.source)}</span>` : ''}<div class="mut" style="font-size:12px">${[x.utype, x.budget ? 'ميزانية ' + mn(+x.budget) : '', MGR ? 'المندوب: ' + who(x.agent_id) : '', x.notes].filter(Boolean).map(esc).join(' · ')}</div></div>${dd != null && !['won', 'lost'].includes(x.status) ? `<span class="${dd < 0 ? 'due' : dd === 0 ? 'soon' : 'mut'}" style="font-size:13px">📅 ${dd < 0 ? 'متابعة متأخرة ' + -dd + ' يوم' : dd === 0 ? 'متابعة النهارده' : fd(x.next_date)}</span>` : ''}${x.phone ? `<a class="btn" href="tel:${esc(x.phone)}" style="min-height:36px">📞</a><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa(x.phone)}" style="min-height:36px">💬</a>` : ''}</div>`; }).join('') || '<p class="mut">مفيش عملاء هنا.</p>'}</div>`;
  }
  function bindLeads() {
    let t; root.querySelectorAll('[data-lf]').forEach(i => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => { V.lf[i.dataset.lf] = i.value; clearTimeout(t); t = setTimeout(() => { const k = i.dataset.lf; draw(); const n = root.querySelector(`[data-lf="${k}"]`); if (n && n.tagName === 'INPUT') { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, i.tagName === 'SELECT' ? 0 : 300); }));
    root.querySelectorAll('[data-lst]').forEach(b => b.onclick = () => { V.lf.st = V.lf.st === b.dataset.lst ? 'open' : b.dataset.lst; draw(); });
    root.querySelector('#lAdd').onclick = () => leadEdit({ project_id: V.proj || D.P[0]?.id, agent_id: uid, status: 'new' });
  }
  function leadEdit(l) {
    const [d, close] = dlg(`${dh(l.id ? 'تعديل بيانات ' + esc(l.name) : 'عميل جديد')}<form class="grid" style="margin-top:12px">
      <label>الاسم<input name="name" required value="${esc(l.name || '')}"></label><label>الموبايل<input name="phone" dir="ltr" inputmode="tel" value="${esc(l.phone || '')}"></label><label>موبايل تاني<input name="phone2" dir="ltr" inputmode="tel" value="${esc(l.phone2 || '')}"></label>
      <label>المشروع<select name="project_id">${D.P.map(x => `<option value="${x.id}"${l.project_id === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><label>المصدر<select name="source"><option value="">—</option>${SRC.map(s => `<option${l.source === s ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>مهتم بـ<input name="utype" list="slTypes2" value="${esc(l.utype || '')}"><datalist id="slTypes2">${[...new Set(D.U.map(x => x.utype).filter(Boolean))].map(x => `<option>${esc(x)}</option>`).join('')}</datalist></label><label>الميزانية<input name="budget" inputmode="decimal" value="${l.budget ?? ''}"></label>
      <label>الحالة<select name="status">${Object.entries(LST).map(([k, [lb]]) => `<option value="${k}"${(l.status || 'new') === k ? ' selected' : ''}>${lb}</option>`).join('')}</select></label><label>المتابعة الجاية<input type="date" name="next_date" value="${l.next_date || ''}"></label>
      ${MGR ? `<label>المندوب<select name="agent_id"><option value="">—</option>${D.T.filter(x => ['agent', 'manager'].includes(x.pos)).map(x => `<option value="${x.id}"${l.agent_id === x.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>` : ''}
      <label class="wide">ملاحظات<textarea name="notes" rows="2">${esc(l.notes || '')}</textarea></label><label class="wide" id="lr" ${l.status === 'lost' ? '' : 'hidden'}>سبب عدم الاهتمام<input name="lost_reason" value="${esc(l.lost_reason || '')}"></label>
      <div class="acts wide"><button class="p">حفظ</button>${l.id && MGR ? '<button type="button" class="danger" id="del">حذف</button>' : ''}</div></form>`);
    const f = d.querySelector('form'); f.status.onchange = () => d.querySelector('#lr').hidden = f.status.value !== 'lost';
    f.onsubmit = async e => { e.preventDefault();
      const phone = f.phone.value.trim(); if (!l.id && phone) { const dup = D.L.find(x => wa(x.phone) === wa(phone) || wa(x.phone2) === wa(phone)); if (dup && !confirm(`الرقم ده متسجل قبل كده باسم «${dup.name}». تضيفه تاني؟`)) return; }
      const row = { name: f.name.value.trim(), phone: phone || null, phone2: f.phone2.value.trim() || null, project_id: f.project_id.value || null, source: f.source.value || null, utype: f.utype.value.trim() || null, budget: f.budget.value ? num(f.budget.value) : null, status: f.status.value, next_date: f.next_date.value || null, notes: f.notes.value.trim() || null, lost_reason: f.status.value === 'lost' ? f.lost_reason.value.trim() || null : null, agent_id: MGR ? f.agent_id.value || null : (l.agent_id || uid), updated_at: new Date().toISOString() };
      const { error } = l.id ? await sb.from('sales_leads').update(row).eq('id', l.id) : await sb.from('sales_leads').insert(row); if (error) return toast(error.message); close(); toast('اتحفظ'); reload(); };
    const dl = d.querySelector('#del'); if (dl) dl.onclick = async () => { if (!confirm('حذف العميل وسجل متابعاته؟')) return; await sb.from('sales_leads').delete().eq('id', l.id); close(); reload(); };
  }
  async function leadDlg(l) {
    const { data: A } = await sb.from('sales_activities').select('*').eq('lead_id', l.id).order('at', { ascending: false });
    const s = LST[l.status], dls = D.D.filter(x => x.lead_id === l.id);
    const [d, close] = dlg(`${dh(`${esc(l.name)} <span class="tag" style="color:${s[1]}">${s[0]}</span>`, `${[pOf(l.project_id)?.name, l.source, l.utype, l.budget ? 'ميزانية ' + nf(l.budget) : '', 'المندوب: ' + who(l.agent_id)].filter(Boolean).map(esc).join(' · ')}`)}
      ${l.phone ? `<div class="acts" style="margin-top:10px"><a class="btn" href="tel:${esc(l.phone)}" dir="ltr">📞 ${esc(l.phone)}</a><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${wa(l.phone)}">💬 واتساب</a>${l.phone2 ? `<a class="btn" href="tel:${esc(l.phone2)}" dir="ltr">📞 ${esc(l.phone2)}</a>` : ''}</div>` : ''}
      ${l.notes ? `<p class="mut">${esc(l.notes)}</p>` : ''}${dls.length ? `<div class="note">${dls.map(x => `<a href="#" data-dl="${x.id}">${DST[x.status][0]}: وحدة ${esc(uOf(x.unit_id)?.code || '')} – ${nf(x.price)}</a>`).join('<br>')}</div>` : ''}
      <h4>تسجيل متابعة</h4><form class="grid" id="aF"><label>النوع<select name="kind">${Object.entries(ACT).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><label>تغيير الحالة<select name="status">${Object.entries(LST).map(([k, [lb]]) => `<option value="${k}"${l.status === k ? ' selected' : ''}>${lb}</option>`).join('')}</select></label><label>المتابعة الجاية<input type="date" name="next_date" value="${l.next_date && l.next_date > today() ? l.next_date : addD(today(), 2)}"></label><label class="wide">اللي حصل<input name="note" placeholder="مثلاً: طلب عرض سعر للستوديو، هيرد بعد ما يكلم مراته"></label><div class="acts wide" style="margin:0"><button class="p">حفظ المتابعة</button></div></form>
      <h4>سجل المتابعة (${(A || []).length})</h4><div class="tl">${(A || []).map(a => `<div><b>${ACT[a.kind]}</b> ${esc(a.note || '')}<br><small>${new Date(a.at).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })} · ${esc(who(a.by_user))}</small></div>`).join('') || '<span class="mut">لسه مفيش.</span>'}</div>
      <div class="acts"><button type="button" id="ed">تعديل البيانات</button><button type="button" id="rs">حجز وحدة للعميل ده</button></div>`, true);
    const f = d.querySelector('#aF'); f.onsubmit = async e => { e.preventDefault();
      const r = await sb.from('sales_activities').insert({ lead_id: l.id, kind: f.kind.value, note: f.note.value.trim() || null }); if (r.error) return toast(r.error.message);
      await sb.from('sales_leads').update({ status: f.status.value, next_date: ['won', 'lost'].includes(f.status.value) ? null : f.next_date.value || null, updated_at: new Date().toISOString() }).eq('id', l.id);
      close(); toast('اتسجلت المتابعة'); await reload(); };
    d.querySelector('#ed').onclick = () => { close(); leadEdit(l); };
    d.querySelector('#rs').onclick = () => { close(); V.tab = 'inv'; V.f.st = 'available'; if (l.project_id) V.proj = l.project_id; draw(); toast(`اختار الوحدة واضغط «حجز الوحدة» – اختار ${l.name} من قائمة العملاء`); };
    d.querySelectorAll('[data-dl]').forEach(a => a.onclick = e => { e.preventDefault(); close(); dealDlg(dOf(a.dataset.dl)); });
  }

  /* ---------- الأسعار والإعدادات ---------- */
  function setPane() {
    if (!V.proj) return '<div class="note">اختار مشروع من فوق.</div>';
    const p = pOf(V.proj), pls = D.PL.filter(x => x.project_id === p.id), U = D.U.filter(x => x.project_id === p.id), PS = { draft: ['مسودة', 'var(--mut)'], submitted: ['مستنية اعتماد المالك', 'var(--warn)'], approved: ['معتمدة', 'var(--ok)'] }[p.price_status];
    const types = [...new Set(U.map(x => x.utype || '—'))];
    return `<div class="card"><div class="acts" style="margin:0"><b style="font-size:18px">قائمة الأسعار</b><span class="tag" style="color:${PS[1]}">${PS[0]}${p.price_approved_at ? ' · ' + new Date(p.price_approved_at).toLocaleDateString('ar-EG') : ''}</span><span style="flex:1"></span>
        ${MGR && p.price_status === 'draft' ? '<button type="button" id="psSub">إرسال للمالك للاعتماد</button>' : ''}${(OWN || MGR) && p.price_status === 'submitted' ? '<button type="button" class="ok" id="psApp">اعتماد قائمة الأسعار</button>' : ''}${MGR && p.price_status !== 'draft' ? '<button type="button" id="psDr">رجوع لمسودة</button>' : ''}</div>
      <table class="whyt" style="width:100%;margin-top:8px"><thead><tr><th>النوع</th><th>عدد</th><th>المساحات</th><th>متوسط ج/م2</th><th>من – إلى</th></tr></thead><tbody>${types.map(t => { const x = U.filter(u => (u.utype || '—') === t), a = x.reduce((s, u) => s + +u.area, 0), v = x.reduce((s, u) => s + +u.price, 0), pr = x.map(u => +u.price); return `<tr><td>${esc(t)}</td><td>${x.length}</td><td>${[...new Set(x.map(u => nf(u.area, 1)))].join('، ')}</td><td>${a ? nf(v / a) : ''}</td><td>${nf(Math.min(...pr))} – ${nf(Math.max(...pr))}</td></tr>`; }).join('')}</tbody></table>
      ${MGR ? `<details style="margin-top:10px"><summary><b>تحريك الأسعار</b></summary><form class="grid" id="mvF" style="margin-top:8px"><label>النوع<select name="t"><option value="">كل الوحدات المتاحة</option>${types.map(t => `<option>${esc(t)}</option>`).join('')}</select></label><label>نسبة الزيادة / النقص %<input name="pct" inputmode="decimal" placeholder="مثلاً 5 أو ‎-3"></label><label>أو سعر متر جديد<input name="m2" inputmode="decimal"></label><div class="acts" style="margin:0"><button class="p">تطبيق</button></div></form><p class="mut" style="margin:4px 0 0">بيتطبق على الوحدات المتاحة بس، والسعر بيتقرّب لأقرب 1000. قائمة الأسعار بترجع مسودة لحد ما المالك يعتمدها.</p></details>
      <details style="margin-top:10px"><summary><b>حاسبة سعر المتر من التكلفة</b></summary><form class="grid" id="cF" style="margin-top:8px"><label>تكلفة المالك المتوقعة<input name="cost" inputmode="decimal" value="${+p.cost_total || ''}"></label><label>هامش الربح %<input name="mg" inputmode="decimal" value="${+p.margin_pct || ''}"></label><div class="wide" id="cOut"></div></form></details>` : ''}</div>
      <div class="card"><div class="acts" style="margin:0"><b style="font-size:18px">خطط السداد</b><span style="flex:1"></span>${MGR ? '<button type="button" id="plAdd" class="p">+ خطة</button>' : ''}</div>
      <table class="whyt" style="width:100%;margin-top:8px"><thead><tr><th>الخطة</th><th>المقدم</th><th>المدة</th><th>كل</th><th>دفعة استلام</th><th>خصم / زيادة</th><th>صيانة</th>${MGR ? '<th></th>' : ''}</tr></thead><tbody>${pls.map(x => `<tr${x.active === false ? ' style="opacity:.5"' : ''}><td><b>${esc(x.name)}</b></td><td>${nf(x.down_pct)}%</td><td>${+x.years ? nf(x.years, 1) + ' سنة' : '—'}</td><td>${+x.years ? x.every_months + ' شهور' : '—'}</td><td>${+x.delivery_pct ? `${nf(x.delivery_pct)}% بعد ${x.delivery_after_months} شهر` : '—'}</td><td>${+x.discount_pct ? 'خصم ' + nf(x.discount_pct) + '%' : ''}${+x.premium_pct ? ' زيادة ' + nf(x.premium_pct) + '%' : ''}</td><td>${+x.maint_pct ? nf(x.maint_pct) + '%' : '—'}</td>${MGR ? `<td><button type="button" class="xs" data-pl="${x.id}">تعديل</button></td>` : ''}</tr>`).join('')}</tbody></table></div>
      ${MGR ? `<div class="card"><b style="font-size:18px">إعدادات المشروع</b><form class="grid" id="sF" style="margin-top:8px">
        <label>اسم المشروع<input name="name" value="${esc(p.name)}"></label><label>المكان<input name="location" value="${esc(p.location || '')}"></label><label>المالك<input name="owner_name" value="${esc(p.owner_name || '')}"></label><label>نوع التعاقد<select name="mode"><option value="commission"${p.mode === 'commission' ? ' selected' : ''}>تسويق بعمولة</option><option value="direct"${p.mode === 'direct' ? ' selected' : ''}>بيع مباشر للمطور</option></select></label>
        <label>عمولة ريسان %<input name="commission_pct" inputmode="decimal" value="${+p.commission_pct || 0}"></label><label>عمولة المندوب %<input name="agent_pct" inputmode="decimal" value="${+p.agent_pct || 0}"></label><label>أقصى خصم للمندوب بدون اعتماد %<input name="max_discount_pct" inputmode="decimal" value="${+p.max_discount_pct || 0}"></label>
        <label>مبلغ جدية الحجز<input name="reserve_amount" inputmode="decimal" value="${+p.reserve_amount || 0}"></label><label>مهلة الحجز للتعاقد (يوم)<input name="reserve_days" inputmode="numeric" value="${p.reserve_days ?? 14}"></label><label class="wide">ملاحظات<input name="notes" value="${esc(p.notes || '')}"></label>
        <div class="acts wide" style="margin:0"><button class="p">حفظ الإعدادات</button>${!D.U.some(x => x.project_id === p.id) ? '<button type="button" class="danger" id="pDel">حذف المشروع</button>' : ''}</div></form></div>` : ''}`;
  }
  function bindSet() {
    const p = pOf(V.proj); if (!p) return; const on = (id, fn) => { const x = root.querySelector(id); if (x) x.onclick = fn; };
    const ps = async s => { const { error } = await sb.rpc('sales_price_status', { p: p.id, s }); if (error) return toast(error.message); toast('اتحدث'); reload(); };
    on('#psSub', () => ps('submitted')); on('#psApp', () => confirm('اعتماد قائمة الأسعار الحالية؟') && ps('approved')); on('#psDr', () => ps('draft'));
    on('#plAdd', () => planDlg({ project_id: p.id, every_months: 3, active: true }));
    root.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => planDlg(plOf(b.dataset.pl)));
    on('#pDel', async () => { if (!confirm('حذف المشروع؟')) return; const { error } = await sb.from('sales_projects').delete().eq('id', p.id); if (error) return toast(error.message); V.proj = ''; reload(); });
    const sF = root.querySelector('#sF'); if (sF) sF.onsubmit = async e => { e.preventDefault(); const row = { name: sF.name.value.trim() || p.name, location: sF.location.value.trim() || null, owner_name: sF.owner_name.value.trim() || null, mode: sF.mode.value, notes: sF.notes.value.trim() || null }; ['commission_pct', 'agent_pct', 'max_discount_pct', 'reserve_amount', 'reserve_days'].forEach(k => row[k] = num(sF[k].value)); const { error } = await sb.from('sales_projects').update(row).eq('id', p.id); if (error) return toast(error.message); toast('اتحفظ'); reload(); };
    const mv = root.querySelector('#mvF'); if (mv) mv.onsubmit = async e => { e.preventDefault(); const pct = num(mv.pct.value), m2 = num(mv.m2.value); if (!pct && !m2) return toast('اكتب نسبة أو سعر متر');
      const U = D.U.filter(x => x.project_id === p.id && x.status === 'available' && (!mv.t.value || (x.utype || '—') === mv.t.value)); if (!confirm(`هيتغير سعر ${U.length} وحدة متاحة. نكمل؟`)) return;
      for (const x of U) { const np = Math.round((m2 ? m2 * +x.area : +x.price * (1 + pct / 100)) / 1000) * 1000; await sb.from('sales_units').update({ price: np }).eq('id', x.id); }
      if (p.price_status !== 'draft') await sb.rpc('sales_price_status', { p: p.id, s: 'draft' }); toast('اتحدثت الأسعار'); reload(); };
    const cF = root.querySelector('#cF'); if (cF) { const U = D.U.filter(x => x.project_id === p.id), A = U.reduce((s, x) => s + +x.area, 0), cur = U.reduce((s, x) => s + +x.price, 0);
      const calc = () => { const c = num(cF.cost.value), m = num(cF.mg.value), m2 = A ? c / A * (1 + m / 100) : 0; cF.querySelector('#cOut').innerHTML = `<div class="pbox"><div><span>المساحة البيعية</span><b>${nf(A, 1)} م2</b></div><div><span>سعر المتر المطلوب</span><b>${nf(m2)}</b></div><div><span>متوسط سعر المتر الحالي</span><b>${A ? nf(cur / A) : '—'}</b></div><div><span>إجمالي القائمة الحالية</span><b>${mn(cur)}</b></div></div>`; };
      cF.oninput = calc; cF.onchange = async () => { await sb.from('sales_projects').update({ cost_total: num(cF.cost.value), margin_pct: num(cF.mg.value) }).eq('id', p.id); }; calc(); }
  }
  function planDlg(x) {
    const [d, close] = dlg(`${dh(x.id ? 'تعديل خطة ' + esc(x.name) : 'خطة سداد جديدة')}<form class="grid" style="margin-top:12px">
      <label class="wide">اسم الخطة<input name="name" required value="${esc(x.name || '')}" placeholder="مثلاً: تقسيط 5 سنين"></label><label>المقدم %<input name="down_pct" inputmode="decimal" value="${x.down_pct ?? 10}"></label><label>مدة التقسيط (سنين)<input name="years" inputmode="decimal" value="${x.years ?? 0}"></label><label>قسط كل (شهور)<select name="every_months">${[1, 3, 6, 12].map(m => `<option value="${m}"${+x.every_months === m ? ' selected' : ''}>${{ 1: 'شهري', 3: 'ربع سنوي', 6: 'نص سنوي', 12: 'سنوي' }[m]}</option>`).join('')}</select></label>
      <label>دفعة استلام %<input name="delivery_pct" inputmode="decimal" value="${x.delivery_pct ?? 0}"></label><label>الاستلام بعد (شهر)<input name="delivery_after_months" inputmode="numeric" value="${x.delivery_after_months ?? 0}"></label><label>خصم على السعر %<input name="discount_pct" inputmode="decimal" value="${x.discount_pct ?? 0}"></label><label>زيادة على السعر %<input name="premium_pct" inputmode="decimal" value="${x.premium_pct ?? 0}"></label><label>وديعة صيانة %<input name="maint_pct" inputmode="decimal" value="${x.maint_pct ?? 0}"></label>
      <label class="chk wide"><input type="checkbox" name="active"${x.active !== false ? ' checked' : ''}> الخطة متاحة للحجز</label><div class="acts wide"><button class="p">حفظ</button>${x.id ? '<button type="button" class="danger" id="del">حذف</button>' : ''}</div></form>`);
    const f = d.querySelector('form'); f.onsubmit = async e => { e.preventDefault(); const row = { project_id: x.project_id, name: f.name.value.trim(), every_months: +f.every_months.value, active: f.active.checked }; ['down_pct', 'years', 'delivery_pct', 'delivery_after_months', 'discount_pct', 'premium_pct', 'maint_pct'].forEach(k => row[k] = num(f[k].value));
      const { error } = x.id ? await sb.from('sales_plans').update(row).eq('id', x.id) : await sb.from('sales_plans').insert(row); if (error) return toast(error.message); close(); reload(); };
    const dl = d.querySelector('#del'); if (dl) dl.onclick = async () => { if (!confirm('حذف الخطة؟')) return; const { error } = await sb.from('sales_plans').delete().eq('id', x.id); if (error) return toast(error.message); close(); reload(); };
  }
  function projDlg() {
    const [d, close] = dlg(`${dh('مشروع جديد للبيع')}<form class="grid" style="margin-top:12px"><label class="wide">اسم المشروع<input name="name" required></label><label>المكان<input name="location"></label><label>المالك<input name="owner_name"></label><div class="acts wide"><button class="p">إضافة</button></div></form>`);
    const f = d.querySelector('form'); f.onsubmit = async e => { e.preventDefault(); const { data, error } = await sb.from('sales_projects').insert({ name: f.name.value.trim(), location: f.location.value.trim() || null, owner_name: f.owner_name.value.trim() || null, sort: D.P.length + 1 }).select().single(); if (error) return toast(error.message); close(); V.proj = data.id; V.tab = 'set'; reload(); };
  }

  if (await load()) draw();
}

/* للشاشة الرئيسية */
export async function hubSummary(sb) {
  const [u, d] = await Promise.all([sb.from('sales_units').select('status,price'), sb.from('sales_deals').select('price,status')]);
  const U = u.data || [], D = (d.data || []).filter(x => x.status !== 'cancelled');
  return { units: U.length, avail: U.filter(x => x.status === 'available').length, sold: U.filter(x => x.status === 'sold').length, value: D.reduce((s, x) => s + +x.price, 0), pend: D.filter(x => x.status === 'pending').length };
}
export { POS };
