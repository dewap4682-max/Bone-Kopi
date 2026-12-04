/** File Pengaturan Resmi - BONE KOPI (POJOK BIRU) */
window.WARUNG_CONFIG = {
  "namaUtama": "BONE KOPI",
  "subJudul": "POJOK BIRU",
  "slogan": "Semua Akan Kembali Ke Kopi Tubruk",
  "alamatSingkat": "Buka Setiap Hari • Nikmatnya Seduhan Klasik",
  "waKasir": "6288233491027",

  // PENTING: Jangan isi dengan link docs.google.com/spreadsheets/...
  // Isi HANYA dengan link berakhiran "/exec" dari menu Ekstensi > Apps Script > Terapkan!
  "googleScriptUrl": "https://script.google.com/macros/s/AKfycby5C8pEgWTalMyQi1StFkFIZzcrzzsWRU9TV766TJIrEw0sW3ds4RICtx4H7dwCV_Wi/exec",

  // Kosongkan "" agar nomor nota tampil #001, #002, #003 (jangan diisi "001" agar tidak jadi #001001)
  "awalanNota": "",

  "pesanBayarKasir": "Pesanan baru akan dibuatkan setelah Anda menunjukkan nomor nota & membayar langsung di Kasir.",
  "metodeBayarInfo": "Menerima Tunai (Cash) & QRIS di Meja Kasir",
  "jumlahMeja": 12,
  "izinkanBungkus": true,
  "kategoriMenu": [
    {
      "id": "kopi-tubruk",
      "nama": "KOPI TUBRUK",
      "ikon": "tubruk",
      "keterangan": "Seduhan kopi tubruk klasik mantap beraroma khas",
      "items": [
        {
          "id": "tubruk-robusta",
          "nama": "Robusta",
          "namaLengkap": "Kopi Tubruk Robusta",
          "harga": 8000,
          "tersedia": true,
          "pilihanGula": [
            "Gula Normal",
            "Sedikit Gula",
            "Tanpa Gula (Pahit)"
          ]
        },
        {
          "id": "tubruk-liberika",
          "nama": "Liberika",
          "namaLengkap": "Kopi Tubruk Liberika",
          "harga": 10000,
          "tersedia": true,
          "pilihanGula": [
            "Gula Normal",
            "Sedikit Gula",
            "Tanpa Gula (Pahit)"
          ]
        },
        {
          "id": "tubruk-arabika",
          "nama": "Arabika",
          "namaLengkap": "Kopi Tubruk Arabika",
          "harga": 12000,
          "tersedia": true,
          "pilihanGula": [
            "Gula Normal",
            "Sedikit Gula",
            "Tanpa Gula (Pahit)"
          ]
        }
      ]
    },
    {
      "id": "vietnam-drip",
      "nama": "VIETNAM DRIP",
      "ikon": "vdrip",
      "badgeInfo": "+ Dua-duanya plus susu +2Rb",
      "keterangan": "Seduhan drip perlahan, nikmat murni maupun tambah susu kental manis",
      "items": [
        {
          "id": "vdrip-robusta",
          "nama": "Robusta",
          "namaLengkap": "Vietnam Drip Robusta",
          "harga": 8000,
          "tersedia": true,
          "opsiTambahan": [
            {
              "label": "Murni (Tanpa Susu)",
              "tambahHarga": 0
            },
            {
              "label": "+ Plus Susu",
              "tambahHarga": 2000
            }
          ],
          "pilihanSuhu": [
            "Panas",
            "Es (+Segar)"
          ]
        },
        {
          "id": "vdrip-liberika",
          "nama": "Liberika",
          "namaLengkap": "Vietnam Drip Liberika",
          "harga": 10000,
          "tersedia": true,
          "opsiTambahan": [
            {
              "label": "Murni (Tanpa Susu)",
              "tambahHarga": 0
            },
            {
              "label": "+ Plus Susu",
              "tambahHarga": 2000
            }
          ],
          "pilihanSuhu": [
            "Panas",
            "Es (+Segar)"
          ]
        }
      ]
    },
    {
      "id": "v60-arabika",
      "nama": "V60 ARABIKA",
      "ikon": "v60",
      "keterangan": "Manual brew pour-over dengan karakter rasa bersih & aromatik",
      "items": [
        {
          "id": "v60-panas",
          "nama": "Panas",
          "namaLengkap": "V60 Arabika Panas",
          "harga": 15000,
          "tersedia": true
        },
        {
          "id": "v60-es",
          "nama": "Es",
          "namaLengkap": "V60 Arabika Es (Japanese Iced)",
          "harga": 16000,
          "tersedia": true
        }
      ]
    },
    {
      "id": "es-kopi-susu",
      "nama": "ES KOPI SUSU",
      "ikon": "eskopsus",
      "keterangan": "Perpaduan kopi pilihan & susu creamy dingin menyegarkan",
      "items": [
        {
          "id": "eskopsus-robusta",
          "nama": "Robusta",
          "namaLengkap": "Es Kopi Susu Robusta",
          "harga": 10000,
          "tersedia": true,
          "pilihanGula": [
            "Manis Normal",
            "Less Sugar (Kurang Manis)"
          ]
        },
        {
          "id": "eskopsus-liberika",
          "nama": "Liberika",
          "namaLengkap": "Es Kopi Susu Liberika",
          "harga": 12000,
          "tersedia": true,
          "pilihanGula": [
            "Manis Normal",
            "Less Sugar (Kurang Manis)"
          ]
        },
        {
          "id": "eskopsus-arabika",
          "nama": "Arabika",
          "namaLengkap": "Es Kopi Susu Arabika",
          "harga": 14000,
          "tersedia": true,
          "pilihanGula": [
            "Manis Normal",
            "Less Sugar (Kurang Manis)"
          ]
        }
      ]
    },
    {
      "id": "lainnya",
      "nama": "LAINNYA",
      "ikon": "wedang",
      "keterangan": "Segar dingin & rempah tradisional penghangat badan",
      "items": [
        {
          "id": "es-kopi",
          "nama": "Es Kopi",
          "namaLengkap": "Es Kopi Hitam",
          "harga": 8000,
          "tersedia": true,
          "pilihanGula": [
            "Gula Normal",
            "Sedikit Gula",
            "Tanpa Gula"
          ]
        },
        {
          "id": "wedang-uwuh",
          "nama": "Wedang Uwuh",
          "namaLengkap": "Wedang Uwuh Rempah",
          "harga": 5000,
          "tersedia": true,
          "pilihanGula": [
            "Gula Batu Normal",
            "Sedikit Gula",
            "Tanpa Gula"
          ]
        }
      ]
    },
    {
      "id": "camilan-makanan",
      "nama": "CAMILAN & MAKANAN",
      "ikon": "makanan",
      "keterangan": "Hidangan hangat teman ngopi",
      "items": [
        {
          "id": "mendoan",
          "nama": "Tempe Mendoan (Isi 3)",
          "namaLengkap": "Tempe Mendoan Hangat",
          "harga": 6000,
          "tersedia": true,
          "pilihanGula": [
            "Sambal Kecap",
            "Cabai Rawit",
            "Tanpa Sambal"
          ]
        },
        {
          "id": "pisgor",
          "nama": "Pisang Goreng Keju",
          "namaLengkap": "Pisang Goreng Coklat Keju",
          "harga": 8000,
          "tersedia": true
        },
        {
          "id": "indomie",
          "nama": "Mie Goreng / Rebus Telur",
          "namaLengkap": "Mie Spesial + Telur",
          "harga": 12000,
          "tersedia": true,
          "opsiTambahan": [
            {
              "label": "Mie Goreng",
              "tambahHarga": 0
            },
            {
              "label": "Mie Kuah Rebus",
              "tambahHarga": 0
            }
          ],
          "pilihanGula": [
            "Tidak Pedas",
            "Sedang",
            "Pedas Mantap"
          ]
        },
        {
          "id": "nasi-goreng",
          "nama": "Nasi Goreng",
          "namaLengkap": "Nasi Goreng",
          "harga": 5000,
          "tersedia": true,
          "pilihanGula": [
            "Tidak Pedas",
            "Sedang",
            "Pedas Mantap"
          ]
        }
      ]
    }
  ]
};
