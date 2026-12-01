/* ==========================================================
   Halaman Kehadiran (terproteksi login).
   Semua data dibaca/ditulis lewat Google Apps Script (Google Drive admin).
   Pengecekan hak akses dilakukan di server; kode ini hanya tampilan.
   ========================================================== */
(function () {
  "use strict";
  const T = window.TH;
  if (!T) return;
  const { D, $, $$, esc, HARI, progById, sortJadwal, toast, downloadCSV, getSess, setSess, clearSess } = T;

  T.pages.kehadiran = function () {
    const gate = $("#gate"), app = $("#app"), noBackend = $("#no-backend");
    if (!D.site.api) { noBackend.hidden = false; return; }

    /* ---------- State ---------- */
    let sess = null;
    let santri = [];                 // semua santri (aktif & nonaktif)
    const absenCache = {};           // { "2026-11": [records] }
    let pendaftar = [];
    let tabAktif = "input";
    const isAdmin = () => sess && sess.role === "admin";
    const iso = (d) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
    const namaSantri = (id) => (santri.find((s) => s.id === id) || {}).nama || id;

    async function call(action, payload) {
      try { return await T.api(action, payload); }
      catch (e) {
        if (e.code === "AUTH") { logout("Sesi berakhir, silakan masuk lagi."); }
        throw e;
      }
    }
    const guard = (fn) => async (...a) => { try { await fn(...a); } catch (e) { if (e.code !== "AUTH") toast(e.message || "Terjadi kesalahan"); } };

    /* ---------- Login / logout ---------- */
    function showGate(msg) {
      app.hidden = true; gate.hidden = false;
      $("#lg-err").textContent = msg || "";
      $("#lg-pass").value = "";
    }
    function logout(msg) {
      clearSess(); sess = null; santri = []; pendaftar = [];
      Object.keys(absenCache).forEach((k) => delete absenCache[k]);
      showGate(msg);
    }
    $("#form-login").addEventListener("submit", async (e) => {
      e.preventDefault();
      const u = $("#lg-user").value.trim(), p = $("#lg-pass").value;
      const err = $("#lg-err"), btn = $("#lg-btn");
      err.textContent = "";
      if (!u || !p) { err.textContent = "Isi username dan password."; return; }
      btn.disabled = true; btn.textContent = "Memeriksa...";
      try {
        const r = await T.api("login", { username: u, password: p }, { auth: false });
        setSess({ token: r.token, exp: r.exp, nama: r.nama, role: r.role, username: r.username });
        await masuk();
      } catch (ex) { err.textContent = ex.message; }
      btn.disabled = false; btn.textContent = "Masuk";
    });
    $("#btn-logout").addEventListener("click", () => logout());

    async function masuk() {
      sess = getSess();
      if (!sess) { showGate(); return; }
      gate.hidden = true; app.hidden = false;
      $("#u-nama").textContent = sess.nama;
      $("#u-role").textContent = sess.role === "admin" ? "Admin" : "Ustadz";
      $$(".admin-only").forEach((el) => (el.hidden = !isAdmin()));
      $("#loading").hidden = false;
      try { santri = await call("santri.list"); }
      catch (e) { $("#loading").hidden = true; if (e.code !== "AUTH") toast(e.message); return; }
      $("#loading").hidden = true;
      showTab("input");
    }

    /* ---------- Tab ---------- */
    const panels = { input: $("#p-input"), rekap: $("#p-rekap"), daftar: $("#p-daftar"), santri: $("#p-santri"), akun: $("#p-akun") };
    function showTab(t) {
      if ((t === "daftar" || t === "santri") && !isAdmin()) t = "input";
      tabAktif = t;
      $$(".tab").forEach((b) => { const a = b.dataset.t === t; b.classList.toggle("active", a); b.setAttribute("aria-selected", a); });
      Object.entries(panels).forEach(([k, el]) => (el.hidden = k !== t));
      if (t === "input") drawInput(); if (t === "rekap") drawRekap(); if (t === "daftar") drawDaftar(); if (t === "santri") drawSantri();
    }
    $$(".tab").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.t)));

    async function loadMonth(m, force) {
      if (!absenCache[m] || force) absenCache[m] = await call("absen.get", { bulan: m });
      return absenCache[m];
    }

    /* ---------- Input kehadiran ---------- */
    const tgl = $("#tgl"), kls = $("#kelas"), body = $("#absen-body");
    tgl.value = iso(new Date());
    kls.innerHTML = D.jadwal.slice().sort(sortJadwal).map((j) => `<option value="${esc(j.id)}">${esc(j.hari)} ${esc(j.mulai)} - ${esc(j.kelas)}</option>`).join("");
    function autoKelas() {
      if (!tgl.value) return;
      const h = HARI[new Date(tgl.value + "T00:00:00").getDay()];
      const m = D.jadwal.find((j) => j.hari === h);
      if (m) kls.value = m.id;
      $("#hari-info").textContent = "Hari: " + h;
    }
    const drawInput = guard(async function () {
      const j = D.jadwal.find((x) => x.id === kls.value); if (!j || !tgl.value) return;
      const p = progById(j.program), u = D.ustadz.find((x) => x.id === j.ustadz);
      $("#kelas-info").innerHTML = `<b>${esc(j.kelas)}</b> - ${esc(p ? p.nama : "")} - ${esc(u ? u.nama : "")} (${esc(j.mulai)}-${esc(j.selesai)} WIB)`;
      const siswa = santri.filter((s) => s.aktif === "ya" && s.program === j.program);
      if (!siswa.length) { body.innerHTML = '<tr><td colspan="4" class="empty">Belum ada santri aktif pada program ini.</td></tr>'; return; }
      body.innerHTML = '<tr><td colspan="4" class="empty">Memuat...</td></tr>';
      const data = await loadMonth(tgl.value.slice(0, 7));
      body.innerHTML = siswa.map((s) => {
        const rec = data.find((r) => r.tanggal === tgl.value && r.kelas === j.id && r.santri === s.id) || {};
        const st = rec.status || "";
        const radio = (v, l, c) => `<input type="radio" id="${esc(s.id)}-${v}" name="st-${esc(s.id)}" value="${v}" ${st === v ? "checked" : ""}><label class="${c}" for="${esc(s.id)}-${v}">${l}</label>`;
        return `<tr data-id="${esc(s.id)}"><td>${esc(s.nama)}</td>
          <td><div class="status-group" role="radiogroup" aria-label="Status ${esc(s.nama)}">${radio("H", "Hadir", "h")}${radio("I", "Izin", "i")}${radio("S", "Sakit", "s")}${radio("A", "Alpa", "a")}</div></td>
          <td><input type="text" name="setoran" maxlength="200" placeholder="cth: Al-Mulk 1-10" value="${esc(rec.setoran || "")}" aria-label="Setoran ${esc(s.nama)}"></td>
          <td><input type="text" name="catatan" maxlength="300" placeholder="Catatan" value="${esc(rec.catatan || "")}" aria-label="Catatan ${esc(s.nama)}"></td></tr>`;
      }).join("");
    });
    $("#btn-semua-hadir").addEventListener("click", () => { $$("#absen-body input[type=radio][value=H]").forEach((r) => (r.checked = true)); });
    $("#btn-simpan").addEventListener("click", guard(async () => {
      const rows = $$("#absen-body tr[data-id]").map((tr) => ({
        santri: tr.dataset.id,
        status: ($("input[type=radio]:checked", tr) || {}).value,
        setoran: $("[name=setoran]", tr).value.trim(),
        catatan: $("[name=catatan]", tr).value.trim()
      })).filter((r) => r.status);
      if (!rows.length) { toast("Belum ada status yang dipilih"); return; }
      const btn = $("#btn-simpan"); btn.disabled = true; btn.textContent = "Menyimpan...";
      try {
        const r = await call("absen.save", { tanggal: tgl.value, kelas: kls.value, rows });
        await loadMonth(tgl.value.slice(0, 7), true);
        toast(`Kehadiran ${r.tersimpan} santri tersimpan`);
      } finally { btn.disabled = false; btn.textContent = "Simpan Kehadiran"; }
    }));
    tgl.addEventListener("change", () => { autoKelas(); drawInput(); });
    kls.addEventListener("change", drawInput);
    autoKelas();

    /* ---------- Rekap ---------- */
    const bulan = $("#bulan");
    bulan.value = iso(new Date()).slice(0, 7);
    const drawRekap = guard(async function () {
      if (!bulan.value) return;
      $("#rekap-body").innerHTML = '<tr><td colspan="9" class="empty">Memuat...</td></tr>';
      const data = await loadMonth(bulan.value, true);
      const rows = santri.map((s) => {
        const mine = data.filter((r) => r.santri === s.id);
        const c = { H: 0, I: 0, S: 0, A: 0 }; mine.forEach((r) => { if (c[r.status] !== undefined) c[r.status]++; });
        const tot = mine.length;
        return { s, c, tot, pct: tot ? Math.round((c.H / tot) * 100) : 0 };
      }).filter((r) => r.tot > 0);
      $("#rekap-body").innerHTML = rows.length ? rows.map(({ s, c, tot, pct }) => {
        const cls = pct >= 80 ? "ok" : pct >= 60 ? "mid" : "low";
        return `<tr><td>${esc(s.nama)}</td><td>${esc((progById(s.program) || {}).nama || "-")}</td><td>${c.H}</td><td>${c.I}</td><td>${c.S}</td><td>${c.A}</td><td>${tot}</td>
          <td><div class="bar" role="img" aria-label="${pct}% hadir"><i style="width:${pct}%"></i></div></td><td><span class="pill ${cls}">${pct}%</span></td></tr>`;
      }).join("") : '<tr><td colspan="9" class="empty">Belum ada data kehadiran pada bulan ini.</td></tr>';
      $("#btn-csv-rekap").onclick = () => downloadCSV(`rekap-kehadiran-${bulan.value}.csv`, [["Nama", "Program", "Hadir", "Izin", "Sakit", "Alpa", "Total", "Persen Hadir"],
        ...rows.map(({ s, c, tot, pct }) => [s.nama, (progById(s.program) || {}).nama, c.H, c.I, c.S, c.A, tot, pct + "%"])]);
      $("#btn-csv-detail").onclick = () => {
        const kelas = Object.fromEntries(D.jadwal.map((j) => [j.id, j.kelas]));
        const st = { H: "Hadir", I: "Izin", S: "Sakit", A: "Alpa" };
        downloadCSV(`detail-kehadiran-${bulan.value}.csv`, [["Tanggal", "Kelas", "Santri", "Status", "Setoran", "Catatan", "Dicatat oleh"],
          ...data.slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map((r) => [r.tanggal, kelas[r.kelas] || r.kelas, namaSantri(r.santri), st[r.status] || r.status, r.setoran, r.catatan, r.dicatat_oleh])]);
      };
    });
    bulan.addEventListener("change", drawRekap);

    /* ---------- Pendaftar (admin) ---------- */
    const drawDaftar = guard(async function () {
      $("#daftar-body").innerHTML = '<tr><td colspan="9" class="empty">Memuat...</td></tr>';
      pendaftar = await call("pendaftar.list");
      const label = { baru: "Baru", dihubungi: "Dihubungi", diterima: "Diterima", ditolak: "Ditolak" };
      $("#daftar-body").innerHTML = pendaftar.length ? pendaftar.map((r) => `<tr data-id="${esc(r.id)}"><td>${esc(r.id)}</td><td>${esc((r.waktu || "").slice(0, 10))}</td><td>${esc(r.nama)}</td><td>${esc(r.usia)}</td>
        <td>${esc((progById(r.program) || {}).nama || r.program)}</td><td>${esc(r.hari)} ${esc(r.jam)}</td>
        <td><a href="https://wa.me/${esc(String(r.wa).replace(/^\+/, "").replace(/^0/, "62"))}" target="_blank" rel="noopener">${esc(r.wa)}</a></td>
        <td><span class="tag ${r.status === "diterima" ? "" : "gold"}">${esc(label[r.status] || r.status)}</span></td>
        <td style="white-space:nowrap">${r.status === "diterima" ? "" : `<button class="btn btn-primary btn-sm" data-a="terima">Terima</button> <button class="btn btn-outline btn-sm" data-a="tolak">Tolak</button>`}</td></tr>`).join("")
        : '<tr><td colspan="9" class="empty">Belum ada pendaftar.</td></tr>';
      $("#btn-csv-daftar").onclick = () => downloadCSV("pendaftar.csv", [["ID", "Waktu", "Nama", "Usia", "Gender", "WhatsApp", "Email", "Program", "Ustadz", "Hari", "Jam", "Bacaan", "Hafalan", "Catatan", "Status"],
        ...pendaftar.map((r) => [r.id, r.waktu, r.nama, r.usia, r.gender, r.wa, r.email, (progById(r.program) || {}).nama || r.program, r.ustadz, r.hari, r.jam, r.bacaan, r.hafalan, r.catatan, r.status])]);
    });
    $("#daftar-body").addEventListener("click", guard(async (e) => {
      const b = e.target.closest("button[data-a]"); if (!b) return;
      const id = b.closest("tr").dataset.id;
      b.disabled = true;
      try {
        if (b.dataset.a === "terima") {
          if (!confirm("Terima pendaftar ini dan tambahkan sebagai santri aktif?")) { b.disabled = false; return; }
          await call("pendaftar.terima", { id }); santri = await call("santri.list"); toast("Pendaftar diterima dan ditambahkan ke daftar santri");
        } else {
          await call("pendaftar.status", { id, status: "ditolak" }); toast("Status diubah: ditolak");
        }
      } finally { b.disabled = false; }
      drawDaftar();
    }));

    /* ---------- Santri (admin) ---------- */
    $("#sn-prog").innerHTML = D.programs.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)}</option>`).join("");
    function drawSantri() {
      $("#santri-body").innerHTML = santri.length ? santri.map((s) => `<tr data-id="${esc(s.id)}"><td>${esc(s.id)}</td><td>${esc(s.nama)}</td><td>${esc((progById(s.program) || {}).nama || s.program)}</td>
        <td><span class="tag ${s.aktif === "ya" ? "" : "gold"}">${s.aktif === "ya" ? "Aktif" : "Nonaktif"}</span></td>
        <td><button class="btn btn-outline btn-sm" data-aktif="${s.aktif === "ya" ? "0" : "1"}">${s.aktif === "ya" ? "Nonaktifkan" : "Aktifkan"}</button></td></tr>`).join("")
        : '<tr><td colspan="5" class="empty">Belum ada santri. Tambahkan di atas atau terima dari daftar pendaftar.</td></tr>';
    }
    $("#form-santri").addEventListener("submit", guard(async (e) => {
      e.preventDefault();
      const nama = $("#sn-nama").value.trim();
      if (nama.length < 3) { toast("Nama minimal 3 karakter"); return; }
      const s = await call("santri.add", { nama, program: $("#sn-prog").value });
      santri.push(s); $("#sn-nama").value = ""; drawSantri(); toast("Santri ditambahkan");
    }));
    $("#santri-body").addEventListener("click", guard(async (e) => {
      const b = e.target.closest("button[data-aktif]"); if (!b) return;
      const id = b.closest("tr").dataset.id;
      const r = await call("santri.toggle", { id, aktif: b.dataset.aktif === "1" });
      const i = santri.findIndex((s) => s.id === id); if (i >= 0) santri[i] = r;
      drawSantri();
    }));

    /* ---------- Akun ---------- */
    $("#form-pw").addEventListener("submit", async (e) => {
      e.preventDefault();
      const err = $("#pw-err"); err.textContent = "";
      const lama = $("#pw-lama").value, baru = $("#pw-baru").value;
      if (baru.length < 8) { err.textContent = "Password baru minimal 8 karakter."; return; }
      try { await call("password.ubah", { lama, baru }); $("#form-pw").reset(); toast("Password diganti"); }
      catch (ex) { if (ex.code !== "AUTH") err.textContent = ex.message; }
    });

    /* ---------- Mulai ---------- */
    if (getSess()) masuk(); else showGate();
  };
})();
