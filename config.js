/* ==========================================================
   PENGATURAN HIMUDA - isi sekali, jarang diubah.
   File ini terpisah dari data.js agar pembaruan konten
   (program, ustadz, jadwal) tidak menimpa pengaturan Anda.
   Semua nilai di bawah adalah CONTOH, ganti dengan data asli.
   ========================================================== */
window.HIMUDA_CONFIG = {
  nama: "HIMUDA",
  slogan: "Hikmah Ilmu dan Dakwah",
  tagline: "Belajar Al-Qur'an, hadits, dan bahasa Arab lebih mudah, dari mana saja.",

  wa: "6285275011821",              // format internasional, tanpa + dan tanpa 0 di depan
  email: "info-himuda@gmail.com",
  alamat: "Belajar 100% online Google Meet dan WhatsApp",
  zoom: "https://wa.me/085275011821",

  /* URL Web App Google Apps Script (lihat README > "Backend Google Drive").
     Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
     Selama kosong, halaman Kehadiran terkunci dan pendaftaran hanya dikirim via WhatsApp. */
  api: "https://script.google.com/macros/s/AKfycbwwGuOV68wBXeby1mZ0gQsgrvhKCq70hodiX67pmgwDf8RVqvRpbTqaZ7kzVhIm6Fwf/exec",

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
