/* ==========================================================
   DATA SITUS - edit file ini untuk mengganti isi website.
   Semua nama, harga, nomor, dan link di bawah ini hanya CONTOH.
   ========================================================== */
window.TAHFIZH = {
  site: {
    nama: "Rumah Tahfizh Online",
    tagline: "Menghafal Al-Qur'an bersama guru bersanad, dari mana saja.",
    wa: "6281234567890",              // format internasional tanpa + / 0 di depan
    email: "info@contoh-tahfizh.id",
    alamat: "Belajar 100% online via Zoom / Google Meet",
    zoom: "https://zoom.us/j/0000000000",
    /* URL Web App Google Apps Script (lihat README > "Backend Google Drive").
       Contoh: "https://script.google.com/macros/s/AKfycb.../exec"
       Selama kosong, halaman Kehadiran terkunci dan pendaftaran hanya dikirim via WhatsApp. */
    api: "https://script.google.com/macros/s/AKfycbxdeyciphpuV-Lr0ELFsM4KIB7zD18VoYK5IJHQLk9sBAVMBf5JgwBeehqj6tKlAAPD/exec",
    /* Media sosial: hapus baris yang tidak dipakai, atau kosongkan url ("") agar tombolnya tidak tampil.
       key yang tersedia: instagram, youtube, tiktok, facebook, telegram, whatsapp */
    sosial: [
      { key: "instagram", label: "Instagram", url: "https://instagram.com/rumahtahfizh" },
      { key: "youtube",   label: "YouTube",   url: "https://youtube.com/@rumahtahfizh" },
      { key: "tiktok",    label: "TikTok",    url: "https://tiktok.com/@rumahtahfizh" },
      { key: "facebook",  label: "Facebook",  url: "https://facebook.com/rumahtahfizh" },
      { key: "telegram",  label: "Telegram",  url: "https://t.me/rumahtahfizh" },
      { key: "whatsapp",  label: "WhatsApp",  url: "" }   // kosong = otomatis memakai nomor WhatsApp di atas
    ]
  },

  programs: [
    {
      id: "pemula", nama: "Tahfizh Pemula", level: "Dasar", usia: "Remaja & Dewasa",
      durasi: "3 bulan", pertemuan: "2x / pekan (45 menit)", harga: 250000,
      target: "Hafal Juz 30 (Juz Amma) dengan bacaan benar",
      fitur: ["Kelas kecil maks. 5 peserta", "Koreksi tajwid langsung", "Setoran & muroja'ah terjadwal", "Laporan perkembangan bulanan"]
    },
    {
      id: "reguler", nama: "Tahfizh Reguler", level: "Menengah", usia: "Remaja & Dewasa",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (60 menit)", harga: 350000,
      target: "Target hafalan 1 juz setiap 4-6 bulan",
      fitur: ["Kelas kecil maks. 5 peserta", "Setoran baru + muroja'ah", "Evaluasi hafalan per juz", "Grup WhatsApp kelas"]
    },
    {
      id: "intensif", nama: "Tahfizh Intensif", level: "Lanjut", usia: "Remaja & Dewasa",
      durasi: "12 - 24 bulan", pertemuan: "5x / pekan (60 menit)", harga: 600000,
      target: "Program 30 juz dengan bimbingan harian",
      fitur: ["Bimbingan hampir setiap hari", "Kelas privat / semi-privat", "Target harian terukur", "Ujian per juz & sertifikat"]
    },
    {
      id: "anak", nama: "Tahfizh Anak", level: "Dasar", usia: "6 - 12 tahun",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (40 menit)", harga: 300000,
      target: "Hafal Juz 30 dengan metode menyenangkan",
      fitur: ["Metode bermain & pengulangan", "Pendampingan orang tua", "Reward & sertifikat capaian", "Laporan untuk orang tua"]
    },
    {
      id: "muslimah", nama: "Tahfizh Muslimah", level: "Menengah", usia: "Akhwat (remaja & dewasa)",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (60 menit)", harga: 350000,
      target: "Hafalan terjaga bersama ustadzah",
      fitur: ["Pengajar ustadzah", "Kelas khusus akhwat", "Jadwal fleksibel (ibu rumah tangga)", "Komunitas muroja'ah"]
    },
    {
      id: "murojaah", nama: "Muroja'ah Terpadu", level: "Lanjut", usia: "Semua usia (sudah punya hafalan)",
      durasi: "Berkelanjutan", pertemuan: "2x / pekan (45 menit)", harga: 200000,
      target: "Menjaga & memperkuat hafalan yang sudah ada",
      fitur: ["Simak hafalan 1 juz+ per sesi", "Perbaikan makharij & tajwid", "Evaluasi kelancaran", "Cocok untuk penghafal"]
    },
    {
      id: "tahsin", nama: "Tahsin & Tajwid", level: "Dasar", usia: "Semua usia",
      durasi: "3 - 6 bulan", pertemuan: "2x / pekan (45 menit)", harga: 200000,
      target: "Bacaan Al-Qur'an benar sebelum mulai menghafal",
      fitur: ["Makharijul huruf", "Hukum tajwid praktis", "Latihan membaca langsung", "Persiapan masuk kelas tahfizh"]
    }
  ],

  ustadz: [
    {
      id: "u1", nama: "Ustadz Ahmad Fauzi", gelar: "Hafizh 30 Juz, Lc.", gender: "L",
      spesialis: "Tahfizh Intensif & Muroja'ah", sanad: "Sanad riwayat Hafsh 'an 'Ashim",
      pengalaman: "10 tahun", program: ["intensif", "murojaah", "reguler"],
      bio: "Lulusan program Al-Qur'an dengan pengalaman membina santri dari berbagai daerah."
    },
    {
      id: "u2", nama: "Ustadz Muhammad Rizki", gelar: "Hafizh 30 Juz, S.Pd.I", gender: "L",
      spesialis: "Tahfizh Reguler & Pemula", sanad: "Sanad riwayat Hafsh 'an 'Ashim",
      pengalaman: "7 tahun", program: ["reguler", "pemula", "tahsin"],
      bio: "Sabar dan runtut dalam mengoreksi bacaan, cocok untuk peserta yang baru memulai."
    },
    {
      id: "u3", nama: "Ustadzah Aisyah Nur Hidayah", gelar: "Hafizhah 30 Juz, S.Ag.", gender: "P",
      spesialis: "Tahfizh Muslimah", sanad: "Sanad riwayat Hafsh 'an 'Ashim",
      pengalaman: "8 tahun", program: ["muslimah", "murojaah", "tahsin"],
      bio: "Membimbing para muslimah dengan jadwal yang menyesuaikan kesibukan keluarga."
    },
    {
      id: "u4", nama: "Ustadzah Fatimah Azzahra", gelar: "Hafizhah 20 Juz, S.Pd.", gender: "P",
      spesialis: "Tahfizh Anak", sanad: "Dalam proses sanad",
      pengalaman: "6 tahun", program: ["anak", "pemula"],
      bio: "Berpengalaman mengajar anak dengan metode yang ceria dan penuh pengulangan."
    },
    {
      id: "u5", nama: "Ustadz Hasan Basri", gelar: "Hafizh 30 Juz, M.A.", gender: "L",
      spesialis: "Tahsin & Tajwid", sanad: "Sanad riwayat Hafsh 'an 'Ashim",
      pengalaman: "12 tahun", program: ["tahsin", "pemula", "intensif"],
      bio: "Fokus pada ketepatan makharijul huruf dan hukum tajwid sebagai fondasi hafalan."
    },
    {
      id: "u6", nama: "Ustadzah Khadijah Rahmah", gelar: "Hafizhah 30 Juz, S.Ag.", gender: "P",
      spesialis: "Tahfizh Muslimah & Anak", sanad: "Sanad riwayat Hafsh 'an 'Ashim",
      pengalaman: "9 tahun", program: ["muslimah", "anak", "reguler"],
      bio: "Mendampingi santri putri dan anak-anak dengan pendekatan hangat dan disiplin."
    }
  ],

  /* Jadwal mingguan (WIB). Kolom "ustadz" merujuk id ustadz di atas. */
  jadwal: [
    { id: "j1",  hari: "Senin",  mulai: "05:00", selesai: "06:00", program: "intensif", ustadz: "u1", kelas: "Intensif Subuh" },
    { id: "j2",  hari: "Senin",  mulai: "16:00", selesai: "16:45", program: "anak",     ustadz: "u4", kelas: "Anak Sore" },
    { id: "j3",  hari: "Senin",  mulai: "20:00", selesai: "21:00", program: "reguler",  ustadz: "u2", kelas: "Reguler Malam" },
    { id: "j4",  hari: "Selasa", mulai: "09:00", selesai: "10:00", program: "muslimah", ustadz: "u3", kelas: "Muslimah Pagi" },
    { id: "j5",  hari: "Selasa", mulai: "19:30", selesai: "20:15", program: "tahsin",   ustadz: "u5", kelas: "Tahsin Malam" },
    { id: "j6",  hari: "Rabu",   mulai: "05:00", selesai: "06:00", program: "intensif", ustadz: "u1", kelas: "Intensif Subuh" },
    { id: "j7",  hari: "Rabu",   mulai: "16:00", selesai: "16:40", program: "anak",     ustadz: "u4", kelas: "Anak Sore" },
    { id: "j8",  hari: "Rabu",   mulai: "20:00", selesai: "20:45", program: "pemula",   ustadz: "u2", kelas: "Pemula Malam" },
    { id: "j9",  hari: "Kamis",  mulai: "09:00", selesai: "10:00", program: "muslimah", ustadz: "u6", kelas: "Muslimah Pagi" },
    { id: "j10", hari: "Kamis",  mulai: "20:00", selesai: "20:45", program: "murojaah", ustadz: "u1", kelas: "Muroja'ah Malam" },
    { id: "j11", hari: "Jumat",  mulai: "05:00", selesai: "06:00", program: "intensif", ustadz: "u1", kelas: "Intensif Subuh" },
    { id: "j12", hari: "Jumat",  mulai: "15:30", selesai: "16:10", program: "anak",     ustadz: "u6", kelas: "Anak Sore" },
    { id: "j13", hari: "Sabtu",  mulai: "08:00", selesai: "09:00", program: "reguler",  ustadz: "u6", kelas: "Reguler Pagi" },
    { id: "j14", hari: "Sabtu",  mulai: "19:30", selesai: "20:15", program: "pemula",   ustadz: "u5", kelas: "Pemula Malam" },
    { id: "j15", hari: "Ahad",   mulai: "08:00", selesai: "08:45", program: "murojaah", ustadz: "u3", kelas: "Muroja'ah Pagi" },
    { id: "j16", hari: "Ahad",   mulai: "10:00", selesai: "11:00", program: "tahsin",   ustadz: "u2", kelas: "Tahsin Pagi" }
  ],

  faq: [
    ["Apakah harus sudah bisa membaca Al-Qur'an?", "Tidak harus. Jika belum lancar, kami sarankan mulai dari program Tahsin & Tajwid agar bacaan benar sebelum menghafal."],
    ["Kelas menggunakan aplikasi apa?", "Zoom atau Google Meet. Cukup memakai HP atau laptop dengan koneksi internet stabil."],
    ["Bagaimana jika berhalangan hadir?", "Peserta dapat mengajukan izin dan menjadwalkan kelas pengganti sesuai ketersediaan ustadz."],
    ["Apakah ada kelas percobaan?", "Ada. Hubungi admin via WhatsApp untuk menjadwalkan kelas percobaan gratis."],
    ["Bagaimana cara memantau perkembangan hafalan?", "Setiap setoran dicatat dan peserta menerima laporan perkembangan berkala."]
  ]
};
