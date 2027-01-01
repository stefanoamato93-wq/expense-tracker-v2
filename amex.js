// AMEX page: are the AMEX Platinum benefits worth the card's cost?
//   Benefits = rows in users/{uid}/amex/benefits (added here)
//            + membership points: INCOME rows on the MEMBERSHIP account in `months` (automatic)
//   Costs    = CreditCardCosts rows on the AMEXPLATINUM account in `months`
//   Net      = benefits - costs. Filters: category (Cash discount / Value Equivalent / ...)
//              and kind (Baseline / Lifestyle); costs never change with the filters.
// Classic script, loaded after the main one: uses its globals STORE, esc, showView, showToast.
(function () {
  const START = '2026-03';            // first month of the Platinum card
  const CARD = 'AMEXPLATINUM', COST_DT = 'CreditCardCosts', POINTS_ACCT = 'MEMBERSHIP';
  const POINTS = { ds: 'Membership points', c: 'Cash discount', k: 'Baseline' };
  const CATS0 = ['Cash discount', 'Value Equivalent'];
  const KINDS = ['Baseline', 'Lifestyle'];

  // First load: the list Stefano gave on 7 Nov 2026. Fixed ids, so seeding twice changes nothing.
  const SEED = `2026	10	1	50	Ticketone Jova	Cash discount	Baseline
2026	8	1	50	Ticketone Pinguini	Cash discount	Baseline
2026	3	1	75	Canavacciuolo	Cash discount	Lifestyle
2026	5	1	140	Punti Bonus post Italo punti missing	Cash discount	Baseline
2026	3	1	10	FreeNow	Cash discount	Lifestyle
2026	4	1	10	FreeNow	Cash discount	Lifestyle
2026	5	1	10	FreeNow	Cash discount	Lifestyle
2026	6	1	10	FreeNow	Cash discount	Lifestyle
2026	3	1	150	Travel Voucher Patagonia	Cash discount	Baseline
2026	3	1	200	Bonus Welcome	Cash discount	Baseline
2026	6	1	100	Auto Sardegna assicurazione	Value Equivalent	Baseline
2026	3	1	15	Lounge	Value Equivalent	Lifestyle
2026	3	1	15	Lounge	Value Equivalent	Lifestyle
2026	3	1	15	Lounge	Value Equivalent	Lifestyle
2026	3	1	15	Lounge	Value Equivalent	Lifestyle
2026	4	1	15	Lounge	Value Equivalent	Lifestyle
2026	4	1	15	Lounge	Value Equivalent	Lifestyle
2026	4	1	15	Lounge	Value Equivalent	Lifestyle
2026	4	1	15	Lounge	Value Equivalent	Lifestyle
2026	4	1	15	Lounge	Value Equivalent	Lifestyle
2026	5	1	15	Lounge	Value Equivalent	Lifestyle
2026	5	1	15	Lounge	Value Equivalent	Lifestyle
2026	5	1	15	Lounge	Value Equivalent	Lifestyle
2026	5	1	10	Lounge	Value Equivalent	Baseline
2026	5	1	10	Lounge	Value Equivalent	Baseline
2026	5	1	10	Lounge	Value Equivalent	Baseline
2026	5	1	10	Lounge	Value Equivalent	Baseline
2026	5	1	10	Lounge	Value Equivalent	Baseline
2026	6	1	10	Lounge	Value Equivalent	Baseline
2026	6	1	10	Lounge	Value Equivalent	Baseline
2026	6	1	10	Lounge	Value Equivalent	Baseline
2026	6	1	10	Lounge	Value Equivalent	Baseline
2026	7	1	10	Lounge	Value Equivalent	Baseline
2026	7	1	10	Lounge	Value Equivalent	Baseline
2026	7	1	10	Lounge	Value Equivalent	Baseline
2026	3	1	8	Fast Track	Value Equivalent	Lifestyle
2026	3	1	8	Fast Track	Value Equivalent	Lifestyle
2026	3	1	8	Fast Track	Value Equivalent	Lifestyle
2026	4	1	8	Fast Track	Value Equivalent	Lifestyle
2026	4	1	8	Fast Track	Value Equivalent	Lifestyle
2026	4	1	8	Fast Track	Value Equivalent	Lifestyle
2026	5	1	8	Fast Track	Value Equivalent	Lifestyle
2026	5	1	8	Fast Track	Value Equivalent	Lifestyle
2026	5	1	8	Fast Track	Value Equivalent	Lifestyle
2026	6	1	8	Fast Track	Value Equivalent	Lifestyle
2026	6	1	8	Fast Track	Value Equivalent	Lifestyle
2026	6	1	8	Fast Track	Value Equivalent	Lifestyle
2026	7	1	8	Fast Track	Value Equivalent	Lifestyle
2026	3	1	90	Assicurazione Patagonia	Value Equivalent	Baseline
2026	3	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	4	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	5	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	6	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	7	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	8	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	3	1	8	Fast Track	Value Equivalent	Lifestyle
2026	8	1	10	FreeNow	Cash discount	Lifestyle
2026	8	1	25	Lounge	Value Equivalent	Lifestyle
2026	8	1	8	Fast Track	Value Equivalent	Lifestyle
2026	8	1	10	Lounge	Value Equivalent	Baseline
2026	8	1	15	Lounge	Value Equivalent	Lifestyle
2026	8	1	10	Lounge	Value Equivalent	Baseline
2026	8	1	15	Lounge	Value Equivalent	Lifestyle
2026	8	1	10	FreeNow	Cash discount	Lifestyle
2026	8	1	10	Lounge	Value Equivalent	Baseline
2026	8	1	15	Lounge	Value Equivalent	Lifestyle
2026	9	1	8	Fast Track	Value Equivalent	Lifestyle
2026	9	1	8	Fast Track	Value Equivalent	Lifestyle
2026	9	1	10	Lounge	Value Equivalent	Baseline
2026	9	1	15	Lounge	Value Equivalent	Lifestyle
2026	9	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	9	1	5	Lounge	Value Equivalent	Baseline
2026	9	1	20	Lounge	Value Equivalent	Lifestyle
2026	9	1	8	Fast Track	Value Equivalent	Lifestyle
2026	9	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	10	1	10	FreeNow	Cash discount	Lifestyle
2026	10	1	25	Lounge	Value Equivalent	Lifestyle
2026	10	1	8	Fast Track	Value Equivalent	Lifestyle
2026	10	1	10	Lounge	Value Equivalent	Baseline
2026	10	1	15	Lounge	Value Equivalent	Lifestyle
2026	10	1	8	Fast Track	Value Equivalent	Lifestyle
2026	10	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	10	1	20	Biglietto Italo	Value Equivalent	Baseline
2026	11	1	20	Biglietto Italo	Value Equivalent	Baseline`;
  const p2 = n => String(n).padStart(2, '0');
  // Fixed values (9 Nov 2026): Lounge Baseline 10, Lounge Lifestyle 25, Fast Track 10.
  // Used for every past row (one-time fix in Firebase, FIX_VER) and every new one.
  // FIX_VER 2 (v2.34, 30 Dec 2026): entries created on 30 Dec 2026 get that date as their day.
  // Older rows with no known day keep the 1st of the month (seed rows already use day 1).
  const FIX_VER = 2;
  const FIX2_DAY = '2026-12-30', FIX2_FROM = new Date(2026, 11, 30).getTime(), FIX2_TO = new Date(2026, 11, 31).getTime();
  function price(ds, k) {
    const n = String(ds || '').trim().toLowerCase();
    if (n === 'lounge') return k === 'Lifestyle' ? 25 : 10;
    if (n === 'fast track') return 10;
    return null;
  }
  function seedRows() {
    const out = {};
    SEED.split('\n').forEach((line, i) => {
      const [y, m, d, v0, ds, c, k] = line.split('\t'), v = price(ds, k) ?? Number(v0);
      out['seed' + p2(i + 1).padStart(3, '0')] = { d: `${y}-${p2(m)}-${p2(d)}`, v, ds, c, k, o: i + 1 };
    });
    return out;
  }

  let BEN = {}, MON = [], started = false, seeding = false, fixing = false;
  const F = { c: new Set(), k: new Set(), m: new Set(), d: new Set() };   // empty = all; several picks allowed (v2.31); m = 'YYYY-MM'; d = benefit items
  const inF = (set, x) => !set.size || set.has(x);
  const fList = set => [...set].join(', ');
  const FORM = { c: 'Value Equivalent', k: 'Baseline' };
  const SHOW = { bl: true, lf: true, co: true };   // chart parts on/off (tap the legend)
  let EDIT = null, showList = false;              // EDIT = id of the entry being edited
  const PEN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
  const $ = id => document.getElementById(id);
  const eur = n => (n < 0 ? '−' : '') + '€' + Math.abs(Math.round(n)).toLocaleString('it-IT');
  const ymOf = d => String(d || '').slice(0, 7);
  // v2.34: entry date with the day, e.g. '30 Dec 26'; no day known -> 1st of the month
  const dayName = (d, ym) => { const s = String(d || ''); const dd = /^\d{4}-\d{2}-\d{2}/.test(s) ? +s.slice(8, 10) : 1; return dd + ' ' + ymName(ym || s.slice(0, 7)); };
  const ymName = ym => { const [y, m] = ym.split('-'); return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+m - 1] + ' ' + y.slice(2); };

  function start() {
    if (started || !STORE || !STORE.watchAmex) return;
    started = true;
    STORE.watchAmex(s => {
      if (!s) { $('amexStatus').textContent = 'Could not load benefits.'; return; }
      BEN = s.rows;
      if (!s.seeded && !s.fromCache && !seeding) {     // first time ever: load the starting list
        seeding = true;
        STORE.putAmex(seedRows(), { seeded: true, fix: FIX_VER }).catch(e => showToast('Seed failed: ' + (e.code || e.message)));
      } else if (s.seeded && !s.fromCache && (s.fix || 0) < FIX_VER && !fixing) {   // one-time: set the fixed values on past rows
        fixing = true;
        const ch = {};
        for (const id in BEN) {
          const r = { ...BEN[id] }; let changed = false;
          const p = price(r.ds, r.k); if (p != null && r.v !== p) { r.v = p; changed = true; }
          if (!/^\d{4}-\d{2}-\d{2}$/.test(r.d || '') && /^\d{4}-\d{2}/.test(r.d || '')) { r.d = r.d.slice(0, 7) + '-01'; changed = true; }
          if ((s.fix || 0) < 2 && r.o >= FIX2_FROM && r.o < FIX2_TO && r.d !== FIX2_DAY) { r.d = FIX2_DAY; changed = true; }
          if (changed) ch[id] = r;
        }
        STORE.putAmex(ch, { fix: FIX_VER })
          .then(() => { if (Object.keys(ch).length) showToast(`Updated ${Object.keys(ch).length} AMEX rows`); })
          .catch(e => { fixing = false; showToast('Update failed: ' + (e.code || e.message)); });
      }
      render();
    });
    STORE.watchMonths('months', START, list => { if (list) { MON = list; render(); } });
  }

  // Benefit rows (manual + automatic points) and cost rows, from START on.
  function allBenefits() {
    const out = [];
    for (const id in BEN) { const r = BEN[id]; if (ymOf(r.d) >= START) out.push({ id, ...r, ym: ymOf(r.d) }); }
    MON.forEach(m => {
      for (const id in m.rows) {
        const t = m.rows[id];
        if (t.a === POINTS_ACCT && t.ty === 'INCOME' && Number(t.v)) out.push({ id, auto: true, d: t.d, ym: m.month, v: Number(t.v), ...POINTS });
      }
    });
    return out;
  }
  function allCosts() {
    const out = [];
    MON.forEach(m => {
      for (const id in m.rows) {
        const t = m.rows[id];
        if (t.a === CARD && t.dt === COST_DT && Number(t.v)) out.push({ ym: m.month, v: -Number(t.v) });
      }
    });
    return out;
  }
  const passM = r => inF(F.m, r.ym);    // month filter: benefits AND costs
  const passD = r => inF(F.d, r.ds);    // item filter (e.g. Membership points)
  const passNoD = r => inF(F.c, r.c) && inF(F.k, r.k) && passM(r);
  const pass = r => passNoD(r) && passD(r);
  function catList() {
    const s = new Set(CATS0.concat(FORM.c));
    Object.values(BEN).forEach(r => r.c && s.add(r.c));
    return [...s];
  }

  function chips(group, list, cur, withAll) {
    const items = (withAll ? [['', 'All']] : []).concat(list.map(x => [x, x]));
    const isOn = v => cur instanceof Set ? (v ? cur.has(v) : !cur.size) : v === cur;
    return items.map(([v, t]) => `<button type="button" class="pk-chip${isOn(v) ? ' on' : ''}" data-g="${group}" data-v="${esc(v)}">${esc(t)}</button>`).join('');
  }

  function render() {
    if (!$('viewAmex')) return;
    const ben = allBenefits(), allC = allCosts();
    const monthList = [...new Set([...ben.map(r => r.ym), ...allC.map(r => r.ym)])].sort().reverse();
    [...F.m].forEach(x => { if (!monthList.includes(x)) F.m.delete(x); });
    // items, biggest total first (all time), for the Item filter chips
    const itTot = new Map();
    ben.forEach(r => itTot.set(r.ds, (itTot.get(r.ds) || 0) + r.v));
    const itemList = [...itTot.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
    [...F.d].forEach(x => { if (!itemList.includes(x)) F.d.delete(x); });
    const costs = allC.filter(passM);
    const shown = ben.filter(pass);
    const B = shown.reduce((s, r) => s + r.v, 0), C = costs.reduce((s, r) => s + r.v, 0), N = B - C;
    $('amexB').textContent = eur(B);
    $('amexC').textContent = eur(C);
    $('amexN').textContent = (N > 0 ? '+' : '') + eur(N);
    $('amexN').className = 'ax-big ' + (N >= 0 ? 'pos' : 'neg');
    $('amexStatus').textContent = (N >= 0 ? 'The card pays for itself' : 'The card costs more than it gives') +
      (F.m.size ? ` · ${[...F.m].sort().map(ymName).join(', ')}` : ` · since ${ymName(START)}`) +
      (F.d.size || F.c.size || F.k.size ? ' · filtered: ' + [F.d, F.c, F.k].map(fList).filter(Boolean).join(', ') : '');
    $('amexFd').innerHTML = chips('fd', itemList, F.d, true);
    $('amexFc').innerHTML = chips('fc', catList(), F.c, true);
    const nf = F.d.size + F.c.size + F.k.size + F.m.size;
    $('amexClear').hidden = !nf;
    $('amexFk').innerHTML = chips('fk', KINDS, F.k, true);
    $('amexFm').innerHTML = [['', 'All']].concat(monthList.map(ym => [ym, ymName(ym)])).map(([v, t]) =>
      `<button type="button" class="pk-chip${(v ? F.m.has(v) : !F.m.size) ? ' on' : ''}" data-g="fm" data-v="${esc(v)}">${esc(t)}</button>`).join('');
    $('amexAc').innerHTML = chips('ac', catList(), FORM.c, false) + '<button type="button" class="pk-chip add" data-g="acnew">+ New</button>';
    $('amexAk').innerHTML = chips('ak', KINDS, FORM.k, false);

    // usual descriptions: tap one to fill the form
    const used = new Map();
    Object.values(BEN).sort((a, b) => (a.o || 0) - (b.o || 0)).forEach(r => {
      const u = used.get(r.ds) || { n: 0, r }; u.n++; u.r = r; used.set(r.ds, u);
    });
    $('amexUsual').innerHTML = [...used.values()].sort((a, b) => b.n - a.n).slice(0, 8)
      .map(u => `<button type="button" class="pk-chip" data-g="use" data-v="${esc(u.r.ds)}">${esc(u.r.ds)} ${u.r.v}</button>`).join('');

    // by benefit: every item under the other filters; tap a row to filter the page on it, tap again to clear
    const by = new Map();
    ben.filter(passNoD).forEach(r => { const x = by.get(r.ds) || { n: 0, v: 0, c: r.c, k: r.k, auto: r.auto }; x.n++; x.v += r.v; by.set(r.ds, x); });
    $('amexBy').innerHTML = [...by.entries()].sort((a, b) => b[1].v - a[1].v).map(([ds, x]) =>
      `<button type="button" class="ax-row ax-pick${F.d.has(ds) ? ' on' : ''}" data-g="fd" data-v="${esc(ds)}"><div><div>${esc(ds)}${x.auto ? ' <span class="ax-tag">auto</span>' : ''}</div>
       <div class="ax-sub">${esc(x.c)} · ${esc(x.k)} · ${x.n}×</div></div><div class="ax-v">${eur(x.v)}</div></button>`).join('')
      || '<p class="ax-sub">Nothing with this filter.</p>';

    // chart (v2.32): follows EVERY filter (item, category, kind, month); Baseline/Lifestyle/Cost also via the legend
    const benC = shown;
    const cm = [...new Set([...benC.map(r => r.ym), ...costs.map(r => r.ym)])].sort();
    const sum = (a, f) => a.filter(f).reduce((s, r) => s + r.v, 0);
    const data = cm.map(ym => ({ ym, bl: sum(benC, r => r.ym === ym && r.k !== 'Lifestyle'),
      lf: sum(benC, r => r.ym === ym && r.k === 'Lifestyle'), co: sum(costs, r => r.ym === ym) }));
    const bv = x => (SHOW.bl ? x.bl : 0) + (SHOW.lf ? x.lf : 0), cv = x => SHOW.co ? x.co : 0;
    const top = Math.max(1, ...data.map(x => Math.max(bv(x), cv(x))));
    const h = n => (n / top * 100).toFixed(1) + '%';
    const totLf = data.reduce((s, x) => s + x.lf, 0), totB = data.reduce((s, x) => s + x.bl + x.lf, 0);
    // label on top of the benefit bar: Lifestyle when shown alone or with Baseline, else Baseline
    const lab = x => bv(x);                    // total of the visible benefit parts
    const key = (g, c, t) => `<button type="button" class="axc-k${SHOW[g] ? '' : ' off'}" data-g="cx" data-v="${g}" style="--c:${c}">${t}</button>`;
    $('amexChart').innerHTML = `<div class="axc">${data.map(x =>
      `<div class="axc-m${F.m.has(x.ym) ? ' on' : ''}"><div class="axc-bars">` +
      (SHOW.bl || SHOW.lf ? `<div class="axc-col" style="height:${h(bv(x))}">${lab(x) ? `<b class="${SHOW.bl && !SHOW.lf ? 'g' : SHOW.lf && !SHOW.bl ? '' : 'w'}">${Math.round(lab(x))}</b>` : ''}${SHOW.bl ? `<i class="bl" style="flex:${x.bl}"></i>` : ''}${SHOW.lf ? `<i class="lf" style="flex:${x.lf}"></i>` : ''}</div>` : '') +
      (SHOW.co ? `<div class="axc-col" style="height:${h(x.co)}">${x.co ? `<b class="r">${Math.round(x.co)}</b>` : ''}<i class="co" style="flex:1"></i></div>` : '') +
      `</div><div class="axc-n">${ymName(x.ym).split(' ')[0]}</div></div>`).join('')}</div>` +
      `<div class="axc-key">${key('bl', 'var(--success)', 'Baseline')}${key('lf', '#ff9f0a', 'Lifestyle')}${key('co', 'var(--danger)', 'Cost')}` +
      `<span>Lifestyle ${eur(totLf)} = ${totB ? Math.round(totLf / totB * 100) : 0}% of benefits</span></div>`;

    // by month
    const months = new Set([...shown.map(r => r.ym), ...costs.map(r => r.ym)]);
    let run = 0;
    const rows = [...months].sort().map(ym => {
      const b = shown.filter(r => r.ym === ym).reduce((s, r) => s + r.v, 0);
      const c = costs.filter(r => r.ym === ym).reduce((s, r) => s + r.v, 0);
      run += b - c;
      return `<tr><td>${ymName(ym)}</td><td>${eur(b)}</td><td>${eur(c)}</td><td class="${b - c >= 0 ? 'pos' : 'neg'}">${eur(b - c)}</td><td class="${run >= 0 ? 'pos' : 'neg'}">${eur(run)}</td></tr>`;
    });
    $('amexMonths').innerHTML = `<table class="ax-tbl"><tr><th>Month</th><th>Benefit</th><th>Cost</th><th>Net</th><th>Total</th></tr>${rows.reverse().join('')}</table>`;

    // entries, newest first
    const list = shown.slice().sort((a, b) => (b.d || '').localeCompare(a.d || '') || ((b.o || 0) - (a.o || 0)));
    $('amexShow').textContent = (showList ? 'Hide entries' : 'Show entries') + ` (${list.length})`;
    $('amexList').innerHTML = !showList ? '' : list.map(r =>
      `<div class="ax-row${r.id === EDIT ? ' editing' : ''}"><div><div>${esc(r.ds)}</div><div class="ax-sub">${dayName(r.d, r.ym)} · ${esc(r.c)} · ${esc(r.k)}</div></div>
       <div class="ax-v">${eur(r.v)}${r.auto ? ' <span class="ax-tag">auto</span>' : ` <button type="button" class="ax-ed" data-g="edit" data-v="${esc(r.id)}" aria-label="Edit">${PEN}</button><button type="button" class="ax-del" data-id="${esc(r.id)}" aria-label="Delete">✕</button>`}</div></div>`).join('');
    $('amexAdd').textContent = EDIT ? 'Save changes' : 'Add';
    $('amexCancel').hidden = !EDIT;
  }

  function startEdit(id) {
    const r = BEN[id]; if (!r) return;
    EDIT = id;
    $('amexDs').value = r.ds || ''; $('amexV').value = r.v; $('amexD').value = r.d || today();
    FORM.c = r.c || FORM.c; FORM.k = r.k || FORM.k;
    render();
    $('amexDs').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function stopEdit() { EDIT = null; $('amexDs').value = ''; $('amexV').value = ''; $('amexD').value = today(); render(); }

  function add() {
    const ds = $('amexDs').value.trim();
    // v2.35: the value you type always wins; the fixed Lounge / Fast Track price only fills an empty box
    const typed = Number(String($('amexV').value).replace(',', '.'));
    const v = typed > 0 ? typed : (price(ds, FORM.k) ?? typed);
    const d = $('amexD').value;
    if (!ds) { showToast('Add a description'); return; }
    if (!(v > 0)) { showToast('Add a value'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { showToast('Pick a date'); return; }
    if (EDIT && BEN[EDIT]) {                 // edit: same id, keep its order
      const id = EDIT, o = BEN[EDIT].o || Date.now();
      STORE.putAmex({ [id]: { d, v, ds, c: FORM.c, k: FORM.k, o } }).catch(e => showToast('Save failed: ' + (e.code || e.message)));
      showToast('Saved ' + ds + ' ' + eur(v));
      stopEdit();
      return;
    }
    const id = 'a' + (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, '') : Date.now().toString(36) + Math.random().toString(36).slice(2));
    STORE.putAmex({ [id]: { d, v, ds, c: FORM.c, k: FORM.k, o: Date.now() } }).catch(e => showToast('Save failed: ' + (e.code || e.message)));
    $('amexDs').value = ''; $('amexV').value = '';
    showToast('Added ' + ds + ' ' + eur(v));
  }

  function today() { const n = new Date(); return `${n.getFullYear()}-${p2(n.getMonth() + 1)}-${p2(n.getDate())}`; }

  document.addEventListener('DOMContentLoaded', () => {
    $('amexD').value = today();
    $('btnAmex').addEventListener('click', () => { showView('viewAmex'); start(); render(); });
    $('amexAdd').addEventListener('click', add);
    $('amexCancel').addEventListener('click', stopEdit);
    $('amexGoAdd').addEventListener('click', () => { $('amexForm').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('amexDs').focus({ preventScroll: true }); });
    $('amexShow').addEventListener('click', () => { showList = !showList; render(); });
    $('viewAmex').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const g = b.dataset.g, v = b.dataset.v;
      if (b.classList.contains('ax-del')) {
        const r = BEN[b.dataset.id];
        if (r && confirm(`Delete ${r.ds} ${eur(r.v)}?`)) {
          if (EDIT === b.dataset.id) stopEdit();
          STORE.delAmex([b.dataset.id]).catch(err => showToast('Delete failed: ' + (err.code || err.message)));
        }
        return;
      }
      if (g === 'edit') { startEdit(v); return; }
      if (g === 'cx') {                       // chart legend: show/hide one part, never all off
        SHOW[v] = !SHOW[v];
        if (!SHOW.bl && !SHOW.lf && !SHOW.co) SHOW[v] = true;
        render(); return;
      }
      if (g === 'clear') { [F.c, F.k, F.m, F.d].forEach(x => x.clear()); render(); return; }
      const fs = { fd: F.d, fc: F.c, fk: F.k, fm: F.m }[g];
      if (fs) { if (!v) fs.clear(); else if (fs.has(v)) fs.delete(v); else fs.add(v); }   // All clears; a chip toggles
      else if (g === 'ac') FORM.c = v; else if (g === 'ak') FORM.k = v;
      else if (g === 'acnew') { const n = (prompt('New category') || '').trim(); if (n) FORM.c = n; else return; }
      else if (g === 'use') {
        const r = Object.values(BEN).filter(x => x.ds === v).sort((a, b) => (b.o || 0) - (a.o || 0))[0];
        if (r) { $('amexDs').value = r.ds; $('amexV').value = r.v; FORM.c = r.c; FORM.k = r.k; }
      } else return;
      render();
    });
  });
})();
