/**
 * ============================================================================
 * PENGATURAN UTAMA WARUNG & DAFTAR MENU
 * ============================================================================
 * Cara Edit di GitHub:
 * 1. Buka file `menu-config.js` di repositori GitHub Anda
 * 2. Klik ikon Pensil (Edit this file) di pojok kanan atas
 * 3. Ubah Nomor WA Kasir, Link Google Sheet, atau Daftar Menu di bawah ini
 * 4. Klik tombol hijau "Commit changes..." -> Web otomatis ter-update dalam ~30 detik!
 * ============================================================================
 */

window.WARUNG_CONFIG = {
  // 1. IDENTITAS WARUNG (Bisa diganti untuk Warung Kopi / Warung Makan Umum)
  namaUtama: "BONE KOPI",
  subJudul: "POJOK BIRU",
  slogan: "Semua Akan Kembali Ke Kopi Tubruk",
  alamatSingkat: "Buka Setiap Hari • Nikmatnya Seduhan Klasik",

  // 2. NOMOR WHATSAPP KASIR
  // Gunakan awalan kode negara 62 (tanpa tanda + atau angka 0 di depan)
  // Contoh: 0812-3456-7890 ditulis menjadi "6281234567890"
  waKasir: "6281234567890",

  // 3. SISTEM NOMOR NOTA URUT (#001, #002, dst) + REKAP GOOGLE SHEET OTOMATIS
  // Tempel URL Web App dari Google Apps Script di dalam tanda kutip di bawah ini.
  // (Lihat file PANDUAN di README.md & folder google-apps-script/Code.gs)
  // Jika masih dikosongkan "", sistem tetap berjalan lancar memakai mode nomor lokal/unik.
  googleScriptUrl: "",

  // Awalan nomor nota (Kosongkan "" jika ingin tampil #001, atau isi "BK-" untuk #BK-001)
  awalanNota: "",

  // 4. ATURAN PEMBAYARAN & MEJA
  pesanBayarKasir: "Pesanan baru akan dibuatkan setelah Anda menunjukkan nomor nota & membayar langsung di Kasir.",
  metodeBayarInfo: "Menerima Tunai (Cash) & QRIS di Meja Kasir",
  jumlahMeja: 12, // Otomatis membuat pilihan Meja 1 s/d Meja 12 (bisa ditambah sesuai jumlah meja warung)
  izinkanBungkus: true, // true = pelanggan bisa pilih "Bungkus / Bawa Pulang"

  // 5. DAFTAR KATEGORI & MENU
  // Catatan:
  // - `ikon`: pilihan ilustrasi bawaan ("tubruk", "vdrip", "v60", "eskopsus", "wedang", "makanan", "snack")
  // - `foto`: opsional, isi link/path gambar misal "img/nasigoreng.jpg" jika ingin menampilkan foto asli
  // - `opsi`: tambahan berbayar atau gratis (misal "+ Susu +2.000", tingkat gula, pedas, dll)
  // - `tersedia`: ubah jadi `false` jika menu sedang habis (otomatis muncul label "Habis")
  kategoriMenu: [
    {
      id: "kopi-tubruk",
      nama: "KOPI TUBRUK",
      ikon: "tubruk",
      keterangan: "Seduhan kopi tubruk klasik mantap beraroma khas",
      items: [
        {
          id: "tubruk-robusta",
          nama: "Robusta",
          namaLengkap: "Kopi Tubruk Robusta",
          harga: 7000,
          tersedia: true,
          pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula (Pahit)"]
        },
        {
          id: "tubruk-liberika",
          nama: "Liberika",
          namaLengkap: "Kopi Tubruk Liberika",
          harga: 10000,
          tersedia: true,
          pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula (Pahit)"]
        },
        {
          id: "tubruk-arabika",
          nama: "Arabika",
          namaLengkap: "Kopi Tubruk Arabika",
          harga: 12000,
          tersedia: true,
          pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula (Pahit)"]
        }
      ]
    },
    {
      id: "vietnam-drip",
      nama: "VIETNAM DRIP",
      ikon: "vdrip",
      badgeInfo: "+ Dua-duanya plus susu +2Rb",
      keterangan: "Seduhan drip perlahan, nikmat murni maupun tambah susu kental manis",
      items: [
        {
          id: "vdrip-robusta",
          nama: "Robusta",
          namaLengkap: "Vietnam Drip Robusta",
          harga: 8000,
          tersedia: true,
          opsiTambahan: [
            { label: "Murni (Tanpa Susu)", tambahHarga: 0 },
            { label: "+ Plus Susu", tambahHarga: 2000 }
          ],
          pilihanSuhu: ["Panas", "Es (+Segar)"]
        },
        {
          id: "vdrip-liberika",
          nama: "Liberika",
          namaLengkap: "Vietnam Drip Liberika",
          harga: 10000,
          tersedia: true,
          opsiTambahan: [
            { label: "Murni (Tanpa Susu)", tambahHarga: 0 },
            { label: "+ Plus Susu", tambahHarga: 2000 }
          ],
          pilihanSuhu: ["Panas", "Es (+Segar)"]
        }
      ]
    },
    {
      id: "v60-arabika",
      nama: "V60 ARABIKA",
      ikon: "v60",
      keterangan: "Manual brew pour-over dengan karakter rasa bersih & aromatik",
      items: [
        {
          id: "v60-panas",
          nama: "Panas",
          namaLengkap: "V60 Arabika Panas",
          harga: 15000,
          tersedia: true
        },
        {
          id: "v60-es",
          nama: "Es",
          namaLengkap: "V60 Arabika Es (Japanese Iced)",
          harga: 16000,
          tersedia: true
        }
      ]
    },
    {
      id: "es-kopi-susu",
      nama: "ES KOPI SUSU",
      ikon: "eskopsus",
      keterangan: "Perpaduan kopi pilihan & susu creamy dingin menyegarkan",
      items: [
        {
          id: "eskopsus-robusta",
          nama: "Robusta",
          namaLengkap: "Es Kopi Susu Robusta",
          harga: 10000,
          tersedia: true,
          pilihanGula: ["Manis Normal", "Less Sugar (Kurang Manis)"]
        },
        {
          id: "eskopsus-liberika",
          nama: "Liberika",
          namaLengkap: "Es Kopi Susu Liberika",
          harga: 12000,
          tersedia: true,
          pilihanGula: ["Manis Normal", "Less Sugar (Kurang Manis)"]
        },
        {
          id: "eskopsus-arabika",
          nama: "Arabika",
          namaLengkap: "Es Kopi Susu Arabika",
          harga: 14000,
          tersedia: true,
          pilihanGula: ["Manis Normal", "Less Sugar (Kurang Manis)"]
        }
      ]
    },
    {
      id: "lainnya",
      nama: "LAINNYA",
      ikon: "wedang",
      keterangan: "Segar dingin & rempah tradisional penghangat badan",
      items: [
        {
          id: "es-kopi",
          nama: "Es Kopi",
          namaLengkap: "Es Kopi Hitam",
          harga: 8000,
          tersedia: true,
          pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula"]
        },
        {
          id: "wedang-uwuh",
          nama: "Wedang Uwuh",
          namaLengkap: "Wedang Uwuh Rempah",
          harga: 5000,
          tersedia: true,
          pilihanGula: ["Gula Batu Normal", "Sedikit Gula", "Tanpa Gula"]
        }
      ]
    }

    /* ========================================================================
     * CONTOH TAMBAHAN UNTUK WARUNG MAKAN / CAMILAN UMUM
     * Hapus tanda komentar (garis miring bintang di atas & di bawah) jika ingin
     * menambahkan menu makanan / camilan pendamping ngopi!
     * ========================================================================
    ,{
      id: "camilan-makanan",
      nama: "CAMILAN & MAKANAN",
      ikon: "makanan",
      keterangan: "Teman ngopi hangat langsung digoreng / dimasak",
      items: [
        {
          id: "mendoan-hangat",
          nama: "Tempe Mendoan (Isi 3)",
          namaLengkap: "Tempe Mendoan Hangat",
          harga: 6000,
          tersedia: true,
          pilihanGula: ["Pakai Sambal Kecap", "Cabai Rawit", "Tanpa Sambal"]
        },
        {
          id: "pisang-goreng",
          nama: "Pisang Goreng Keju",
          namaLengkap: "Pisang Goreng Coklat Keju",
          harga: 8000,
          tersedia: true
        },
        {
          id: "mie-nyemek",
          nama: "Mie Goreng / Rebus Telur",
          namaLengkap: "Mie Spesial + Telur",
          harga: 12000,
          tersedia: true,
          opsiTambahan: [
            { label: "Mie Goreng", tambahHarga: 0 },
            { label: "Mie Kuah / Rebus", tambahHarga: 0 }
          ],
          pilihanGula: ["Tidak Pedas", "Sedang", "Pedas Mantap"]
        }
      ]
    }
    ========================================================================= */
  ]
};
