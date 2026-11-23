# Rumah Tahfizh Online

Website statis (HTML, CSS, JavaScript murni) untuk program tahfizh online. Tanpa build step dan tanpa dependensi, jadi bisa langsung di-host di **GitHub Pages**.

## Fitur

- **Beranda**: hero, statistik, program unggulan, cara bergabung, pengajar, jadwal hari ini, FAQ
- **Program**: 7 program dengan filter level
- **Ustadz**: daftar pengajar dengan pencarian dan filter program
- **Jadwal**: jadwal mingguan, filter hari/program, penanda hari ini, tombol masuk kelas
- **Pendaftaran**: formulir tervalidasi, nomor pendaftaran, tersimpan ke Google Sheet admin, lanjut ke WhatsApp admin
- **Kehadiran (login)**: input hadir/izin/sakit/alpa + setoran per kelas, rekap bulanan, kelola pendaftar & santri, ekspor CSV, ganti password

## Struktur

```
index.html  program.html  ustadz.html  jadwal.html  daftar.html  kehadiran.html
assets/
  css/style.css
  js/data.js        <- EDIT DI SINI untuk mengganti isi
  js/app.js
  js/kehadiran.js   <- logika halaman kehadiran (login)
apps-script/
  Code.gs           <- backend; ditempel ke Google Sheet admin
  appsscript.json
```

## Cara mengubah isi

Semua konten ada di `assets/js/data.js`:

| Bagian | Isi |
|---|---|
| `site` | nama, nomor WhatsApp (`62812...`), email, link Zoom/Meet, `sosial` (tombol media sosial) |
| `programs` | program, harga, fitur |
| `ustadz` | pengajar, sanad, program yang diampu |
| `jadwal` | jadwal mingguan (`ustadz` = id ustadz) |
| `api` (di dalam `site`) | URL Web App Google Apps Script |
| `faq` | pertanyaan umum |

Semua nama, harga, nomor, dan link bawaan hanyalah **contoh**. Ganti sebelum dipublikasikan.

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub (misal `tahfizh-online`).
2. Upload seluruh isi folder ini ke repository (branch `main`).
3. Buka **Settings > Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
5. Tunggu 1-2 menit. Situs tersedia di `https://USERNAME.github.io/tahfizh-online/`.

Atau lewat terminal:

```bash
git init
git add .
git commit -m "Website tahfizh online"
git branch -M main
git remote add origin https://github.com/USERNAME/tahfizh-online.git
git push -u origin main
```

Untuk domain sendiri, tambahkan di **Settings > Pages > Custom domain**.

## Backend Google Drive (login + database)

Halaman **Kehadiran** dilindungi login. Data (pengguna, santri, kehadiran, pendaftar) disimpan di **Google Sheet milik admin** di Google Drive, lewat **Google Apps Script**. Login, hak akses, dan validasi dijalankan di server Google, bukan di browser, sehingga tidak bisa dilewati dengan mengubah kode di sisi pengguna.

### Langkah setup (sekitar 10 menit, sekali saja)

1. **Buat Google Sheet** baru di Drive admin (misal "Database Tahfizh").
2. Buka **Extensions > Apps Script**. Hapus isi `Code.gs`, lalu tempel seluruh isi `apps-script/Code.gs` dari proyek ini.
3. Klik **Project Settings** (ikon roda gigi), centang **Show "appsscript.json" manifest file in editor**, lalu ganti isi `appsscript.json` dengan isi `apps-script/appsscript.json`. Simpan.
4. Kembali ke Google Sheet dan **muat ulang halamannya**. Menu **Tahfizh** akan muncul.
5. Pilih **Tahfizh > 1. Siapkan database**, lalu izinkan akses saat Google meminta otorisasi (halaman "belum diverifikasi" muncul karena script milik Anda sendiri: **Advanced > Go to ... (unsafe)** lalu **Allow**).
6. Pilih **Tahfizh > 2. Tambah / ubah pengguna** untuk membuat akun **admin** pertama, lalu akun **ustadz** bila perlu.
7. Di Apps Script, klik **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik **Deploy**, lalu salin **Web app URL** (berakhiran `/exec`).
8. Tempel URL itu ke `assets/js/data.js` pada `site.api`, lalu commit dan push ke GitHub.
9. Buka `kehadiran.html` dan coba masuk.

> Setiap kali Anda mengubah `Code.gs`, buat **New deployment / Manage deployments > Edit > New version** agar perubahan berlaku. URL tetap sama bila memakai Manage deployments.

### Hak akses

| Aksi | Admin | Ustadz | Publik |
|---|:-:|:-:|:-:|
| Mengirim pendaftaran | ya | ya | ya |
| Input kehadiran & setoran | ya | ya (14 hari terakhir) | tidak |
| Lihat daftar santri, rekap, ekspor CSV | ya | ya | tidak |
| Lihat pendaftar, terima/tolak, kelola santri | ya | tidak | tidak |
| Ganti password sendiri | ya | ya | - |

### Keamanan yang diterapkan

- Password disimpan sebagai **hash bersalt** (bukan teks asli). Password tidak pernah ada di kode atau GitHub.
- Sesi memakai token bertanda tangan (HMAC) berlaku **8 jam**, disimpan di `sessionStorage` (hilang saat tab ditutup).
- **Penguncian 10 menit** setelah 5 kali salah password untuk satu username.
- Akun yang dinonaktifkan langsung kehilangan akses (status dicek setiap permintaan).
- Pendaftaran publik dibatasi (30 per jam) dan memakai kolom jebakan bot (honeypot).
- Semua input divalidasi dan dipotong panjangnya di server; ekspor CSV mencegah injeksi formula Excel.

### Batasan yang perlu diketahui

- **Jangan membagikan Google Sheet-nya.** Siapa pun yang punya akses edit ke Sheet dapat membaca/mengubah semua data (termasuk hash password). Simpan Sheet sebagai privat.
- Data pendaftar/santri/kehadiran memuat data pribadi (anak-anak juga). Pertimbangkan kebijakan privasi dan jangan menaruh data sensitif di `data.js` (file ini publik di GitHub).
- Apps Script punya kuota harian dan kecepatan terbatas (login sekitar 1-3 detik). Cukup untuk lembaga kecil-menengah. Untuk ratusan santri aktif dengan banyak pengguna bersamaan, pertimbangkan Supabase/Firebase.
- Tanpa `site.api`, halaman Kehadiran terkunci dan pendaftaran hanya dikirim via WhatsApp.
- Daftar santri dan jadwal kelas di `data.js` kini hanya contoh. Santri sebenarnya dikelola di tab **Santri** / Sheet `Santri`, sedangkan jadwal tetap di `data.js`.
- Pembayaran SPP belum tersedia (butuh payment gateway seperti Midtrans/Xendit).

## Lisensi

Silakan dipakai dan dimodifikasi bebas untuk kebutuhan lembaga Anda.
