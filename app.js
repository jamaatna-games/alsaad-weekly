// آل سعد الأسبوعي — نسخة مستقلة على Firebase
const FB = '10.12.2';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = { home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', schedule: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', meeting: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6', memories: 'M4 6h16v13H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01', contests: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6', admin: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', swap: 'M7 7h12l-3-3M17 17H5l3 3', plus: 'M12 5v14M5 12h14', cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', video: 'M3 7h12v10H3zM15 11l6-3v8l-6-3', edit: 'M4 20h4L19 9l-4-4L4 16z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', copy: 'M8 8h11v12H8zM5 16V4h11', r: 'M9 6l6 6-6 6', l: 'M15 6l-6 6 6 6', x: 'M6 6l12 12M18 6L6 18', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', check: 'M5 12l5 5 9-10', bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0', share: 'M12 3v12M7 8l5-5 5 5M5 14v6h14v-6' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const TABS = [['home', 'الرئيسية'], ['schedule', 'الجدول'], ['meeting', 'الاجتماع'], ['memories', 'الذكريات'], ['contests', 'المسابقات'], ['admin', 'المشرف']];

const S = { phase: 'loading', err: '', uid: null, setup: null, myLink: undefined, members: {}, cfg: null, meetings: {}, memories: {}, contests: {}, ann: {}, sreq: {}, sans: {}, apol: {}, rate: {}, arev: {}, ideas: {}, rmonth: null, compl: {}, complIn: {}, fbcfg: {}, ftab: 'ideas', links: {}, codes: {}, sel: null, year: null, ctab: 'open', atab: 'members', pending: null, subsOn: false };
let B = null, C = {};

/* ---------- التواريخ ---------- */
const UTC = { timeZone: 'UTC' };
const fG = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { ...UTC, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fS = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { ...UTC, day: 'numeric', month: 'short' });
const fDay = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { ...UTC, day: 'numeric' });
const fMon = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { ...UTC, month: 'long' });
const fH = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { ...UTC, day: 'numeric', month: 'long', year: 'numeric' });
const D = s => new Date(s + 'T12:00:00Z');
const ymd = d => d.toISOString().slice(0, 10);
const add = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return ymd(d); };
const today = () => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); };
const nextSat = (f = today()) => { const d = D(f); d.setUTCDate(d.getUTCDate() + (6 - d.getUTCDay() + 7) % 7); return ymd(d); };
const lastSat = () => { const d = D(today()); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 1) % 7); return ymd(d); };
const daysTo = s => Math.round((D(s) - D(today())) / 864e5);
const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const gen = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (const x of crypto.getRandomValues(new Uint32Array(6))) s += a[x % a.length]; return s; };

/* ---------- الأعضاء ---------- */
const mname = id => S.members[id]?.name || '—';
const slot = x => Array.isArray(x) ? x : String(x).split('+').filter(Boolean);
const pack = r => (r || []).map(x => slot(x).join('+')).filter(Boolean);
const names = a => (a && a.length) ? a.map(mname).join(' و') : '—';
const initial = id => (mname(id).replace(/^(أبو|أم)\s+/, '') || '؟').charAt(0);
const MEM = () => Object.entries(S.members).map(([id, m]) => ({ id, ...m })).sort((a, b) => (a.order || 0) - (b.order || 0));

function toast(t, err) { const e = $('#toast'); e.textContent = t; e.className = err ? 'on err' : 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => e.className = '', 2800); }
async function W(fn, ok) {
  try { await fn(); if (ok) toast(ok); return true; }
  catch (e) { console.error(e); const c = String(e && e.code || ''); toast(c.includes('permission') ? 'ليست لديك صلاحية لهذا الإجراء' : c.includes('quota') || c.includes('resource') ? 'امتلأت مساحة التخزين المجانية' : 'تعذّر الحفظ، تحقق من الاتصال وحاول مرة أخرى', 1); return false; }
}

/* ---------- المنطق ---------- */
function allReqs() {
  const res = [];
  for (const [u, doc] of Object.entries(S.sreq)) for (const [id, r] of Object.entries(doc.reqs || {})) {
    if (!doc.member || doc.member !== r.from) continue;
    const tgt = r.toSlot && r.toSlot.length ? r.toSlot : [r.to];
    let a = null;
    for (const sd of Object.values(S.sans)) { if (tgt.includes(sd.member) && sd.ans && sd.ans[id] && (!a || sd.ans[id].at > a.at)) a = { ...sd.ans[id], by: sd.member }; }
    res.push({ ...r, toSlot: tgt, id, uid: u, status: r.cancelled ? 'cancelled' : a ? a.v : 'pending', ansAt: a ? a.at || 0 : 0, ansBy: a ? a.by : null });
  }
  return res.sort((x, y) => (y.at || 0) - (x.at || 0));
}
function schedule(reqs) {
  const cfg = S.cfg || {}; const start = nextSat(cfg.startDate || today());
  const endY = Math.max(new Date().getFullYear() + 1, Number(start.slice(0, 4)));
  const rot = (cfg.rotation || []).map(x => slot(x).filter(id => S.members[id] && S.members[id].active !== false)).filter(a => a.length);
  const ex = cfg.exceptions || {}, man = cfg.manual || {}, out = {}, list = []; let i = 0;
  for (let k = start; k <= endY + '-12-31'; k = add(k, 7)) {
    if (ex[k]) out[k] = { date: k, skip: true, reason: ex[k], members: [] };
    else { const r = rot.length ? rot[i % rot.length] : []; i++; const ms = man[k] && S.members[man[k]] ? [man[k]] : r; out[k] = { date: k, members: ms, member: ms[0] || null, manual: !!man[k] }; }
    list.push(out[k]);
  }
  for (const s of reqs.filter(r => r.status === 'accept').sort((a, b) => a.ansAt - b.ansAt)) {
    const a = out[s.dateA], b = out[s.dateB];
    if (a && b && !a.skip && !b.skip && a.members.includes(s.from) && b.members.some(m => s.toSlot.includes(m))) { const t = a.members; a.members = b.members; b.members = t; a.member = a.members[0]; b.member = b.members[0]; a.swapped = b.swapped = true; }
  }
  return { out, list };
}
function ctx() {
  const reqs = allReqs(); const sch = schedule(reqs);
  const me = S.myLink && S.members[S.myLink.member] ? S.myLink.member : null;
  const admin = !!(me && S.members[me].role === 'admin');
  const inc = reqs.filter(r => me && r.toSlot.includes(me) && r.status === 'pending' && r.dateA >= today());
  const myDuty = new Set(sch.list.filter(w => w.date >= today() && !w.skip && me && w.members.includes(me)).map(w => w.date));
  const apIn = Object.entries(S.apol).filter(([, a]) => myDuty.has(a.date) && a.member !== me).map(([id, a]) => ({ id, ...a }));
  const apPend = admin ? Object.entries(S.apol).filter(([id, a]) => a.date >= today() && !revOf(id, a)).map(([id, a]) => ({ id, ...a })) : [];
  C = { reqs, sch, me, admin, inc, apIn, apPend };
}
const mine_ = w => !!C.me && !!w.members && w.members.includes(C.me);
const respOf = d => C.sch.out[d] && !C.sch.out[d].skip ? C.sch.out[d].members : [];
const canManageMeeting = d => C.admin || (!!C.me && respOf(d).includes(C.me));
const canManageContest = c => C.admin || (!!C.me && (respOf(c.date).includes(C.me) || c.by === C.me));

/* ---------- العرض ---------- */
function render() {
  const app = $('#app');
  const hideNav = () => { $('#tabs').innerHTML = ''; $('#fab').innerHTML = ''; $('#bell').style.display = 'none'; const fb = $('#fbBtn'); if (fb) fb.style.display = 'none'; };
  if (S.phase === 'error') { hideNav(); app.innerHTML = `<div class="center"><h2>تعذّر الاتصال</h2><p class="mute">${esc(S.err)}</p><button class="btn p" onclick="location.reload()">إعادة المحاولة</button></div>`; return; }
  if (S.phase !== 'ready') { hideNav(); app.innerHTML = `<div class="center mute">${S.slow ? 'الاتصال بطيء… ما زلنا نحاول' : 'جارٍ التحميل…'}</div>`; return; }
  if (!S.setup) { hideNav(); app.innerHTML = vSetup(); return; }
  ctx();
  if (!C.me) { hideNav(); app.innerHTML = vJoin(); return; }
  let r = location.hash.slice(1) || 'home';
  if (r === 'admin' && !C.admin) r = 'home';
  const V = { home: vHome, schedule: vSchedule, meeting: vMeeting, memories: vMemories, contests: vContests, alerts: vAlerts, admin: vAdmin, feedback: vFeedback }[r] || vHome;
  app.innerHTML = V();
  hydrateThumbs();
  $('#bell').style.display = '';
  if (!$('#fbBtn')) $('#bell').insertAdjacentHTML('beforebegin', '<a class="iconbtn" href="#feedback" id="fbBtn" aria-label="الاقتراحات والشكاوي" style="font-size:21px;text-decoration:none"></a>');
  const fbb = $('#fbBtn'); fbb.style.display = ''; const nfc = (C.admin ? openCompl().length : 0) + openIn().length; fbb.innerHTML = '💬' + (nfc ? `<span class="badge">${nfc}</span>` : '');
  const nb = C.inc.length + new Set([...C.apIn.map(a => a.id), ...C.apPend.map(a => a.id)]).size; $('#bell').innerHTML = ic('bell') + (nb ? `<span class="badge">${nb}</span>` : '');
  $('#fab').innerHTML = r !== 'admin' ? `<label class="fab" aria-label="التقط صورة">${ic('cam')}<input type="file" accept="image/*" capture="environment" data-pick hidden></label>` : '';
  $('#tabs').innerHTML = TABS.filter(t => t[0] !== 'admin' || C.admin).map(([k, n]) => `<a href="#${k}" class="${k === r ? 'on' : ''}">${ic(k)}<span>${n}</span></a>`).join('');
}
const logo = (bg, fg) => `<svg viewBox="0 0 40 40" width="72" height="72" aria-hidden="true"><rect width="40" height="40" rx="11" fill="${bg}"/><g fill="${fg}"><rect x="11" y="11" width="18" height="18" rx="2"/><rect x="11" y="11" width="18" height="18" rx="2" transform="rotate(45 20 20)"/></g><circle cx="20" cy="20" r="4.5" fill="${bg}"/></svg>`;

function vSetup() {
  return `<div style="max-width:480px;margin:auto"><div class="center" style="padding-bottom:0">${logo('#0f1e3d', '#c9a24a')}<h2>إعداد التطبيق لأول مرة</h2>
  <p class="mute">هذه الخطوة تظهر مرة واحدة فقط. من يكملها يصبح مشرف التطبيق.</p></div>
  <form data-form="setup" class="card"><label for="sn">أفراد العائلة بترتيب الجدول — كل دور في سطر، ولشخصين في دور واحد اكتب + بينهما</label>
  <textarea id="sn" name="names" rows="7" required>عبد الرحمن
إبراهيم
أبوي + أمي
أسماء
عبد الملك
أبو زيد</textarea>
  <label for="sme">من أنت؟ (الاسم كما كتبته أعلاه)</label><input id="sme" name="me" value="عبد الرحمن" required>
  <label for="ssd">أول سبت في الجدول</label><input id="ssd" name="start" type="date" value="${nextSat()}" required>
  <button class="btn p" style="width:100%;margin-top:16px">ابدأ</button></form></div>`;
}
function vJoin() {
  return `<div class="center" style="max-width:420px;margin:auto">${logo('#0f1e3d', '#c9a24a')}
  <h2>أهلاً بك في آل سعد الأسبوعي</h2><p class="mute">اكتب الكود اللي وصلك من المشرف.</p>
  <form data-form="join" style="text-align:start"><label for="jc">الكود</label><input id="jc" name="code" dir="ltr" autocomplete="off" autocapitalize="characters" required maxlength="12" style="text-align:center;letter-spacing:4px;font-weight:700;font-size:22px">
  <button class="btn p" style="width:100%;margin-top:14px">دخول</button></form></div>`;
}
function hero(d) {
  const w = C.sch.out[d] || { members: [] }; const m = S.meetings[d] || null; const dd = daysTo(d);
  return `<section class="hero"><div class="count"><b>${esc(dd === 0 ? 'اليوم' : dd === 1 ? 'غداً' : dd)}</b><span>${dd > 1 ? 'يوماً' : ''}</span></div>
  <div class="k">${w.skip ? 'لا يوجد اجتماع هذا السبت' : 'مسؤول اجتماع هذا السبت'}</div>
  <div class="who">${w.skip ? esc(w.reason || 'إجازة') : esc(names(w.members))}</div>
  <div class="when">${esc(fG.format(D(d)))}</div><div class="hij">${esc(fH.format(D(d)))}</div>
  ${m ? `<div class="chips">${m.place ? `<span class="chip">📍 ${esc(m.place)}</span>` : ''}${m.lunch ? `<span class="chip">الغداء: ${esc(m.lunch)}</span>` : ''}${m.speech ? `<span class="chip">الكلمة: ${esc(m.speech)}</span>` : ''}</div>` : ''}
  <div class="row" style="margin-top:16px"><a class="btn g s" href="#meeting" data-act="meet" data-date="${d}">تفاصيل الاجتماع</a></div>${canRemind(d) ? `<div class="row" style="margin-top:10px">${waBtns(d)}</div>` : ''}</section>`;
}
function vHome() {
  const ns = nextSat(); let h = '';
  for (const a of Object.values(S.ann).filter(a => a.pinned).sort((a, b) => b.at - a.at)) h += `<div class="banner"><b>تنبيه:</b> ${esc(a.text)}</div>`;
  if (!isStandalone()) h += `<div class="banner row"><span class="grow">ثبّت التطبيق على شاشتك الرئيسية ليفتح مثل أي تطبيق.</span><button class="btn s" data-act="install">${ic('share')}كيف؟</button></div>`;
  h += hero(ns);
  if (C.inc.length) h += `<a class="card row" href="#alerts" style="text-decoration:none;border-color:var(--gold)">${ic('swap')}<b class="grow">لديك ${C.inc.length === 1 ? 'طلب تبديل جديد' : C.inc.length + ' طلبات تبديل'}</b>${ic('l')}</a>`;
  if (C.apIn.length) h += `<a class="card row" href="#alerts" style="text-decoration:none;border-color:var(--gold)">✋<b class="grow">${C.apIn.length === 1 ? 'اعتذار واحد' : C.apIn.length + ' اعتذارات'} عن اجتماعك</b>${ic('l')}</a>`;
  const oc = [...(C.admin ? openCompl() : []), ...openIn()]; if (oc.length) h += `<a class="card row" href="#feedback" data-act="ftab" data-t="compl" style="text-decoration:none;color:inherit;border-color:var(--gold)">📮<b class="grow">${oc.length === 1 ? 'شكوى تنتظر ردك' : oc.length + ' شكاوي تنتظر ردك'}</b>${ic('l')}</a>`;
  const rp = complList().filter(c => c.u === S.uid && c.reply && Date.now() - (c.replyAt || 0) < 7 * 864e5); if (rp.length) h += `<a class="card row" href="#feedback" data-act="ftab" data-t="compl" style="text-decoration:none;color:inherit;border-color:var(--gold)">📮<b class="grow">رد المشرف على شكواك</b>${ic('l')}</a>`;
  const myNext = C.sch.list.find(w => w.date >= today() && !w.skip && mine_(w));
  if (myNext && daysTo(myNext.date) <= 14) h += prepBox(myNext.date, true);
  else if (C.admin && C.sch.out[ns] && !C.sch.out[ns].skip) { const pi = prepItems(ns); const k = pi.filter(x => x[1]).length; h += `<a class="card row" href="#meeting" data-act="meet" data-date="${ns}" style="text-decoration:none;color:inherit">📋<b class="grow">جاهزية اجتماع السبت: ${k} من ${pi.length}</b>${k === pi.length ? '<span class="chip ok">جاهز</span>' : `<span class="chip">ناقص: ${esc(pi.filter(x => !x[1]).map(x => x[0]).join('، '))}</span>`}</a>`; }
  const myA = myApol(ns); const myR = myA && revOf(ns + '_' + S.uid, myA);
  if (myR) h += myR.v === 'accept' ? `<div class="banner">✅ قبل المشرف اعتذارك عن اجتماع السبت.</div>` : `<div class="banner" style="border-color:var(--bad)">❌ رفض المشرف اعتذارك عن اجتماع السبت${myR.note ? ': ' + esc(myR.note) : ''}. نتمنى نشوفك 🌟</div>`;
  if (C.apPend.length) h += `<a class="card row" href="#alerts" style="text-decoration:none;border-color:var(--gold)">✋<b class="grow">${C.apPend.length === 1 ? 'اعتذار ينتظر ردك' : C.apPend.length + ' اعتذارات تنتظر ردك'}</b>${ic('l')}</a>`;
  const ls = lastSat(), lw = C.sch.out[ls];
  if (lw && !lw.skip && !myRate(ls) && daysTo(ls) > -7) h += `<button class="card row" style="width:100%;text-align:start;border-color:var(--gold);cursor:pointer;font:inherit;color:inherit" data-act="rate" data-date="${ls}">⭐<b class="grow">قيّم اجتماع ${esc(fS.format(D(ls)))}</b>${ic('l')}</button>`;
  const mine = C.sch.list.find(w => w.date >= today() && !w.skip && mine_(w));
  h += `<div class="card"><div class="row"><div class="av">${esc(initial(C.me))}</div><div class="grow"><b>أهلاً ${esc(mname(C.me))}</b>${S.members[C.me] && S.members[C.me].role === 'assistant' ? ' <span class="chip">مشرف مساعد</span>' : ''}<div class="mute">${mine ? (mine.date === ns ? 'أنت مسؤول اجتماع هذا السبت' : 'دورك القادم: ' + esc(fG.format(D(mine.date))) + ' (' + daysTo(mine.date) + ' يوماً)') : 'لا يوجد لك دور قادم في الجدول'}</div></div>
  ${mine ? `<button class="btn s" data-act="reqSwap" data-date="${mine.date}">${ic('swap')}طلب تبديل</button>` : ''}</div></div>`;
  h += `<div class="row" style="gap:8px"><button class="btn s" data-act="ics" data-k="weekly">📅 تذكير أسبوعي في تقويمك</button>${mine ? `<button class="btn s" data-act="ics" data-k="mine">📅 أدواري في التقويم</button>` : ''}</div>`;
  h += `<h2>الأسابيع القادمة</h2><ul class="sched">${C.sch.list.filter(w => w.date > ns).slice(0, 4).map(li).join('')}</ul><div style="margin-top:10px"><a class="btn s" href="#schedule">الجدول السنوي كاملاً</a></div>`;
  const ann = Object.values(S.ann).filter(a => !a.pinned).sort((a, b) => b.at - a.at).slice(0, 3);
  if (ann.length) h += `<h2>آخر الإعلانات</h2>` + ann.map(a => `<div class="card"><div>${esc(a.text)}</div><div class="mute">${esc(fG.format(new Date(a.at)))}</div></div>`).join('');
  h += `<a class="card row" href="#feedback" style="text-decoration:none;color:inherit">💬<b class="grow">عندك اقتراح أو شكوى؟</b>${ic('l')}</a>`;
  return h;
}
function li(w) {
  const ns = nextSat(); const me = mine_(w); const past = w.date < today();
  const b = []; if (w.date === ns) b.push('<span class="chip">السبت القادم</span>'); if (w.skip) b.push('<span class="chip n">مستثنى</span>'); if (w.swapped) b.push('<span class="chip ok">تم التبديل</span>'); if (w.manual) b.push('<span class="chip n">تعديل المشرف</span>'); if (me) b.push('<span class="chip me">دورك</span>');
  const acts = []; if (me && !past && !w.skip) acts.push(`<button class="btn s" data-act="reqSwap" data-date="${w.date}">${ic('swap')}تبديل</button>`); if (!me && !past && !w.skip && C.me && w.date === ns) acts.push(myApol(w.date) ? `<span class="chip n">اعتذرت</span>` : `<button class="btn s" data-act="apologize" data-date="${w.date}">✋ اعتذار</button>`);
  const nAp = apolOf(w.date).length; if (nAp && (me || C.admin)) b.push(`<span class="chip bad">${nAp} اعتذار</span>`);
  if (!past && !w.skip && (me || C.admin) && daysTo(w.date) <= 28) { const pi = prepItems(w.date), k = pi.filter(x => x[1]).length; b.push(`<span class="chip ${k === pi.length ? 'ok' : 'n'}">📋 ${k}/${pi.length}</span>`); }
  const rs = rateStats(w.date); if (rs.n && !w.skip) b.push(`<span class="chip">⭐ ${rs.avg}</span>`);
  if (C.admin) acts.push(`<button class="btn s" data-act="editWeek" data-date="${w.date}" aria-label="تعديل الأسبوع">${ic('edit')}</button>`);
  return `<li class="${past ? 'past' : ''} ${w.date === ns ? 'next' : ''}" data-act="meet" data-date="${w.date}">
  <div class="d">${esc(fDay.format(D(w.date)))}<small>${esc(fMon.format(D(w.date)))}</small></div>
  <div><div class="n">${w.skip ? esc(w.reason || 'لا يوجد اجتماع') : esc(names(w.members))}</div><div class="h">${esc(fH.format(D(w.date)))}</div><div class="row" style="gap:6px;margin-top:4px">${b.join('')}</div></div>
  <div class="acts row">${acts.join('')}</div></li>`;
}
function vSchedule() {
  const years = [...new Set(C.sch.list.map(w => w.date.slice(0, 4)))]; const y = S.year && years.includes(S.year) ? S.year : (years.includes(String(new Date().getFullYear())) ? String(new Date().getFullYear()) : years[0]);
  const rows = C.sch.list.filter(w => w.date.startsWith(y)); const mine = rows.filter(mine_).length;
  return `<h2>جدول المسؤوليات</h2><p class="mute">كل سبت مسؤول واحد عن الاجتماع كاملاً. اضغط على أي أسبوع لعرض تفاصيله. لديك ${mine} أسابيع في ${esc(y)}.</p>
  <div class="seg">${years.map(x => `<button data-act="year" data-y="${x}" class="${x === y ? 'on' : ''}">${x}</button>`).join('')}</div>
  <ul class="sched">${rows.map(li).join('') || '<div class="empty">لا توجد أسابيع</div>'}</ul>`;
}
function vMeeting() {
  const d = S.sel || nextSat(); const w = C.sch.out[d] || { date: d, members: [] }; const m = S.meetings[d] || {};
  const cs = Object.entries(S.contests).filter(([, c]) => c.date === d && c.teamA);
  return `<div class="row" style="margin-top:6px"><button class="iconbtn" data-act="mshift" data-n="-7" aria-label="الأسبوع السابق">${ic('r')}</button>
  <div class="grow" style="text-align:center"><h2 style="margin:0">${esc(fG.format(D(d)))}</h2><div class="mute">${esc(fH.format(D(d)))}</div></div>
  <button class="iconbtn" data-act="mshift" data-n="7" aria-label="الأسبوع التالي">${ic('l')}</button></div>
  ${w.skip ? `<div class="empty" style="margin-top:14px">لا يوجد اجتماع هذا الأسبوع — ${esc(w.reason || '')}</div>` : `
  <div class="card row"><div class="av">${esc(initial(w.member))}</div><div class="grow"><div class="mute">المسؤول عن الاجتماع</div><b style="font-size:19px">${esc(names(w.members))}</b></div>
  ${canManageMeeting(d) ? `<button class="btn p s" data-act="editMeet" data-date="${d}">${ic('edit')}تعديل التفاصيل</button>` : ''}</div>
  ${canRemind(d) && d >= today() ? `<div class="wa-row">${waBtns(d, 1)}</div>` : ''}
  <div class="kv"><div><span>مكان الاجتماع</span>${esc(m.place || 'لم يُحدد بعد')}</div><div><span>الغداء</span>${esc(m.lunch || 'لم يُحدد بعد')}</div>
  <div><span>المسابقة</span>${esc(m.quiz || (cs.length ? 'مسابقة ألغاز' : 'لم تُحدد بعد'))}</div><div><span>موضوع الكلمة</span>${esc(m.speech || 'لم يُحدد بعد')}${canManageMeeting(d) ? `<button class="btn s g" style="margin-top:8px;width:100%" data-act="suggest" data-date="${d}">💡 تبي اقتراح منّا؟</button>` : ''}</div></div>
  ${d >= today() && canManageMeeting(d) ? prepBox(d) : ''}
  ${apolBlock(d, w)}
  ${rateBlock(d, w)}
  ${d >= today() ? ideasBlock(d) : ''}
  <h2>ملاحظات وإعلانات</h2><div class="card" style="white-space:pre-wrap">${esc(m.notes || DEFAULT_NOTE)}</div>
  ${cs.length ? `<h2>مسابقة هذا الاجتماع</h2>` + cs.map(([id, c]) => contestCard(id, c)).join('') : ''}`}`;
}
const apolOf = d => Object.entries(S.apol).filter(([, a]) => a.date === d).map(([id, a]) => ({ id, ...a }));
const myApol = d => S.apol[d + '_' + S.uid];
function apolBlock(d, w) {
  if (d < today()) { const l = apolOf(d); return l.length && (canManageMeeting(d)) ? `<h2>الاعتذارات</h2>${l.map(apolCard).join('')}` : ''; }
  const mineA = myApol(d); const isResp = mine_(w); let h = '';
  if (!isResp) h += mineA ? `<div class="banner row"><span class="grow">✋ اعتذرت عن هذا الاجتماع: ${esc(mineA.reason)}</span>${apStatus(d + '_' + S.uid, mineA)}<button class="btn s" data-act="unapologize" data-date="${d}">إلغاء الاعتذار</button></div>`
    : d === nextSat() ? `<button class="btn" style="width:100%;margin-top:12px" data-act="apologize" data-date="${d}">✋ أعتذر عن حضور هذا الاجتماع</button>` : `<p class="mute" style="margin-top:12px">✋ الاعتذار متاح للاجتماع القادم فقط، ويفتح لهذا الاجتماع في أسبوعه.</p>`;
  if (canManageMeeting(d)) { const l = apolOf(d); h += `<h2>الاعتذارات (${l.length})</h2>` + (l.length ? l.map(apolCard).join('') : '<div class="empty">لا توجد اعتذارات</div>'); }
  return h;
}
function ideaCard(id, x) { return `<div class="note"><div class="row"><span class="chip n">${esc(x.cat)}</span><span class="grow">${esc(x.text)}</span>${x.done ? '<span class="chip ok">تم</span>' : ''}</div><div class="row" style="margin-top:6px"><span class="mute grow">— ${esc(mname(x.member))}</span>${C.admin && !x.done ? `<button class="btn s g" data-act="ideaDone" data-id="${esc(id)}">${ic('check')}تم</button>` : ''}${C.admin || x.uid === S.uid ? `<button class="btn s d" data-act="ideaDel" data-id="${esc(id)}" aria-label="حذف">${ic('trash')}</button>` : ''}</div></div>`; }
const complList = () => { const out = []; for (const [u, doc] of Object.entries(S.compl || {})) for (const [id, it] of Object.entries((doc && doc.items) || {})) out.push({ u, id, member: doc.member, ...it }); return out.sort((a, b) => (a.status === 'closed' ? 1 : 0) - (b.status === 'closed' ? 1 : 0) || (b.at || 0) - (a.at || 0)); };
const openCompl = () => complList().filter(c => c.status !== 'closed' && c.u !== S.uid);
const inList = () => { const out = []; for (const [u, doc] of Object.entries(S.complIn || {})) for (const [id, it] of Object.entries((doc && doc.items) || {})) out.push({ u, id, member: doc.member, ...it }); return out.sort((a, b) => (a.status === 'closed' ? 1 : 0) - (b.status === 'closed' ? 1 : 0) || (b.at || 0) - (a.at || 0)); };
const openIn = () => inList().filter(c => c.status !== 'closed');
const complTo = () => S.fbcfg && S.fbcfg.complTo && S.members[S.fbcfg.complTo] ? S.fbcfg.complTo : null;
function complCard(c, admin) {
  return `<div class="card"><div class="row"><b class="grow">${admin ? (c.anon ? '🙈 بدون اسم' : esc(mname(c.member))) : 'شكواك'}</b><span class="chip n">${esc(fS.format(new Date(c.at)))}</span>${c.status === 'closed' ? '<span class="chip ok">تم الرد</span>' : '<span class="chip">بانتظار الرد</span>'}</div><div style="margin-top:8px;white-space:pre-wrap">${esc(c.text)}</div>${c.reply ? `<div class="note"><b>${c.replyBy ? 'رد ' + esc(mname(c.replyBy)) : 'رد المشرف'}:</b> <span style="white-space:pre-wrap">${esc(c.reply)}</span></div>` : ''}${admin ? `<form data-form="complReply" data-u="${esc(c.u)}" data-id="${esc(c.id)}" style="margin-top:8px"><textarea name="reply" maxlength="600" placeholder="اكتب ردك" style="min-height:70px">${esc(c.reply || '')}</textarea><button class="btn p s" style="margin-top:8px">${c.reply ? 'تعديل الرد' : 'إرسال الرد'}</button></form>` : ''}</div>`;
}
function vFeedback() {
  const t = S.ftab || 'ideas'; const oc = (C.admin ? openCompl().length : 0) + openIn().length;
  let h = `<h2>💬 الاقتراحات والشكاوي</h2><div class="seg"><button data-act="ftab" data-t="ideas" class="${t === 'ideas' ? 'on' : ''}">💡 الاقتراحات</button><button data-act="ftab" data-t="compl" class="${t === 'compl' ? 'on' : ''}">📮 الشكاوي${oc ? ' (' + oc + ')' : ''}</button></div>`;
  if (t === 'ideas') {
    const all = Object.entries(S.ideas).filter(([, x]) => x).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)); const open = all.filter(([, x]) => !x.done), done = all.filter(([, x]) => x.done);
    h += `<p class="mute">اقترح أي شيء للاجتماع أو للعائلة أو للتطبيق، والكل يشوف الاقتراحات.</p><button class="btn p" style="width:100%" data-act="newIdea">${ic('plus')}اقتراح جديد</button>`;
    h += open.length ? open.map(([id, x]) => ideaCard(id, x)).join('') : '<div class="empty" style="margin-top:12px">ما فيه اقتراحات مفتوحة</div>';
    if (done.length) h += `<details class="card"><summary style="cursor:pointer;font-weight:700">✅ اقتراحات تم تنفيذها (${done.length})</summary>${done.map(([id, x]) => ideaCard(id, x)).join('')}</details>`;
  } else if (C.admin) {
    const l = complList().filter(c => c.u !== S.uid);
    const mine = complList().filter(c => c.u === S.uid);
    h += `<button class="btn p" style="width:100%;margin-top:6px" data-act="newCompl">${ic('plus')}شكوى جديدة</button><h3 style="margin-top:16px">شكاوي الأعضاء</h3><p class="mute">توصل لك أنت بس، وصاحب الشكوى يشوف ردك.</p>` + (l.length ? l.map(c => complCard(c, true)).join('') : '<div class="empty" style="margin-top:12px">ما فيه شكاوي 👌</div>') + `<h3 style="margin-top:16px">شكاواي</h3><form data-form="complTo" class="row" style="gap:8px"><span class="mute">تروح لـ</span><select name="m" style="width:auto;flex:1">${MEM().filter(m => m.id !== C.me).map(m => `<option value="${esc(m.id)}" ${complTo() === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select><button class="btn s">حفظ</button></form>${complTo() && S.fbcfg.fromUid === S.uid ? `<p class="mute">شكاويك يشوفها ${esc(mname(complTo()))} بس، ويرد عليها.</p>` : '<p class="mute">اختر مين يستقبل شكاويك.</p>'}` + mine.map(c => complCard(c, false)).join('');
  } else {
    const mine = complList().filter(c => c.u === S.uid);
    h += `<p class="mute">الشكوى توصل للمشرف بس، وما يشوفها أحد غيره.</p><button class="btn p" style="width:100%" data-act="newCompl">${ic('plus')}شكوى جديدة</button>` + (mine.length ? mine.map(c => complCard(c, false)).join('') : '<div class="empty" style="margin-top:12px">ما أرسلت أي شكوى</div>');
    const inl = inList(); if (inl.length) h += `<h3 style="margin-top:16px">شكاوي المشرف لك</h3><p class="mute">المشرف اختارك تستقبل شكاويه، وما يشوفها أحد غيرك.</p>` + inl.map(c => complCard(c, true)).join('');
  }
  return h;
}
const prepItems = d => { const m = S.meetings[d] || {}; const hasC = Object.values(S.contests).some(c => c.date === d && c.teamA); return [['المكان', !!m.place], ['الغداء', !!m.lunch], ['المسابقة', !!(m.quiz || hasC)], ['موضوع الكلمة', !!m.speech]]; };
function prepBox(d, home) {
  const pi = prepItems(d), k = pi.filter(x => x[1]).length, full = k === pi.length;
  return `<div class="card" style="border-color:${full ? 'var(--ok)' : 'var(--gold)'}"><div class="row"><b class="grow">📋 ${home ? 'تجهيز اجتماعك ' + esc(fS.format(D(d))) : 'قائمة التجهيز'}</b><span class="chip ${full ? 'ok' : ''}">${k} من ${pi.length}</span></div><div style="margin-top:8px">${pi.map(([n, ok]) => `<div class="row" style="padding:4px 0"><span>${ok ? '✅' : '⬜'}</span><span class="grow" style="${ok ? 'color:var(--mute);text-decoration:line-through' : ''}">${n}</span></div>`).join('')}</div>${canManageMeeting(d) && !full ? `<button class="btn p s" style="margin-top:8px" data-act="editMeet" data-date="${d}">${ic('edit')}أكمل التفاصيل</button>` : ''}</div>`;
}
const IDEA_CAT = ['مكان', 'غداء', 'مسابقة', 'موضوع كلمة', 'التطبيق', 'عام', 'أخرى'];
function ideasBlock(d) {
  const open = Object.entries(S.ideas).filter(([, x]) => x && !x.done).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)); const mg = canManageMeeting(d);
  return `<div class="row" style="margin-top:22px"><h2 class="grow" style="margin:0">💡 اقتراحات الأعضاء</h2><button class="btn s" data-act="newIdea">${ic('plus')}اقتراح</button></div>` + (open.length ? open.map(([id, x]) => `<div class="note"><div class="row"><span class="chip n">${esc(x.cat)}</span><span class="grow">${esc(x.text)}</span></div><div class="row" style="margin-top:6px"><span class="mute grow">— ${esc(mname(x.member))}</span>${mg ? `<button class="btn s g" data-act="ideaDone" data-id="${esc(id)}">${ic('check')}استخدمته</button>` : ''}${C.admin || x.uid === S.uid ? `<button class="btn s d" data-act="ideaDel" data-id="${esc(id)}" aria-label="حذف">${ic('trash')}</button>` : ''}</div></div>`).join('') : '<div class="empty" style="margin-top:10px">ما فيه اقتراحات للحين. عندك فكرة للاجتماع الجاي؟</div>');
}
function speechLog() {
  const l = Object.entries(S.meetings).filter(([d, m]) => m && m.speech && d <= today()).sort((a, b) => b[0].localeCompare(a[0]));
  if (!l.length) return '';
  return `<details class="card"><summary style="cursor:pointer;font-weight:700">🎤 سجل الكلمات (${l.length})</summary><div class="list" style="margin-top:8px">${l.map(([d, m]) => `<div><span class="grow"><b>${esc(m.speech)}</b><br><span class="mute">${esc(fS.format(D(d)))} — ${esc(names(respOf(d)))}</span></span></div>`).join('')}</div></details>`;
}
function icsFile(name, events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'; const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//alsaad//weekly//AR', 'CALSCALE:GREGORIAN'];
  for (const e of events) { L.push('BEGIN:VEVENT', 'UID:' + e.uid + '@alsaad-weekly', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + e.date.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + add(e.date, 1).replace(/-/g, ''), 'SUMMARY:' + e.title); if (e.rrule) L.push('RRULE:' + e.rrule); if (e.desc) L.push('DESCRIPTION:' + e.desc.replace(/\n/g, '\\n')); for (const t of e.alarms) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e.title, 'TRIGGER:' + t, 'END:VALARM'); L.push('END:VEVENT'); }
  L.push('END:VCALENDAR'); const u = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
function vReport() {
  const past = C.sch.list.filter(w => w.date <= today() && !w.skip); const months = [...new Set(past.map(w => w.date.slice(0, 7)))].reverse();
  if (!months.length) return '<div class="empty" style="margin-top:12px">ما فيه اجتماعات سابقة للحين</div>';
  const mo = S.rmonth && months.includes(S.rmonth) ? S.rmonth : months[0]; const fM = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { ...UTC, month: 'long', year: 'numeric' });
  const ws = past.filter(w => w.date.startsWith(mo)); const rows = ws.map(w => ({ w, rs: rateStats(w.date), ap: apolOf(w.date).length }));
  const rated = rows.filter(r => r.rs.n); const all = rated.flatMap(r => rateOf(r.w.date)); const avg = all.length ? (all.reduce((s, r) => s + Number(r.stars), 0) / all.length).toFixed(1) : '';
  const best = rated.slice().sort((a, b) => b.rs.avg - a.rs.avg)[0]; const apBy = {}, swBy = {};
  for (const a of Object.values(S.apol)) if (a.date && a.date.startsWith(mo)) apBy[a.member] = (apBy[a.member] || 0) + 1;
  for (const r of C.reqs) if (r.status === 'accept' && (r.dateA.startsWith(mo) || r.dateB.startsWith(mo))) swBy[r.from] = (swBy[r.from] || 0) + 1;
  return `<div class="seg" style="margin-top:12px">${months.map(m => `<button data-act="rmonth" data-m="${m}" class="${m === mo ? 'on' : ''}">${esc(fM.format(D(m + '-15')))}</button>`).join('')}</div>
  <div class="kv" style="margin-top:12px"><div><span>عدد الاجتماعات</span><b style="font-size:22px">${ws.length}</b></div><div><span>متوسط التقييم</span><b style="font-size:22px">${avg ? '⭐ ' + avg : '—'}</b></div><div><span>أعلى جلسة تقييماً</span>${best ? esc(fS.format(D(best.w.date))) + ' — ' + esc(names(best.w.members)) + ' (⭐ ' + best.rs.avg + ')' : '—'}</div><div><span>عدد الاعتذارات</span><b style="font-size:22px">${rows.reduce((s, r) => s + r.ap, 0)}</b></div></div>
  <h3 style="margin-top:16px">الجلسات</h3><div class="list">${rows.map(r => `<div><span class="grow"><b>${esc(fS.format(D(r.w.date)))}</b> — ${esc(names(r.w.members))}</span>${r.rs.n ? `<span class="chip">⭐ ${r.rs.avg} (${r.rs.n})</span>` : '<span class="chip n">بدون تقييم</span>'}${r.ap ? `<span class="chip bad">${r.ap} اعتذار</span>` : ''}</div>`).join('')}</div>
  <h3 style="margin-top:16px">الأعضاء</h3><div class="list">${MEM().map(m => `<div><span class="grow">${esc(m.name)}</span><span class="chip ${apBy[m.id] ? 'bad' : 'n'}">${apBy[m.id] || 0} اعتذار</span><span class="chip n">${swBy[m.id] || 0} تبديل</span></div>`).join('')}</div>`;
}
const revOf = (id, a) => { const r = S.arev[id]; return r && a && r.apAt === (a.at || 0) ? r : null; };
const apStatus = (id, a) => { const r = revOf(id, a); return r ? (r.v === 'accept' ? '<span class="chip ok">مقبول</span>' : '<span class="chip bad">مرفوض</span>') : '<span class="chip n">بانتظار رد المشرف</span>'; };
function apolCard(a) {
  const r = revOf(a.id, a);
  return `<div class="note"><div class="row"><b class="grow">✋ ${esc(mname(a.member))}</b><span class="chip n">${esc(fS.format(D(a.date)))}</span>${apStatus(a.id, a)}</div><div style="margin-top:4px">${esc(a.reason)}</div>${r && r.v === 'reject' && r.note ? `<div class="mute">سبب الرفض: ${esc(r.note)}</div>` : ''}${C.admin && a.date >= today() ? `<div class="row" style="margin-top:8px">${!r || r.v !== 'accept' ? `<button class="btn g s" data-act="apolDecide" data-id="${esc(a.id)}" data-v="accept">${ic('check')}قبول</button>` : ''}${!r || r.v !== 'reject' ? `<button class="btn s d" data-act="apolReject" data-id="${esc(a.id)}">رفض</button>` : ''}</div>` : ''}</div>`;
}
const STAR_L = ['اختر عدد النجوم', 'ضعيفة', 'مقبولة', 'جيدة', 'جيدة جداً', 'ممتازة'];
const rateOf = d => Object.entries(S.rate).filter(([, r]) => r.date === d && r.stars >= 1 && r.stars <= 5).map(([id, r]) => ({ id, stars: r.stars, comment: r.comment || '' }));
const myRate = d => { const r = S.rate[d + '_' + S.uid]; return r && r.stars ? r : null; };
const rateStats = d => { const l = rateOf(d); return { n: l.length, avg: l.length ? (l.reduce((s, r) => s + Number(r.stars), 0) / l.length).toFixed(1) : '' }; };
const starStr = n => '★'.repeat(n) + '☆'.repeat(5 - n);
function rateBlock(d, w) {
  if (d > today() || w.skip) return '';
  const l = rateOf(d), rs = rateStats(d), mineR = myRate(d), mgr = canManageMeeting(d);
  const act = MEM().filter(m => m.active !== false);
  let h = `<h2>تقييم الجلسة</h2><div class="card">`;
  h += rs.n ? `<div class="rate-sum"><b>${rs.avg}</b><div class="grow"><div class="st" aria-label="${rs.avg} من 5">${starStr(Math.round(Number(rs.avg)))}</div><div class="mute">${rs.n} من ${act.length} قيّموا الجلسة</div></div></div>` : `<p class="mute" style="margin:0">لم يقيّم أحد هذه الجلسة بعد.</p>`;
  h += mineR ? `<div class="row" style="margin-top:12px"><span class="grow">تقييمك: <span class="st">${starStr(mineR.stars)}</span></span><button class="btn s" data-act="rate" data-date="${d}">${ic('edit')}تعديل</button></div>` : `<button class="btn g" style="width:100%;margin-top:12px" data-act="rate" data-date="${d}">⭐ قيّم الجلسة</button>`;
  h += `</div>`;
  if (mgr && l.length) h += `<h3 style="margin-top:14px">تقييمات الأعضاء <span class="chip n">🔒 بدون أسماء</span></h3>` + l.sort((a, b) => b.stars - a.stars).map(r => `<div class="note"><div class="row"><span class="st">${starStr(r.stars)}</span></div>${r.comment ? `<div style="margin-top:4px;white-space:pre-wrap">${esc(r.comment)}</div>` : ''}</div>`).join('');
  return h;
}
const TOPICS = ['بر الوالدين وفضله','صلة الرحم وأثرها على العائلة','قيمة الوقت وكيف نستثمره','الصدق في القول والعمل','فضل الصلاة في وقتها','الشكر والامتنان للنعم','حسن الخلق مع الأهل','العفو والتسامح بين الأقارب','أهمية العلم والتعلم','الصبر عند الشدائد','فضل الصدقة ولو بالقليل','حفظ اللسان والكلمة الطيبة','الأمانة وأداؤها','التعاون بين الإخوة','احترام الكبير والعطف على الصغير','آداب المجلس','فضل قراءة القرآن','الاعتدال في استخدام الجوال','بر الوالدين بعد وفاتهما','حقوق الجار','التفاؤل وحسن الظن بالله','الرضا والقناعة','التخطيط للأهداف الشخصية','إدارة المال والادخار','الصحة والرياضة نعمة','فضل الذكر وأثره في اليوم','قصة من السيرة النبوية وما نتعلمه منها','قصة نجاح من العائلة','التواضع وآثاره','الإحسان إلى الآخرين','كيف نتعامل مع الغضب','الوفاء بالوعد','أثر الكلمة الطيبة في البيت','الحوار الهادئ داخل العائلة','فضل الدعاء','احترام الخصوصية بين أفراد الأسرة','قيمة العمل والاجتهاد','الشجاعة في قول الحق','المسؤولية الشخصية','كيف نكون قدوة للصغار','فضل الاستغفار','النظافة والترتيب من الإيمان','تقوية الروابط بين أبناء العم','مواقف لا تُنسى من الطفولة','كيف نتعامل مع الفشل','فضل التبسم','حب الوطن والانتماء','الاستعداد لرمضان','فضل العشر من ذي الحجة','الرفق في الأمور كلها','الإيثار وتقديم الآخرين','آداب استخدام وسائل التواصل','الهوايات وأثرها على النفس','كيف نحافظ على اجتماعنا الأسبوعي'];
function pickTopics(n, used) { const pool = TOPICS.filter(t => !used.includes(t)); const out = []; while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); return out; }
const canDelMem = x => C.admin || (x.uid && x.uid === S.uid);
const safeThumb = t => typeof t === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t) ? t : '';
function vMemories() {
  const by = {}; for (const [id, x] of Object.entries(S.memories)) (by[x.date] = by[x.date] || []).push({ id, ...x });
  const dates = Object.keys(by).sort().reverse();
  return `<h2>الذكريات</h2><div class="row" style="gap:8px">
  <label class="btn g s">${ic('cam')}تصوير<input type="file" accept="image/*" capture="environment" data-pick hidden></label>
  <label class="btn s">${ic('video')}فيديو<input type="file" accept="video/*" capture="environment" data-pick hidden></label>
  <label class="btn s">${ic('memories')}من الألبوم<input type="file" accept="image/*,video/*" multiple data-pick hidden></label>
  <button class="btn s" data-act="upload">${ic('plus')}ذكرى مكتوبة</button></div>
  <p class="mute">ألبوم مستقل لكل اجتماع، فيه الصور والمقاطع ونتائج المسابقة.</p>
  ${speechLog()}
  ${dates.length ? dates.map(d => {
    const arr = by[d].sort((a, b) => a.at - b.at); const media = arr.filter(x => x.aid); const notes = arr.filter(x => !x.aid);
    const wins = Object.values(S.contests).filter(c => c.date === d && c.winner);
    return `<section class="card"><div class="row"><div class="grow"><h3>${esc(fG.format(D(d)))}</h3><div class="mute">المسؤول: ${esc(names(respOf(d)))} · ${media.length} ملف</div></div><button class="btn s" data-act="meet" data-date="${d}">الاجتماع</button></div>
    ${wins.map(c => c.kind === 'solo' ? `<div class="win" style="margin-top:10px">🏆 ${esc(c.title)}: ${esc((c.winners || []).map(mname).join('، '))}</div>` : `<div class="win" style="margin-top:10px">🏆 مسابقة الألغاز: فاز ${teamName(c.winner)} (${esc(((c.winner === 'A' ? c.teamA : c.teamB) || []).map(mname).join('، '))})</div>`).join('')}
    ${media.length ? `<div class="grid" style="margin-top:10px">${media.map(x => `<button class="thumb" data-act="viewMem" data-id="${esc(x.id)}" aria-label="${esc(x.caption || 'ذكرى')}">${safeThumb(x.thumb) ? `<img loading="lazy" src="${safeThumb(x.thumb)}" alt="">` : ''}${x.kind === 'video' ? '<span class="play">▶</span>' : ''}</button>`).join('')}</div>` : ''}
    ${notes.map(x => `<div class="note row"><span class="grow" style="white-space:pre-wrap">${esc(x.caption)}</span><span class="mute">— ${esc(mname(x.by))}</span>${canDelMem(x) ? `<button class="btn s d" data-act="delMem" data-id="${esc(x.id)}" aria-label="حذف">${ic('trash')}</button>` : ''}</div>`).join('')}</section>`;
  }).join('') : '<div class="empty">لا توجد ذكريات بعد. اضغط زر الكاميرا وصوّر أول ذكرى.</div>'}`;
}
function hydrateThumbs() { }
function waText(d) {
  const w = C.sch.out[d] || { members: [] }; const m = S.meetings[d] || {}; const url = location.origin + location.pathname;
  if (w.skip) return `📅 تنبيه من آل سعد الأسبوعي\nلا يوجد اجتماع يوم السبت ${fS.format(D(d))} — ${w.reason || ''}\n\n${url}`;
  const cs = Object.values(S.contests).filter(c => c.date === d && c.teamA);
  const L = [`📅 تذكير باجتماع آل سعد الأسبوعي`, `${fG.format(D(d))} (${fH.format(D(d))})`, '', `👤 المسؤول: ${names(w.members)}`];
  if (m.place) L.push(`📍 المكان: ${m.place}`); if (m.lunch) L.push(`🍽️ الغداء: ${m.lunch}`);
  if (m.quiz || cs.length) L.push(`🧩 المسابقة: ${m.quiz || 'مسابقة ألغاز'}`); if (m.speech) L.push(`🎤 موضوع الكلمة: ${m.speech}`);
  L.push('', `📝 ${m.notes || DEFAULT_NOTE}`, '', `للتفاصيل أو الاعتذار:`, url);
  return L.join('\n');
}
function waRespText(d) {
  const w = C.sch.out[d] || { members: [] }; const m = S.meetings[d] || {}; const url = location.origin + location.pathname;
  const miss = [['المكان', m.place], ['الغداء', m.lunch], ['المسابقة', m.quiz || Object.values(S.contests).some(c => c.date === d && c.teamA)], ['موضوع الكلمة', m.speech]].filter(x => !x[1]).map(x => x[0]);
  const L = [`أهلاً ${names(w.members)} 👋`, `تذكير: أنت مسؤول اجتماع آل سعد الأسبوعي يوم ${fG.format(D(d))}.`, ''];
  L.push(miss.length ? `باقي تحدد: ${miss.join('، ')}.` : 'كل التفاصيل جاهزة، جزاك الله خير 🌟');
  L.push('', 'تقدر تحدّث التفاصيل وتشوف الاعتذارات من التطبيق:', url); return L.join('\n');
}
const waLink = t => `https://wa.me/?text=${encodeURIComponent(t)}`;
const waBtns = (d, big) => { const resp = respOf(d); const cls = big ? 'btn wa-big wa' : 'btn s wa'; return (C.admin && resp.length && !resp.includes(C.me) ? `<a class="${cls}" href="${waLink(waRespText(d))}" target="_blank" rel="noopener">📲 تذكير المسؤول</a>` : '') + `<a class="${cls}" href="${waLink(waText(d))}" target="_blank" rel="noopener">📲 تذكير الأعضاء</a>`; };
const canRemind = d => C.admin || (!!C.me && respOf(d).includes(C.me));
const POINTS = 100;
const DEFAULT_NOTE = 'نرجو الحضور بعد الصلاة بـ10 دقائق أو أقل.';
const teamName = t => t === 'A' ? 'الفريق الأول' : 'الفريق الثاني';
function leaderboard() {
  const p = {}; for (const m of MEM()) p[m.id] = { pts: 0, wins: 0 };
  for (const c of Object.values(S.contests)) if (c.winner === 'A' || c.winner === 'B') for (const id of (c.winner === 'A' ? c.teamA : c.teamB) || []) if (p[id]) { p[id].pts += POINTS; p[id].wins++; }
  for (const c of Object.values(S.contests)) if (c.kind === 'solo' && c.winner === 'S') {
    if (c.mode === 'places') (c.order || []).forEach((id, i) => { if (id && p[id]) { p[id].pts += Number((c.places || [])[i]) || 0; if (i === 0) p[id].wins++; } });
    else for (const id of c.winners || []) if (p[id]) { p[id].pts += POINTS; p[id].wins++; }
  }
  return MEM().map((m, i) => ({ id: m.id, i, ...p[m.id] })).sort((a, b) => b.pts - a.pts || a.i - b.i);
}
const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر'];
const placeName = i => 'المركز ' + (ORD[i] || (i + 1));
const placeIc = i => ['🥇', '🥈', '🥉'][i] || '🏅';
const parsePlaces = v => String(v || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(/[,،\s]+/).map(Number).filter(n => n > 0).slice(0, 20);
function placesCard(id, c) {
  const mg = canManageContest(c), parts = c.parts || [], pl = c.places || [], ord = c.order || [], done = c.winner === 'S';
  return `<div class="card"><div class="row"><h3 class="grow">🏅 ${esc(c.title || 'مسابقة فردية')}</h3><span class="chip n">فردية · مراكز</span><span class="chip">${esc(fS.format(D(c.date)))}</span>${mg ? `<button class="btn s" data-act="editSolo" data-id="${esc(id)}" aria-label="تعديل">${ic('edit')}</button><button class="btn s d" data-act="delContest" data-id="${esc(id)}" aria-label="حذف">${ic('trash')}</button>` : ''}</div>
  <div class="mute" style="margin-top:4px">يقدّمها: <b style="color:var(--ink)">${esc(mname(c.host))}</b> · ${pl.map((n, i) => placeName(i).replace('المركز ', '') + ' ' + n).join(' · ')} نقطة</div>
  ${done && ord[0] ? `<div class="win" style="margin:10px 0">🏆 الأول: ${esc(mname(ord[0]))} — ${pl[0] || 0} نقطة</div>` : ''}
  <div class="list" style="margin-top:8px">${pl.map((n, i) => `<div><b style="min-width:26px">${placeIc(i)}</b><span class="grow">${placeName(i)} <span class="mute">(${n} نقطة)</span></span>${mg && !done ? `<select data-rank="${esc(id)}" data-i="${i}" style="max-width:48%;margin:0"><option value="">— اختر —</option>${parts.map(p => `<option value="${esc(p)}" ${ord[i] === p ? 'selected' : ''}>${esc(mname(p))}</option>`).join('')}</select>` : `<b>${ord[i] ? esc(mname(ord[i])) : '—'}</b>`}</div>`).join('')}</div>
  ${mg && !done ? `<button type="button" class="btn p" style="width:100%;margin-top:8px" data-act="placesWin" data-id="${esc(id)}">🏆 اعتمد النتيجة</button>` : ''}
  ${mg && done ? `<button class="btn s" style="margin-top:8px" data-act="soloUndo" data-id="${esc(id)}">تراجع عن النتيجة</button>` : ''}</div>`;
}
function soloCard(id, c) {
  if (c.mode === 'places') return placesCard(id, c);
  const mg = canManageContest(c); const parts = c.parts || []; const sc = c.scores || {}; const done = c.winner === 'S';
  const ranked = [...parts].sort((a, b) => (Number(sc[b]) || 0) - (Number(sc[a]) || 0));
  return `<div class="card"><div class="row"><h3 class="grow">🙋 ${esc(c.title || 'خمّن الشخصية')}</h3><span class="chip n">فردية</span><span class="chip">${esc(fS.format(D(c.date)))}</span>${mg ? `<button class="btn s" data-act="editSolo" data-id="${esc(id)}" aria-label="تعديل">${ic('edit')}</button><button class="btn s d" data-act="delContest" data-id="${esc(id)}" aria-label="حذف">${ic('trash')}</button>` : ''}</div>
  <div class="mute" style="margin-top:4px">يقدّمها: <b style="color:var(--ink)">${esc(mname(c.host))}</b> · كل تخمين صحيح بنقطة</div>
  ${done ? `<div class="win" style="margin:10px 0">🏆 الفائز: ${esc((c.winners || []).map(mname).join('، ') || '—')} — ${POINTS} نقطة</div>` : ''}
  ${mg && !done ? `<div style="margin-top:8px">${parts.map(p => `<div class="row" style="margin-bottom:6px"><span class="grow">${esc(mname(p))}</span><button type="button" class="btn s" data-act="soloStep" data-id="${esc(id)}" data-m="${esc(p)}" data-n="-1" aria-label="ناقص نقطة">−</button><b style="min-width:34px;text-align:center;font-size:19px">${Number(sc[p]) || 0}</b><button type="button" class="btn s g" data-act="soloStep" data-id="${esc(id)}" data-m="${esc(p)}" data-n="1" aria-label="زائد نقطة">+</button></div>`).join('')}<button type="button" class="btn p" style="width:100%;margin-top:8px" data-act="soloWin" data-id="${esc(id)}">🏆 إعلان الفائز</button></div>` : `<div class="list" style="margin-top:8px">${ranked.map((p, i) => `<div><b style="width:22px;color:var(--gold2)">${i + 1}</b><span class="grow">${esc(mname(p))}</span><b>${Number(sc[p]) || 0}</b></div>`).join('')}</div>`}
  ${mg && done ? `<button class="btn s" style="margin-top:8px" data-act="soloUndo" data-id="${esc(id)}">تراجع عن النتيجة</button>` : ''}</div>`;
}
function contestCard(id, c) {
  if (c.kind === 'solo') return soloCard(id, c);
  const mg = canManageContest(c); const won = c.winner;
  const team = (t, ids) => `<div class="team ${won === t ? 'won' : ''}"><div class="row"><b class="grow">${teamName(t)}</b>${won === t ? `<span class="chip me">🏆 +${POINTS}</span>` : ''}</div><div class="row" style="gap:6px;margin-top:8px">${(ids || []).map(x => `<span class="chip n">${esc(mname(x))}</span>`).join('') || '<span class="mute">—</span>'}</div></div>`;
  return `<div class="card"><div class="row"><h3 class="grow">🧩 ${esc(c.title || 'مسابقة ألغاز')}</h3><span class="chip n">فرق</span><span class="chip">${esc(fS.format(D(c.date)))}</span>${mg ? `<button class="btn s" data-act="editContest" data-id="${esc(id)}" aria-label="تعديل">${ic('edit')}</button><button class="btn s d" data-act="delContest" data-id="${esc(id)}" aria-label="حذف">${ic('trash')}</button>` : ''}</div>
  <div class="mute" style="margin-top:4px">يقدّمها: <b style="color:var(--ink)">${esc(mname(c.host))}</b></div>
  <div class="teams">${team('A', c.teamA)}${team('B', c.teamB)}</div>
  ${won ? `<div class="win">🏆 فاز ${teamName(won)} — ${POINTS} نقطة لكل عضو</div>` : (mg ? `<div class="row"><span class="mute grow">مين فاز؟</span><button class="btn g s" data-act="win" data-id="${esc(id)}" data-t="A">الفريق الأول</button><button class="btn g s" data-act="win" data-id="${esc(id)}" data-t="B">الفريق الثاني</button></div>` : '<p class="mute">لم تُعلن النتيجة بعد.</p>')}
  ${won && mg ? `<button class="btn s" style="margin-top:8px" data-act="win" data-id="${esc(id)}" data-t="">تراجع عن النتيجة</button>` : ''}</div>`;
}
function vContests() {
  const lb = leaderboard(); let rank = 0, prev = null;
  const all = Object.entries(S.contests).filter(([, c]) => c.teamA).sort((a, b) => b[1].date.localeCompare(a[1].date) || (b[1].at || 0) - (a[1].at || 0));
  return `<div class="row"><h2 class="grow">المسابقات</h2><button class="btn p s" data-act="newContest">${ic('plus')}مسابقة جديدة</button></div>
  ${true ? `<section class="card"><h3>🏆 ترتيب النقاط</h3><p class="mute" style="margin:4px 0 6px">كل عضو في الفريق الفائز ياخذ ${POINTS} نقطة.</p>
  <div class="list lb">${lb.map((x, i) => { if (x.pts !== prev) { rank = i + 1; prev = x.pts; } return `<div class="${x.id === C.me ? 'mine' : ''}"><b class="rk">${x.pts > 0 && rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}</b><div class="av">${esc(initial(x.id))}</div><span class="grow">${esc(mname(x.id))}${x.id === C.me ? ' <span class="mute">(أنت)</span>' : ''}<br><span class="mute">${x.wins} فوز</span></span><b class="pts">${x.pts}</b></div>`; }).join('')}</div></section>` : ''}
  <h2>المسابقات</h2>${all.map(([id, c]) => contestCard(id, c)).join('') || '<div class="empty">لا توجد مسابقات بعد</div>'}`;
}
function reqLine(r, mode) {
  const st = { pending: '<span class="chip">بانتظار الرد</span>', accept: '<span class="chip ok">تمت الموافقة</span>', reject: '<span class="chip bad">مرفوض</span>', cancelled: '<span class="chip n">ملغى</span>' }[r.status];
  return `<div class="card"><div class="row"><div class="grow"><b>${esc(mname(r.from))}</b> يطلب التبديل مع <b>${esc(names(r.toSlot))}</b></div>${st}</div>
  <div class="mute" style="margin-top:6px">سبت ${esc(fG.format(D(r.dateA)))} ⇄ سبت ${esc(fG.format(D(r.dateB)))}</div>
  ${r.note ? `<div class="note">${esc(r.note)}</div>` : ''}
  <div class="row" style="margin-top:10px">${mode === 'in' && r.status === 'pending' ? `<button class="btn g s" data-act="ans" data-id="${esc(r.id)}" data-v="accept">${ic('check')}موافقة</button><button class="btn s d" data-act="ans" data-id="${esc(r.id)}" data-v="reject">رفض</button>` : ''}
  ${r.status === 'pending' && (r.uid === S.uid || C.admin) ? `<button class="btn s" data-act="cancelReq" data-id="${esc(r.id)}" data-u="${esc(r.uid)}">إلغاء الطلب</button>` : ''}
  ${r.status === 'accept' && C.admin && mode === 'admin' ? `<button class="btn s d" data-act="cancelReq" data-id="${esc(r.id)}" data-u="${esc(r.uid)}">التراجع عن التبديل</button>` : ''}</div></div>`;
}
function vAlerts() {
  const out = C.reqs.filter(r => r.from === C.me); const inc = C.reqs.filter(r => r.toSlot.includes(C.me));
  const ann = Object.values(S.ann).sort((a, b) => b.at - a.at);
  const ap = (C.admin ? Object.entries(S.apol).filter(([, a]) => a.date >= today()).map(([id, a]) => ({ id, ...a })) : C.apIn).sort((a, b) => (revOf(a.id, a) ? 1 : 0) - (revOf(b.id, b) ? 1 : 0) || a.date.localeCompare(b.date));
  return `${ap.length ? `<h2>${C.admin ? 'الاعتذارات' : 'اعتذارات عن اجتماعك'}</h2>${ap.map(apolCard).join('')}` : ''}
  <h2>طلبات التبديل الواردة</h2>${inc.length ? inc.map(r => reqLine(r, 'in')).join('') : '<div class="empty">لا توجد طلبات واردة</div>'}
  <h2>طلباتي</h2>${out.length ? out.map(r => reqLine(r, 'out')).join('') : '<div class="empty">لم ترسل أي طلب تبديل</div>'}
  <h2>الإعلانات والتنبيهات</h2>${ann.length ? ann.map(a => `<div class="card"${a.pinned ? ' style="border-color:var(--gold)"' : ''}>${a.pinned ? '<span class="chip">مهم</span> ' : ''}${esc(a.text)}<div class="mute">${esc(fG.format(new Date(a.at)))}</div></div>`).join('') : '<div class="empty">لا توجد إعلانات</div>'}`;
}
const codeOf = mid => Object.keys(S.codes).find(c => S.codes[c].member === mid) || '';
const joinedSet = () => new Set(Object.values(S.links).map(l => l.member));
function vAdmin() {
  const t = S.atab; const tabs = [['members', 'الأعضاء'], ['rotation', 'الترتيب'], ['swaps', 'التبديلات'], ['ann', 'الإعلانات'], ['report', 'التقرير'], ['about', 'معلومات']];
  let h = `<h2>لوحة تحكم المشرف</h2><div class="seg">${tabs.map(([k, n]) => `<button data-act="atab" data-t="${k}" class="${k === t ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (t === 'members') {
    const js = joinedSet();
    h += `<div class="row" style="margin-top:12px"><p class="mute grow">أرسل لكل فرد رابط التطبيق مع كوده. زر «نسخ الدعوة» ينسخ رسالة جاهزة للواتساب.</p><button class="btn p s" data-act="addMember">${ic('plus')}إضافة عضو</button></div>
    <div class="list">${MEM().map(m => {
      const code = codeOf(m.id); return `<div class="mrow"><div class="av">${esc(initial(m.id))}</div><div class="grow"><b>${esc(m.name)}</b> ${m.role === 'admin' ? '<span class="chip">مشرف</span>' : ''}${m.role === 'assistant' ? '<span class="chip">مشرف مساعد</span>' : ''} ${m.active === false ? '<span class="chip n">موقوف</span>' : ''}<div class="mute">${js.has(m.id) ? 'دخل التطبيق ✓' : 'لم يدخل بعد'}</div></div>
      ${code ? `<code class="code">${esc(code)}</code><button class="btn s g" data-act="invite" data-id="${esc(m.id)}">${ic('copy')}نسخ الدعوة</button>` : ''}
      <button class="btn s" data-act="memberMenu" data-id="${esc(m.id)}">إدارة</button></div>`;
    }).join('')}</div>`;
  }
  if (t === 'rotation') {
    const rot = (S.cfg && S.cfg.rotation) || []; const ex = (S.cfg && S.cfg.exceptions) || {}; const man = (S.cfg && S.cfg.manual) || {};
    h += `<form data-form="start" class="card"><label for="sd">تاريخ بداية الجدول (أول سبت)</label><div class="row"><input id="sd" name="d" type="date" value="${esc((S.cfg && S.cfg.startDate) || nextSat())}" class="grow" style="width:auto"><button class="btn s">حفظ</button></div></form>
    <h3 style="margin-top:16px">ترتيب التناوب</h3><p class="mute">يتوزع السبت على الأدوار بهذا الترتيب ثم يعود من البداية. «دمج مع التالي» يجعل شخصين مسؤولين معاً في سبت واحد، مع بقاء حساب كل منهما مستقلاً.</p>
    ${rot.map((id, i) => `<div class="rot" style="flex-wrap:wrap"><b>${i + 1}</b><span class="grow">${esc(names(slot(id)))}</span>${slot(id).length > 1 ? `<button class="btn s" data-act="rotSplit" data-i="${i}">فصل</button>` : ''}${i < rot.length - 1 ? `<button class="btn s" data-act="rotJoin" data-i="${i}">دمج مع التالي</button>` : ''}<button class="btn s" data-act="rot" data-i="${i}" data-n="-1" aria-label="أعلى" ${i ? '' : 'disabled'}>${ic('up')}</button><button class="btn s" data-act="rot" data-i="${i}" data-n="1" aria-label="أسفل" ${i < rot.length - 1 ? '' : 'disabled'}>${ic('down')}</button><button class="btn s d" data-act="rotRemove" data-i="${i}" aria-label="إزالة من التناوب">${ic('x')}</button></div>`).join('')}
    ${MEM().filter(m => !rot.flatMap(slot).includes(m.id)).map(m => `<div class="rot"><b>—</b><span class="grow mute">${esc(m.name)} (خارج التناوب)</span><button class="btn s" data-act="rotAdd" data-id="${esc(m.id)}">إضافة</button></div>`).join('')}
    <h3 style="margin-top:16px">الأسابيع المستثناة والتعديلات</h3><p class="mute">لاستثناء أسبوع أو تعيين شخص بعينه، اضغط ✎ بجانب الأسبوع في صفحة الجدول.</p>
    <div class="list">${Object.entries(ex).sort().map(([d, r]) => `<div><span class="grow">${esc(fG.format(D(d)))} — مستثنى: ${esc(r)}</span><button class="btn s" data-act="editWeek" data-date="${esc(d)}">${ic('edit')}</button></div>`).join('')}
    ${Object.entries(man).sort().map(([d, m]) => `<div><span class="grow">${esc(fG.format(D(d)))} — تعيين: ${esc(mname(m))}</span><button class="btn s" data-act="editWeek" data-date="${esc(d)}">${ic('edit')}</button></div>`).join('')}</div>`;
  }
  if (t === 'swaps') h += `<p class="mute" style="margin-top:12px">لا يتم أي تبديل إلا بموافقة الطرفين. يمكنك إلغاء طلب معلّق أو التراجع عن تبديل تم.</p>${C.reqs.length ? C.reqs.map(r => reqLine(r, 'admin')).join('') : '<div class="empty">لا توجد طلبات تبديل</div>'}`;
  if (t === 'ann') h += `<form data-form="ann" class="card"><label for="at">إعلان أو تنبيه جديد</label><textarea id="at" name="text" required maxlength="600"></textarea>
    <label class="row" style="font-weight:500"><input type="checkbox" name="pinned"> تنبيه مهم (يظهر أعلى الصفحة الرئيسية)</label><button class="btn p" style="margin-top:10px">نشر</button></form>
    ${Object.entries(S.ann).sort((a, b) => b[1].at - a[1].at).map(([id, a]) => `<div class="card row"><span class="grow">${a.pinned ? '<span class="chip">مهم</span> ' : ''}${esc(a.text)}</span><button class="btn s d" data-act="delAnn" data-id="${esc(id)}" aria-label="حذف">${ic('trash')}</button></div>`).join('')}`;
  if (t === 'report') h += vReport();
  if (t === 'about') h += `<div class="card"><h3>الأمان</h3><p class="mute">لا يدخل التطبيق إلا من عنده كود صحيح، والتحقق يتم في السيرفر نفسه. إذا ضاع جوال أحد أو أردت إيقاف دخوله: «الأعضاء ← إدارة ← كود جديد»، فيخرج من كل أجهزته.</p></div>
    <div class="card"><h3>المساحة</h3><p class="mute">الخطة المجانية تتسع لعدة آلاف من الصور المضغوطة. مقاطع الفيديو تأخذ مساحة أكبر، فيُفضّل أن تكون قصيرة.</p></div>`;
  return h;
}

/* ---------- الوسائط ---------- */
const CHUNK = 900000, MAXV = 40 * 1024 * 1024;
const blobCache = {};
async function loadImage(file) { try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { return await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); }); } }
function draw(src, max) { const w = src.width, h = src.height, s = Math.min(1, max / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
const toBlob = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
async function videoThumb(file) {
  try {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'metadata'; v.src = URL.createObjectURL(file);
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = rej; setTimeout(rej, 6000); });
    v.currentTime = Math.min(0.5, (v.duration || 1) / 2); await new Promise(res => { v.onseeked = res; setTimeout(res, 2000); });
    const sc = Math.min(1, 260 / Math.max(v.videoWidth, v.videoHeight)); const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * sc); c.height = Math.round(v.videoHeight * sc); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.6);
  } catch (e) { return ''; }
}
async function prepare(file) {
  if (file.type.startsWith('video')) {
    if (file.size > MAXV) throw new Error('big');
    return { kind: 'video', mime: file.type || 'video/mp4', bytes: new Uint8Array(await file.arrayBuffer()), thumb: await videoThumb(file) };
  }
  const img = await loadImage(file);
  const big = await toBlob(draw(img, 1920), 0.82);
  return { kind: 'image', mime: 'image/jpeg', bytes: new Uint8Array(await big.arrayBuffer()), thumb: draw(img, 260).toDataURL('image/jpeg', 0.6) };
}
async function saveMedia(p, date, caption, onProg) {
  const aid = rid(); const n = Math.ceil(p.bytes.length / CHUNK);
  for (let i = 0; i < n; i++) { await B.set(`media/${aid}_${i}`, { uid: S.uid, i, b: B.bytes(p.bytes.subarray(i * CHUNK, (i + 1) * CHUNK)) }); onProg && onProg((i + 1) / n); }
  await B.set('memories/' + rid(), { date, aid, n, kind: p.kind, mime: p.mime, thumb: p.thumb || '', caption, by: C.me, uid: S.uid, at: Date.now() });
}
async function mediaURL(x) {
  if (blobCache[x.aid]) return blobCache[x.aid];
  const parts = await Promise.all(Array.from({ length: x.n }, (_, i) => B.get(`media/${x.aid}_${i}`)));
  if (parts.some(p => !p.exists)) throw new Error('missing');
  return blobCache[x.aid] = URL.createObjectURL(new Blob(parts.map(p => B.u8(p.data().b)), { type: x.mime }));
}

/* ---------- النوافذ والإجراءات ---------- */
function modal(html) { $('#sheet').innerHTML = html; $('#modal').classList.add('on'); }
const close = () => $('#modal').classList.remove('on');
const bar = t => `<div class="bar"><h3>${t}</h3><button class="iconbtn" data-act="close" aria-label="إغلاق">${ic('x')}</button></div>`;
function confirmBox(text, fn) { S._cf = fn; modal(bar('تأكيد') + `<p>${esc(text)}</p><div class="row"><button class="btn d" data-act="cfYes">تأكيد</button><button class="btn" data-act="close">إلغاء</button></div>`); }
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const putCfg = ch => { const c = { ...(S.cfg || {}), ...ch }; c.rotation = pack(c.rotation); return B.set('config/schedule', c); };
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch (e) { modal(bar('انسخ النص') + `<textarea readonly style="min-height:140px">${esc(t)}</textarea>`); } }

const A = {
  close, cfYes() { const f = S._cf; close(); f && f(); },
  meet(d) { S.sel = d.date; if (location.hash !== '#meeting') location.hash = 'meeting'; else render(); },
  mshift(d) { S.sel = add(S.sel || nextSat(), Number(d.n)); render(); },
  year(d) { S.year = d.y; render(); }, ctab(d) { S.ctab = d.t; render(); }, atab(d) { S.atab = d.t; render(); },
  install() {
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (S.bip) { S.bip.prompt(); S.bip = null; return; }
    modal(bar('تثبيت التطبيق') + (ios ? `<ol><li>افتح الرابط في <b>Safari</b>.</li><li>اضغط زر المشاركة ${ic('share')} أسفل الشاشة.</li><li>اختر <b>«إضافة إلى الشاشة الرئيسية»</b> ثم «إضافة».</li></ol>` : `<ol><li>افتح الرابط في <b>Chrome</b>.</li><li>اضغط ⋮ أعلى الشاشة.</li><li>اختر <b>«تثبيت التطبيق»</b> أو «إضافة إلى الشاشة الرئيسية».</li></ol>`));
  },
  invite(d) { const code = codeOf(d.id); copyText(`أهلاً ${mname(d.id)} 👋\nهذا رابط تطبيق «آل سعد الأسبوعي» لاجتماع العائلة كل سبت:\n${location.origin + location.pathname}\n\nكودك للدخول: ${code}`, 'تم نسخ الدعوة، الصقها في الواتساب'); },
  editMeet(d) {
    const m = S.meetings[d.date] || {}; modal(bar('تفاصيل الاجتماع') + `<p class="mute">${esc(fG.format(D(d.date)))}</p><form data-form="meet" data-date="${d.date}">
  <label for="f1">مكان الاجتماع</label><input id="f1" name="place" value="${esc(m.place)}" maxlength="120">
  <label for="f2">تفاصيل الغداء</label><input id="f2" name="lunch" value="${esc(m.lunch)}" maxlength="160">
  <label for="f3">تفاصيل المسابقة</label><input id="f3" name="quiz" value="${esc(m.quiz)}" maxlength="200">
  <label for="f4">موضوع الكلمة</label><input id="f4" name="speech" value="${esc(m.speech)}" maxlength="160">
  <label for="f6">ملاحظات وإعلانات الاجتماع</label><textarea id="f6" name="notes" maxlength="1500">${esc(m.notes || DEFAULT_NOTE)}</textarea>
  <button class="btn p" style="width:100%;margin-top:14px">حفظ</button></form>`);
  },
  reqSwap(d) {
    const others = C.sch.list.filter(w => w.date > today() && !w.skip && w.member && !mine_(w));
    modal(bar('طلب تبديل') + `<p class="mute">دورك: سبت ${esc(fG.format(D(d.date)))}. اختر الأسبوع اللي تبي تاخذه بداله، ويوصل الطلب لصاحبه. ما يتم التبديل إلا بموافقته.</p>
  <form data-form="swap" data-date="${d.date}"><label for="sw">التبديل مع</label><select id="sw" name="b" required>${others.map(w => `<option value="${w.date}">${esc(names(w.members))} — ${esc(fG.format(D(w.date)))}</option>`).join('')}</select>
  <label for="sn2">السبب (اختياري)</label><input id="sn2" name="note" maxlength="200" placeholder="مثلاً: عندي اختبارات"><button class="btn p" style="width:100%;margin-top:14px">إرسال الطلب</button></form>`);
  },
  async ans(d) { const cur = S.sans[S.uid] || {}; await W(() => B.set('swapans/' + S.uid, { member: C.me, ans: { ...(cur.ans || {}), [d.id]: { v: d.v, at: Date.now() } } }), d.v === 'accept' ? 'تمت الموافقة وتحدّث الجدول' : 'تم الرفض، يبقى الجدول كما هو'); },
  cancelReq(d) { confirmBox('إلغاء هذا الطلب؟', () => { const doc = S.sreq[d.u]; if (!doc || !doc.reqs[d.id]) return; W(() => B.set('swapreq/' + d.u, { ...doc, reqs: { ...doc.reqs, [d.id]: { ...doc.reqs[d.id], cancelled: true } } }), 'تم الإلغاء'); }); },
  editWeek(d) {
    const cfg = S.cfg || {}; const ex = (cfg.exceptions || {})[d.date]; const man = (cfg.manual || {})[d.date] || '';
    modal(bar('تعديل الأسبوع') + `<p class="mute">${esc(fG.format(D(d.date)))}</p><form data-form="week" data-date="${d.date}">
  <label class="row" style="font-weight:500"><input type="checkbox" name="skip" ${ex ? 'checked' : ''}> استثناء هذا الأسبوع (لا يوجد اجتماع)</label>
  <label for="wr">سبب الاستثناء</label><input id="wr" name="reason" value="${esc(ex || '')}" placeholder="مثلاً: إجازة العيد" maxlength="80">
  <label for="wm">تعيين مسؤول بعينه بدلاً من الترتيب</label><select id="wm" name="m"><option value="">حسب الترتيب</option>${MEM().map(m => `<option value="${esc(m.id)}" ${m.id === man ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
  <button class="btn p" style="width:100%;margin-top:14px">حفظ</button></form>`);
  },
  addMember() { modal(bar('إضافة عضو') + `<form data-form="member"><label for="mn">الاسم كما يظهر في الجدول</label><input id="mn" name="name" required maxlength="40"><label class="row" style="font-weight:500"><input type="checkbox" name="rot" checked> إضافته إلى ترتيب التناوب</label><button class="btn p" style="width:100%;margin-top:14px">إضافة وإنشاء كود</button></form>`); },
  memberMenu(d) {
    const m = S.members[d.id]; if (!m) return; const admins = MEM().filter(x => x.role === 'admin').length;
    modal(bar(esc(m.name)) + `<form data-form="rename" data-id="${esc(d.id)}"><label for="rn">تعديل الاسم</label><div class="row"><input id="rn" name="name" value="${esc(m.name)}" required maxlength="40" class="grow" style="width:auto"><button class="btn s">حفظ</button></div></form>
  <div class="row" style="margin-top:16px"><button class="btn" data-act="toggleActive" data-id="${esc(d.id)}">${m.active === false ? 'تفعيل' : 'إيقاف مؤقت'}</button>
  <button class="btn" data-act="newCode" data-id="${esc(d.id)}">كود جديد</button>
  ${m.role === 'admin' ? (admins > 1 && d.id !== C.me ? `<button class="btn" data-act="setRole" data-id="${esc(d.id)}" data-r="member">إلغاء الإشراف</button>` : '') : `<button class="btn" data-act="setRole" data-id="${esc(d.id)}" data-r="admin">جعله مشرفاً</button>`}${m.role !== 'admin' ? (m.role === 'assistant' ? `<button class="btn" data-act="setRole" data-id="${esc(d.id)}" data-r="member">إلغاء «مشرف مساعد»</button>` : `<button class="btn" data-act="setRole" data-id="${esc(d.id)}" data-r="assistant">جعله مشرفاً مساعداً</button>`) : ''}
  ${d.id !== C.me ? `<button class="btn d" data-act="delMember" data-id="${esc(d.id)}">حذف</button>` : ''}</div>
  <p class="mute">الكود الجديد يُخرج العضو من كل أجهزته، ويحتاج يدخل بالكود الجديد.</p>`);
  },
  async toggleActive(d) { const m = S.members[d.id]; close(); await W(() => B.set('members/' + d.id, { ...m, active: m.active === false }), 'تم التحديث'); },
  async setRole(d) { const m = S.members[d.id]; close(); await W(() => B.set('members/' + d.id, { ...m, role: d.r }), d.r === 'admin' ? 'أصبح مشرفاً' : d.r === 'assistant' ? 'أصبح مشرفاً مساعداً' : 'أُلغي الإشراف'); },
  newCode(d) { confirmBox('إنشاء كود جديد سيُخرج ' + mname(d.id) + ' من كل أجهزته. متابعة؟', async () => { const c = await issueCode(d.id, true); if (c) { toast('الكود الجديد: ' + c); render(); } }); },
  delMember(d) {
    confirmBox('حذف ' + mname(d.id) + ' من العائلة والجدول؟', () => W(async () => {
      const cfg = S.cfg || {}; const rot = pack((cfg.rotation || []).map(x => slot(x).filter(y => y !== d.id)));
      const ops = [{ op: 'set', path: 'config/schedule', data: { ...cfg, rotation: rot } }, { op: 'del', path: 'members/' + d.id }];
      for (const c of Object.keys(S.codes)) if (S.codes[c].member === d.id) ops.push({ op: 'del', path: 'codes/' + c });
      for (const [u, l] of Object.entries(S.links)) if (l.member === d.id) ops.push({ op: 'del', path: 'links/' + u });
      await B.batch(ops);
    }, 'تم الحذف'));
  },
  rot(d) { const r = [...((S.cfg && S.cfg.rotation) || [])]; const i = Number(d.i), j = i + Number(d.n); if (j < 0 || j >= r.length) return;[r[i], r[j]] = [r[j], r[i]]; W(() => putCfg({ rotation: r })); },
  rotJoin(d) { const r = [...((S.cfg && S.cfg.rotation) || [])]; const i = Number(d.i); if (i >= r.length - 1) return; r.splice(i, 2, [...slot(r[i]), ...slot(r[i + 1])].join('+')); W(() => putCfg({ rotation: r }), 'تم الدمج في دور واحد'); },
  rotSplit(d) { const r = [...((S.cfg && S.cfg.rotation) || [])]; const i = Number(d.i); r.splice(i, 1, ...slot(r[i])); W(() => putCfg({ rotation: r }), 'تم الفصل'); },
  rotRemove(d) { const r = [...((S.cfg && S.cfg.rotation) || [])]; r.splice(Number(d.i), 1); W(() => putCfg({ rotation: r }), 'أُزيل من التناوب'); },
  rotAdd(d) { W(() => putCfg({ rotation: [...((S.cfg && S.cfg.rotation) || []), d.id] }), 'أُضيف للتناوب'); },
  delAnn(d) { confirmBox('حذف هذا الإعلان؟', () => W(() => B.del('announcements/' + d.id), 'تم الحذف')); },
  upload(d) {
    if (!d || !d.keep) S.pending = null;
    const ds = []; for (let k = nextSat(), i = 0; i < 30; i++, k = add(k, -7)) ds.push(k); const ls = lastSat();
    modal(bar(S.pending ? 'حفظ في الذكريات' : 'ذكرى مكتوبة') + `<form data-form="upload"><label for="ud">ألبوم الاجتماع</label><select id="ud" name="date">${ds.map(k => `<option value="${k}" ${k === ls ? 'selected' : ''}>${esc(fG.format(D(k)))}</option>`).join('')}</select>
  ${S.pending ? `<div class="grid" style="margin-top:10px">${S.pending.map(f => `<div class="thumb">${f.type.startsWith('video') ? `<video src="${f._u}" muted playsinline></video><span class="play">▶</span>` : `<img src="${f._u}" alt="">`}</div>`).join('')}</div>` : ''}
  <label for="uc">وصف الذكرى</label><textarea id="uc" name="caption" maxlength="500" placeholder="اكتب وصفاً لهذه اللحظة"></textarea>
  <div id="upst" class="mute"></div><button class="btn p" style="width:100%;margin-top:14px">حفظ الذكرى</button></form>`);
  },
  async viewMem(d) {
    const x = S.memories[d.id]; if (!x) return;
    const foot = `<p style="white-space:pre-wrap">${esc(x.caption || '')}</p><div class="row"><span class="mute grow">أضافها: ${esc(mname(x.by))}</span><a class="btn s" id="dl" download="ذكرى-${esc(x.date)}.${x.kind === 'video' ? 'mp4' : 'jpg'}">حفظ في الجوال</a>${canDelMem(x) ? `<button class="btn s d" data-act="delMem" data-id="${esc(d.id)}">${ic('trash')}حذف</button>` : ''}</div>`;
    modal(bar(esc(fG.format(D(x.date)))) + `<div id="mv" class="center mute">جارٍ التحميل…</div>` + foot);
    try { const u = await mediaURL(x); const mv = $('#mv'); if (!mv) return; mv.className = ''; mv.innerHTML = x.kind === 'video' ? `<video src="${u}" controls playsinline></video>` : `<img src="${u}" alt="${esc(x.caption || '')}">`; const dl = $('#dl'); if (dl) dl.href = u; }
    catch (e) { const mv = $('#mv'); if (mv) mv.textContent = 'تعذّر تحميل الملف'; }
  },
  delMem(d) {
    confirmBox('حذف هذه الذكرى نهائياً؟', () => W(async () => {
      const x = S.memories[d.id]; const ops = [{ op: 'del', path: 'memories/' + d.id }];
      if (x && x.aid) for (let i = 0; i < x.n; i++) ops.push({ op: 'del', path: `media/${x.aid}_${i}` });
      await B.batch(ops);
    }, 'تم الحذف'));
  },
  newContest() {
    modal(bar('مسابقة جديدة') + `<p style="margin:0 0 12px">وش نوع المسابقة؟</p>
    <button type="button" class="btn p" style="width:100%;padding:16px;font-size:18px;margin-bottom:10px" data-act="editContest">👥 فرق<br><span style="font-size:13px;font-weight:500;opacity:.85">فريقين، والفريق الفايز كل أعضائه ياخذون النقاط</span></button>
    <button type="button" class="btn g" style="width:100%;padding:16px;font-size:18px;margin-bottom:10px" data-act="editSolo" data-mode="places">🏅 فردية بالمراكز<br><span style="font-size:13px;font-weight:500;opacity:.85">كل واحد لحاله، ولكل مركز نقاطه (الأول، الثاني، الثالث...)</span></button>
    <button type="button" class="btn g" style="width:100%;padding:16px;font-size:18px" data-act="editSolo">🙋 فردية بالتخمين<br><span style="font-size:13px;font-weight:500;opacity:.85">كل واحد لحاله، والأعلى نقاط يفوز</span></button>`);
  },
  suggest(d) {
    S._sug = S._sug || []; const list = pickTopics(4, [...S._sug, ...Object.values(S.meetings).map(m => m && m.speech).filter(Boolean)]); S._sug.push(...list); if (S._sug.length > TOPICS.length - 4) S._sug = [];
    modal(bar('💡 اقتراحات لموضوع الكلمة') + `<p class="mute">اضغط على أي موضوع يعجبك ونحطه لاجتماع ${esc(fS.format(D(d.date)))}.</p>
    <div class="list">${list.map(t => `<div><button class="btn" style="width:100%;justify-content:flex-start;text-align:start" data-act="useTopic" data-date="${d.date}" data-t="${esc(t)}">${esc(t)}</button></div>`).join('')}</div>
    <button class="btn s" style="margin-top:12px" data-act="suggest" data-date="${d.date}">🔄 اقتراحات غيرها</button>`);
  },
  async useTopic(d) { if (await W(() => B.set('meetings/' + d.date, { ...(S.meetings[d.date] || {}), speech: d.t, by: C.me, at: Date.now() }), 'تم اختيار الموضوع')) close(); },
  apologize(d) {
    if (d.date !== nextSat()) return toast('الاعتذار متاح للاجتماع القادم فقط', 1);
    modal(bar('✋ اعتذار عن الاجتماع') + `<p class="mute">اجتماع ${esc(fG.format(D(d.date)))} — المسؤول: ${esc(names(respOf(d.date)))}</p>
    <form data-form="apology" data-date="${d.date}"><label for="ar">ما سبب الاعتذار؟ (إلزامي)</label><textarea id="ar" name="reason" required minlength="3" maxlength="300" placeholder="اكتب السبب"></textarea>
    <p class="mute">يشوف اعتذارك مسؤول الاجتماع والمشرف.</p><button class="btn p" style="width:100%;margin-top:6px">إرسال الاعتذار</button></form>`);
  },
  rate(d) {
    if (d.date > today()) return toast('التقييم يفتح يوم الاجتماع', 1);
    const r = myRate(d.date) || {}; S._stars = r.stars || 0;
    modal(bar('⭐ تقييم الجلسة') + `<p class="mute">اجتماع ${esc(fG.format(D(d.date)))} — المسؤول: ${esc(names(respOf(d.date)))}</p>
    <form data-form="rating" data-date="${d.date}"><div class="stars" role="radiogroup" aria-label="عدد النجوم">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="${n === S._stars}" aria-label="${n} من 5" data-act="pickStar" data-n="${n}" class="${n <= S._stars ? 'on' : ''}">★</button>`).join('')}</div>
    <div id="stl" class="mute" style="text-align:center">${STAR_L[S._stars]}</div>
    <label for="rc">ملاحظاتك (اختياري)</label><textarea id="rc" name="comment" maxlength="400" placeholder="وش عجبك؟ وش نحسّن المرة الجاية؟">${esc(r.comment || '')}</textarea>
    <p class="mute">🔒 تقييمك بدون اسم: ما يظهر لأي أحد إنه منك، ولا أحد يعرف مين قيّم ومين ما قيّم.</p><button class="btn p" style="width:100%">حفظ التقييم</button></form>`);
  },
  pickStar(d) { S._stars = Number(d.n); document.querySelectorAll('.stars button').forEach(b => { const n = Number(b.dataset.n); b.classList.toggle('on', n <= S._stars); b.setAttribute('aria-checked', String(n === S._stars)); }); const l = $('#stl'); if (l) l.textContent = STAR_L[S._stars]; },
  ftab(d) { S.ftab = d.t; if (location.hash !== '#feedback') location.hash = 'feedback'; else render(); },
  newCompl() { modal(bar('📮 شكوى جديدة') + `<form data-form="compl"><label for="ctx">وش الشكوى؟</label><textarea id="ctx" name="text" required minlength="3" maxlength="600"></textarea><label class="row" style="font-weight:500"><input type="checkbox" name="anon"> بدون اسم (ما يظهر اسمك للمشرف في التطبيق)</label><p class="mute">${C.admin ? (complTo() ? 'توصل لـ' + esc(mname(complTo())) + ' بس، والرد يطلع لك هنا.' : 'اختر أول مين يستقبل شكاويك من قسم الشكاوي.') : 'توصل للمشرف بس، ويرد عليك هنا.'}</p><button class="btn p" style="width:100%;margin-top:10px">إرسال</button></form>`); },
  rmonth(d) { S.rmonth = d.m; render(); },
  newIdea() { modal(bar('💡 اقتراح للاجتماع') + `<form data-form="idea"><label for="icat">النوع</label><select id="icat" name="cat">${IDEA_CAT.map(c => `<option>${c}</option>`).join('')}</select><label for="itx">الاقتراح</label><textarea id="itx" name="text" required minlength="3" maxlength="300" placeholder="مثلاً: نسوي الاجتماع في الاستراحة"></textarea><p class="mute">اقتراحك يشوفه الكل، ومسؤول الاجتماع يقدر يستخدمه.</p><button class="btn p" style="width:100%;margin-top:10px">إرسال</button></form>`); },
  async ideaDone(d) { const x = S.ideas[d.id]; if (x) await W(() => B.set('ideas/' + d.id, { ...x, done: true, doneBy: C.me }), 'تم، شكراً لصاحب الفكرة 🌟'); },
  ideaDel(d) { confirmBox('حذف هذا الاقتراح؟', () => W(() => B.del('ideas/' + d.id), 'تم الحذف')); },
  ics(d) {
    const url = location.origin + location.pathname;
    if (d.k === 'mine') { const ds = C.sch.list.filter(w => w.date >= today() && !w.skip && mine_(w)); if (!ds.length) return toast('ما عندك أدوار قادمة', 1); icsFile('adwari-alsaad.ics', ds.map(w => ({ uid: 'duty-' + w.date + '-' + C.me, date: w.date, title: 'دورك: مسؤول اجتماع آل سعد', desc: 'جهّز المكان والغداء والمسابقة والكلمة\n' + url, alarms: ['-PT156H', '-PT36H'] }))); toast('افتح الملف وأضفه لتقويمك، بيذكرك قبل دورك بأسبوع وبيومين'); }
    else { icsFile('ijtima-alsaad.ics', [{ uid: 'weekly-' + C.me, date: nextSat(), title: 'اجتماع آل سعد الأسبوعي', rrule: 'FREQ=WEEKLY;BYDAY=SA', desc: url, alarms: ['-PT36H'] }]); toast('افتح الملف وأضفه لتقويمك، بيذكرك كل خميس'); }
  },
  async apolDecide(d) { const a = S.apol[d.id]; if (!a) return; if (await W(() => B.set('apolreview/' + d.id, { v: d.v, note: d.note || '', apAt: a.at || 0, by: C.me, at: Date.now() }), d.v === 'accept' ? 'تم قبول الاعتذار' : 'تم رفض الاعتذار')) close(); },
  apolReject(d) { const a = S.apol[d.id]; if (!a) return; modal(bar('رفض الاعتذار') + `<p><b>${esc(mname(a.member))}</b> — ${esc(fG.format(D(a.date)))}</p><div class="note">${esc(a.reason)}</div><form data-form="apolReject" data-id="${esc(d.id)}"><label for="rj">سبب الرفض (اختياري، يشوفه العضو)</label><input id="rj" name="note" maxlength="200" placeholder="مثلاً: نحتاجك هالأسبوع"><button class="btn d" style="width:100%;margin-top:14px">رفض الاعتذار</button></form>`); },
  unapologize(d) { confirmBox('إلغاء اعتذارك عن هذا الاجتماع؟', () => W(() => B.del('apologies/' + d.date + '_' + S.uid), 'تم إلغاء الاعتذار')); },
  editContest(d) {
    const c = d.id ? S.contests[d.id] : null; const ns = nextSat();
    const ds = C.sch.list.filter(w => !w.skip && (C.admin || mine_(w)) && w.date >= add(today(), -60));
    if (c && !ds.find(w => w.date === c.date)) ds.unshift({ date: c.date, members: respOf(c.date) });
    if (!ds.length) return toast('يضيف المسابقة مسؤول الأسبوع أو المشرف', 1);
    const sel = c ? c.date : (ds.find(w => w.date >= ns) || ds[0]).date; const tA = new Set(c ? c.teamA : []), tB = new Set(c ? c.teamB : []);
    modal(bar(c ? 'تعديل المسابقة (فرق)' : '👥 مسابقة فرق جديدة') + `<form data-form="contest" data-id="${esc(d.id || '')}">
  <label for="ct">اسم المسابقة</label><input id="ct" name="title" maxlength="60" value="${esc(c ? c.title || 'مسابقة ألغاز' : 'مسابقة ألغاز')}">
  <label for="cd">الاجتماع</label><select id="cd" name="date">${ds.map(w => `<option value="${w.date}" ${w.date === sel ? 'selected' : ''}>${esc(fG.format(D(w.date)))}</option>`).join('')}</select>
  <label for="ch">مين اللي يقدّم المسابقة؟</label><select id="ch" name="host" required><option value="">اختر</option>${MEM().map(m => `<option value="${esc(m.id)}" ${c && c.host === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
  <label>الفرق</label><div class="list">${MEM().filter(m => m.active !== false).map(m => `<div><span class="grow">${esc(m.name)}</span><select name="t_${esc(m.id)}" style="width:150px" aria-label="فريق ${esc(m.name)}"><option value="">لا يشارك</option><option value="A" ${tA.has(m.id) ? 'selected' : ''}>الفريق الأول</option><option value="B" ${tB.has(m.id) ? 'selected' : ''}>الفريق الثاني</option></select></div>`).join('')}</div>
  <button class="btn p" style="width:100%;margin-top:14px">${c ? 'حفظ' : 'إضافة المسابقة'}</button></form>`);
  },
  newSolo() { A.editSolo({}); },
  editSolo(d) {
    const c = d.id ? S.contests[d.id] : null;
    const ds = C.sch.list.filter(w => !w.skip && (C.admin || mine_(w)) && w.date >= add(today(), -60));
    if (c && !ds.find(w => w.date === c.date)) ds.unshift({ date: c.date });
    if (!ds.length) return toast('يضيف المسابقة مسؤول الأسبوع أو المشرف', 1);
    const sel = c ? c.date : (ds.find(w => w.date >= today()) || ds[0]).date; const host = c ? c.host : C.me;
    const parts = new Set(c ? c.parts : MEM().filter(m => m.active !== false && m.id !== host).map(m => m.id));
    const pm = c ? c.mode === 'places' : d.mode === 'places';
    modal(bar(c ? 'تعديل المسابقة (فردية)' : pm ? '🏅 مسابقة فردية بالمراكز' : '🙋 مسابقة فردية جديدة') + `<form data-form="solo" data-id="${esc(d.id || '')}"><label for="st2">اسم المسابقة</label><input id="st2" name="title" maxlength="60" value="${esc(c ? c.title || 'خمّن الشخصية' : pm ? 'مسابقة فردية' : 'خمّن الشخصية')}"><label for="sd2">الاجتماع</label><select id="sd2" name="date">${ds.map(w => `<option value="${w.date}" ${w.date === sel ? 'selected' : ''}>${esc(fG.format(D(w.date)))}</option>`).join('')}</select>
    <label for="sh2">مين يقدّمها؟</label><select id="sh2" name="host">${MEM().map(m => `<option value="${esc(m.id)}" ${m.id === host ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select>
    <label>المتسابقين</label><div class="list">${MEM().filter(m => m.active !== false).map(m => `<div><label class="row grow" style="margin:0;font-weight:500"><input type="checkbox" name="p_${esc(m.id)}" ${parts.has(m.id) ? 'checked' : ''}> ${esc(m.name)}</label></div>`).join('')}</div>
    ${pm ? `<input type="hidden" name="mode" value="places"><label for="spl">نقاط المراكز بالترتيب (الأول، الثاني، الثالث...)</label><input id="spl" name="places" inputmode="numeric" value="${esc((c && c.places ? c.places : [100, 80, 60, 40, 20, 10]).join('، '))}" placeholder="مثال: 100، 80، 60، 40، 20، 10"><p class="mute">اكتب نقاط كل مركز وافصل بينها بفاصلة. تقدر تزيد أو تنقص المراكز وتغيّر النقاط متى ما بغيت.</p><p class="mute">في الاجتماع تختار مين أخذ كل مركز، وبعدين «اعتمد النتيجة».</p>` : `<p class="mute">في الاجتماع تضغط + لكل تخمين صحيح، وفي الآخر «إعلان الفائز».</p>`}<button class="btn p" style="width:100%;margin-top:10px">${c ? 'حفظ' : 'إضافة المسابقة'}</button></form>`);
  },
  async soloStep(d) { const c = S.contests[d.id]; if (!c) return; const sc = { ...(c.scores || {}) }; sc[d.m] = Math.max(0, (Number(sc[d.m]) || 0) + Number(d.n)); await W(() => B.set('contests/' + d.id, { ...c, scores: sc })); },
  async soloWin(d) { const c = S.contests[d.id]; if (!c) return; const sc = c.scores || {}; const max = Math.max(0, ...(c.parts || []).map(p => Number(sc[p]) || 0)); if (!max) return toast('سجّل النقاط أول', 1); const winners = (c.parts || []).filter(p => (Number(sc[p]) || 0) === max); await W(() => B.set('contests/' + d.id, { ...c, winners, winner: 'S' }), '🏆 فاز ' + winners.map(mname).join(' و')); },
  async placesWin(d) { const c = S.contests[d.id]; if (!c) return; const ord = (c.order || []); if (!ord[0]) return toast('اختر صاحب المركز الأول أول', 1); const ids = ord.filter(Boolean); if (new Set(ids).size !== ids.length) return toast('فيه شخص مكرر في أكثر من مركز', 1); await W(() => B.set('contests/' + d.id, { ...c, winners: [ord[0]], winner: 'S' }), '🏆 الأول ' + mname(ord[0])); },
  async soloUndo(d) { const c = S.contests[d.id]; if (c) await W(() => B.set('contests/' + d.id, { ...c, winners: [], winner: null }), 'تم التراجع عن النتيجة'); },
  async win(d) {
    const c = S.contests[d.id]; if (!c) return;
    await W(() => B.set('contests/' + d.id, { ...c, winner: d.t || null }), d.t ? `🏆 فاز ${teamName(d.t)} — ${POINTS} نقطة لكل عضو` : 'تم التراجع عن النتيجة');
  },
  delContest(d) { confirmBox('حذف هذه المسابقة؟', () => W(() => B.del('contests/' + d.id), 'تم الحذف')); }
};
async function issueCode(mid, revoke) {
  let code = gen(); const ops = [{ op: 'set', path: 'codes/' + code, data: { member: mid } }];
  if (revoke) {
    for (const c of Object.keys(S.codes)) if (S.codes[c].member === mid) ops.push({ op: 'del', path: 'codes/' + c });
    for (const [u, l] of Object.entries(S.links)) if (l.member === mid) ops.push({ op: 'del', path: 'links/' + u });
  }
  return (await W(() => B.batch(ops))) ? code : null;
}

const F = {
  async setup(fd, f) {
    const lines = String(fd.get('names')).split('\n').map(l => l.trim()).filter(Boolean);
    const meName = String(fd.get('me')).trim(); const start = nextSat(String(fd.get('start')));
    const ops = [], rotation = [], byName = {}; let order = 0;
    for (const l of lines) {
      const ids = l.split('+').map(n => n.trim()).filter(Boolean).map(n => { const id = 'm' + rid(); byName[n] = id; ops.push({ op: 'set', path: 'members/' + id, data: { name: n, active: true, order: ++order, role: n === meName ? 'admin' : 'member' } }); return id; });
      rotation.push(ids.join('+'));
    }
    const meId = byName[meName]; if (!meId) return toast('اكتب اسمك كما هو مكتوب في القائمة', 1);
    const codes = {}; for (const id of Object.values(byName)) { const c = gen(); codes[id] = c; ops.push({ op: 'set', path: 'codes/' + c, data: { member: id } }); }
    ops.push({ op: 'set', path: 'config/schedule', data: { startDate: start, rotation, exceptions: {}, manual: {} } });
    ops.push({ op: 'set', path: 'links/' + S.uid, data: { member: meId, code: codes[meId], at: Date.now() } });
    ops.push({ op: 'set', path: 'meta/setup', data: { at: Date.now() } });
    f.querySelector('button').disabled = true;
    if (await W(() => B.batch(ops), 'تم إعداد التطبيق، أهلاً ' + meName)) { S.atab = 'members'; location.hash = 'admin'; } else f.querySelector('button').disabled = false;
  },
  async join(fd, f) {
    const code = String(fd.get('code') || '').trim().toUpperCase().replace(/\s+/g, ''); if (!code) return;
    const btn = f.querySelector('button'); btn.disabled = true;
    try {
      const s = await B.get('codes/' + code);
      if (!s.exists) { toast('الكود غير صحيح', 1); btn.disabled = false; return; }
      await B.set('links/' + S.uid, { member: s.data().member, code, at: Date.now() });
      toast('أهلاً ' + (S.members[s.data().member]?.name || ''));
    } catch (e) { console.error(e); toast('الكود غير صحيح أو انتهى', 1); btn.disabled = false; }
  },
  async meet(fd, f) {
    const d = f.dataset.date;
    if (await W(() => B.set('meetings/' + d, { ...(S.meetings[d] || {}), place: fd.get('place'), lunch: fd.get('lunch'), quiz: fd.get('quiz'), speech: fd.get('speech'), notes: fd.get('notes'), by: C.me, at: Date.now() }), 'تم حفظ تفاصيل الاجتماع')) close();
  },
  async swap(fd, f) {
    const a = f.dataset.date, b = fd.get('b'); const w = C.sch.out[b]; if (!w || !w.members.length) return;
    const doc = S.sreq[S.uid] || { reqs: {} }; const id = rid();
    if (await W(() => B.set('swapreq/' + S.uid, { member: C.me, reqs: { ...(doc.reqs || {}), [id]: { from: C.me, to: w.members[0], toSlot: w.members, dateA: a, dateB: b, note: String(fd.get('note') || ''), at: Date.now() } } }), 'أُرسل الطلب إلى ' + names(w.members))) close();
  },
  async week(fd, f) {
    const d = f.dataset.date; const cfg = S.cfg || {}; const ex = { ...(cfg.exceptions || {}) }, man = { ...(cfg.manual || {}) };
    if (fd.get('skip')) ex[d] = String(fd.get('reason') || 'لا يوجد اجتماع'); else delete ex[d];
    const m = fd.get('m'); if (m && !fd.get('skip')) man[d] = m; else delete man[d];
    if (await W(() => putCfg({ exceptions: ex, manual: man }), 'تم تحديث الجدول')) close();
  },
  async member(fd) {
    const id = 'm' + rid(); const name = String(fd.get('name')).trim(); const code = gen();
    const ops = [{ op: 'set', path: 'members/' + id, data: { name, active: true, order: MEM().length + 1, role: 'member' } }, { op: 'set', path: 'codes/' + code, data: { member: id } }];
    if (fd.get('rot')) ops.push({ op: 'set', path: 'config/schedule', data: { ...(S.cfg || {}), rotation: pack([...((S.cfg && S.cfg.rotation) || []), id]) } });
    if (await W(() => B.batch(ops))) { close(); modal(bar('تمت إضافة ' + esc(name)) + `<p>كوده للدخول:</p><p style="text-align:center"><code class="code" style="font-size:26px">${esc(code)}</code></p><p class="mute">من قائمة الأعضاء اضغط «نسخ الدعوة» وأرسلها له في الواتساب.</p>`); }
  },
  async rename(fd, f) { const m = S.members[f.dataset.id]; if (await W(() => B.set('members/' + f.dataset.id, { ...m, name: String(fd.get('name')).trim() }), 'تم التعديل')) close(); },
  async start(fd) { const d = String(fd.get('d')); if (d) await W(() => putCfg({ startDate: nextSat(d) }), 'تم حفظ تاريخ البداية'); },
  async ann(fd, f) { if (await W(() => B.set('announcements/' + rid(), { text: String(fd.get('text')).trim(), pinned: !!fd.get('pinned'), at: Date.now(), by: C.me }), 'تم نشر الإعلان')) f.reset(); },
  async upload(fd, f) {
    const files = S.pending ? [...S.pending] : []; const cap = String(fd.get('caption') || '').trim(); const date = fd.get('date');
    if (!files.length && !cap) return toast('اكتب وصفاً للذكرى', 1);
    const st = $('#upst'); const btn = f.querySelector('button.p'); btn.disabled = true; let ok = 0;
    try {
      if (!files.length) { await B.set('memories/' + rid(), { date, caption: cap, by: C.me, uid: S.uid, at: Date.now() }); ok = 1; }
      for (const [i, file] of files.entries()) {
        st.textContent = `جارٍ تجهيز ${i + 1} من ${files.length}…`;
        let p; try { p = await prepare(file); } catch (e) { toast(e.message === 'big' ? 'المقطع أكبر من 40 ميجابايت' : 'تعذّر قراءة الملف', 1); continue; }
        await saveMedia(p, date, cap, pr => st.textContent = `جارٍ رفع ${i + 1} من ${files.length}… ${Math.round(pr * 100)}٪`); ok++;
      }
      S.pending = null; close(); if (ok) toast(files.length ? `تم حفظ ${ok > 1 ? ok + ' ملفات' : 'الذكرى'} في ألبوم الاجتماع` : 'تم حفظ الذكرى');
    } catch (e) { console.error(e); toast('تعذّر الرفع، تحقق من الاتصال', 1); btn.disabled = false; st.textContent = ''; }
  },
  async apology(fd, f) {
    if (f.dataset.date !== nextSat()) return toast('الاعتذار متاح للاجتماع القادم فقط', 1);
    const reason = String(fd.get('reason') || '').trim(); if (reason.length < 3) return toast('اكتب سبب الاعتذار', 1);
    if (await W(() => B.set('apologies/' + f.dataset.date + '_' + S.uid, { date: f.dataset.date, member: C.me, reason, at: Date.now() }), 'وصل اعتذارك للمسؤول')) close();
  },
  async complTo(fd) { const m = String(fd.get('m') || ''); if (!S.members[m]) return; await W(() => B.set('config/feedback', { complTo: m, fromUid: S.uid, at: Date.now() }), 'شكاويك صارت تروح لـ' + mname(m)); },
  async compl(fd) { const text = String(fd.get('text') || '').trim(); if (text.length < 3) return toast('اكتب الشكوى', 1); const doc = (S.compl || {})[S.uid] || {}; const id = rid(); if (await W(() => B.set('complaints/' + S.uid, { member: C.me, items: { ...(doc.items || {}), [id]: { text, anon: !!fd.get('anon'), status: 'open', at: Date.now() } } }), 'وصلت شكواك للمشرف')) { close(); S.ftab = 'compl'; render(); } },
  async complReply(fd, f) { const reply = String(fd.get('reply') || '').trim(); if (!reply) return toast('اكتب الرد', 1); const doc = S.compl[f.dataset.u] || S.complIn[f.dataset.u]; const it = doc && doc.items && doc.items[f.dataset.id]; if (!it) return; await W(() => B.set('complaints/' + f.dataset.u, { ...doc, items: { ...doc.items, [f.dataset.id]: { ...it, reply, replyBy: C.me, status: 'closed', replyAt: Date.now() } } }), 'تم إرسال الرد'); },
  async idea(fd) { const text = String(fd.get('text') || '').trim(); if (text.length < 3) return toast('اكتب الاقتراح', 1); const cat = IDEA_CAT.includes(fd.get('cat')) ? fd.get('cat') : 'أخرى'; if (await W(() => B.set('ideas/' + rid(), { cat, text, member: C.me, uid: S.uid, done: false, at: Date.now() }), 'وصل اقتراحك 💡')) close(); },
  async apolReject(fd, f) { await A.apolDecide({ id: f.dataset.id, v: 'reject', note: String(fd.get('note') || '').trim() }); },
  async rating(fd, f) {
    const d = f.dataset.date; const n = S._stars || 0; if (n < 1) return toast('اختر عدد النجوم', 1);
    if (d > today()) return toast('التقييم يفتح يوم الاجتماع', 1);
    if (await W(() => B.set('ratings/' + d + '_' + S.uid, { date: d, stars: n, comment: String(fd.get('comment') || '').trim(), at: Date.now() }), 'شكراً، وصل تقييمك ⭐')) close();
  },
  async solo(fd, f) {
    const id = f.dataset.id || rid(); const prev = S.contests[id] || {}; const parts = MEM().filter(m => fd.get('p_' + m.id)).map(m => m.id);
    if (parts.length < 2) return toast('اختر متسابقين اثنين على الأقل', 1);
    const pm = fd.get('mode') === 'places', places = pm ? parsePlaces(fd.get('places')) : null;
    if (pm && !places.length) return toast('اكتب نقاط المراكز، مثل: 100، 70، 50', 1);
    const extra = pm ? { mode: 'places', places, order: (prev.order || []).slice(0, places.length).map(x => parts.includes(x) ? x : '') } : {};
    if (await W(() => B.set('contests/' + id, { kind: 'solo', title: String(fd.get('title') || '').trim() || (pm ? 'مسابقة فردية' : 'خمّن الشخصية'), date: fd.get('date'), host: fd.get('host'), parts, scores: prev.scores || {}, winners: prev.winners || [], winner: prev.winner || null, teamA: [], teamB: [], by: prev.by || C.me, at: prev.at || Date.now(), ...extra }), f.dataset.id ? 'تم حفظ التعديل' : 'تمت إضافة المسابقة')) { close(); if (location.hash !== '#contests' && location.hash !== '#meeting') location.hash = 'contests'; }
  },
  async contest(fd, f) {
    const id = f.dataset.id || rid(); const prev = S.contests[id] || {}; const teamA = [], teamB = [];
    for (const m of MEM()) { const t = fd.get('t_' + m.id); if (t === 'A') teamA.push(m.id); if (t === 'B') teamB.push(m.id); }
    if (!fd.get('host')) return toast('اختر مقدّم المسابقة', 1);
    if (!teamA.length || !teamB.length) return toast('لازم يكون في كل فريق عضو واحد على الأقل', 1);
    if (await W(() => B.set('contests/' + id, { title: String(fd.get('title') || '').trim() || 'مسابقة ألغاز', date: fd.get('date'), host: fd.get('host'), teamA, teamB, winner: prev.winner || null, by: prev.by || C.me, at: prev.at || Date.now() }), f.dataset.id ? 'تم حفظ التعديل' : 'تمت إضافة المسابقة')) { close(); if (location.hash !== '#contests' && location.hash !== '#meeting') location.hash = 'contests'; }
  }
};

document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (!t) return; const fn = A[t.dataset.act]; if (fn) { e.preventDefault(); e.stopPropagation(); fn(t.dataset, t); } });
document.addEventListener('submit', e => { const f = e.target; const fn = F[f.dataset.form]; if (!fn) return; e.preventDefault(); fn(new FormData(f), f); });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.matches && t.matches('select[data-rank]')) { const c = S.contests[t.dataset.rank]; if (!c) return; const ord = (c.places || []).map((_, i) => (c.order || [])[i] || ''); ord[+t.dataset.i] = t.value; await W(() => B.set('contests/' + t.dataset.rank, { ...c, order: ord })); return; } if (!t.matches || !t.matches('input[data-pick]')) return; const fs = [...t.files]; t.value = ''; if (!fs.length) return;
  S.pending = fs; S.pending.forEach(f => { try { f._u = URL.createObjectURL(f); } catch (x) { } }); A.upload({ keep: 1 });
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
addEventListener('hashchange', () => { if (location.hash === '#meeting' && !S.sel) S.sel = nextSat(); render(); scrollTo(0, 0); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.bip = e; });

/* ---------- الاتصال ---------- */
let rt = 0; const later = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(render); };
const unsubs = [];
const onErr = e => { console.error(e); };
function colMap(path, key, tries = 0) {
  let u = null; const h = { stop: () => u && u() };
  u = B.subCol(path, m => { S[key] = m; later(); }, e => { console.warn(path, e && e.code); if (tries < 4) setTimeout(() => { const n = colMap(path, key, tries + 1); h.stop = n.stop; }, 1500 * (tries + 1)); });
  unsubs.push(() => h.stop()); return h;
}
function startMemberSubs(admin) {
  if (S.subsOn === (admin ? 'admin' : 'member')) return;
  unsubs.splice(0).forEach(u => u());
  S.subsOn = admin ? 'admin' : 'member';
  colMap('members', 'members'); colMap('meetings', 'meetings'); colMap('memories', 'memories'); colMap('contests', 'contests'); colMap('announcements', 'ann'); colMap('swapreq', 'sreq'); colMap('swapans', 'sans'); colMap('apologies', 'apol'); colMap('ratings', 'rate'); colMap('apolreview', 'arev'); colMap('ideas', 'ideas');
  const cfgSub = (t = 0) => { const u = B.subDoc('config/schedule', s => { S.cfg = s.exists ? s.data() : { startDate: nextSat(), rotation: [] }; later(); }, () => { if (t < 4) setTimeout(() => cfgSub(t + 1), 1500 * (t + 1)); }); unsubs.push(u); }; cfgSub();
  if (admin) { colMap('links', 'links'); colMap('codes', 'codes'); colMap('complaints', 'compl'); }
  else unsubs.push(B.subDoc('complaints/' + S.uid, s => { S.compl = s.exists ? { [S.uid]: s.data() } : {}; later(); }, () => { }));
  let inSub = null; unsubs.push(() => { if (inSub) { inSub(); inSub = null; } });
  unsubs.push(B.subDoc('config/feedback', s => { S.fbcfg = s.exists ? s.data() : {}; if (inSub) { inSub(); inSub = null; } S.complIn = {}; const f = S.fbcfg; if (S.myLink && f.complTo === S.myLink.member && f.fromUid && f.fromUid !== S.uid) inSub = B.subDoc('complaints/' + f.fromUid, x => { S.complIn = x.exists ? { [f.fromUid]: x.data() } : {}; later(); }, () => { }); later(); }, () => { }));
}
async function boot() {
  const slow = setTimeout(() => { S.slow = true; later(); }, 8000);
  try {
    B = window.__MOCK_BACKEND || await firebaseBackend();
    S.uid = await B.signIn();
    let gotSetup = false, gotLink = false;
    const ready = () => { if (gotSetup && gotLink && S.phase !== 'ready') { S.phase = 'ready'; clearTimeout(slow); } later(); };
    B.subDoc('meta/setup', s => { S.setup = s.exists ? s.data() : null; gotSetup = true; ready(); }, e => { console.error(e); S.phase = 'error'; S.err = 'تأكد من إعدادات Firebase وقواعد الحماية.'; later(); });
    B.subDoc('links/' + S.uid, s => {
      if (s.pending) return; // انتظر تأكيد السيرفر قبل قراءة البيانات
      const prevM = S.myLink && S.myLink.member;
      S.myLink = s.exists ? s.data() : null; gotLink = true;
      if (S.myLink && S.subsOn && prevM === S.myLink.member) { ready(); return; }
      if (S.myLink) {
        startMemberSubs(false);
        // ترقية الاشتراكات إن كان مشرفاً
        B.get('members/' + S.myLink.member).then(m => { if (m.exists && m.data().role === 'admin') startMemberSubs(true); }).catch(() => { });
      } else { unsubs.splice(0).forEach(u => u()); S.subsOn = false; S.members = {}; }
      ready();
    }, e => { console.error(e); gotLink = true; S.myLink = null; ready(); }, true);
  } catch (e) { console.error(e); clearTimeout(slow); S.phase = 'error'; S.err = String(e && e.message || '').includes('config') ? 'إعدادات Firebase غير موجودة في ملف config.js' : 'تحقق من اتصالك بالإنترنت ثم أعد المحاولة.'; render(); }
}

async function firebaseBackend() {
  const cfg = window.FIREBASE_CONFIG; if (!cfg || !cfg.apiKey || cfg.apiKey.startsWith('ضع')) throw new Error('config');
  const base = `https://www.gstatic.com/firebasejs/${FB}/`;
  const [appM, authM, fsM] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
  const app = appM.initializeApp(cfg);
  const auth = authM.getAuth(app);
  let fs; try { fs = fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }) }); } catch (e) { fs = fsM.getFirestore(app); }
  const wrap = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), pending: !!(s.metadata && s.metadata.hasPendingWrites) });
  return {
    async signIn() {
      await new Promise(r => { const u = authM.onAuthStateChanged(auth, () => { u(); r(); }); });
      if (!auth.currentUser) await authM.signInAnonymously(auth);
      return auth.currentUser.uid;
    },
    set: (p, d) => fsM.setDoc(fsM.doc(fs, p), d),
    del: p => fsM.deleteDoc(fsM.doc(fs, p)),
    get: async p => wrap(await fsM.getDoc(fsM.doc(fs, p))),
    subDoc: (p, cb, err, meta) => fsM.onSnapshot(fsM.doc(fs, p), { includeMetadataChanges: !!meta }, s => cb(wrap(s)), err),
    subCol: (p, cb, err) => fsM.onSnapshot(fsM.collection(fs, p), s => { const o = {}; s.forEach(d => o[d.id] = d.data()); cb(o); }, err),
    async batch(ops) {
      for (let i = 0; i < ops.length; i += 450) {
        const b = fsM.writeBatch(fs);
        for (const o of ops.slice(i, i + 450)) o.op === 'del' ? b.delete(fsM.doc(fs, o.path)) : b.set(fsM.doc(fs, o.path), o.data);
        await b.commit();
      }
    },
    bytes: u8 => fsM.Bytes.fromUint8Array(u8),
    u8: b => b.toUint8Array()
  };
}

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
boot();
