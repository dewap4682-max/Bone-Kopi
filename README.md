# ☕ Sistem QR Menu Digital & Nota WA Kasir (BONE KOPI - Pojok Biru)

Aplikasi web pemesanan mandiri dari HP pelanggan berbasis **GitHub Pages (100% Gratis)** + **Google Sheets (Nomor Nota Urut `#001, #002` & Rekap Omzet Otomatis)** + **Kirim Pesanan ke WhatsApp Kasir**.

Dirancang khusus untuk alur warung kopi & warung makan umum:
> **Scan QR di Meja ➔ Pilih Menu di HP ➔ Terbit Nomor Nota Urut (`#001`) ➔ Kirim ke WA Kasir ➔ Pelanggan Langsung Bayar di Kasir Sebelum Pesanan Dibuatkan.**

---

## 📂 Struktur File Proyek

```text
bone-kopi-qr/
├── index.html                  # Halaman utama Menu & Pemesanan QR Pelanggan
├── admin.html                  # HALAMAN KELOLA MENU & EDIT HARGA VISUAL (Tanpa Koding!)
├── menu-config.js              # Data menu awal bawaan (bisa diunduh otomatis dari admin.html)
├── styles.css                  # Desain klasik porselen biru "Bone Kopi Pojok Biru"
├── app.js                      # Logika keranjang, nomor meja otomatis, nota urut & sinkron menu
├── qr-meja.html                # Alat pembuat & cetak Kartu QR Code per Meja (Meja 1, 2, dst)
├── qrcode-mini.js              # Mesin pembuat QR Code mandiri (tanpa ketergantungan internet luar)
├── google-apps-script/
│   └── Code.gs                 # Script All-in-One: Nomor Urut #001 + Database Menu & Harga di Google Sheet
└── README.md                   # Panduan lengkap pemasangan & penggunaan
```

---

## 🚀 Langkah 1: Pasang Google Sheet untuk Nomor Nota Urut (`#001, #002`)

Agar nomor nota benar-benar urut (`#001`, `#002`, `#003`) meskipun dibuka dari HP pelanggan yang berbeda-beda, hubungkan ke Google Sheet gratis Anda:

1. Buka **[sheets.new](https://sheets.new)** menggunakan akun Google Anda, lalu beri nama misalnya **`Rekap Kasir Bone Kopi`**.
2. Di menu atas Google Sheet, klik **Ekstensi (Extensions)** ➔ **Apps Script**.
3. Hapus kode kosong `function myFunction() {}` yang ada di sana, lalu **Salin & Tempel (Copy-Paste)** seluruh isi file **`google-apps-script/Code.gs`**.
4. Klik ikon **Simpan (💾)** di atas.
5. Klik tombol biru **Terapkan (Deploy)** di kanan atas ➔ pilih **Deployment baru (New deployment)**.
6. Klik ikon **Roda Gigi (⚙️)** di sebelah "Pilih jenis" ➔ pilih **Aplikasi Web (Web app)**.
7. Isi pengaturannya seperti ini:
   - **Deskripsi**: `Nomor Nota Warung`
   - **Jalankan sebagai (Execute as)**: **Saya (Me)**
   - **Siapa yang memiliki akses (Who has access)**: **Siapa saja (Anyone)** *(Wajib pilih "Siapa saja" agar HP pelanggan bisa mengambil nomor antrean tanpa login)*.
8. Klik **Terapkan (Deploy)** ➔ Klik **Izinkan akses (Authorize access)** ➔ Pilih akun Google Anda ➔ Klik *Advanced / Lanjutan* ➔ Klik *Go to Untitled project (unsafe)* ➔ Klik **Allow / Izinkan**.
9. Salin **URL Aplikasi Web** yang muncul (bentuknya `https://script.google.com/macros/s/AKfycb.../exec`).

---

## ⚙️ Langkah 2: Sesuaikan Nomor WA Kasir & URL Google Sheet

Buka file **`menu-config.js`**, lalu sesuaikan 2 baris penting ini:

```javascript
// Ganti dengan nomor WhatsApp HP Kasir (gunakan awalan 62, bukan 08)
waKasir: "6281234567890",

// Tempel URL Web App dari Langkah 1 di dalam tanda kutip:
googleScriptUrl: "https://script.google.com/macros/s/AKfycb.../exec",
```

> **Ingin mengganti nama warung, harga, atau menambah menu makanan/gorengan?**
> Semuanya cukup diubah di dalam **`menu-config.js`**. Di bagian bawah file sudah disediakan contoh blok kategori `CAMILAN & MAKANAN` yang tinggal diaktifkan untuk warung makan umum.

---

## 🌐 Langkah 3: Upload ke GitHub Pages (Hosting Gratis Selamanya)

1. Login ke **[github.com](https://github.com)** (daftar gratis jika belum punya akun).
2. Klik tombol **`+`** di pojok kanan atas ➔ **New repository**.
3. Isi **Repository name**, misalnya: `bone-kopi`
4. Pastikan pilih **Public**, lalu klik **Create repository**.
5. Klik tulisan biru **uploading an existing file**, lalu tarik/pilih file berikut dari folder ini:
   - `index.html`
   - `menu-config.js`
   - `styles.css`
   - `app.js`
   - `qr-meja.html`
   - `qrcode-mini.js`
6. Klik tombol hijau **Commit changes**.
7. Masuk ke tab **Settings** (di bagian atas repositori) ➔ pilih menu **Pages** di sebelah kiri.
8. Pada bagian **Build and deployment** > **Branch**, ubah `None` menjadi **`main`**, lalu klik **Save**.
9. Tunggu sekitar 1 menit, lalu refresh halaman tersebut. Link menu warung Anda siap digunakan di:
   `https://username-anda.github.io/bone-kopi/`

---

## 🖨️ Langkah 4: Cetak Stiker QR Code per Meja

1. Buka link alat cetak QR di browser Anda:
   `https://username-anda.github.io/bone-kopi/qr-meja.html`
2. Masukkan jumlah meja warung Anda (misalnya `12`), klik **Buat QR**, lalu klik **🖨️ Cetak / PDF**.
3. Setiap meja punya link otomatis tersendiri (`?meja=1`, `?meja=2`, dst). Saat pelanggan di Meja 5 melakukan scan, pilihan **Meja 5 otomatis terisi** di HP mereka!

---

## 💡 Cara Kerja Kasir Sehari-hari

1. HP Kasir menerima pesan WhatsApp rapi berisi **Nomor Nota `#001`**, **Nama Pemesan**, **Nomor Meja**, **Daftar Pesanan**, dan **Total Harga**.
2. Pelanggan datang ke meja kasir menyebutkan **`Nota #001`** dan membayar (Tunai / QRIS).
3. Kasir menerima pembayaran ➔ opsional mengubah status di Google Sheet dari `BELUM BAYAR` menjadi `LUNAS` ➔ **Barista/Dapur mulai membuatkan pesanan** dan mengantarkan ke meja pelanggan!
