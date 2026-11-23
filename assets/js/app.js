/* ==========================================================
   Logika situs: navigasi, render data, pendaftaran, kehadiran.
   Data pendaftaran & kehadiran disimpan di localStorage browser
   (tanpa server). Lihat README untuk opsi backend.
   ========================================================== */
(function () {
  "use strict";
  const D = window.TAHFIZH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rupiah = (n) => "Rp " + Number(n).toLocaleString("id-ID");
  const HARI = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const URUT_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Ahad"];
  const hariIni = () => HARI[new Date().getDay()];
  const progById = (id) => D.programs.find((p) => p.id === id);
  const ustById = (id) => D.ustadz.find((u) => u.id === id);
  const initials = (n) => n.replace(/^(Ustadz|Ustadzah)\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const waLink = (text) => `https://wa.me/${D.site.wa}?text=${encodeURIComponent(text)}`;

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("Penyimpanan browser penuh/dinonaktifkan"); return false; } }
  };
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function downloadCSV(nama, rows) {
    const csv = rows.map((r) => r.map((c) => { let s = String(c ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }).join(",")).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = nama; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }

  /* ---------------- Sesi & API (Google Apps Script) ---------------- */
  const SESS_KEY = "tahfizh_sess";
  const getSess = () => { try { const s = JSON.parse(sessionStorage.getItem(SESS_KEY)); return s && s.exp > Date.now() ? s : null; } catch (e) { return null; } };
  const setSess = (s) => { try { sessionStorage.setItem(SESS_KEY, JSON.stringify(s)); } catch (e) {} };
  const clearSess = () => { try { sessionStorage.removeItem(SESS_KEY); } catch (e) {} };
  async function api(action, payload = {}, opts = {}) {
    const url = D.site.api;
    if (!url) { const e = new Error("Backend belum dikonfigurasi."); e.code = "NOAPI"; throw e; }
    const body = Object.assign({ action }, payload);
    if (opts.auth !== false) { const s = getSess(); if (s) body.token = s.token; }
    let res;
    try { res = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error("Tidak dapat terhubung ke server. Periksa koneksi internet."); }
    let j;
    try { j = await res.json(); }
    catch (e) { throw new Error("Respons server tidak valid. Pastikan URL Web App benar dan aksesnya diatur ke \"Siapa saja\"."); }
    if (!j.ok) { const err = new Error(j.error || "Terjadi kesalahan."); err.code = j.code; throw err; }
    return j.data;
  }

  /* ---------------- Header & Footer ---------------- */
  /* ---------------- Media sosial ---------------- */
  const IKON = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>',
    youtube: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.2v5.6l5-2.8z" fill="currentColor" stroke="none"/>',
    tiktok: '<path d="M15 3v10.5a4.5 4.5 0 1 1-4.5-4.5"/><path d="M15 3c.4 2.6 2 4.2 5 4.5"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"/>',
    telegram: '<path d="M21 4 3 11l6 2 2 6 3-4 5 3z"/><path d="M9 13l12-9"/>',
    whatsapp: '<path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8c-1-.5-2-1.5-2.5-2.5l.8-1-1-2z"/>'
  };
  function socialLinks(withLabel) {
    const list = (D.site.sosial || []).map((s) => ({ ...s, url: s.key === "whatsapp" && !s.url ? waLink("Assalamu'alaikum, saya ingin bertanya tentang program tahfizh.") : s.url })).filter((s) => s.url && IKON[s.key]);
    if (!list.length) return "";
    return `<ul class="social ${withLabel ? "social-lg" : ""}" aria-label="Media sosial">${list.map((s) =>
      `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}" title="${esc(s.label)}">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[s.key]}</svg>${withLabel ? `<span>${esc(s.label)}</span>` : ""}</a></li>`).join("")}</ul>`;
  }

  const NAV = [["index.html", "Beranda", "beranda"], ["program.html", "Program", "program"], ["ustadz.html", "Ustadz", "ustadz"], ["jadwal.html", "Jadwal", "jadwal"], ["kehadiran.html", "Kehadiran", "kehadiran"]];
  function renderChrome() {
    const page = document.body.dataset.page;
    const h = $("#site-header");
    if (h) {
      h.outerHTML = `<header class="site-header"><div class="container nav">
        <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">ح</span>${esc(D.site.nama)}</a>
        <button class="nav-toggle" aria-label="Buka menu" aria-expanded="false">☰</button>
        <ul class="nav-links">${NAV.map(([href, label, key]) => `<li><a href="${href}" class="${key === page ? "active" : ""}">${label}</a></li>`).join("")}
        <li><a class="btn btn-gold btn-sm" href="daftar.html">Daftar Sekarang</a></li></ul></div></header>`;
      const tg = $(".nav-toggle"), ul = $(".nav-links");
      tg.addEventListener("click", () => { const o = ul.classList.toggle("open"); tg.setAttribute("aria-expanded", o); });
    }
    const f = $("#site-footer");
    if (f) {
      f.outerHTML = `<footer class="site-footer"><div class="container">
        <div class="footer-grid">
          <div><h4>${esc(D.site.nama)}</h4><p>${esc(D.site.tagline)}</p>${socialLinks(false)}</div>
          <div><h4>Menu</h4><ul>${NAV.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}<li><a href="daftar.html">Pendaftaran</a></li></ul></div>
          <div><h4>Kontak</h4><ul>
            <li><a href="${waLink("Assalamu'alaikum, saya ingin bertanya tentang program tahfizh.")}" target="_blank" rel="noopener">WhatsApp Admin</a></li>
            <li><a href="mailto:${esc(D.site.email)}">${esc(D.site.email)}</a></li>
            <li>${esc(D.site.alamat)}</li></ul></div>
        </div>
        <p class="copy">© ${new Date().getFullYear()} ${esc(D.site.nama)}. Semua hak dilindungi.</p></div></footer>
        <a class="wa-float" href="${waLink("Assalamu'alaikum, saya ingin bertanya tentang program tahfizh.")}" target="_blank" rel="noopener" aria-label="Chat WhatsApp">💬 Chat Admin</a>`;
    }
  }

  /* ---------------- Komponen kartu ---------------- */
  const programCard = (p) => `<article class="card">
      <div class="tags"><span class="tag">${esc(p.level)}</span><span class="tag gold">${esc(p.usia)}</span></div>
      <h3>${esc(p.nama)}</h3>
      <p>${esc(p.target)}</p>
      <ul class="checklist">${p.fitur.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <div class="meta"><span><b>Durasi:</b> ${esc(p.durasi)}</span><span><b>Pertemuan:</b> ${esc(p.pertemuan)}</span></div>
      <div class="spacer"></div>
      <div class="price">${rupiah(p.harga)} <small>/ bulan</small></div>
      <a class="btn btn-primary" href="daftar.html?program=${encodeURIComponent(p.id)}">Daftar Program Ini</a>
    </article>`;
  const ustadzCard = (u) => `<article class="card">
      <div class="ustadz-top"><div class="avatar ${u.gender === "P" ? "p" : ""}" aria-hidden="true">${esc(initials(u.nama))}</div>
        <div><h3>${esc(u.nama)}</h3><small>${esc(u.gelar)}</small></div></div>
      <p>${esc(u.bio)}</p>
      <div class="meta"><span><b>Spesialisasi:</b> ${esc(u.spesialis)}</span><span><b>Sanad:</b> ${esc(u.sanad)}</span><span><b>Pengalaman:</b> ${esc(u.pengalaman)}</span></div>
      <div class="tags">${u.program.map((id) => progById(id) ? `<span class="tag">${esc(progById(id).nama)}</span>` : "").join("")}</div>
      <div class="spacer"></div>
      <a class="btn btn-outline btn-sm" href="daftar.html?ustadz=${encodeURIComponent(u.id)}">Belajar dengan ${u.gender === "P" ? "Ustadzah" : "Ustadz"} Ini</a>
    </article>`;
  const jadwalRow = (j) => { const p = progById(j.program), u = ustById(j.ustadz);
    return `<tr class="${j.hari === hariIni() ? "today" : ""}"><td><b>${esc(j.hari)}</b></td><td>${esc(j.mulai)} - ${esc(j.selesai)} WIB</td><td>${esc(j.kelas)}</td><td>${esc(p ? p.nama : "-")}</td><td>${esc(u ? u.nama : "-")}</td>
    <td><a class="btn btn-outline btn-sm" href="${esc(D.site.zoom)}" target="_blank" rel="noopener">Masuk Kelas</a></td></tr>`; };
  const jadwalTable = (rows) => `<div class="table-wrap"><table><thead><tr><th>Hari</th><th>Waktu</th><th>Kelas</th><th>Program</th><th>Pengajar</th><th></th></tr></thead>
    <tbody>${rows.length ? rows.map(jadwalRow).join("") : '<tr><td colspan="6" class="empty">Tidak ada jadwal.</td></tr>'}</tbody></table></div>`;
  const sortJadwal = (a, b) => URUT_HARI.indexOf(a.hari) - URUT_HARI.indexOf(b.hari) || a.mulai.localeCompare(b.mulai);

  /* ---------------- Halaman ---------------- */
  const pages = {
    beranda() {
      $("#home-programs").innerHTML = D.programs.slice(0, 3).map(programCard).join("");
      $("#home-ustadz").innerHTML = D.ustadz.slice(0, 3).map(ustadzCard).join("");
      const hari = D.jadwal.filter((j) => j.hari === hariIni()).sort(sortJadwal);
      $("#home-jadwal").innerHTML = `<p class="hint" style="margin-bottom:10px">Jadwal hari ini: <b>${hariIni()}</b></p>` + jadwalTable(hari);
      const so = $("#home-social"); if (so) so.innerHTML = socialLinks(true);
      $("#stat-ustadz").textContent = D.ustadz.length;
      $("#stat-program").textContent = D.programs.length;
      $("#stat-kelas").textContent = D.jadwal.length;
      $("#faq-list").innerHTML = D.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
    },

    program() {
      const levels = ["Semua", ...new Set(D.programs.map((p) => p.level))];
      let lv = "Semua";
      const box = $("#filter"), out = $("#list");
      const draw = () => {
        box.innerHTML = levels.map((l) => `<button class="chip ${l === lv ? "active" : ""}" data-l="${esc(l)}">${esc(l)}</button>`).join("");
        out.innerHTML = D.programs.filter((p) => lv === "Semua" || p.level === lv).map(programCard).join("");
        $$(".chip", box).forEach((b) => b.addEventListener("click", () => { lv = b.dataset.l; draw(); }));
      };
      draw();
    },

    ustadz() {
      const q = $("#q"), sel = $("#fprog"), out = $("#list");
      sel.innerHTML = '<option value="">Semua program</option>' + D.programs.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)}</option>`).join("");
      const draw = () => {
        const kw = q.value.trim().toLowerCase();
        const rows = D.ustadz.filter((u) => (!sel.value || u.program.includes(sel.value)) && (!kw || (u.nama + u.spesialis + u.bio).toLowerCase().includes(kw)));
        out.innerHTML = rows.length ? rows.map(ustadzCard).join("") : '<p class="empty" style="grid-column:1/-1">Pengajar tidak ditemukan.</p>';
      };
      q.addEventListener("input", draw); sel.addEventListener("change", draw); draw();
    },

    jadwal() {
      const sel = $("#fprog"), box = $("#days"), out = $("#list");
      sel.innerHTML = '<option value="">Semua program</option>' + D.programs.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)}</option>`).join("");
      let hari = "Semua";
      const days = ["Semua", ...URUT_HARI];
      const draw = () => {
        box.innerHTML = days.map((d) => `<button class="chip ${d === hari ? "active" : ""}" data-d="${d}">${d}${d === hariIni() ? " •" : ""}</button>`).join("");
        const rows = D.jadwal.filter((j) => (hari === "Semua" || j.hari === hari) && (!sel.value || j.program === sel.value)).sort(sortJadwal);
        out.innerHTML = jadwalTable(rows);
        $$(".chip", box).forEach((b) => b.addEventListener("click", () => { hari = b.dataset.d; draw(); }));
      };
      sel.addEventListener("change", draw); draw();
    },

    daftar() {
      const form = $("#form-daftar");
      const params = new URLSearchParams(location.search);
      const sp = $("#program"), su = $("#ustadz");
      sp.innerHTML = '<option value="">- Pilih program -</option>' + D.programs.map((p) => `<option value="${esc(p.id)}">${esc(p.nama)} (${rupiah(p.harga)}/bln)</option>`).join("");
      su.innerHTML = '<option value="">Tidak ada preferensi</option>' + D.ustadz.map((u) => `<option value="${esc(u.id)}">${esc(u.nama)}</option>`).join("");
      if (progById(params.get("program"))) sp.value = params.get("program");
      if (ustById(params.get("ustadz"))) su.value = params.get("ustadz");

      const setErr = (id, msg) => { const el = $("#err-" + id); if (el) el.textContent = msg || ""; };
      const btn = $("button[type=submit]", form);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(form).entries());
        let ok = true;
        ["nama", "usia", "wa", "program", "hari", "jenis"].forEach((k) => setErr(k, ""));
        if (!f.nama || f.nama.trim().length < 3) { setErr("nama", "Nama lengkap minimal 3 karakter."); ok = false; }
        const usia = Number(f.usia);
        if (!usia || usia < 4 || usia > 100) { setErr("usia", "Isi usia yang valid (4-100)."); ok = false; }
        const wa = (f.wa || "").replace(/[\s-]/g, "");
        if (!/^(\+62|62|0)8\d{7,12}$/.test(wa)) { setErr("wa", "Gunakan nomor WhatsApp Indonesia, contoh 0812xxxxxxx."); ok = false; }
        if (!f.program) { setErr("program", "Pilih program."); ok = false; }
        if (!f.hari) { setErr("hari", "Pilih preferensi hari."); ok = false; }
        if (!f.jenis) { setErr("jenis", "Pilih kemampuan membaca."); ok = false; }
        if (!ok) { const first = $(".error-text:not(:empty)"); if (first) first.scrollIntoView({ behavior: "smooth", block: "center" }); return; }

        const reg = {
          id: "R" + Date.now().toString(36).toUpperCase(),
          nama: f.nama.trim(), usia, gender: f.gender || "-", wa, email: (f.email || "").trim(),
          program: f.program, ustadz: f.ustadz || "", hari: f.hari, jam: f.jam || "",
          bacaan: f.jenis, hafalan: (f.hafalan || "").trim(), catatan: (f.catatan || "").trim()
        };
        if (D.site.api) {
          btn.disabled = true; btn.textContent = "Mengirim...";
          try { const r = await api("daftar", Object.assign({ website: f.website || "" }, reg), { auth: false }); reg.id = r.id || reg.id; }
          catch (err) { btn.disabled = false; btn.textContent = "Kirim Pendaftaran"; toast(err.message); return; }
        }

        const p = progById(reg.program), u = ustById(reg.ustadz);
        const pesan = `Assalamu'alaikum, saya ingin mendaftar.\n\nNo. Pendaftaran: ${reg.id}\nNama: ${reg.nama}\nUsia: ${reg.usia}\nProgram: ${p.nama}\nPengajar pilihan: ${u ? u.nama : "-"}\nPreferensi waktu: ${reg.hari} ${reg.jam}\nKemampuan baca: ${reg.bacaan}\nHafalan saat ini: ${reg.hafalan || "-"}\nCatatan: ${reg.catatan || "-"}`;
        form.hidden = true;
        const ok2 = $("#sukses");
        ok2.hidden = false;
        $("#reg-id").textContent = reg.id;
        if (!D.site.api) $("#sukses-judul").textContent = "Data pendaftaran siap dikirim.";
        $("#btn-wa").href = waLink(pesan);
        ok2.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
  };

  window.TH = { D, $, $$, esc, rupiah, HARI, URUT_HARI, progById, ustById, sortJadwal, toast, downloadCSV, api, getSess, setSess, clearSess, pages };

  document.addEventListener("DOMContentLoaded", () => {
    renderChrome();
    const fn = pages[document.body.dataset.page];
    if (fn) fn();
  });
})();
