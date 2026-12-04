/**
 * ============================================================================
 * KODE GOOGLE APPS SCRIPT RESMI - BONE KOPI (POJOK BIRU)
 * Terhubung Otomatis ke Spreadsheet ID: 1mhcSj_XS42RoXyuwhtLaPO-i9OhL2LSdUciEug4_OCA
 * ============================================================================
 * PENTING SAAT KLIK "TERAPKAN" (DEPLOY):
 * 1. Pilih jenis: "Aplikasi Web" (Web app)
 * 2. Jalankan sebagai: "Saya" (Me)
 * 3. Siapa yang memiliki akses: PILIH "Siapa saja" (Anyone)
 *    (JANGAN pilih "Hanya saya" dan JANGAN pilih "Siapa saja yang memiliki akun Google"!)
 * 4. Salin URL yang berakhiran "/exec" (BUKAN link docs.google.com/spreadsheets/...)
 * ============================================================================
 */

const SPREADSHEET_ID = "1mhcSj_XS42RoXyuwhtLaPO-i9OhL2LSdUciEug4_OCA";
const PIN_ADMIN = "1234";
const RESET_NOMOR_SETIAP_HARI = true;
const ZONA_WAKTU = "Asia/Jakarta";

const SHEET_PESANAN = "Pesanan";
const SHEET_MENU = "DaftarMenu";
const SHEET_INFO = "InfoWarung";

function getTargetSpreadsheet() {
  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {}
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function doGet(e) {
  try {
    const action = e && e.parameter ? e.parameter.action : "";

    if (action === "getMenu") {
      const data = readMenuAndInfoFromSheet();
      return jsonResponse({
        ok: true,
        hasCustomMenu: data.kategoriMenu.length > 0,
        infoWarung: data.infoWarung,
        kategoriMenu: data.kategoriMenu
      });
    }

    return jsonResponse({
      ok: true,
      status: "Server Nota Urut & Menu Bone Kopi Aktif!",
      spreadsheetId: getTargetSpreadsheet().getId()
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(rawBody);
    const action = data.action || "createOrder";

    if (action === "saveMenu") {
      if (String(data.pin || "") !== String(PIN_ADMIN)) {
        return jsonResponse({ ok: false, error: "PIN Admin salah! Default: 1234" });
      }
      saveMenuAndInfoToSheet(data.infoWarung || {}, data.kategoriMenu || []);
      return jsonResponse({ ok: true, message: "Menu & Harga berhasil disimpan ke Google Sheet!" });
    }

    return handleCreateOrder(data);
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function handleCreateOrder(data) {
  const ss = getTargetSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_PESANAN);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_PESANAN);
    const headers = [
      "No. Nota",
      "Tanggal",
      "Jam",
      "Nama Pemesan",
      "Meja / Tipe",
      "Rincian Pesanan",
      "Catatan",
      "Total (Rp)",
      "Status Kasir"
    ];
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight("bold")
      .setBackground("#123366")
      .setFontColor("#ffffff");
    sheet.setFrozenRows(1);
  }

  const now = new Date();
  const tanggalStr = Utilities.formatDate(now, ZONA_WAKTU, "yyyy-MM-dd");
  const jamStr = Utilities.formatDate(now, ZONA_WAKTU, "HH:mm:ss");

  const props = PropertiesService.getScriptProperties();
  const lastDate = props.getProperty("LAST_ORDER_DATE") || "";
  let seq = Number(props.getProperty("LAST_ORDER_SEQ") || "0");

  if (RESET_NOMOR_SETIAP_HARI && lastDate !== tanggalStr) {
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
    "BELUM BAYAR"
  ]);

  const lastRow = sheet.getLastRow();
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["BELUM BAYAR", "LUNAS (TUNAI)", "LUNAS (QRIS)", "BATAL"], true)
    .setAllowInvalid(true)
    .build();
  sheet.getRange(lastRow, 9).setDataValidation(rule);
  sheet.getRange(lastRow, 8).setNumberFormat("#,##0");

  return jsonResponse({
    ok: true,
    noNota: noNota,
    seq: seq,
    tanggal: tanggalStr,
    jam: jamStr
  });
}

function saveMenuAndInfoToSheet(info, kategoriList) {
  const ss = getTargetSpreadsheet();

  let sInfo = ss.getSheetByName(SHEET_INFO);
  if (!sInfo) sInfo = ss.insertSheet(SHEET_INFO);
  sInfo.clearContents();
  const infoRows = [
    ["Pengaturan", "Nilai"],
    ["namaUtama", info.namaUtama || "BONE KOPI"],
    ["subJudul", info.subJudul || "POJOK BIRU"],
    ["slogan", info.slogan || ""],
    ["waKasir", info.waKasir || ""],
    ["awalanNota", info.awalanNota || ""],
    ["jumlahMeja", info.jumlahMeja || 12],
    ["pesanBayarKasir", info.pesanBayarKasir || ""],
    ["metodeBayarInfo", info.metodeBayarInfo || ""]
  ];
  sInfo.getRange(1, 1, infoRows.length, 2).setValues(infoRows);
  sInfo.getRange(1, 1, 1, 2).setFontWeight("bold").setBackground("#123366").setFontColor("#ffffff");

  let sMenu = ss.getSheetByName(SHEET_MENU);
  if (!sMenu) sMenu = ss.insertSheet(SHEET_MENU);
  sMenu.clearContents();

  const headers = [
    "Nama Kategori",
    "Ikon Kategori",
    "Info Badge Kategori",
    "Deskripsi Kategori",
    "Nama Menu",
    "Nama Lengkap di Nota",
    "Harga (Rp)",
    "Status (ADA / HABIS)",
    "Pilihan Gula/Rasa (pisahkan koma)",
    "Pilihan Suhu (pisahkan koma)",
    "Tambahan Berbayar (Label:Harga, pisahkan koma)",
    "Link Foto (Opsional)"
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
        it.foto || ""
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

function readMenuAndInfoFromSheet() {
  const ss = getTargetSpreadsheet();
  const infoWarung = {};

  const sInfo = ss.getSheetByName(SHEET_INFO);
  if (sInfo && sInfo.getLastRow() > 1) {
    const vals = sInfo.getRange(2, 1, sInfo.getLastRow() - 1, 2).getValues();
    vals.forEach(function (r) {
      if (r[0]) infoWarung[String(r[0]).trim()] = r[1];
    });
  }

  const sMenu = ss.getSheetByName(SHEET_MENU);
  if (!sMenu || sMenu.getLastRow() <= 1) {
    return { infoWarung: infoWarung, kategoriMenu: [] };
  }

  const rows = sMenu.getRange(2, 1, sMenu.getLastRow() - 1, 12).getValues();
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
        badgeInfo: String(r[2] || "").trim(),
        keterangan: String(r[3] || "").trim(),
        items: []
      };
      katMap[katKey] = newKat;
      kategoriMenu.push(newKat);
    }

    const gulaArr = String(r[8] || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
    const suhuArr = String(r[9] || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
    const addonArr = String(r[10] || "")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(function (pair) {
        const parts = pair.split(":");
        return {
          label: (parts[0] || "").trim(),
          tambahHarga: Number(parts[1] || 0)
        };
      });

    katMap[katKey].items.push({
      id: "item-" + (idx + 1),
      idOriginal: "item-" + (idx + 1),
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
