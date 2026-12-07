/* ==========================================================
   DATA KONTEN - program, ustadz, jadwal, FAQ.
   Pengaturan kontak, link, dan URL backend ada di config.js.
   Nama pengajar dan tarif paket berasal dari Workbook HIMUDA. Deskripsi program masih draf.
   ========================================================== */
window.TAHFIZH = {

  /* Bidang belajar (dipakai untuk filter dan kartu di beranda) */
  kategori: [
    { id: "quran",  nama: "Al-Qur'an",      ringkas: "Tahsin, tahfizh, dan muroja'ah untuk anak hingga dewasa." },
    { id: "hadits", nama: "Hadits",         ringkas: "Hafalan hadits pilihan, dari Arbain hingga 'Umdatul Ahkam." },
    { id: "arab",   nama: "Bahasa Arab",    ringkas: "Belajar bertahap, dari dasar hingga membaca teks Arab." },
    { id: "mutun",  nama: "Mutun Ilmiyyah", ringkas: "Menghafal matan-matan ilmu syar'i secara bertahap." }
  ],

  /* harga: null = arahkan ke halaman Tarif / hubungi admin. Tarif resmi ada di "paket" di bawah */
  programs: [
    /* ---- Al-Qur'an ---- */
    {
      id: "pemula", kategori: "quran", nama: "Tahfizh Pemula", level: "Dasar", usia: "Remaja & Dewasa",
      durasi: "3 bulan", pertemuan: "2x / pekan (45 menit)", harga: null,
      target: "Hafal Juz 30 (Juz Amma) dengan bacaan benar",
      fitur: ["Kelas kecil, 4-6 peserta", "Koreksi tajwid langsung", "Setoran & muroja'ah terjadwal", "Laporan perkembangan bulanan"]
    },
    {
      id: "reguler", kategori: "quran", nama: "Tahfizh Reguler", level: "Menengah", usia: "Remaja & Dewasa",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (60 menit)", harga: null,
      target: "Target hafalan 1 juz setiap 4-6 bulan",
      fitur: ["Kelas kecil, 4-6 peserta", "Setoran baru + muroja'ah", "Evaluasi hafalan per juz", "Grup WhatsApp kelas"]
    },
    {
      id: "intensif", kategori: "quran", nama: "Tahfizh Intensif", level: "Lanjut", usia: "Remaja & Dewasa",
      durasi: "12 - 24 bulan", pertemuan: "5x / pekan (60 menit)", harga: null,
      target: "Program 30 juz dengan bimbingan harian",
      fitur: ["Bimbingan hampir setiap hari", "Kelas privat / semi-privat", "Target harian terukur", "Ujian per juz & sertifikat"]
    },
    {
      id: "anak", kategori: "quran", nama: "Tahfizh Anak", level: "Dasar", usia: "6 - 12 tahun",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (40 menit)", harga: null,
      target: "Hafal Juz 30 dengan metode menyenangkan",
      fitur: ["Metode bermain & pengulangan", "Pendampingan orang tua", "Reward & sertifikat capaian", "Laporan untuk orang tua"]
    },
    {
      id: "muslimah", kategori: "quran", nama: "Tahfizh Muslimah", level: "Menengah", usia: "Akhwat (remaja & dewasa)",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (60 menit)", harga: null,
      target: "Hafalan terjaga bersama ustadzah",
      fitur: ["Pengajar ustadzah", "Kelas khusus akhwat", "Jadwal fleksibel (ibu rumah tangga)", "Komunitas muroja'ah"]
    },
    {
      id: "murojaah", kategori: "quran", nama: "Muroja'ah Terpadu", level: "Lanjut", usia: "Semua usia (sudah punya hafalan)",
      durasi: "Berkelanjutan", pertemuan: "2x / pekan (45 menit)", harga: null,
      target: "Menjaga & memperkuat hafalan yang sudah ada",
      fitur: ["Simak hafalan 1 juz+ per sesi", "Perbaikan makharij & tajwid", "Evaluasi kelancaran", "Cocok untuk penghafal"]
    },
    {
      id: "tahsin", kategori: "quran", nama: "Tahsin & Tajwid", level: "Dasar", usia: "Semua usia",
      durasi: "3 - 6 bulan", pertemuan: "2x / pekan (45 menit)", harga: null,
      target: "Bacaan Al-Qur'an benar sebelum mulai menghafal",
      fitur: ["Makharijul huruf", "Hukum tajwid praktis", "Latihan membaca langsung", "Persiapan masuk kelas tahfizh"]
    },

    /* ---- Hadits ---- */
    {
      id: "arbain", kategori: "hadits", nama: "Hafal Hadits Arbain An-Nawawi", level: "Dasar", usia: "Remaja & Dewasa",
      durasi: "4 - 6 bulan", pertemuan: "2x / pekan (45 menit)", harga: null,
      target: "Hafal 42 hadits Arbain An-Nawawi beserta makna ringkasnya",
      fitur: ["Setoran hafalan per hadits", "Penjelasan makna ringkas", "Muroja'ah berkala", "Evaluasi di akhir program"]
    },
    {
      id: "umdah", kategori: "hadits", nama: "Hafal Hadits 'Umdatul Ahkam", level: "Menengah", usia: "Remaja & Dewasa",
      durasi: "Berkelanjutan", pertemuan: "3x / pekan (60 menit)", harga: null,
      target: "Menghafal hadits-hadits 'Umdatul Ahkam secara bertahap per bab",
      fitur: ["Hafalan per bab fikih", "Penjelasan makna ringkas", "Muroja'ah terjadwal", "Evaluasi per bab"]
    },
    {
      id: "haditstauhid", kategori: "hadits", nama: "Hafal Hadits Pilihan Tauhid", level: "Dasar", usia: "Remaja & Dewasa",
      durasi: "3 - 4 bulan", pertemuan: "2x / pekan (45 menit)", harga: null,
      target: "Hafal hadits-hadits pilihan tentang tauhid",
      fitur: ["Hadits pilihan seputar tauhid", "Penjelasan kandungan ringkas", "Setoran & muroja'ah", "Kelas kecil"]
    },

    /* ---- Bahasa Arab ---- */
    {
      id: "arab", kategori: "arab", nama: "Bahasa Arab", level: "Semua level", usia: "Remaja & Dewasa",
      durasi: "Bertahap per level", pertemuan: "2x / pekan (60 menit)", harga: null,
      target: "Memahami dan membaca teks Arab dengan benar",
      fitur: ["Kelas dibagi sesuai kemampuan", "Kosakata & susunan kalimat", "Dasar nahwu dan sharaf", "Latihan membaca teks Arab"]
    },

    /* ---- Mutun Ilmiyyah ---- */
    {
      id: "mutun", kategori: "mutun", nama: "Hafalan Mutun Ilmiyyah", level: "Menengah", usia: "Remaja & Dewasa",
      durasi: "Sesuai matan yang dipilih", pertemuan: "2x / pekan (45 menit)", harga: null,
      target: "Hafal matan ilmu syar'i pilihan beserta penjelasan ringkas",
      fitur: ["Pilihan matan (contoh: Al-Ushul Ats-Tsalatsah, Al-Qawa'id Al-Arba', Al-Ajurrumiyyah)", "Setoran & muroja'ah terjadwal", "Penjelasan ringkas per bagian", "Evaluasi per matan"]
    }
  ],

  /* Pengajar. Kolom yang masih kosong ("") tidak ditampilkan di situs - isi nanti bila sudah siap.
     program : daftar id program yang diajar, contoh ["tahsin", "arab"]
     gender  : "L" atau "P" (menentukan warna avatar dan teks tombol); periksa kembali bila perlu
     spesialis / sanad / pengalaman hanya tampil bila diaktifkan di config.js (pengajar) */
  ustadz: [
    { id: "u1", nama: "Ustadz Fakhrizal",                gelar: "S.Pd", gender: "L", spesialis: "", sanad: "", pengalaman: "", program: [], bio: "" },
    { id: "u2", nama: "Ustadzah Nurul Rahma Nofi Indri", gelar: "S.Pd", gender: "P", spesialis: "", sanad: "", pengalaman: "", program: [], bio: "" },
    { id: "u3", nama: "Ustadzah Nurshiam Sigit Rahayu",  gelar: "S.H",  gender: "P", spesialis: "", sanad: "", pengalaman: "", program: [], bio: "" },
    { id: "u4", nama: "Ustadzah Munifa",                 gelar: "SE",   gender: "P", spesialis: "", sanad: "", pengalaman: "", program: [], bio: "" },
    { id: "u5", nama: "Ustadz Muhammad Zafir",           gelar: "S.Pd", gender: "L", spesialis: "", sanad: "", pengalaman: "", program: [], bio: "" }
  ],

  /* Jadwal mingguan (WIB). Kosong dulu; isi bila jadwal sudah pasti. Contoh satu baris:
     { id: "j1", hari: "Senin", mulai: "16:00", selesai: "16:30", program: "tahsin", ustadz: "u1", kelas: "Tahsin Sore" }
     "ustadz" merujuk id pengajar, "program" merujuk id program. */
  jadwal: [],

  /* Paket & tarif (dari Workbook, sheet Paket). Tarif per peserta per pekan; paket 4 pekan dibayar di muka. */
  paket: {
    privat: [
      { kode: "PV01", nama: "Tahsin Basic",       sesi: "1x / pekan",  durasi: "30 menit", mingguan: 40000 },
      { kode: "PV02", nama: "Tahsin Regular",     sesi: "2x / pekan",  durasi: "30 menit", mingguan: 75000 },
      { kode: "PV03", nama: "Tahsin Intensive",   sesi: "3x / pekan",  durasi: "30 menit", mingguan: 105000 },
      { kode: "PV04", nama: "Tahsin 5 Days",      sesi: "5x / pekan",  durasi: "30 menit", mingguan: 165000, catatan: "4 sesi tahsin + 1 sesi tahfizh" },
      { kode: "PV05", nama: "Tahsin + Tahfizh",   sesi: "3x / pekan",  durasi: "45 menit", mingguan: 150000 },
      { kode: "PV06", nama: "Qur'an Premium",     sesi: "3x / pekan",  durasi: "60 menit", mingguan: 195000 }
    ],
    kelompok: [
      { kode: "KL01", nama: "Paket Kelompok 1", mingguan: 20000 },
      { kode: "KL02", nama: "Paket Kelompok 2", mingguan: 35000 },
      { kode: "KL03", nama: "Paket Kelompok 3", mingguan: 50000 },
      { kode: "KL04", nama: "Paket Kelompok 4", mingguan: 80000 },
      { kode: "KL05", nama: "Paket Kelompok 5", mingguan: 75000 },
      { kode: "KL06", nama: "Paket Kelompok 6", mingguan: 100000 }
    ]
  },

  /* Level belajar (dari Manual Operasional) */
  level: [
    ["Level 1 - Beginner", "Mengenali huruf hijaiyah dan membaca dasar: harakat, sukun, tasydid, menyambung huruf."],
    ["Level 2 - Basic Tahsin", "Dasar makhraj dan tajwid: sifat huruf, nun sukun dan tanwin, mim sukun, mad, qalqalah."],
    ["Level 3 - Advanced Tahsin", "Membaca lebih lancar dan akurat: penerapan tajwid, waqaf-ibtida, kelancaran tilawah."],
    ["Level 4 - Tahfizh Development", "Menghafal dan menjaga hafalan dengan bacaan benar: talaqqi, hafalan baru, setoran, muroja'ah."]
  ],

  /* Ketentuan layanan yang ditampilkan di halaman Tarif */
  ketentuan: [
    ["Periode layanan", "Satu periode adalah 4 pekan, bukan otomatis satu bulan kalender. Tagihan 4 pekan = tarif per pekan x 4."],
    ["Pembayaran", "Dapat dibayar per pekan atau di muka untuk 4 pekan, melalui kanal resmi HIMUDA. Setiap pembayaran mendapat konfirmasi."],
    ["Kelas kelompok", "Idealnya 4-6 peserta, maksimal 8 bila level dan kebutuhan sesuai. Jika peserta belum mencukupi, admin akan menawarkan penundaan pembukaan atau kelas privat."],
    ["Pindah paket", "Perubahan paket berlaku pada periode berikutnya, kecuali disepakati secara tertulis."],
    ["Izin tidak hadir", "Mohon beri kabar sesuai batas waktu yang diumumkan saat pendaftaran."],
    ["Pengajar berhalangan", "HIMUDA menawarkan pengajar pengganti yang setara atau jadwal pengganti tanpa biaya tambahan."],
    ["Pelaksanaan kelas", "Kelas berlangsung online lewat platform konferensi video yang ditetapkan HIMUDA."],
    ["Privasi & perlindungan peserta", "Data peserta hanya dipakai untuk administrasi dan pembelajaran, aksesnya dibatasi, dan tidak dipublikasikan tanpa izin terpisah. Kelas tidak direkam secara bawaan; foto, video, dan testimoni hanya dengan persetujuan peserta atau wali."]
  ],

  faq: [
    ["Apakah harus sudah bisa membaca Al-Qur'an?", "Tidak harus untuk program bahasa Arab dan hadits. Untuk tahfizh Al-Qur'an, jika belum lancar kami sarankan mulai dari Tahsin & Tajwid agar bacaan benar sebelum menghafal."],
    ["Apakah ada kelas bahasa Arab untuk pemula?", "Ada. Kelas dibagi sesuai kemampuan, jadi peserta baru memulai dari dasar bersama peserta selevel."],
    ["Bagaimana cara memilih program hafalan hadits?", "Arbain An-Nawawi cocok sebagai awal, hadits pilihan tauhid untuk memperkuat pondasi, dan 'Umdatul Ahkam untuk yang ingin melanjutkan ke hadits-hadits fikih. Admin dapat membantu menentukan."],
    ["Kelas menggunakan aplikasi apa?", "Zoom atau Google Meet. Cukup memakai HP atau laptop dengan koneksi internet stabil."],
    ["Bagaimana jika berhalangan hadir?", "Peserta dapat mengajukan izin dan menjadwalkan kelas pengganti sesuai ketersediaan ustadz."],
    ["Apakah ada kelas percobaan?", "Ada. Hubungi admin via WhatsApp untuk menjadwalkan kelas percobaan."],
    ["Bagaimana cara memantau perkembangan hafalan?", "Setiap setoran dicatat dan peserta menerima laporan perkembangan berkala."]
  ]
};
