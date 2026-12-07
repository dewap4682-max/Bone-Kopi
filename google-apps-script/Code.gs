/**
 * ============================================================================
 * KODE GOOGLE APPS SCRIPT LENGKAP - BONE KOPI (POJOK BIRU)
 * Mendukung:
 * 1. Nomor Nota Urut Otomatis (#001, #002...) & Rekap Pesanan Google Sheet
 * 2. Live Papan Pesanan Online & Nomor Sedang Dikerjakan di Halaman Depan
 * 3. Jam Buka (17.30 - 12.00, Senin-Sabtu) & Mode Libur Otomatis / Manual
 * 4. Ganti Foto Gelembung & Ganti PIN Admin Langsung dari Halaman admin.html
 * ============================================================================
 */

const PIN_ADMIN_BAWAAN = "1234";
const RESET_NOMOR_SETIAP_HARI = true;
const ZONA_WAKTU = "Asia/Jakarta";

const SHEET_PESANAN = "Pesanan";
const SHEET_MENU = "DaftarMenu";
const SHEET_INFO = "InfoWarung";

function getActiveAdminPin() {
  const props = PropertiesService.getScriptProperties();
  const customPin = props.getProperty("CUSTOM_ADMIN_PIN");
  if (customPin && String(customPin).trim() !== "") {
    return String(customPin).trim();
  }
  return String(PIN_ADMIN_BAWAAN);
}

function getTargetSpreadsheet() {
  const props = PropertiesService.getScriptProperties();

  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}

  const savedId = props.getProperty("AUTO_BONE_KOPI_SHEET_ID");
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (e) {}
  }

  const newSs = SpreadsheetApp.create("Kasir & Menu Bone Kopi");
  props.setProperty("AUTO_BONE_KOPI_SHEET_ID", newSs.getId());
  initStarterData(newSs);
  return newSs;
}

function initStarterData(ss) {
  let sPesanan = ss.getSheets()[0];
  sPesanan.setName(SHEET_PESANAN);
  const pHeaders = [
    "No. Nota", "Tanggal", "Jam", "Nama Pemesan",
    "Meja / Tipe", "Rincian Pesanan", "Catatan", "Total (Rp)", "Status Kasir"
  ];
  sPesanan.getRange(1, 1, 1, pHeaders.length).setValues([pHeaders])
    .setFontWeight("bold").setBackground("#123366").setFontColor("#ffffff");
  sPesanan.setFrozenRows(1);

  const defaultInfo = {
    namaUtama: "BONE KOPI",
    subJudul: "POJOK BIRU",
    slogan: "Semua Akan Kembali Ke Kopi Tubruk",
    waKasir: "6288233491027",
    awalanNota: "",
    jumlahMeja: 12,
    aktifDelivery: "ya",
    ongkirKurir: 5000,
    jarakMaksKurir: "Maksimal 1 KM",
    infoBayarKurir: "Bisa bayar QRIS via WA Kasir atau Tunai ke kurir saat tiba",
    modeToko: "auto",
    hariBuka: "1,2,3,4,5,6",
    jamBuka: "17:30",
    jamTutup: "00:00",
    teksJamBuka: "Senin – Sabtu • 17.30 – 12.00",
    pesanLibur: "Mohon maaf Bone Kopi hari ini libur.",
    logoWarung: "",
    gayaLogo: "emblem_bulat",
    pesanBayarKasir: "Pesanan baru akan dibuatkan setelah Anda menunjukkan nomor nota & membayar langsung di Kasir.",
    metodeBayarInfo: "Menerima Tunai (Cash) & QRIS di Meja Kasir"
  };

  const defaultMenu = [
    {
      nama: "KOPI TUBRUK", ikon: "tubruk", fotoKategori: "preset:kopi-tubruk", badgeInfo: "", keterangan: "Seduhan kopi tubruk klasik mantap beraroma khas",
      items: [
        { nama: "Robusta", namaLengkap: "Kopi Tubruk Robusta", harga: 8000, tersedia: true, foto: "preset:kopi-tubruk", pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula (Pahit)"] },
        { nama: "Liberika", namaLengkap: "Kopi Tubruk Liberika", harga: 10000, tersedia: true, foto: "preset:kopi-tubruk", pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula (Pahit)"] },
        { nama: "Arabika", namaLengkap: "Kopi Tubruk Arabika", harga: 12000, tersedia: true, foto: "preset:kopi-tubruk", pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula (Pahit)"] }
      ]
    },
    {
      nama: "VIETNAM DRIP", ikon: "vdrip", fotoKategori: "preset:vietnam-drip", badgeInfo: "+ Dua-duanya plus susu +2Rb", keterangan: "Seduhan drip perlahan, nikmat murni maupun tambah susu kental manis",
      items: [
        { nama: "Robusta", namaLengkap: "Vietnam Drip Robusta", harga: 8000, tersedia: true, foto: "preset:vietnam-drip", opsiTambahan: [{ label: "Murni (Tanpa Susu)", tambahHarga: 0 }, { label: "+ Plus Susu", tambahHarga: 2000 }], pilihanSuhu: ["Panas", "Es (+Segar)"] },
        { nama: "Liberika", namaLengkap: "Vietnam Drip Liberika", harga: 10000, tersedia: true, foto: "preset:vietnam-drip", opsiTambahan: [{ label: "Murni (Tanpa Susu)", tambahHarga: 0 }, { label: "+ Plus Susu", tambahHarga: 2000 }], pilihanSuhu: ["Panas", "Es (+Segar)"] }
      ]
    },
    {
      nama: "V60 ARABIKA", ikon: "v60", fotoKategori: "preset:v60-arabika", badgeInfo: "", keterangan: "Manual brew pour-over dengan karakter rasa bersih & aromatik",
      items: [
        { nama: "Panas", namaLengkap: "V60 Arabika Panas", harga: 15000, tersedia: true, foto: "preset:v60-arabika" },
        { nama: "Es", namaLengkap: "V60 Arabika Es (Japanese Iced)", harga: 16000, tersedia: true, foto: "preset:es-kopi-hitam" }
      ]
    },
    {
      nama: "ES KOPI SUSU", ikon: "eskopsus", fotoKategori: "preset:es-kopi-susu", badgeInfo: "", keterangan: "Perpaduan kopi pilihan & susu creamy dingin menyegarkan",
      items: [
        { nama: "Robusta", namaLengkap: "Es Kopi Susu Robusta", harga: 10000, tersedia: true, foto: "preset:es-kopi-susu", pilihanGula: ["Manis Normal", "Less Sugar (Kurang Manis)"] },
        { nama: "Liberika", namaLengkap: "Es Kopi Susu Liberika", harga: 12000, tersedia: true, foto: "preset:es-kopi-susu", pilihanGula: ["Manis Normal", "Less Sugar (Kurang Manis)"] },
        { nama: "Arabika", namaLengkap: "Es Kopi Susu Arabika", harga: 14000, tersedia: true, foto: "preset:es-kopi-susu", pilihanGula: ["Manis Normal", "Less Sugar (Kurang Manis)"] }
      ]
    },
    {
      nama: "LAINNYA", ikon: "wedang", fotoKategori: "preset:wedang-uwuh", badgeInfo: "", keterangan: "Segar dingin & rempah tradisional penghangat badan",
      items: [
        { nama: "Es Kopi", namaLengkap: "Es Kopi Hitam", harga: 8000, tersedia: true, foto: "preset:es-kopi-hitam", pilihanGula: ["Gula Normal", "Sedikit Gula", "Tanpa Gula"] },
        { nama: "Wedang Uwuh", namaLengkap: "Wedang Uwuh Rempah", harga: 5000, tersedia: true, foto: "preset:wedang-uwuh", pilihanGula: ["Gula Batu Normal", "Sedikit Gula", "Tanpa Gula"] }
      ]
    },
    {
      nama: "CAMILAN & MAKANAN", ikon: "makanan", fotoKategori: "preset:tempe-mendoan", badgeInfo: "", keterangan: "Hidangan hangat teman ngopi",
      items: [
        { nama: "Tempe Mendoan (Isi 3)", namaLengkap: "Tempe Mendoan Hangat", harga: 6000, tersedia: true, foto: "preset:tempe-mendoan", pilihanGula: ["Sambal Kecap", "Cabai Rawit", "Tanpa Sambal"] },
        { nama: "Pisang Goreng Keju", namaLengkap: "Pisang Goreng Coklat Keju", harga: 8000, tersedia: true, foto: "preset:pisang-goreng" },
        { nama: "Mie Goreng / Rebus Telur", namaLengkap: "Mie Spesial + Telur", harga: 12000, tersedia: true, foto: "preset:mie-goreng", opsiTambahan: [{ label: "Mie Goreng", tambahHarga: 0 }, { label: "Mie Kuah Rebus", tambahHarga: 0 }], pilihanGula: ["Tidak Pedas", "Sedang", "Pedas Mantap"] },
        { nama: "Nasi Goreng", namaLengkap: "Nasi Goreng", harga: 5000, tersedia: true, foto: "preset:nasi-goreng", pilihanGula: ["Tidak Pedas", "Sedang", "Pedas Mantap"] }
      ]
    }
  ];

  saveMenuAndInfoToSheetOnSs(ss, defaultInfo, defaultMenu);
}

function doGet(e) {
  try {
    const ss = getTargetSpreadsheet();
    const action = e && e.parameter ? e.parameter.action : "";

    if (action === "getQueue") {
      const infoOnly = readInfoOnlyFromSheet(ss);
      return jsonResponse({
        ok: true,
        infoWarung: infoOnly,
        liveQueue: readTodayQueue(ss, false)
      });
    }

    if (action === "getMenu") {
      const data = readMenuAndInfoFromSheet(ss);
      return jsonResponse({
        ok: true,
        hasCustomMenu: data.kategoriMenu.length > 0,
        spreadsheetUrl: ss.getUrl(),
        infoWarung: data.infoWarung,
        kategoriMenu: data.kategoriMenu,
        liveQueue: readTodayQueue(ss, false)
      });
    }

    return jsonResponse({
      ok: true,
      status: "Server Nota Urut, Antrean Live, Jam Buka & PIN Dinamis Bone Kopi Aktif!",
      supportsDynamicPin: true,
      supportsLiveQueue: true,
      namaSpreadsheet: ss.getName(),
      linkSpreadsheet: ss.getUrl()
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = getTargetSpreadsheet();

    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(rawBody);
    const action = data.action || "createOrder";
    const activePin = getActiveAdminPin();

    // Semua aksi khusus Admin wajib terverifikasi PIN
    if (
      action === "saveMenu" ||
      action === "verifyPin" ||
      action === "changePin" ||
      action === "getAdminOrders" ||
      action === "getDailyReport" ||
      action === "updateOrderStatus" ||
      action === "deleteOrder" ||
      action === "clearTransactions"
    ) {
      if (String(data.pin || "") !== activePin) {
        return jsonResponse({ ok: false, error: "PIN Admin salah! Akses ditolak." });
      }

      if (action === "verifyPin" || data.verifyOnly === true) {
        return jsonResponse({
          ok: true,
          verified: true,
          supportsDynamicPin: true,
          supportsLiveQueue: true,
          supportsDailyReport: true,
          adminQueue: readTodayQueue(ss, true)
        });
      }

      if (action === "getAdminOrders") {
        return jsonResponse({
          ok: true,
          adminQueue: readTodayQueue(ss, true)
        });
      }

      if (action === "getDailyReport") {
        return jsonResponse({
          ok: true,
          todayYmd: Utilities.formatDate(new Date(), ZONA_WAKTU, "yyyy-MM-dd"),
          allOrders: readHistoricalOrdersForReport_(ss, 1500)
        });
      }

      if (action === "updateOrderStatus") {
        return handleUpdateOrderStatus(ss, data);
      }

      if (action === "deleteOrder") {
        return handleDeleteSingleOrder_(ss, data);
      }

      if (action === "clearTransactions") {
        return handleClearTransactions_(ss, data);
      }

      let pinUpdated = false;
      if (data.newPin !== undefined && String(data.newPin).trim() !== "") {
        const cleanNewPin = String(data.newPin).trim();
        if (cleanNewPin.length < 4) {
          return jsonResponse({ ok: false, error: "PIN Admin baru minimal 4 karakter/angka." });
        }
        PropertiesService.getScriptProperties().setProperty("CUSTOM_ADMIN_PIN", cleanNewPin);
        pinUpdated = true;
      }

      if (action === "changePin") {
        return jsonResponse({
          ok: true,
          pinUpdated: pinUpdated,
          message: "PIN Admin baru berhasil disimpan & disinkronkan!"
        });
      }

      saveMenuAndInfoToSheetOnSs(ss, data.infoWarung || {}, data.kategoriMenu || []);
      return jsonResponse({
        ok: true,
        pinUpdated: pinUpdated,
        message: pinUpdated
          ? "Pengaturan, Menu & PIN Admin baru berhasil disimpan!"
          : "Pengaturan & Menu berhasil disimpan ke Google Sheet!",
        linkSpreadsheet: ss.getUrl()
      });
    }

    return handleCreateOrder(ss, data);
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function normalizeSheetDateYmd_(val) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, ZONA_WAKTU, "yyyy-MM-dd");
  }
  const s = String(val || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) {
    return dmy[3] + "-" + dmy[2].padStart(2, "0") + "-" + dmy[1].padStart(2, "0");
  }
  return s.slice(0, 10);
}

// Membaca daftar pesanan HANYA HARI INI (Transaksi kemarin otomatis bersih dari dasbor depan!)
function readTodayQueue(ss, isAdminDetail) {
  const now = new Date();
  const todayStr = Utilities.formatDate(now, ZONA_WAKTU, "yyyy-MM-dd");

  const props = PropertiesService.getScriptProperties();
  let manualServing = (props.getProperty("MANUAL_NOW_SERVING") || "").trim();
  const manualDate = (props.getProperty("MANUAL_NOW_SERVING_DATE") || "").trim();

  // Auto-hapus nomor manual kemarin begitu ganti hari
  if (manualServing && manualDate && manualDate !== todayStr) {
    props.setProperty("MANUAL_NOW_SERVING", "");
    manualServing = "";
  }

  const sheet = ss.getSheetByName(SHEET_PESANAN);
  if (!sheet || sheet.getLastRow() <= 1) {
    return {
      tanggalHariIni: todayStr,
      manualNowServing: manualServing,
      sedangDikerjakan: manualServing ? [{ noNota: manualServing, nama: "Kasir", meja: "-" }] : [],
      siapDisajikan: [],
      menunggu: [],
      ordersToday: [],
      totalOnlineToday: 0
    };
  }

  const lastRow = sheet.getLastRow();
  const startRow = Math.max(2, lastRow - 120);
  const numRows = lastRow - startRow + 1;
  const vals = sheet.getRange(startRow, 1, numRows, 9).getValues();

  const sedangDikerjakan = [];
  const siapDisajikan = [];
  const menunggu = [];
  const ordersToday = [];

  for (let i = vals.length - 1; i >= 0; i--) {
    const r = vals[i];
    const rowNumber = startRow + i;
    const noNota = String(r[0] || "").trim();
    if (!noNota) continue;

    const rowDateStr = normalizeSheetDateYmd_(r[1]);

    // MURNI HANYA TRANSAKSI HARI INI (Transaksi kemarin otomatis terhapus dari dasbor depan!)
    if (rowDateStr !== todayStr) continue;

    let jamStr = "";
    if (r[2] instanceof Date) {
      jamStr = Utilities.formatDate(r[2], ZONA_WAKTU, "HH:mm");
    } else {
      jamStr = String(r[2] || "").trim().slice(0, 5);
    }

    const namaRaw = String(r[3] || "-").trim();
    const mejaRaw = String(r[4] || "-").trim();
    const mejaSingkat = mejaRaw.replace(/\s*\(Makan\/Minum di Sini\)/i, "").replace(/\s*\/\s*Bawa Pulang/i, "");
    const rincianRaw = String(r[5] || "").trim();
    const statusRaw = String(r[8] || "ANTRE / BELUM BAYAR").trim().toUpperCase();

    if (statusRaw.indexOf("BATAL") !== -1 && !isAdminDetail) continue;

    const shortItems = rincianRaw
      .split("|")
      .map(function (part) { return part.trim().replace(/\s*\([^)]*\)/g, ""); })
      .filter(Boolean)
      .join(", ");

    let normalizedStatus = "MENUNGGU";
    if (statusRaw.indexOf("DIKERJAKAN") !== -1 || statusRaw.indexOf("PROSES") !== -1) {
      normalizedStatus = "DIKERJAKAN";
    } else if (statusRaw.indexOf("SIAP") !== -1) {
      normalizedStatus = "SIAP";
    } else if (statusRaw.indexOf("LUNAS") !== -1 || statusRaw.indexOf("SELESAI") !== -1) {
      normalizedStatus = "SELESAI";
    } else if (statusRaw.indexOf("BATAL") !== -1) {
      normalizedStatus = "BATAL";
    }

    const itemObj = {
      rowNumber: rowNumber,
      noNota: noNota,
      tanggal: rowDateStr,
      jam: jamStr,
      nama: namaRaw,
      meja: mejaSingkat,
      ringkasan: shortItems,
      status: normalizedStatus,
      statusAsli: statusRaw
    };

    if (isAdminDetail) {
      itemObj.rincianLengkap = rincianRaw;
      itemObj.catatan = String(r[6] || "");
      itemObj.total = Number(r[7] || 0);
    }

    ordersToday.push(itemObj);
    if (normalizedStatus === "DIKERJAKAN") sedangDikerjakan.push(itemObj);
    else if (normalizedStatus === "SIAP") siapDisajikan.push(itemObj);
    else if (normalizedStatus === "MENUNGGU") menunggu.push(itemObj);
  }

  if (manualServing) {
    const exists = sedangDikerjakan.some(function (x) { return x.noNota === manualServing; });
    if (!exists) {
      sedangDikerjakan.unshift({
        noNota: manualServing,
        tanggal: todayStr,
        jam: "",
        nama: "Antrean Kasir",
        meja: "Langsung",
        ringkasan: "Sedang diracik barista",
        status: "DIKERJAKAN"
      });
    }
  }

  return {
    tanggalHariIni: todayStr,
    manualNowServing: manualServing,
    sedangDikerjakan: sedangDikerjakan,
    siapDisajikan: siapDisajikan,
    menunggu: menunggu,
    ordersToday: ordersToday.slice(0, 30),
    totalOnlineToday: ordersToday.filter(function (o) { return o.status !== "BATAL"; }).length
  };
}

// Membaca riwayat transaksi untuk Dasbor Laporan Harian Admin
function readHistoricalOrdersForReport_(ss, maxLimit) {
  const sheet = ss.getSheetByName(SHEET_PESANAN);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const lastRow = sheet.getLastRow();
  const startRow = Math.max(2, lastRow - (maxLimit || 1500) + 1);
  const vals = sheet.getRange(startRow, 1, lastRow - startRow + 1, 9).getValues();
  const result = [];

  for (let i = vals.length - 1; i >= 0; i--) {
    const r = vals[i];
    const noNota = String(r[0] || "").trim();
    if (!noNota) continue;
    const tanggal = normalizeSheetDateYmd_(r[1]);
    let jam = "";
    if (r[2] instanceof Date) {
      jam = Utilities.formatDate(r[2], ZONA_WAKTU, "HH:mm");
    } else {
      jam = String(r[2] || "").trim().slice(0, 5);
    }
    const statusRaw = String(r[8] || "ANTRE / BELUM BAYAR").trim().toUpperCase();
    let st = "MENUNGGU";
    if (statusRaw.indexOf("BATAL") !== -1) st = "BATAL";
    else if (statusRaw.indexOf("LUNAS") !== -1 || statusRaw.indexOf("SELESAI") !== -1) st = "SELESAI";
    else if (statusRaw.indexOf("SIAP") !== -1) st = "SIAP";
    else if (statusRaw.indexOf("DIKERJAKAN") !== -1 || statusRaw.indexOf("PROSES") !== -1) st = "DIKERJAKAN";

    result.push({
      rowNumber: startRow + i,
      noNota: noNota,
      tanggal: tanggal,
      jam: jam,
      nama: String(r[3] || "-").trim(),
      meja: String(r[4] || "-").trim(),
      rincianLengkap: String(r[5] || "").trim(),
      catatan: String(r[6] || "").trim(),
      total: Number(r[7] || 0),
      status: st,
      statusAsli: statusRaw
    });
  }
  return result;
}

function handleUpdateOrderStatus(ss, data) {
  const props = PropertiesService.getScriptProperties();
  const todayStr = Utilities.formatDate(new Date(), ZONA_WAKTU, "yyyy-MM-dd");

  if (data.manualNowServing !== undefined) {
    const cleanVal = String(data.manualNowServing || "").trim();
    props.setProperty("MANUAL_NOW_SERVING", cleanVal);
    props.setProperty("MANUAL_NOW_SERVING_DATE", cleanVal ? todayStr : "");
  }

  if (data.rowNumber || data.noNota) {
    const sheet = ss.getSheetByName(SHEET_PESANAN);
    if (sheet && sheet.getLastRow() > 1) {
      const newStatus = String(data.newStatus || "SEDANG DIKERJAKAN").trim();
      let targetRow = Number(data.rowNumber || 0);

      if (!targetRow && data.noNota) {
        const lastRow = sheet.getLastRow();
        const startRow = Math.max(2, lastRow - 80);
        const notaVals = sheet.getRange(startRow, 1, lastRow - startRow + 1, 1).getValues();
        for (let i = notaVals.length - 1; i >= 0; i--) {
          if (String(notaVals[i][0]).trim() === String(data.noNota).trim()) {
            targetRow = startRow + i;
            break;
          }
        }
      }

      if (targetRow >= 2 && targetRow <= sheet.getLastRow()) {
        sheet.getRange(targetRow, 9).setValue(newStatus);
      }
    }
  }

  return jsonResponse({
    ok: true,
    message: "Status pesanan diperbarui!",
    adminQueue: readTodayQueue(ss, true)
  });
}

// Hapus 1 baris transaksi contoh / salah input dari Google Sheet
function handleDeleteSingleOrder_(ss, data) {
  const sheet = ss.getSheetByName(SHEET_PESANAN);
  if (!sheet || sheet.getLastRow() <= 1) {
    return jsonResponse({ ok: true, adminQueue: readTodayQueue(ss, true) });
  }
  let targetRow = Number(data.rowNumber || 0);
  if (!targetRow && data.noNota) {
    const lastRow = sheet.getLastRow();
    const vals = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (let i = vals.length - 1; i >= 0; i--) {
      const matchNota = String(vals[i][0]).trim() === String(data.noNota).trim();
      const matchDate = !data.tanggal || normalizeSheetDateYmd_(vals[i][1]) === String(data.tanggal).slice(0, 10);
      if (matchNota && matchDate) {
        targetRow = i + 2;
        break;
      }
    }
  }
  if (targetRow >= 2 && targetRow <= sheet.getLastRow()) {
    sheet.deleteRow(targetRow);
  }
  // Jika tabel pesanan hari ini kosong kembali, otomatis reset urutan nota ke #001
  const props = PropertiesService.getScriptProperties();
  const qAfter = readTodayQueue(ss, true);
  if (qAfter.ordersToday.length === 0) {
    props.setProperty("LAST_ORDER_SEQ", "0");
    props.setProperty("MANUAL_NOW_SERVING", "");
  }
  return jsonResponse({
    ok: true,
    message: "Data transaksi berhasil dihapus!",
    adminQueue: readTodayQueue(ss, true),
    allOrders: readHistoricalOrdersForReport_(ss, 1500)
  });
}

// Hapus massal data contoh / uji coba & kembalikan urutan nomor nota ke #001
function handleClearTransactions_(ss, data) {
  const scope = String(data.scope || "today");
  const todayStr = Utilities.formatDate(new Date(), ZONA_WAKTU, "yyyy-MM-dd");
  const sheet = ss.getSheetByName(SHEET_PESANAN);
  const props = PropertiesService.getScriptProperties();

  if (sheet && sheet.getLastRow() > 1) {
    if (scope === "all") {
      sheet.deleteRows(2, sheet.getLastRow() - 1);
    } else {
      const lastRow = sheet.getLastRow();
      const vals = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
      for (let i = vals.length - 1; i >= 0; i--) {
        if (normalizeSheetDateYmd_(vals[i][1]) === todayStr) {
          sheet.deleteRow(i + 2);
        }
      }
    }
  }

  props.setProperty("LAST_ORDER_SEQ", "0");
  props.setProperty("LAST_ORDER_DATE", todayStr);
  props.setProperty("MANUAL_NOW_SERVING", "");
  props.setProperty("MANUAL_NOW_SERVING_DATE", "");

  return jsonResponse({
    ok: true,
    message: "Data contoh transaksi berhasil dibersihkan & nomor nota direset ke #001!",
    adminQueue: readTodayQueue(ss, true),
    allOrders: readHistoricalOrdersForReport_(ss, 1500)
  });
}

function handleCreateOrder(ss, data) {
  let sheet = ss.getSheetByName(SHEET_PESANAN);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_PESANAN);
    const headers = [
      "No. Nota", "Tanggal", "Jam", "Nama Pemesan",
      "Meja / Tipe", "Rincian Pesanan", "Catatan", "Total (Rp)", "Status Kasir"
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight("bold").setBackground("#123366").setFontColor("#ffffff");
    sheet.setFrozenRows(1);
  }

  const now = new Date();
  const tanggalStr = Utilities.formatDate(now, ZONA_WAKTU, "yyyy-MM-dd");
  const jamStr = Utilities.formatDate(now, ZONA_WAKTU, "HH:mm:ss");

  const props = PropertiesService.getScriptProperties();
  const lastDate = props.getProperty("LAST_ORDER_DATE") || "";
  let seq = Number(props.getProperty("LAST_ORDER_SEQ") || "0");

  // Bila sheet Pesanan kosong (misal habis dihapus manual barisnya), otomatis mulai dari #001 lagi!
  if (sheet.getLastRow() <= 1 || (RESET_NOMOR_SETIAP_HARI && lastDate !== tanggalStr)) {
    seq = 1;
    props.setProperty("LAST_ORDER_DATE", tanggalStr);
  } else {
    seq += 1;
    if (!lastDate) props.setProperty("LAST_ORDER_DATE", tanggalStr);
  }
  props.setProperty("LAST_ORDER_SEQ", String(seq));

  const awalan = data.awalanNota ? String(data.awalanNota) : "";
  const noNota = "#" + awalan + String(seq).padStart(3, "0");

  sheet.appendRow([
    noNota,
    tanggalStr,
    jamStr,
    data.nama || "-",
    data.meja || "-",
    data.rincianTeks || "-",
    data.catatan || "-",
    Number(data.total || 0),
    "ANTRE / BELUM BAYAR"
  ]);

  const lastRow = sheet.getLastRow();
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(
      ["ANTRE / BELUM BAYAR", "SEDANG DIKERJAKAN", "SIAP DISAJIKAN", "SELESAI (LUNAS)", "BATAL"],
      true
    )
    .setAllowInvalid(true)
    .build();
  sheet.getRange(lastRow, 9).setDataValidation(rule);
  sheet.getRange(lastRow, 8).setNumberFormat("#,##0");

  return jsonResponse({
    ok: true,
    noNota: noNota,
    seq: seq,
    tanggal: tanggalStr,
    jam: jamStr,
    liveQueue: readTodayQueue(ss, false)
  });
}

function saveMenuAndInfoToSheetOnSs(ss, info, kategoriList) {
  let sInfo = ss.getSheetByName(SHEET_INFO);
  if (!sInfo) sInfo = ss.insertSheet(SHEET_INFO);
  sInfo.clearContents();
  const infoRows = [
    ["Pengaturan", "Nilai"],
    ["namaUtama", info.namaUtama || "BONE KOPI"],
    ["subJudul", info.subJudul || "POJOK BIRU"],
    ["slogan", info.slogan || ""],
    ["logoWarung", info.logoWarung || ""],
    ["gayaLogo", info.gayaLogo || "emblem_bulat"],
    ["waKasir", info.waKasir || "6288233491027"],
    ["awalanNota", info.awalanNota || ""],
    ["jumlahMeja", info.jumlahMeja || 12],
    ["aktifDelivery", info.aktifDelivery === false || info.aktifDelivery === "tidak" ? "tidak" : "ya"],
    ["ongkirKurir", info.ongkirKurir !== undefined ? Number(info.ongkirKurir) : 5000],
    ["jarakMaksKurir", info.jarakMaksKurir || "Maksimal 1 KM"],
    ["infoBayarKurir", info.infoBayarKurir || "Bisa bayar QRIS via WA Kasir atau Tunai ke kurir saat tiba"],
    ["modeToko", info.modeToko || "auto"],
    ["hariBuka", info.hariBuka !== undefined ? String(info.hariBuka) : "1,2,3,4,5,6"],
    ["jamBuka", String(info.jamBuka || "17:30")],
    ["jamTutup", String(info.jamTutup || "00:00")],
    ["teksJamBuka", info.teksJamBuka || "Senin – Sabtu • 17.30 – 12.00"],
    ["pesanLibur", info.pesanLibur || "Mohon maaf Bone Kopi hari ini libur."],
    ["pesanBayarKasir", info.pesanBayarKasir || ""],
    ["metodeBayarInfo", info.metodeBayarInfo || ""]
  ];
  sInfo.getRange(2, 2, infoRows.length - 1, 1).setNumberFormat("@");
  sInfo.getRange(1, 1, infoRows.length, 2).setValues(infoRows);
  sInfo.getRange(1, 1, 1, 2).setFontWeight("bold").setBackground("#123366").setFontColor("#ffffff");

  let sMenu = ss.getSheetByName(SHEET_MENU);
  if (!sMenu) sMenu = ss.insertSheet(SHEET_MENU);
  sMenu.clearContents();

  const headers = [
    "Nama Kategori", "Ikon Kategori", "Info Badge Kategori", "Deskripsi Kategori",
    "Nama Menu", "Nama Lengkap di Nota", "Harga (Rp)", "Status (ADA / HABIS)",
    "Pilihan Gula/Rasa (pisahkan koma)", "Pilihan Suhu (pisahkan koma)",
    "Tambahan Berbayar (Label:Harga, pisahkan koma)", "Foto Menu (Opsional)",
    "Foto Gelembung Kategori (Opsional)"
  ];

  const rows = [headers];
  kategoriList.forEach(function (kat) {
    (kat.items || []).forEach(function (it) {
      const addonStr = (it.opsiTambahan || [])
        .map(function (op) { return op.label + ":" + Number(op.tambahHarga || 0); })
        .join(", ");

      rows.push([
        kat.nama || "MENU",
        kat.ikon || "tubruk",
        kat.badgeInfo || "",
        kat.keterangan || "",
        it.nama || "",
        it.namaLengkap || it.nama || "",
        Number(it.harga || 0),
        it.tersedia === false ? "HABIS" : "ADA",
        (it.pilihanGula || []).join(", "),
        (it.pilihanSuhu || []).join(", "),
        addonStr,
        it.foto || "",
        kat.fotoKategori || ""
      ]);
    });
  });

  sMenu.getRange(1, 1, rows.length, headers.length).setValues(rows);
  sMenu.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#123366").setFontColor("#ffffff");
  sMenu.setFrozenRows(1);
  if (rows.length > 1) {
    sMenu.getRange(2, 7, rows.length - 1, 1).setNumberFormat("#,##0");
    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(["ADA", "HABIS"], true)
      .setAllowInvalid(true)
      .build();
    sMenu.getRange(2, 8, rows.length - 1, 1).setDataValidation(statusRule);
  }
}

function readInfoOnlyFromSheet(ss) {
  const infoWarung = {};
  const sInfo = ss.getSheetByName(SHEET_INFO);
  if (sInfo && sInfo.getLastRow() > 1) {
    const vals = sInfo.getRange(2, 1, sInfo.getLastRow() - 1, 2).getDisplayValues();
    vals.forEach(function (r) {
      if (r[0]) infoWarung[String(r[0]).trim()] = r[1];
    });
  }
  return infoWarung;
}

function readMenuAndInfoFromSheet(ss) {
  const infoWarung = readInfoOnlyFromSheet(ss);

  const sMenu = ss.getSheetByName(SHEET_MENU);
  if (!sMenu || sMenu.getLastRow() <= 1) {
    return { infoWarung: infoWarung, kategoriMenu: [] };
  }

  const colCount = Math.max(13, sMenu.getLastColumn());
  const rows = sMenu.getRange(2, 1, sMenu.getLastRow() - 1, colCount).getValues();
  const katMap = {};
  const kategoriMenu = [];

  rows.forEach(function (r, idx) {
    const katNama = String(r[0] || "").trim();
    const itemNama = String(r[4] || "").trim();
    if (!katNama || !itemNama) return;

    const katKey = katNama.toLowerCase();
    if (!katMap[katKey]) {
      const newKat = {
        id: "kat-" + (kategoriMenu.length + 1),
        nama: katNama,
        ikon: String(r[1] || "tubruk").trim(),
        fotoKategori: String(r[12] || "").trim(),
        badgeInfo: String(r[2] || "").trim(),
        keterangan: String(r[3] || "").trim(),
        items: []
      };
      katMap[katKey] = newKat;
      kategoriMenu.push(newKat);
    } else if (!katMap[katKey].fotoKategori && r[12]) {
      katMap[katKey].fotoKategori = String(r[12]).trim();
    }

    const gulaArr = String(r[8] || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    const suhuArr = String(r[9] || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    const addonArr = String(r[10] || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean).map(function (pair) {
      const parts = pair.split(":");
      return { label: (parts[0] || "").trim(), tambahHarga: Number(parts[1] || 0) };
    });

    katMap[katKey].items.push({
      id: "item-" + (idx + 1),
      nama: itemNama,
      namaLengkap: String(r[5] || itemNama).trim(),
      harga: Number(r[6] || 0),
      tersedia: String(r[7] || "ADA").trim().toUpperCase() !== "HABIS",
      pilihanGula: gulaArr,
      pilihanSuhu: suhuArr,
      opsiTambahan: addonArr,
      foto: String(r[11] || "").trim()
    });
  });

  return { infoWarung: infoWarung, kategoriMenu: kategoriMenu };
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
