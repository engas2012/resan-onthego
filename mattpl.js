// نموذج إكسل لإدخال خامات المخزن (ExcelJS) – بيشتغل في المتصفح وفي node للاختبار
export const MAT_COLS = [
  { k: 'name', h: 'اسم الخامة *', w: 32 },
  { k: 'unit', h: 'الوحدة *', w: 12 },
  { k: 'phase', h: 'المرحلة', w: 26 },
  { k: 'building', h: 'المبنى', w: 20 },
  { k: 'item', h: 'البند (الكود)', w: 16 },
  { k: 'min', h: 'حد أدنى في المخزن', w: 13 },
  { k: 'lead', h: 'مدة التوريد (يوم)', w: 13 },
  { k: 'stocked', h: 'بتتخزن؟', w: 10 },
  { k: 'aliases', h: 'أسماء تانية في التقارير', w: 34 },
  { k: 'note', h: 'ملاحظات', w: 30 },
];
export const phaseLabel = p => `${p.n} - ${p.name}`;
const NAVY = 'FF1F3A5F', LIGHT = 'FFEEF2F7', ZEBRA = 'FFF8FAFC', LINE = 'FFD6DDE7';
const border = { top: { style: 'thin', color: { argb: LINE } }, left: { style: 'thin', color: { argb: LINE } }, bottom: { style: 'thin', color: { argb: LINE } }, right: { style: 'thin', color: { argb: LINE } } };
const font = (o = {}) => ({ name: 'Arial', size: 11, ...o });

// ctx: { project, units[], phases[{n,name}], blds[], items[{code,name,building,phase_n}], mats[{name,unit,phase_n,building,item_code,min_stock,lead_days,stocked,aliases[],note}], blank }
export async function buildMatTemplate(ExcelJS, ctx) {
  const wb = new ExcelJS.Workbook(); wb.creator = 'RESAN On the go'; wb.created = new Date();
  const ws = wb.addWorksheet('الخامات', { views: [{ rightToLeft: true, state: 'frozen', ySplit: 3 }], properties: { defaultRowHeight: 20 } });
  const L = wb.addWorksheet('القوائم', { views: [{ rightToLeft: true, state: 'frozen', ySplit: 1 }] });
  const G = wb.addWorksheet('طريقة الملء', { views: [{ rightToLeft: true }] });
  const nC = MAT_COLS.length;
  ws.columns = MAT_COLS.map(c => ({ key: c.k, width: c.w }));
  // عنوان
  ws.mergeCells(1, 1, 1, nC); const t = ws.getCell(1, 1);
  t.value = `نموذج إدخال خامات المخزن – ${ctx.project}`; t.font = font({ size: 15, bold: true, color: { argb: 'FFFFFFFF' } }); t.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } }; t.alignment = { horizontal: 'center', vertical: 'middle' }; ws.getRow(1).height = 30;
  ws.mergeCells(2, 1, 2, nC); const h2 = ws.getCell(2, 1);
  h2.value = 'سطر لكل خامة · الخانات اللي عليها * لازم تتملى · اختار الوحدة والمرحلة والمبنى والبند من القوائم · وحدة مش موجودة اكتبها وهتتضاف لوحدها';
  h2.font = font({ size: 10, color: { argb: 'FF5B6B7A' } }); h2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LIGHT } }; h2.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; ws.getRow(2).height = 22;
  const hr = ws.getRow(3); MAT_COLS.forEach((c, i) => { const x = hr.getCell(i + 1); x.value = c.h; x.font = font({ bold: true, color: { argb: 'FFFFFFFF' } }); x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2C5282' } }; x.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; x.border = border; }); hr.height = 34;
  // القوائم
  const lists = [['الوحدات', ctx.units], ['المراحل', ctx.phases.map(phaseLabel)], ['المباني', ctx.blds], ['كود البند', ctx.items.map(i => i.code)], ['البند', ctx.items.map(i => i.name)], ['مبنى البند', ctx.items.map(i => i.building || '')], ['مرحلة البند', ctx.items.map(i => i.phase_n || '')]];
  const lcol = [1, 3, 5, 7, 8, 9, 10];
  lists.forEach(([h, arr], j) => { const c = lcol[j], hc = L.getCell(1, c); hc.value = h; hc.font = font({ bold: true, color: { argb: 'FFFFFFFF' } }); hc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } }; hc.alignment = { horizontal: 'center' }; arr.forEach((v, i) => { const x = L.getCell(i + 2, c); x.value = v; x.font = font({ size: 10 }); }); });
  [14, 3, 30, 3, 22, 3, 16, 70, 20, 12].forEach((w, i) => L.getColumn(i + 1).width = w);
  const rng = (c, n) => `'القوائم'!$${String.fromCharCode(64 + c)}$2:$${String.fromCharCode(64 + c)}$${Math.max(2, n + 1)}`;
  // صفوف البيانات
  const first = 4, rows = (ctx.mats || []).map(m => ({ name: m.name, unit: m.unit, phase: m.phase_n ? phaseLabel(ctx.phases.find(p => +p.n === +m.phase_n) || { n: m.phase_n, name: '' }) : null, building: m.building || null, item: m.item_code || null, min: +m.min_stock || 0, lead: m.lead_days ?? 3, stocked: m.stocked === false ? 'لا' : 'نعم', aliases: (m.aliases || []).join('، ') || null, note: m.note || null }));
  const blank = ctx.blank ?? 150, last = first + rows.length + blank - 1;
  rows.forEach((r, i) => ws.getRow(first + i).values = MAT_COLS.map(c => r[c.k] ?? null));
  for (let r = first; r <= last; r++) { const row = ws.getRow(r); row.height = 20;
    for (let c = 1; c <= nC; c++) { const x = row.getCell(c); x.border = border; x.font = font(); x.alignment = { vertical: 'middle', horizontal: c >= 6 && c <= 8 ? 'center' : 'right', wrapText: c === 9 || c === 10 }; if ((r - first) % 2) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ZEBRA } }; }
  }
  const colL = c => String.fromCharCode(64 + c), dv = (c, o) => ws.dataValidations.add(`${colL(c)}${first}:${colL(c)}${last}`, { allowBlank: true, showErrorMessage: true, ...o });
  {
    dv(2, { type: 'list', formulae: [rng(1, ctx.units.length)], errorStyle: 'warning', errorTitle: 'وحدة جديدة؟', error: 'الوحدة دي مش في القائمة – لو صح اضغط Yes وهتتضاف لوحدها وقت الرفع.' });
    dv(3, { type: 'list', formulae: [rng(3, ctx.phases.length)], errorStyle: 'stop', errorTitle: 'المرحلة', error: 'اختار المرحلة من القائمة.' });
    dv(4, { type: 'list', formulae: [rng(5, ctx.blds.length)], errorStyle: 'warning', errorTitle: 'المبنى', error: 'المبنى ده مش في القائمة.' });
    dv(5, { type: 'list', formulae: [rng(7, ctx.items.length)], errorStyle: 'stop', errorTitle: 'كود البند', error: 'اختار كود البند من القائمة (شيت القوائم فيه اسم كل بند).' });
    dv(6, { type: 'decimal', operator: 'greaterThanOrEqual', formulae: [0], errorStyle: 'stop', error: 'اكتب رقم (صفر أو أكتر).' });
    dv(7, { type: 'whole', operator: 'between', formulae: [0, 365], errorStyle: 'stop', error: 'اكتب عدد أيام من 0 لـ 365.' });
    dv(8, { type: 'list', formulae: ['"نعم,لا"'], errorStyle: 'stop', error: 'اختار نعم أو لا.' });
  }
  ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3, column: nC } };
  ws.pageSetup = { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.3, right: 0.3, top: 0.4, bottom: 0.4, header: 0.2, footer: 0.2 }, printTitlesRow: '3:3' };
  // طريقة الملء
  G.getColumn(1).width = 4; G.getColumn(2).width = 95;
  const tips = ['طريقة ملء نموذج الخامات', 'سطر لكل خامة. اسم الخامة والوحدة لازم يتملوا.', 'الوحدة: اختارها من القائمة. لو مش موجودة اكتبها (مثلاً «بكرة») وهتتضاف لقائمة الوحدات وقت الرفع.', 'المرحلة والمبنى والبند: مكان تركيب الخامة. لو اخترت البند لوحده المرحلة والمبنى بيتملوا منه.', 'حد أدنى في المخزن: الكمية اللي لو الرصيد نزل عنها يطلع تنبيه.', 'مدة التوريد: عدد الأيام من الطلب لحد ما الخامة توصل الموقع.', 'بتتخزن؟ «لا» للخامات اللي بتتورد على الشغل مباشرة (زي الخرسانة الجاهزة).', 'أسماء تانية في التقارير: الأسماء اللي الموقع بيكتبها في التقرير اليومي للخامة دي، افصل بينها بـ «،» – علشان التوريدات تتحسب عليها تلقائي.', 'الخامة اللي اسمها موجود في النظام بتتحدث بياناتها ومش بتتكرر.', 'بعد ما تخلص: المخزن ← إدخال الخامات ← رفع ملف إكسل، وهتشوف معاينة قبل الحفظ.'];
  tips.forEach((s, i) => { const c = G.getCell(i + 2, 2); c.value = i ? `${i}. ${s}` : s; c.font = font(i ? { size: 11 } : { size: 14, bold: true, color: { argb: NAVY } }); c.alignment = { wrapText: true, vertical: 'middle' }; G.getRow(i + 2).height = i ? 30 : 28; });
  return wb;
}
