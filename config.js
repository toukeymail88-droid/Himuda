/* ==========================================================
   PENGATURAN HIMUDA - isi sekali, jarang diubah.
   File ini terpisah dari data.js agar pembaruan konten
   (program, ustadz, jadwal) tidak menimpa pengaturan Anda.
   Semua nilai di bawah adalah CONTOH, ganti dengan data asli.
   ========================================================== */
window.HIMUDA_CONFIG = {
  nama: "HIMUDA",
  slogan: "Hikmah Ilmu dan Dakwah",
  tagline: "Belajar Al-Qur'an, hadits, dan bahasa Arab bersama para ustadz, dari mana saja.",

  wa: "6281234567890",              // format internasional, tanpa + dan tanpa 0 di depan
  email: "info@contoh-himuda.id",
  alamat: "Belajar 100% online via Zoom / Google Meet",
  zoom: "https://zoom.us/j/0000000000",

  /* URL Web App Google Apps Script (lihat README > "Backend Google Drive").
     Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
     Selama kosong, halaman Kehadiran terkunci dan pendaftaran hanya dikirim via WhatsApp. */
  api: "",

  /* Media sosial: tombol hanya tampil bila url terisi.
     key yang tersedia: instagram, youtube, tiktok, facebook, telegram, whatsapp
     (whatsapp dengan url kosong otomatis memakai nomor di atas) */
  sosial: [
    { key: "instagram", label: "Instagram", url: "" },
    { key: "youtube",   label: "YouTube",   url: "" },
    { key: "tiktok",    label: "TikTok",    url: "" },
    { key: "facebook",  label: "Facebook",  url: "" },
    { key: "telegram",  label: "Telegram",  url: "" },
    { key: "whatsapp",  label: "WhatsApp",  url: "" }
  ],

  /* Detail pengajar yang ditampilkan di kartu ustadz.
     Ubah false menjadi true kapan pun ingin menampilkannya (datanya tetap tersimpan di data.js). */
  pengajar: {
    spesialis: false,
    sanad: false,
    pengalaman: false
  }
};
