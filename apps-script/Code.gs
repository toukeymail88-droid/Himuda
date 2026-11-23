/**
 * Rumah Tahfizh Online - Backend (Google Apps Script)
 * ---------------------------------------------------
 * Script ini ditempel di Google Sheet milik admin (Extensions > Apps Script).
 * Seluruh data tersimpan di Sheet tersebut, yaitu di Google Drive admin.
 * Login, hak akses, dan validasi dijalankan di sini (server), bukan di browser.
 *
 * Petunjuk lengkap: lihat README.md bagian "Backend Google Drive".
 */

var SHEETS = {
  Users:     ['username', 'nama', 'role', 'salt', 'hash', 'aktif'],
  Santri:    ['id', 'nama', 'program', 'aktif', 'dibuat'],
  Kehadiran: ['tanggal', 'kelas', 'santri', 'status', 'setoran', 'catatan', 'dicatat_oleh', 'waktu'],
  Pendaftar: ['id', 'waktu', 'nama', 'usia', 'gender', 'wa', 'email', 'program', 'ustadz', 'hari', 'jam', 'bacaan', 'hafalan', 'catatan', 'status']
};
var SESSION_JAM = 8;          // masa berlaku sesi login
var MAX_GAGAL = 5;            // percobaan login salah sebelum dikunci sementara
var KUNCI_DETIK = 600;        // lama penguncian (10 menit)
var HASH_ITER = 500;          // jumlah iterasi hash password
var MAX_DAFTAR_PER_JAM = 30;  // batas pendaftaran publik per jam (anti spam)
var USTADZ_EDIT_HARI = 14;    // ustadz hanya boleh mengubah kehadiran N hari terakhir
var ROLES = ['admin', 'ustadz'];
var STATUS_OK = ['H', 'I', 'S', 'A'];

/* ===================== Menu di Google Sheet ===================== */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Tahfizh')
    .addItem('1. Siapkan database', 'siapkanDatabase')
    .addItem('2. Tambah / ubah pengguna', 'kelolaPengguna')
    .addItem('3. Nonaktifkan pengguna', 'nonaktifkanPengguna')
    .addToUi();
}

function siapkanDatabase() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(SHEETS).forEach(function (nama) {
    var sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
    var head = SHEETS[nama];
    // Format teks agar tanggal (2026-11-23) dan nomor WA (0812...) tidak diubah otomatis oleh Sheets.
    sh.getRange(1, 1, sh.getMaxRows(), Math.max(sh.getMaxColumns(), head.length)).setNumberFormat('@');
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#e6f2ee');
      sh.setFrozenRows(1);
    }
  });
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SECRET')) {
    props.setProperty('SECRET', Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid());
  }
  SpreadsheetApp.getUi().alert('Database siap. Langkah berikutnya: menu Tahfizh > "2. Tambah / ubah pengguna" untuk membuat akun admin pertama.');
}

function kelolaPengguna() {
  var ui = SpreadsheetApp.getUi();
  var u = ui.prompt('Username (huruf kecil/angka, 3-30 karakter)').getResponseText().trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(u)) { ui.alert('Username tidak valid.'); return; }
  var nama = ui.prompt('Nama lengkap').getResponseText().trim();
  if (nama.length < 2) { ui.alert('Nama terlalu pendek.'); return; }
  var role = ui.prompt('Peran: admin atau ustadz').getResponseText().trim().toLowerCase();
  if (ROLES.indexOf(role) < 0) { ui.alert('Peran harus "admin" atau "ustadz".'); return; }
  var pw = ui.prompt('Password (minimal 8 karakter). Layar ini hanya muncul untuk Anda.').getResponseText();
  if (pw.length < 8) { ui.alert('Password minimal 8 karakter.'); return; }

  if (!sheet_('Users') || !PropertiesService.getScriptProperties().getProperty('SECRET')) {
    ui.alert('Jalankan dulu menu Tahfizh > "1. Siapkan database".'); return;
  }
  var salt = Utilities.getUuid();
  var rec = { username: u, nama: nama, role: role, salt: salt, hash: hashPw_(pw, salt), aktif: 'ya' };
  var sh = sheet_('Users');
  var existing = rows_('Users').filter(function (r) { return r.username === u; })[0];
  if (existing) writeRow_(sh, existing._row, 'Users', rec); else appendRows_(sh, 'Users', [rec]);
  ui.alert('Pengguna "' + u + '" (' + role + ') tersimpan.');
}

function nonaktifkanPengguna() {
  var ui = SpreadsheetApp.getUi();
  var u = ui.prompt('Username yang dinonaktifkan').getResponseText().trim().toLowerCase();
  var r = rows_('Users').filter(function (x) { return x.username === u; })[0];
  if (!r) { ui.alert('Pengguna tidak ditemukan.'); return; }
  if (r.role === 'admin' && countActiveAdmins_() <= 1) { ui.alert('Tidak bisa menonaktifkan admin aktif terakhir.'); return; }
  r.aktif = 'tidak';
  writeRow_(sheet_('Users'), r._row, 'Users', r);
  ui.alert('Pengguna "' + u + '" dinonaktifkan. Sesinya langsung tidak berlaku.');
}

/* ===================== Endpoint ===================== */

function doGet() {
  return json_({ ok: true, data: { service: 'tahfizh-api', status: 'aktif' } });
}

function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = { ok: true, data: route_(req) };
  } catch (err) {
    if (err && err.userMessage) out = { ok: false, error: err.userMessage, code: err.code || 'ERR' };
    else { console.error(err); out = { ok: false, error: 'Terjadi kesalahan pada server.', code: 'SERVER' }; }
  }
  return json_(out);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function fail_(msg, code) { throw { userMessage: msg, code: code || 'ERR' }; }

function route_(req) {
  ensureReady_();
  var a = String(req.action || '');
  // --- Publik ---
  if (a === 'ping') return { pong: true };
  if (a === 'login') return login_(req);
  if (a === 'daftar') return daftar_(req);

  // --- Wajib login ---
  var user = verify_(req.token);
  switch (a) {
    case 'me':            return { username: user.username, nama: user.nama, role: user.role };
    case 'santri.list':   return listSantri_();
    case 'absen.get':     return getAbsen_(req);
    case 'absen.save':    return saveAbsen_(req, user);
    case 'password.ubah': return ubahPassword_(req, user);
  }

  // --- Khusus admin ---
  if (user.role !== 'admin') fail_('Akses ditolak.', 'FORBIDDEN');
  switch (a) {
    case 'santri.add':      return addSantri_(req);
    case 'santri.toggle':   return toggleSantri_(req);
    case 'pendaftar.list':  return listPendaftar_();
    case 'pendaftar.terima': return terimaPendaftar_(req);
    case 'pendaftar.status': return statusPendaftar_(req);
  }
  fail_('Aksi tidak dikenal.', 'BAD_ACTION');
}

/* ===================== Autentikasi ===================== */

function login_(req) {
  var u = String(req.username || '').trim().toLowerCase();
  var pw = String(req.password || '');
  if (!u || !pw || u.length > 40 || pw.length > 200) fail_('Username atau password salah.', 'LOGIN');

  var cache = CacheService.getScriptCache();
  var kunci = 'gagal_' + u;
  var gagal = Number(cache.get(kunci) || 0);
  if (gagal >= MAX_GAGAL) fail_('Terlalu banyak percobaan. Coba lagi sekitar 10 menit.', 'LOCKED');

  var rec = rows_('Users').filter(function (r) { return r.username === u && r.aktif === 'ya'; })[0];
  // Selalu hitung hash agar waktu respons tidak membocorkan keberadaan username.
  var calc = hashPw_(pw, rec ? rec.salt : 'dummy-salt');
  if (!rec || !safeEq_(calc, rec.hash)) {
    cache.put(kunci, String(gagal + 1), KUNCI_DETIK);
    fail_('Username atau password salah.', 'LOGIN');
  }
  cache.remove(kunci);
  var exp = Date.now() + SESSION_JAM * 3600 * 1000;
  return { token: sign_({ u: rec.username, e: exp }), exp: exp, nama: rec.nama, role: rec.role, username: rec.username };
}

function verify_(token) {
  if (!token || typeof token !== 'string' || token.indexOf('.') < 0) fail_('Silakan masuk terlebih dahulu.', 'AUTH');
  var parts = token.split('.');
  if (parts.length !== 2) fail_('Silakan masuk terlebih dahulu.', 'AUTH');
  if (!safeEq_(mac_(parts[0]), parts[1])) fail_('Sesi tidak valid.', 'AUTH');
  var p;
  try { p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString()); }
  catch (e) { fail_('Sesi tidak valid.', 'AUTH'); }
  if (!p || p.e < Date.now()) fail_('Sesi berakhir, silakan masuk lagi.', 'AUTH');
  // Cek ulang ke database agar akun yang dinonaktifkan langsung tidak bisa dipakai.
  var rec = rows_('Users').filter(function (r) { return r.username === p.u && r.aktif === 'ya'; })[0];
  if (!rec) fail_('Akun tidak aktif.', 'AUTH');
  return { username: rec.username, nama: rec.nama, role: rec.role };
}

function sign_(payload) {
  var body = Utilities.base64EncodeWebSafe(JSON.stringify(payload));
  return body + '.' + mac_(body);
}
function mac_(body) {
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret) fail_('Server belum disiapkan (jalankan menu Tahfizh > Siapkan database).', 'SETUP');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(body, secret));
}

function hashPw_(pw, salt) {
  var h = salt + ':' + pw;
  for (var i = 0; i < HASH_ITER; i++) {
    h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + salt + pw, Utilities.Charset.UTF_8));
  }
  return h;
}
function hex_(bytes) {
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}
function safeEq_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var d = 0;
  for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function ubahPassword_(req, user) {
  var lama = String(req.lama || ''), baru = String(req.baru || '');
  if (baru.length < 8 || baru.length > 200) fail_('Password baru minimal 8 karakter.', 'VALID');
  var rec = rows_('Users').filter(function (r) { return r.username === user.username; })[0];
  if (!rec || !safeEq_(hashPw_(lama, rec.salt), rec.hash)) fail_('Password lama salah.', 'LOGIN');
  rec.salt = Utilities.getUuid();
  rec.hash = hashPw_(baru, rec.salt);
  withLock_(function () { writeRow_(sheet_('Users'), rec._row, 'Users', rec); });
  return { ok: true };
}

/* ===================== Pendaftaran (publik) ===================== */

function daftar_(req) {
  if (req.website) return { id: 'R-OK' };                 // honeypot: bot mengisi kolom tersembunyi
  var cache = CacheService.getScriptCache();
  var bucket = 'daftar_' + Math.floor(Date.now() / 3600000);
  var n = Number(cache.get(bucket) || 0);
  if (n >= MAX_DAFTAR_PER_JAM) fail_('Server sedang ramai, coba lagi nanti atau hubungi admin via WhatsApp.', 'RATE');

  var nama = txt_(req.nama, 80), wa = String(req.wa || '').replace(/[\s-]/g, '');
  var usia = Number(req.usia);
  var program = String(req.program || '');
  if (nama.length < 3) fail_('Nama minimal 3 karakter.', 'VALID');
  if (!(usia >= 4 && usia <= 100)) fail_('Usia tidak valid.', 'VALID');
  if (!/^(\+62|62|0)8\d{7,12}$/.test(wa)) fail_('Nomor WhatsApp tidak valid.', 'VALID');
  if (!/^[a-z0-9_-]{1,30}$/.test(program)) fail_('Program tidak valid.', 'VALID');

  var id = 'R' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyMMdd') + '-' + Utilities.getUuid().slice(0, 5).toUpperCase();
  var rec = {
    id: id, waktu: nowStr_(), nama: nama, usia: usia, gender: txt_(req.gender, 20), wa: wa, email: txt_(req.email, 80),
    program: program, ustadz: txt_(req.ustadz, 20), hari: txt_(req.hari, 30), jam: txt_(req.jam, 40),
    bacaan: txt_(req.bacaan, 30), hafalan: txt_(req.hafalan, 120), catatan: txt_(req.catatan, 300), status: 'baru'
  };
  withLock_(function () { appendRows_(sheet_('Pendaftar'), 'Pendaftar', [rec]); });
  cache.put(bucket, String(n + 1), 3700);
  return { id: id };
}

function listPendaftar_() {
  return rows_('Pendaftar').map(strip_).reverse();
}
function statusPendaftar_(req) {
  var st = String(req.status || '');
  if (['baru', 'dihubungi', 'diterima', 'ditolak'].indexOf(st) < 0) fail_('Status tidak valid.', 'VALID');
  return withLock_(function () {
    var r = rows_('Pendaftar').filter(function (x) { return x.id === req.id; })[0];
    if (!r) fail_('Pendaftar tidak ditemukan.', 'NOTFOUND');
    r.status = st; writeRow_(sheet_('Pendaftar'), r._row, 'Pendaftar', r);
    return { ok: true };
  });
}
function terimaPendaftar_(req) {
  return withLock_(function () {
    var r = rows_('Pendaftar').filter(function (x) { return x.id === req.id; })[0];
    if (!r) fail_('Pendaftar tidak ditemukan.', 'NOTFOUND');
    if (r.status === 'diterima') fail_('Pendaftar ini sudah diterima.', 'DUP');
    var s = { id: newSantriId_(), nama: r.nama, program: r.program, aktif: 'ya', dibuat: nowStr_() };
    appendRows_(sheet_('Santri'), 'Santri', [s]);
    r.status = 'diterima'; writeRow_(sheet_('Pendaftar'), r._row, 'Pendaftar', r);
    return s;
  });
}

/* ===================== Santri ===================== */

function listSantri_() { return rows_('Santri').map(strip_); }

function addSantri_(req) {
  var nama = txt_(req.nama, 80), program = String(req.program || '');
  if (nama.length < 3) fail_('Nama minimal 3 karakter.', 'VALID');
  if (!/^[a-z0-9_-]{1,30}$/.test(program)) fail_('Program tidak valid.', 'VALID');
  var s = { id: newSantriId_(), nama: nama, program: program, aktif: 'ya', dibuat: nowStr_() };
  withLock_(function () { appendRows_(sheet_('Santri'), 'Santri', [s]); });
  return s;
}
function toggleSantri_(req) {
  return withLock_(function () {
    var r = rows_('Santri').filter(function (x) { return x.id === req.id; })[0];
    if (!r) fail_('Santri tidak ditemukan.', 'NOTFOUND');
    r.aktif = req.aktif ? 'ya' : 'tidak';
    writeRow_(sheet_('Santri'), r._row, 'Santri', r);
    return strip_(r);
  });
}
function newSantriId_() { return 'S' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(); }

/* ===================== Kehadiran ===================== */

function getAbsen_(req) {
  var bulan = String(req.bulan || '');
  if (!/^\d{4}-\d{2}$/.test(bulan)) fail_('Format bulan tidak valid.', 'VALID');
  return rows_('Kehadiran').filter(function (r) { return r.tanggal.indexOf(bulan) === 0; }).map(strip_);
}

function saveAbsen_(req, user) {
  var tanggal = String(req.tanggal || ''), kelas = String(req.kelas || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) fail_('Tanggal tidak valid.', 'VALID');
  if (!/^[A-Za-z0-9_-]{1,20}$/.test(kelas)) fail_('Kelas tidak valid.', 'VALID');
  var rows = req.rows;
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 200) fail_('Data kehadiran kosong atau terlalu besar.', 'VALID');

  var today = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
  var tgl = new Date(tanggal + 'T00:00:00+07:00'), now = new Date(today + 'T00:00:00+07:00');
  if (isNaN(tgl.getTime())) fail_('Tanggal tidak valid.', 'VALID');
  var selisihHari = Math.round((now - tgl) / 86400000);
  if (selisihHari < -1) fail_('Tidak dapat mengisi kehadiran untuk tanggal yang belum tiba.', 'VALID');
  if (user.role !== 'admin' && selisihHari > USTADZ_EDIT_HARI) fail_('Ustadz hanya dapat mengubah kehadiran ' + USTADZ_EDIT_HARI + ' hari terakhir. Hubungi admin.', 'FORBIDDEN');

  return withLock_(function () {
    var santriAktif = {};
    rows_('Santri').forEach(function (s) { if (s.aktif === 'ya') santriAktif[s.id] = true; });
    var sh = sheet_('Kehadiran');
    var all = rows_('Kehadiran');
    var index = {};
    all.forEach(function (r) { if (r.tanggal === tanggal && r.kelas === kelas) index[r.santri] = r; });

    var baru = [], diubah = 0;
    rows.forEach(function (x) {
      var sid = String(x.santri || '');
      var st = String(x.status || '');
      if (!santriAktif[sid]) return;                       // abaikan santri tak dikenal/nonaktif
      if (STATUS_OK.indexOf(st) < 0) return;
      var rec = { tanggal: tanggal, kelas: kelas, santri: sid, status: st, setoran: txt_(x.setoran, 200), catatan: txt_(x.catatan, 300), dicatat_oleh: user.username, waktu: nowStr_() };
      if (index[sid]) { writeRow_(sh, index[sid]._row, 'Kehadiran', rec); diubah++; }
      else baru.push(rec);
    });
    if (baru.length) appendRows_(sh, 'Kehadiran', baru);
    return { tersimpan: baru.length + diubah };
  });
}

/* ===================== Util Sheet ===================== */

function ensureReady_() {
  var ss = SpreadsheetApp.getActive();
  if (!ss) fail_('Script harus ditempel di dalam Google Sheet (Extensions > Apps Script).', 'SETUP');
  if (!ss.getSheetByName('Users') || !PropertiesService.getScriptProperties().getProperty('SECRET')) {
    fail_('Server belum disiapkan (jalankan menu Tahfizh > Siapkan database).', 'SETUP');
  }
}
function sheet_(nama) { return SpreadsheetApp.getActive().getSheetByName(nama); }

function str_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Jakarta', "yyyy-MM-dd'T'HH:mm:ss");
  return v === null || v === undefined ? '' : String(v);
}
function rows_(nama) {
  var sh = sheet_(nama), head = SHEETS[nama];
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, head.length).getValues();
  return vals.map(function (r, i) {
    var o = { _row: i + 2 };
    head.forEach(function (k, j) { o[k] = str_(r[j]); });
    return o;
  });
}
function strip_(r) { var o = {}; for (var k in r) if (k !== '_row' && k !== 'salt' && k !== 'hash') o[k] = r[k]; return o; }
function toArr_(nama, rec) { return SHEETS[nama].map(function (k) { return rec[k] === undefined ? '' : rec[k]; }); }
function writeRow_(sh, row, nama, rec) {
  var arr = toArr_(nama, rec);
  var rng = sh.getRange(row, 1, 1, arr.length);
  rng.setNumberFormat('@');
  rng.setValues([arr]);
}
function appendRows_(sh, nama, recs) {
  var start = Math.max(sh.getLastRow(), 1) + 1;
  var vals = recs.map(function (r) { return toArr_(nama, r); });
  var rng = sh.getRange(start, 1, vals.length, vals[0].length);
  rng.setNumberFormat('@');
  rng.setValues(vals);
}
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) fail_('Server sibuk, coba lagi.', 'BUSY');
  try { return fn(); } finally { lock.releaseLock(); }
}
function txt_(v, max) { return String(v === undefined || v === null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
function nowStr_() { return Utilities.formatDate(new Date(), 'Asia/Jakarta', "yyyy-MM-dd'T'HH:mm:ss"); }
function countActiveAdmins_() { return rows_('Users').filter(function (r) { return r.role === 'admin' && r.aktif === 'ya'; }).length; }
