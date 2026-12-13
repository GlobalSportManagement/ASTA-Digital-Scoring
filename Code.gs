/**
 * ASTA DIGITAL SCORING — Seni Tarung Tradisi (multi event, multi peran)
 * Google Apps Script: Code.gs  (pasangannya: Index.html)
 *
 * Link:
 *   /exec                         -> halaman awal: Buat Event, Gabung Event, Riwayat Event
 *   /exec?ev=KODE                 -> pilih peran untuk event itu
 *   /exec?ev=KODE&role=admin      -> Admin (data atlet, daftar partai, riwayat & rekap)
 *   /exec?ev=KODE&role=dewan      -> Dewan Hakim
 *   /exec?ev=KODE&role=wasit      -> Wasit/Juri
 *   /exec?ev=KODE&role=timer      -> Time Keeper
 *   /exec?ev=KODE&role=tv         -> Monitor/TV
 *
 * Data disimpan di Google Sheet (tab Event, Partai, Rekap Pertandingan).
 */

// ====== PENGATURAN ======
var SHEET_ID = '';   // ISI dengan ID Google Sheet Anda (bagian di antara /d/ dan /edit pada link Sheet).
// Tidak ada PIN master. PIN tiap peran diatur PER EVENT
// (saat Buat Event, dan bisa diubah di halaman Admin).
// ========================

var TTL = 21600;

function doGet(e) {
  var p = (e && e.parameter) || {};
  var t = HtmlService.createTemplateFromFile('Index');
  t.role = p.role || '';
  t.ev = (p.ev || '').toUpperCase();
  // Bila dibuka lewat halaman GitHub Pages (iframe), semua link navigasi memakai alamat github.io
  var w = String(p.wrap || '');
  t.url = /^https:\/\/[a-z0-9-]+\.github\.io\/[A-Za-z0-9._\-\/]*$/.test(w) ? w : ScriptApp.getService().getUrl();
  return t.evaluate()
    .setTitle('ASTA Digital Scoring')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ================= API (untuk tampilan yang di-host di GitHub Pages) =================
// Tampilan di GitHub mengirim POST {fn, args} lalu menerima JSON {ok, r} atau {ok:false, e}.
var API_FNS = ['getState', 'cekPin', 'listEvents', 'createEvent', 'getRiwayat',
  'claimSeat', 'addScore', 'undoScore', 'removeHit', 'resetMyRound', 'seniSet', 'seniSend',
  'timerAct', 'seniTimer',
  'setDecision', 'dewanAddAll', 'dewanAdd', 'delEntry', 'seniUnlock', 'seniPick', 'seniFix',
  'getPartai', 'savePartai', 'delPartai', 'activatePartai', 'resetActive', 'setActiveCfg', 'setEventInfo',
  'setEventStatus', 'setPins', 'setOfficials', 'releaseSeat', 'setShow', 'adminDecision', 'adminSeniDecision', 'simpanPartai',
  'setInfo', 'newMatch'];
function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (API_FNS.indexOf(req.fn) < 0) throw new Error('Fungsi tidak dikenal: ' + req.fn);
    var fn = (typeof globalThis !== 'undefined' ? globalThis : this)[req.fn];
    out = { ok: true, r: fn.apply(null, req.args || []) };
  } catch (err) {
    out = { ok: false, e: (err && err.message) || String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ================= SHEET =================
function ss_() {
  try { if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID); } catch (e) {}
  var a = null; try { a = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (a) return a;
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  a = SpreadsheetApp.create('ASTA Digital Scoring'); props.setProperty('SHEET_ID', a.getId()); return a;
}
function tab_(name, head) {
  var s = ss_(), sh = s.getSheetByName(name) || s.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  } else if (String(sh.getRange(1, head.length).getValue()) !== head[head.length - 1]) {
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');   // kolom baru ditambahkan
  }
  return sh;
}
function rows_(sh, cols) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, cols.length).getValues().map(function (r, i) {
    var o = { row: i + 2 }; cols.forEach(function (k, c) { o[k] = r[c]; }); return o;
  });
}
function vals_(o, cols) { return cols.map(function (k) { return o[k] === undefined ? '' : o[k]; }); }

// --- Event ---
var ECOLS = ['kode', 'nama', 'tanggal', 'tempat', 'status', 'jml', 'selesai', 'dibuat', 'rounds', 'dur', 'rest', 'jenis', 'form'];
var EHEAD = ['Kode', 'Nama Event', 'Tanggal', 'Tempat', 'Status', 'Jumlah Partai', 'Partai Selesai', 'Dibuat', 'Jumlah Ronde', 'Durasi Ronde (dtk)', 'Istirahat (dtk)', 'Jenis', 'Form Seni'];
function evCfg_(e) {
  e = e || {};
  return { rounds: Math.min(5, Math.max(1, Number(e.rounds) || 3)), dur: Math.max(30, Number(e.dur) || 120), rest: (e.rest === '' || e.rest == null) ? 60 : Math.max(0, Number(e.rest) || 0), extra: 120 };
}
function cfgIn_(x) { x = x || {}; return { rounds: Math.min(5, Math.max(1, Number(x.rounds) || 3)), dur: Math.max(30, Number(x.dur) || 120), rest: Math.max(0, Number(x.rest) || 0) }; }
function evTab_() { return tab_('Event', EHEAD); }
function evAll_() { return rows_(evTab_(), ECOLS).map(function (e) { e.kode = String(e.kode).toUpperCase(); e.tanggal = fmtD_(e.tanggal); e.dibuat = fmtD_(e.dibuat, 1); return e; }).filter(function (e) { return e.kode; }); }
function evGet_(kode) { kode = String(kode || '').toUpperCase(); return evAll_().filter(function (e) { return e.kode === kode; })[0]; }
function fmtD_(v, time) {
  if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, Session.getScriptTimeZone(), time ? 'dd/MM/yyyy HH:mm' : 'dd/MM/yyyy');
  return v === undefined || v === null ? '' : String(v);
}
function evCount_(kode) {
  try {
    var e = evGet_(kode); if (!e) return;
    var L = pAll_(kode);
    evTab_().getRange(e.row, 6, 1, 2).setValues([[L.length, L.filter(function (p) { return p.status === 'selesai'; }).length]]);
  } catch (x) {}
}

// --- Partai ---
var PCOLS = ['id', 'ev', 'no', 'kelas', 'pn', 'ps', 'hn', 'hs', 'rounds', 'dur', 'rest', 'status', 'hasil', 'pemenang', 'nilai'];
var PHEAD = ['ID', 'Kode Event', 'No', 'Kelas', 'Sudut Putih', 'Kontingen Putih', 'Sudut Hitam', 'Kontingen Hitam', 'Jumlah Ronde', 'Durasi (dtk)', 'Istirahat (dtk)', 'Status', 'Hasil', 'Pemenang', 'Nilai (Seni)'];
function pTab_() { return tab_('Partai', PHEAD); }
function pAll_(ev) {
  ev = String(ev).toUpperCase();
  return rows_(pTab_(), PCOLS).map(function (p) { p.id = String(p.id); p.ev = String(p.ev).toUpperCase(); return p; })
    .filter(function (p) { return p.id && p.ev === ev; })
    .sort(function (a, b) { return (Number(a.no) || 0) - (Number(b.no) || 0); });
}
function pStatus_(ev, id, status, hasil, pemenang) {
  var p = pAll_(ev).filter(function (x) { return x.id === String(id); })[0];
  if (p) pTab_().getRange(p.row, 12, 1, 3).setValues([[status, hasil || '', pemenang || '']]);
  evCount_(ev);
}

// --- Rekap per pertandingan ---
var RHEAD = ['Waktu', 'Kode Event', 'Nama Event', 'ID Partai', 'No', 'Kelas', 'Wasit', 'Juri', 'Nama Juri',
  'Sudut Putih', 'Kontingen Putih', 'Sudut Hitam', 'Kontingen Hitam', 'Nilai per Ronde (Putih : Hitam)',
  'Total Putih', 'Total Hitam', 'Pilihan Juri', 'Keputusan', 'Pemenang', 'Keterangan'];
function rTab_() { return tab_('Rekap Pertandingan', RHEAD); }
function writeRekap_(ev, d) {
  var s = d.s, I = s.info, e = evGet_(ev) || {}, sh = rTab_();
  var pid = s.pid || ('manual-' + (I.no || '') + '-' + (I.pn || '') + '-' + (I.hn || ''));
  // hapus rekap lama partai ini (bila diumumkan ulang)
  var n = sh.getLastRow() - 1;
  if (n > 0) {
    var ids = sh.getRange(2, 2, n, 3).getValues();
    for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]).toUpperCase() === ev && String(ids[i][2]) === pid) sh.deleteRow(i + 2);
  }
  var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
  var R = []; for (var r = 1; r <= s.total; r++) R.push(r);
  var win = s.dec.w === 'p' ? 'Putih - ' + I.pn : s.dec.w === 'h' ? 'Hitam - ' + I.hn : '-';
  var rows = [0, 1, 2].map(function (j) {
    var sum = function (c, r) { return d.logs[j].filter(function (x) { return x[2] === c && (r == null || x[1] === r); }).reduce(function (a, x) { return a + x[3]; }, 0); };
    var tp = sum('p'), th = sum('h');
    return [now, ev, e.nama || s.event || '', pid, I.no, I.kelas, I.wasit, 'Juri ' + (j + 1), I.j[j], I.pn, I.ps, I.hn, I.hs,
      R.map(function (r) { return (r > s.cfg.rounds ? 'RT' + (r - s.cfg.rounds) : 'R' + r) + ' ' + sum('p', r) + ' : ' + sum('h', r); }).join(' | '),
      tp, th, tp > th ? 'Putih' : th > tp ? 'Hitam' : 'Seri', s.dec.text, win, s.dec.note];
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, RHEAD.length).setValues(rows);
}

// ================= EVENT (halaman awal) =================
function listEvents() {
  return evAll_().map(function (e) { delete e.row; return e; }).reverse();
}
function createEvent(nama, tanggal, tempat, pins, jenis, form) {
  if (!String(nama || '').trim()) throw new Error('Nama event wajib diisi');
  var seen = {};
  ROLES_.forEach(function (r) { var v = String((pins && pins[r]) || '').trim(); if (!v) return; if (!/^\d{4,8}$/.test(v)) throw new Error('PIN ' + r + ' harus 4-8 angka'); if (seen[v]) throw new Error('Setiap peran harus punya PIN berbeda'); seen[v] = 1; });
  return withLock_(function () {
    var ada = evAll_().map(function (e) { return e.kode; }), kode;
    do { kode = String(Math.floor(1000 + Math.random() * 9000)); } while (ada.indexOf(kode) >= 0);
    evTab_().appendRow([kode, nama, tanggal || '', tempat || '', 'aktif', 0, 0,
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'), 3, 120, 60, jenis === 'seni' ? 'seni' : 'tarung', jenis === 'seni' ? (['mk', 'mk3'].indexOf(form) >= 0 ? form : 'gr') : '']);
    var P = {};
    var used = {};
    ROLES_.forEach(function (r) { var v = String((pins && pins[r]) || '').trim(); if (/^\d{4,8}$/.test(v)) { if (used[v]) throw new Error('Setiap peran harus punya PIN berbeda'); P[r] = v; used[v] = 1; } });
    ROLES_.forEach(function (r) { if (!P[r]) { var v; do { v = rndPin_(); } while (used[v]); P[r] = v; used[v] = 1; } });
    PropertiesService.getScriptProperties().setProperty('PIN_' + kode, JSON.stringify(P));
    logPin_(kode, P, 'Event dibuat');
    return { kode: kode, nama: nama, pins: P, jenis: jenis === 'seni' ? 'seni' : 'tarung' };
  });
}
function setEventStatus(ev, pin, status) {
  check_('admin', pin, ev);
  var e = evGet_(ev); if (!e) throw new Error('Event tidak ditemukan');
  evTab_().getRange(e.row, 5).setValue(status === 'selesai' ? 'selesai' : 'aktif');
  return listEvents();
}
function getRiwayat(ev) {
  var e = evGet_(ev); if (!e) throw new Error('Event ' + ev + ' tidak ditemukan');
  delete e.row;
  return { event: e, list: pAll_(ev).map(function (p) { delete p.row; return p; }), url: ss_().getUrl() };
}

// ================= STATE LIVE per event =================
function blankState_(ev) {
  var e = null; try { e = evGet_(ev); } catch (x) {}
  return {
    v: 1, pid: '', event: e ? e.nama : '', kode: ev,
    mode: e && e.jenis === 'seni' ? 'seni' : 'tarung', form: e && (e.form === 'mk' || e.form === 'mk3') ? e.form : 'gr',
    seni: { f: [{}, {}, {}, {}], sent: [false, false, false, false], t: { run: false, at: 0, acc: 0, done: false } }, rank: [],
    info: { partai: '', no: '', kelas: '', wasit: '', pn: '', ps: '', hn: '', hs: '', j: ['', '', ''] },
    cfg: { dur: 120, rest: 60, rounds: 3, extra: 120 },
    total: 3, round: 1,
    timer: { phase: 'idle', run: false, left: 120000, at: 0 },
    lock: { at: 0 },
    show: false, seats: {},
    dec: { type: 'AUTO', win: 'p', note: '', announced: false, text: '', w: '' }
  };
}
function K_(ev) { ev = String(ev || '').toUpperCase(); if (!/^[A-Z0-9]{3,10}$/.test(ev)) throw new Error('Kode event tidak valid'); return ['E' + ev + '_st', 'E' + ev + '_l0', 'E' + ev + '_l1', 'E' + ev + '_l2']; }
function load_(ev) {
  var keys = K_(ev), c = CacheService.getScriptCache(), got = c.getAll(keys);
  if (!got[keys[0]]) {
    var p = PropertiesService.getScriptProperties();
    got = {}; keys.forEach(function (k) { got[k] = p.getProperty(k); });
    if (!got[keys[0]]) {
      if (!evGet_(ev)) throw new Error('Event ' + ev + ' tidak ditemukan');
      got[keys[0]] = JSON.stringify(blankState_(String(ev).toUpperCase()));
    }
    keys.forEach(function (k, i) { if (!got[k]) got[k] = '[]'; });
    c.putAll(got, TTL);
  }
  return { ev: String(ev).toUpperCase(), s: JSON.parse(got[keys[0]]), logs: [JSON.parse(got[keys[1]]), JSON.parse(got[keys[2]]), JSON.parse(got[keys[3]])] };
}
function store_(d) {
  var keys = K_(d.ev), o = {};
  d.s.v = (d.s.v || 0) + 1;
  o[keys[0]] = JSON.stringify(d.s);
  [0, 1, 2].forEach(function (j) { o[keys[j + 1]] = JSON.stringify(d.logs[j]); });
  CacheService.getScriptCache().putAll(o, TTL);
  PropertiesService.getScriptProperties().setProperties(o);
}
function out_(d) { return { s: d.s, logs: d.logs, now: Date.now() }; }
var ROLES_ = ['admin', 'dewan', 'wasit', 'timer', 'koreksi'];
function pins_(ev) {
  var raw = PropertiesService.getScriptProperties().getProperty('PIN_' + String(ev).toUpperCase());
  return raw ? JSON.parse(raw) : {};
}
// Riwayat PIN per event (tab "Riwayat PIN")
var PINHEAD = ['Waktu', 'Kode Event', 'Nama Event', 'PIN Admin', 'PIN Dewan Hakim', 'PIN Wasit/Juri', 'PIN Time Keeper', 'PIN Koreksi', 'Keterangan'];
function logPin_(ev, P, ket) {
  try {
    var e = evGet_(ev) || {};
    tab_('Riwayat PIN', PINHEAD).appendRow([Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm'),
      String(ev).toUpperCase(), e.nama || '', "'" + (P.admin || ''), "'" + (P.dewan || ''), "'" + (P.wasit || ''), "'" + (P.timer || ''), "'" + (P.koreksi || ''), ket]);
  } catch (x) {}
}
function rndPin_() { return String(Math.floor(1000 + Math.random() * 9000)); }
function check_(role, pin, ev) {
  pin = String(pin || '').trim();
  var P = pins_(ev);
  if (role === 'admin' && !P.admin && /^\d{4,8}$/.test(pin)) {   // event lama tanpa PIN: PIN pertama yang dipakai Admin menjadi PIN Admin
    P.admin = pin; PropertiesService.getScriptProperties().setProperty('PIN_' + String(ev).toUpperCase(), JSON.stringify(P));
    logPin_(ev, P, 'PIN Admin diatur saat login pertama'); return;
  }
  if (!pin || pin !== String(P[role] || '')) throw new Error(role === 'koreksi' ? 'PIN koreksi salah' : 'PIN salah');
}
function withLock_(fn) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function mut_(ev, role, pin, fn) {
  check_(role, pin, ev);
  return withLock_(function () { var d = load_(ev); var r = fn(d); store_(d); return r || out_(d); });
}

function getState(ev) { return out_(load_(ev)); }
function cekPin(ev, role, pin) { check_(role, pin, ev); return true; }

// ================= WASIT / JURI =================
// Input juri terbuka sebelum ronde dimulai, saat berjalan/TI, dan sampai 15 detik setelah waktu habis
var GRACE_MS = 15000;
function inputOpen_(s) {
  var t = s.timer;
  if (!t.run) return true;   // belum dimulai / TI: tetap bisa input (antisipasi delay)
  return Date.now() - t.at < t.left + GRACE_MS;
}
function winOk_(d) {
  if (d.s.dec.announced) throw new Error('Partai sudah diumumkan, nilai terkunci');
  if (!inputOpen_(d.s)) throw new Error('Input terkunci: waktu ronde sudah habis lebih dari 15 detik');
}
function resetMyRound(ev, pin, j, dev) {
  return mut_(ev, 'wasit', pin, function (d) {
    seatOk_(d, Number(j), dev); winOk_(d);
    d.logs[Number(j)] = d.logs[Number(j)].filter(function (x) { return !(x[1] === d.s.round && !/^p\d$/.test(x[4]) && x[4] !== 'kor'); });
  });
}
function seatOk_(d, j, dev) {
  if (!dev || (d.s.seats || {})[j] !== dev) throw new Error('Posisi Juri ' + (Number(j) + 1) + ' bukan milik perangkat ini');
}
// Juri memilih posisi (Juri 1/2/3). Sekali dipilih, terkunci untuk perangkat itu.
function claimSeat(ev, pin, j, dev) {
  return mut_(ev, 'wasit', pin, function (d) {
    j = Number(j); var n = nJuri_(d.s); if (!(j >= 0 && j < n) || !dev) throw new Error('Posisi tidak valid');
    var se = d.s.seats = d.s.seats || {};
    if (se[j] && se[j] !== dev) throw new Error('Juri ' + (j + 1) + ' sudah dipakai perangkat lain');
    [0, 1, 2, 3].forEach(function (k) { if (k !== j && se[k] === dev) throw new Error('Perangkat ini sudah menjadi Juri ' + (k + 1)); });
    se[j] = dev;
  });
}
function releaseSeat(ev, pin, j) {
  check_('admin', pin, ev);
  withLock_(function () { var d = load_(ev); d.s.seats = d.s.seats || {}; delete d.s.seats[Number(j)]; store_(d); });
  return adminOut_(ev);
}
function addScore(ev, pin, j, c, v, code, dev) {
  return mut_(ev, 'wasit', pin, function (d) {
    seatOk_(d, Number(j), dev); winOk_(d);
    d.logs[Number(j)].push([Date.now() + '' + Math.floor(Math.random() * 1000), d.s.round, c, Number(v), code]);
  });
}
// Usap ke atas: kurangi 1 poin (hapus +1 terakhir sudut itu di ronde berjalan)
function removeHit(ev, pin, j, c, dev) {
  return mut_(ev, 'wasit', pin, function (d) {
    seatOk_(d, Number(j), dev); winOk_(d);
    var L = d.logs[Number(j)];
    for (var i = L.length - 1; i >= 0; i--) if (L[i][2] === c && L[i][1] === d.s.round && L[i][4] === 'hit') { L.splice(i, 1); return; }
    throw new Error('Belum ada +1 ' + (c === 'p' ? 'Putih' : 'Hitam') + ' di ronde ini');
  });
}
function undoScore(ev, pin, j, dev) {
  return mut_(ev, 'wasit', pin, function (d) {
    seatOk_(d, Number(j), dev); winOk_(d);
    var L = d.logs[Number(j)];   // hanya input juri sendiri (bukan pengurangan/koreksi Dewan)
    for (var i = L.length - 1; i >= 0; i--) if (!/^p\d$/.test(L[i][4]) && L[i][4] !== 'kor') { L.splice(i, 1); return; }
  });
}

// ================= TIME KEEPER =================
function timerAct(ev, pin, act) {
  return mut_(ev, 'timer', pin, function (d) {
    var s = d.s, t = s.timer, now = Date.now();
    var durOf = function (r) { return (r > s.cfg.rounds ? s.cfg.extra : s.cfg.dur) * 1000; };
    var el = t.run ? now - t.at : 0;
    if (act === 'start') {
      if (t.run && el >= t.left) { if (s.round < s.total) { s.round++; t.left = durOf(s.round); t.at = now; t.phase = 'fight'; } }
      else if (!t.run) { t.phase = 'fight'; t.run = true; t.at = now; }
    } else if (act === 'pause') {
      if (t.run && el < t.left) { t.left = t.left - el; t.run = false; t.phase = 'fight'; }
    } else if (act === 'next') { if (s.round < s.total) s.round++; t.phase = 'idle'; t.run = false; t.left = durOf(s.round); }
    else if (act === 'prev') { if (s.round > 1) s.round--; t.phase = 'idle'; t.run = false; t.left = durOf(s.round); }
    else if (act === 'reset') { t.phase = 'idle'; t.run = false; t.left = durOf(s.round); }
    else if (act === 'extra') { s.total++; s.round = s.total; t.phase = 'idle'; t.run = false; t.left = durOf(s.round); }
    else if (act === 'lock') { s.lock.at = s.lock.at ? 0 : now; }
    if (!t.run) t.at = 0;
  });
}

// ================= DEWAN HAKIM =================
function setInfo(ev, pin, info, cfg) {
  return mut_(ev, 'dewan', pin, function (d) {
    d.s.info = info;
    if (cfg) {
      var oldR = d.s.cfg.rounds;
      d.s.cfg.dur = Math.max(30, Number(cfg.dur) || 120);
      d.s.cfg.rest = Math.max(0, Number(cfg.rest) || 0);
      d.s.cfg.rounds = Math.min(5, Math.max(1, Number(cfg.rounds) || 3));
      d.s.total = Math.max(d.s.cfg.rounds, d.s.total + (d.s.cfg.rounds - oldR));
      if (!d.s.timer.run && d.s.timer.phase === 'idle') d.s.timer.left = (d.s.round > d.s.cfg.rounds ? d.s.cfg.extra : d.s.cfg.dur) * 1000;
    }
  });
}
function setShow(ev, pin, show) { return mut_(ev, 'admin', pin, function (d) { d.s.show = !!show; }); }
// Log koreksi & pengurangan (tab "Log Koreksi")
var KHEAD = ['Waktu', 'Kode Event', 'No Partai', 'Putih', 'Hitam', 'Ronde', 'Juri', 'Sudut', 'Nilai', 'Aksi'];
function logKor_(d, j, x, aksi) {
  try {
    var I = d.s.info;
    tab_('Log Koreksi', KHEAD).appendRow([Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'), d.ev, I.no, I.pn, I.hn,
      x[1] > d.s.cfg.rounds ? 'Tambahan ' + (x[1] - d.s.cfg.rounds) : x[1], j === 'all' ? 'Semua juri' : 'Juri ' + (Number(j) + 1), x[2] === 'p' ? 'Putih' : 'Hitam', x[3], aksi]);
  } catch (e) {}
}
// Koreksi per juri: perlu PIN Dewan + PIN Koreksi dari Admin
function delEntry(ev, pin, kpin, j, id) {
  check_('koreksi', kpin, ev);
  var gone;
  var r = mut_(ev, 'dewan', pin, function (d) {
    gone = d.logs[Number(j)].filter(function (x) { return x[0] === id; })[0];
    d.logs[Number(j)] = d.logs[Number(j)].filter(function (x) { return x[0] !== id; });
    if (gone) logKor_(d, j, gone, 'Koreksi: hapus input');
  });
  return r;
}
function dewanAdd(ev, pin, kpin, j, c, v, code) {
  check_('koreksi', kpin, ev);
  return mut_(ev, 'dewan', pin, function (d) {
    var x = [Date.now() + '' + Math.floor(Math.random() * 1000), d.s.round, c, Number(v), code || 'kor'];
    d.logs[Number(j)].push(x); logKor_(d, j, x, 'Koreksi: tambah nilai');
  });
}
// Pengurangan nilai (pelanggaran) untuk ketiga juri — cukup PIN Dewan
function dewanAddAll(ev, pin, c, v, code) {
  return mut_(ev, 'dewan', pin, function (d) {
    if (d.s.dec.announced) throw new Error('Partai sudah diumumkan, nilai terkunci');
    var id = Date.now() + '', x;
    [0, 1, 2].forEach(function (j) { x = [id + j, d.s.round, c, Number(v), code || 'kor']; d.logs[j].push(x); });
    logKor_(d, 'all', x, 'Pengurangan nilai');
  });
}
function decide_(ev, role, pin, upd) {
  var d2;
  var r = mut_(ev, role, pin, function (d) {
    var was = d.s.dec.announced; upd(d.s.dec);
    if (was !== d.s.dec.announced) d2 = d;
  });
  if (d2) {   // tulis ke Sheet di luar kunci
    try {
      if (d2.s.dec.announced) writeRekap_(d2.ev, d2);
      if (d2.s.pid) pStatus_(d2.ev, d2.s.pid, d2.s.dec.announced ? 'selesai' : 'aktif',
        d2.s.dec.announced ? d2.s.dec.text + (d2.s.dec.note ? ' - ' + d2.s.dec.note : '') : '', d2.s.dec.announced ? d2.s.dec.w : '');
    } catch (e) {}
  }
  return r;
}
// Dewan: keputusan khusus (KO/UD/WHT/MD/TT) — tidak mengumumkan
function setDecision(ev, pin, dec) {
  return decide_(ev, 'dewan', pin, function (x) {
    x.type = dec.type; x.win = dec.win; x.note = dec.note || ''; x.text = dec.text || ''; x.w = dec.w || '';
  });
}
// Admin: umumkan / batalkan pengumuman
function adminDecision(ev, pin, announced, text, w) {
  return decide_(ev, 'admin', pin, function (x) {
    x.announced = !!announced; x.text = text || x.text; x.w = w || '';
  });
}
function simpanPartai(ev, pin) {
  check_('admin', pin, ev);
  var d = load_(ev); writeRekap_(d.ev, d); return ss_().getUrl();
}
function newMatch(ev, pin) {
  return mut_(ev, 'dewan', pin, function (d) {
    var b = blankState_(d.ev);
    b.info.j = d.s.info.j; b.info.wasit = d.s.info.wasit; b.info.kelas = d.s.info.kelas;
    b.cfg = d.s.cfg; b.total = b.cfg.rounds; b.timer.left = b.cfg.dur * 1000; b.v = d.s.v; b.event = d.s.event; b.seats = d.s.seats || {};
    d.s = b; d.logs = [[], [], []];
  });
}

// ================= ADMIN =================
function adminOut_(ev) { var d = load_(ev); return { list: pAll_(ev), s: d.s, event: evGet_(ev), url: ss_().getUrl(), pins: pins_(ev) }; }
function setPins(ev, pin, pins) {
  check_('admin', pin, ev);
  var P = pins_(ev);
  ROLES_.forEach(function (r) {
    var v = String((pins && pins[r]) || '').trim();
    if (!/^\d{4,8}$/.test(v)) throw new Error('PIN ' + r + ' harus 4-8 angka');
    P[r] = v;
  });
  var u = {}; ROLES_.forEach(function (r) { u[P[r]] = (u[P[r]] || 0) + 1; });
  if (Object.keys(u).length < ROLES_.length) throw new Error('Setiap peran harus punya PIN berbeda');
  var old = pins_(ev), beda = ROLES_.filter(function (r) { return String(old[r] || '') !== P[r]; });
  PropertiesService.getScriptProperties().setProperty('PIN_' + String(ev).toUpperCase(), JSON.stringify(P));
  var nm = { admin: 'Admin', dewan: 'Dewan Hakim', wasit: 'Wasit/Juri', timer: 'Time Keeper', koreksi: 'Koreksi' };
  if (beda.length) logPin_(ev, P, 'PIN diubah: ' + beda.map(function (r) { return nm[r]; }).join(', '));
  return adminOut_(ev);
}
function getPartai(ev, pin) { check_('admin', pin, ev); return adminOut_(ev); }

function savePartai(ev, pin, p) {
  check_('admin', pin, ev);
  withLock_(function () {
    ev = String(ev).toUpperCase();
    var sh = pTab_(), L = pAll_(ev);
    var rec = { ev: ev, kelas: p.kelas || '', pn: p.pn || '', ps: p.ps || '', hn: p.hn || '', hs: p.hs || '', rounds: '', dur: '', rest: '' };
    var old = L.filter(function (x) { return x.id === String(p.id); })[0];
    if (old) {
      rec.rounds = old.rounds; rec.dur = old.dur; rec.rest = old.rest;
      rec.id = old.id; rec.no = p.no || old.no; rec.status = old.status; rec.hasil = old.hasil; rec.pemenang = old.pemenang;
      sh.getRange(old.row, 1, 1, PCOLS.length).setValues([vals_(rec, PCOLS)]);
      var d = load_(ev);
      if (d.s.pid === rec.id) {
        var I = d.s.info; I.no = String(rec.no); I.partai = String(rec.no); I.kelas = rec.kelas;
        I.pn = rec.pn; I.ps = rec.ps; I.hn = rec.hn; I.hs = rec.hs; store_(d);
      }
    } else {
      rec.id = String(Date.now());
      rec.no = p.no || (L.reduce(function (m, x) { return Math.max(m, Number(x.no) || 0); }, 0) + 1);
      rec.status = 'menunggu'; rec.hasil = ''; rec.pemenang = '';
      sh.appendRow(vals_(rec, PCOLS));
    }
    evCount_(ev);
  });
  return adminOut_(ev);
}
function delPartai(ev, pin, id) {
  check_('admin', pin, ev);
  withLock_(function () {
    var d = load_(ev);
    if (d.s.pid === String(id)) throw new Error('Partai aktif tidak bisa dihapus');
    var p = pAll_(ev).filter(function (x) { return x.id === String(id); })[0];
    if (p) pTab_().deleteRow(p.row);
    evCount_(ev);
  });
  return adminOut_(ev);
}
function activatePartai(ev, pin, id) {
  check_('admin', pin, ev);
  withLock_(function () {
    var L = pAll_(ev), p = L.filter(function (x) { return x.id === String(id); })[0];
    if (!p) throw new Error('Partai tidak ditemukan');
    var d = load_(ev), b = blankState_(d.ev);
    if (d.s.pid && d.s.pid !== p.id) {
      var prev = L.filter(function (x) { return x.id === d.s.pid; })[0];
      if (prev && prev.status === 'aktif') pStatus_(ev, prev.id, 'menunggu', '', '');
    }
    b.v = d.s.v; b.pid = p.id; b.seats = d.s.seats || {};
    b.info.j = d.s.info.j; b.info.wasit = d.s.info.wasit;
    b.info.partai = String(p.no); b.info.no = String(p.no); b.info.kelas = p.kelas;
    b.info.pn = p.pn; b.info.ps = p.ps; b.info.hn = p.hn; b.info.hs = p.hs;
    var ec = evCfg_(evGet_(ev));   // waktu bawaan event, kecuali partai ini punya waktu khusus
    b.cfg = { dur: Number(p.dur) || ec.dur, rest: (p.rest === '' || p.rest == null) ? ec.rest : Number(p.rest), rounds: Number(p.rounds) || ec.rounds, extra: 120 };
    b.total = b.cfg.rounds; b.timer.left = b.cfg.dur * 1000;
    d.s = b; d.logs = [[], [], []]; store_(d);
    if (p.status !== 'selesai') pStatus_(ev, p.id, 'aktif', '', '');
  });
  return adminOut_(ev);
}
function resetActive(ev, pin) {
  check_('admin', pin, ev);
  withLock_(function () {
    var d = load_(ev), s = d.s;
    s.round = 1; s.total = s.cfg.rounds; s.lock = { at: 0 }; s.show = false;
    s.timer = { phase: 'idle', run: false, left: s.cfg.dur * 1000, at: 0 };
    s.dec = { type: 'AUTO', win: 'p', note: '', announced: false, text: '', w: '' };
    s.seni = { f: [{}, {}, {}, {}], sent: [false, false, false, false], t: { run: false, at: 0, acc: 0, done: false } };
    d.logs = [[], [], []]; store_(d);
    if (s.pid) pStatus_(ev, s.pid, 'aktif', '', '');
  });
  return adminOut_(ev);
}
function setOfficials(ev, pin, wasit, juri) {
  check_('admin', pin, ev);
  withLock_(function () {
    var d = load_(ev);
    d.s.info.wasit = String(wasit || ''); d.s.info.j = [0, 1, 2, 3].map(function (j) { return String((juri && juri[j]) || ''); });
    store_(d);
  });
  return adminOut_(ev);
}
// Ubah waktu partai yang sedang main (cfg = null -> kembali ke bawaan event)
function setActiveCfg(ev, pin, cfg) {
  check_('admin', pin, ev);
  withLock_(function () {
    var d = load_(ev), s = d.s; if (!s.pid) throw new Error('Belum ada partai aktif');
    var k = cfg ? cfgIn_(cfg) : evCfg_(evGet_(ev));
    var oldR = s.cfg.rounds;
    s.cfg.rounds = k.rounds; s.cfg.dur = k.dur; s.cfg.rest = k.rest;
    s.total = Math.max(k.rounds, s.total + (k.rounds - oldR), s.round);
    if (!s.timer.run && s.timer.phase === 'idle') s.timer.left = (s.round > k.rounds ? s.cfg.extra : k.dur) * 1000;
    store_(d);
    var p = pAll_(ev).filter(function (x) { return x.id === s.pid; })[0];
    if (p) pTab_().getRange(p.row, 9, 1, 3).setValues([cfg ? [k.rounds, k.dur, k.rest] : ['', '', '']]);
  });
  return adminOut_(ev);
}
function setEventInfo(ev, pin, nama, tanggal, tempat, cfg) {
  check_('admin', pin, ev);
  withLock_(function () {
    var e = evGet_(ev); if (!e) throw new Error('Event tidak ditemukan');
    evTab_().getRange(e.row, 2, 1, 3).setValues([[nama, tanggal || '', tempat || '']]);
    if (cfg) { var k = cfgIn_(cfg); evTab_().getRange(e.row, 9, 1, 3).setValues([[k.rounds, k.dur, k.rest]]); }
    var d = load_(ev); d.s.event = nama; store_(d);
  });
  return adminOut_(ev);
}

// ================= SENI GERAK RASA =================
// Batas waktu peragaan & potongan (form Gerak Rasa): kurang dari 75 dtk -1, lebih dari 120 dtk -0,5
var SENI_MIN = 75, SENI_MAX = 120, POT_KURANG = 1, POT_LEBIH = 0.5;
function seni_(d) {
  var S = d.s.seni = d.s.seni || { f: [{}, {}, {}, {}], sent: [false, false, false, false], t: { run: false, at: 0, acc: 0, done: false } };
  while (S.f.length < 4) S.f.push({}); while (S.sent.length < 4) S.sent.push(false);
  return S;
}
function nJuri_(s) { return s.mode === 'seni' && s.form === 'mk3' ? 4 : 3; }
// Markah: Form A (Fashion) = bagian A, B, E · Form B = C, G, H · Form C = D, F, Senjata 2 & 3
// Juri 1 & 3 mengisi Form A + B; Juri 2 & 4 mengisi Form A + C
function mkGrp_(key) { var h = String(key).charAt(0); if (/^s[23]/.test(key)) return 'C'; return { a: 'A', b: 'A', e: 'A', c: 'B', g: 'B', h: 'B', d: 'C', f: 'C' }[h] || ''; }
function mkOk_(j, key) { var g = mkGrp_(key); return g === 'A' || (g === 'B' && j % 2 === 0) || (g === 'C' && j % 2 === 1); }
function seniSet(ev, pin, j, dev, key, val) {
  return mut_(ev, 'wasit', pin, function (d) {
    j = Number(j); seatOk_(d, j, dev);
    var S = seni_(d);
    if (d.s.dec.announced) throw new Error('Nilai sudah diumumkan, form terkunci');
    if (S.sent[j]) throw new Error('Nilai sudah dikirim. Minta Dewan membuka kunci bila perlu koreksi');
    key = String(key);
    if (d.s.form === 'mk3' && !mkOk_(j, key)) throw new Error('Butir ini bukan bagian form Juri ' + (j + 1));
    if (val === null || val === undefined || (Array.isArray(val) && !val.length)) delete S.f[j][key]; else S.f[j][key] = val;
  });
}
// Markah 3 form: Dewan memilih nilai juri yang dipakai per form (default: tertinggi), lalu menetapkan
function seniPick(ev, pin, g, j) {
  return mut_(ev, 'dewan', pin, function (d) {
    var S = seni_(d); if (d.s.dec.announced) throw new Error('Sudah diumumkan');
    var ok = { A: [0, 1, 2, 3], B: [0, 2], C: [1, 3] }[g]; if (!ok) throw new Error('Form tidak valid');
    S.pick = S.pick || {};
    if (j === null || j === undefined || j === '') delete S.pick[g]; else { if (ok.indexOf(Number(j)) < 0) throw new Error('Juri ini tidak mengisi form ' + g); S.pick[g] = Number(j); }
    S.fixed = false;
  });
}
function seniFix(ev, pin, fixed, total) {
  return mut_(ev, 'dewan', pin, function (d) {
    var S = seni_(d); if (d.s.dec.announced) throw new Error('Sudah diumumkan');
    if (fixed) {
      for (var j = 0; j < nJuri_(d.s); j++) if (!S.sent[j]) throw new Error('Juri ' + (j + 1) + ' belum mengirim nilai');
      if (!S.t.done) throw new Error('Waktu peragaan belum selesai');
    }
    S.fixed = !!fixed; S.fixedTotal = fixed ? Number(total) : null;
  });
}
// Daftar butir per form (semua wajib diisi sebelum juri bisa mengirim)
function seniKeys_(form) {
  if (form === 'gr') return ['g1', 'g2', 'g3', 'r1', 'r2', 'r3'];
  var k = ['a1', 'a2', 'b1', 'b2', 'b3', 'b4', 'b5', 'c1', 'c2', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'e1', 'e2', 'f0'], i;
  for (i = 1; i <= 7; i++) k.push('f' + i); for (i = 1; i <= 7; i++) k.push('s2' + i); for (i = 1; i <= 7; i++) k.push('s3' + i);
  for (i = 2; i <= 8; i++) k.push('g' + i); for (i = 1; i <= 8; i++) k.push('h' + i);
  return k;
}
function seniSend(ev, pin, j, dev) {
  return mut_(ev, 'wasit', pin, function (d) {
    j = Number(j); seatOk_(d, j, dev);
    var S = seni_(d), f = S.f[j] || {};
    var miss = seniKeys_(d.s.form).filter(function (k) { return (d.s.form !== 'mk3' || mkOk_(j, k)) && (f[k] == null || (Array.isArray(f[k]) && !f[k].length)); });
    if (miss.length) throw new Error('Masih ada ' + miss.length + ' butir belum diisi');
    S.sent[j] = true;
  });
}
function seniUnlock(ev, pin, kpin, j) {
  check_('koreksi', kpin, ev);
  return mut_(ev, 'dewan', pin, function (d) {
    j = Number(j); seni_(d).sent[j] = false; seni_(d).fixed = false;
    try { tab_('Log Koreksi', KHEAD).appendRow([Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss'), d.ev, d.s.info.no, d.s.info.pn, '', '', 'Juri ' + (j + 1), '', '', 'Seni: buka kunci form juri']); } catch (e) {}
  });
}
function seniTimer(ev, pin, act) {
  return mut_(ev, 'timer', pin, function (d) {
    var t = seni_(d).t, now = Date.now();
    if (act === 'start') { if (!t.run) { t.run = true; t.at = now; t.done = false; } }
    else if (act === 'stop') { if (t.run) { t.acc += now - t.at; t.run = false; t.at = 0; t.done = true; } }
    else if (act === 'reset') { t.run = false; t.at = 0; t.acc = 0; t.done = false; }
  });
}
// payload dari Admin: { juri:[{sub,pot,tot,detail}], total, detik }
function adminSeniDecision(ev, pin, announced, payload) {
  check_('admin', pin, ev);
  var d2;
  var r = mut_(ev, 'admin', pin, function (d) {
    var was = d.s.dec.announced;
    if (announced && d.s.form === 'mk3' && !seni_(d).fixed) throw new Error('Nilai belum ditetapkan Dewan Hakim');
    d.s.dec.announced = !!announced;
    d.s.dec.total = payload ? Number(payload.total) : 0;
    d.s.dec.text = payload ? 'Nilai akhir ' + payload.total : '';
    d.s.dec.juri = payload ? payload.juri.map(function (x) { return x.tot; }) : [];
    d.s.dec.grp = payload && payload.grp ? payload.grp : null;
    if (was !== d.s.dec.announced) d2 = d;
  });
  if (d2) {
    try {
      var s = d2.s, I = s.info;
      if (s.dec.announced) {
        writeRekapSeni_(d2.ev, d2, payload);
        if (s.pid) { pStatus_(d2.ev, s.pid, 'selesai', 'Nilai ' + payload.total, ''); var p = pAll_(d2.ev).filter(function (x) { return x.id === s.pid; })[0]; if (p) pTab_().getRange(p.row, 15).setValue(Number(payload.total)); }
        // peringkat sementara kategori ini
        var L = pAll_(d2.ev).filter(function (x) { return x.kelas === I.kelas && x.status === 'selesai' && x.nilai !== '' && x.nilai != null; })
          .map(function (x) { return { no: x.no, pn: x.pn, ps: x.ps, nilai: Number(x.nilai) }; })
          .sort(function (a, b) { return b.nilai - a.nilai; }).slice(0, 10);
        withLock_(function () { var d3 = load_(d2.ev); d3.s.rank = L; store_(d3); });
      } else if (s.pid) {
        pStatus_(d2.ev, s.pid, 'aktif', '', '');
        var q = pAll_(d2.ev).filter(function (x) { return x.id === s.pid; })[0]; if (q) pTab_().getRange(q.row, 15).setValue('');
      }
    } catch (e) {}
    return out_(load_(d2.ev));
  }
  return r;
}
var SHEAD = ['Waktu', 'Kode Event', 'Nama Event', 'ID', 'No', 'Kategori', 'Peserta', 'Kontingen', 'Juri', 'Nama Juri', 'Form', 'Detail Nilai', 'Sub Nilai', 'Waktu Peragaan (dtk)', 'Potongan', 'Total Juri', 'Nilai Akhir'];
function writeRekapSeni_(ev, d, payload) {
  var s = d.s, I = s.info, e = evGet_(ev) || {}, sh = tab_('Rekap Seni', SHEAD);
  var pid = s.pid || ('manual-' + (I.no || '') + '-' + (I.pn || ''));
  var n = sh.getLastRow() - 1;
  if (n > 0) { var ids = sh.getRange(2, 2, n, 3).getValues(); for (var i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]).toUpperCase() === ev && String(ids[i][2]) === pid) sh.deleteRow(i + 2); }
  var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
  var rows = payload.juri.map(function (x, j) {
    return [now, ev, e.nama || s.event || '', pid, I.no, I.kelas, I.pn, I.ps, 'Juri ' + (j + 1) + (x.form ? ' (' + x.form + ')' : ''), I.j[j] || '', s.form === 'mk3' ? 'Markah 3 form' : s.form === 'mk' ? 'Markah' : 'Gerak Rasa', x.detail, x.sub, payload.detik, x.pot, x.tot, payload.total];
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, SHEAD.length).setValues(rows);
}
