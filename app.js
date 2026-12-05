/**
 * Aplikasi Menu Gelembung Estetik, Jam Buka Otomatis & Papan Antrean Online Live
 * BONE KOPI - POJOK BIRU
 */
(function () {
  const CUSTOM_CFG_KEY = "warung_custom_config_v1";
  const PRESET_PHOTOS = window.WARUNG_PRESET_PHOTOS || {};
  const CFG = loadActiveConfig();

  function loadActiveConfig() {
    const base = JSON.parse(JSON.stringify(window.WARUNG_CONFIG || {}));
    try {
      const saved = localStorage.getItem(CUSTOM_CFG_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.kategoriMenu)) {
          if (base.googleScriptUrl && (!parsed.googleScriptUrl || !parsed.googleScriptUrl.includes("/exec"))) {
            parsed.googleScriptUrl = base.googleScriptUrl;
          }
          return Object.assign(base, parsed);
        }
      }
    } catch (e) {}
    return base;
  }

  const state = {
    viewMode: "bubble",
    openedBubbleKatId: null,
    searchQuery: "",
    cart: [],
    orderType: "dinein",
    selectedTable: "",
    customerName: localStorage.getItem("warung_nama_pelanggan") || "",
    customerPhone: localStorage.getItem("warung_hp_pelanggan") || "",
    deliveryAddress: localStorage.getItem("warung_alamat_antar") || "",
    gpsMapsUrl: "",
    resolvedLogoUrl: "",
    autoLogoChecked: false,
    receipts: loadSavedReceipts(),
    storeStatus: { state: "open", isHoliday: false, isOpen: true },
    liveQueue: {
      sedangDikerjakan: [],
      siapDisajikan: [],
      menunggu: [],
      ordersToday: [],
      totalOnlineToday: 0
    }
  };

  // Ilustrasi SVG Cadangan (bila Admin memilih mode tanpa foto)
  const ILLUSTRATIONS = {
    tubruk: `
      <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 14C24 10 28 9 28 5M34 15C34 11 38 9 38 5" stroke="#1e4d8c" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M14 24H46L43 62C42.7 65.5 39.8 68 36.3 68H23.7C20.2 68 17.3 65.5 17 62L14 24Z" fill="#f2f7fd" stroke="#123366" stroke-width="2.4"/>
        <path d="M45 30H52C55.3 30 58 32.7 58 36V44C58 47.3 55.3 50 52 50H44" stroke="#123366" stroke-width="2.4"/>
        <path d="M16 33H44L42 61C41.8 63.2 40 65 37.8 65H22.2C20 65 18.2 63.2 18 61L16 33Z" fill="#102542"/>
        <ellipse cx="30" cy="33" rx="14" ry="3.2" fill="#5c3818"/>
      </svg>`,
    vdrip: `
      <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="9" width="24" height="4" rx="1.5" fill="#123366"/>
        <path d="M22 13H42L40 31H24L22 13Z" fill="#dbe8f8" stroke="#123366" stroke-width="2.2"/>
        <line x1="15" y1="31" x2="49" y2="31" stroke="#123366" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M19 34H45L42.5 66C42.3 68.2 40.5 70 38.2 70H25.8C23.5 70 21.7 68.2 21.5 66L19 34Z" fill="#f7faff" stroke="#123366" stroke-width="2.2"/>
        <path d="M21 46H43L41.8 62H22.2L21 46Z" fill="#102542"/>
        <path d="M22.2 62H41.8L41.4 67H22.6L22.2 62Z" fill="#f5ead2"/>
        <circle cx="32" cy="39" r="2" fill="#102542"/>
      </svg>`,
    v60: `
      <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 12H48L37 33H27L16 12Z" fill="#dce8f8" stroke="#123366" stroke-width="2.2"/>
        <path d="M22 12L29 31M42 12L35 31" stroke="#1e4d8c" stroke-width="1.5"/>
        <line x1="18" y1="34" x2="46" y2="34" stroke="#123366" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M24 35L17 55C15.8 59 18.8 67 24 67H40C45.2 67 48.2 59 47 55L40 35H24Z" fill="#f5f9ff" stroke="#123366" stroke-width="2.2"/>
        <path d="M43 40H50C53 40 55 42.5 55 45.5V52C55 55 52.5 57 49.5 57H46" stroke="#123366" stroke-width="2.2"/>
        <path d="M18.5 53H45.5C46.3 58.5 43.8 64.5 39.5 64.5H24.5C20.2 64.5 17.7 58.5 18.5 53Z" fill="#123366"/>
      </svg>`,
    eskopsus: `
      <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M37 7L31 63" stroke="#123366" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M16 18H48L44 66C43.7 68.5 41.6 70 39 70H25C22.4 70 20.3 68.5 20 66L16 18Z" fill="#fcfaf5" stroke="#123366" stroke-width="2.3"/>
        <path d="M18 27H46L44.2 50C38 53 26 48 19.6 52L18 27Z" fill="#8b5a2b" fill-opacity="0.82"/>
        <path d="M19.6 50C26 47 38 52 44.2 49L43 66H21L19.6 50Z" fill="#f3e6cf"/>
      </svg>`,
    wedang: `
      <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 36H50C49 54 41 64 32 64C23 64 15 54 14 36Z" fill="#e8f0fb" stroke="#123366" stroke-width="2.3"/>
        <path d="M17 42H47C45.5 54 39.5 61 32 61C24.5 61 18.5 54 17 42Z" fill="#7c2d12" fill-opacity="0.85"/>
      </svg>`,
    makanan: `
      <svg viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="32" cy="48" rx="22" ry="11" fill="#edf3fb" stroke="#123366" stroke-width="2.3"/>
        <path d="M18 45C20 33 44 33 46 45" fill="#eab308" fill-opacity="0.45" stroke="#123366" stroke-width="2.2"/>
      </svg>`
  };

  const BEAN_SVG = `
    <svg class="bean-bullet" viewBox="0 0 16 16" fill="currentColor">
      <path d="M11.8 2.2C8.9.8 4.8 2.2 2.9 5.5 1 8.8 1.9 12.6 4.7 13.9c2.9 1.4 7-.1 8.9-3.4 1.9-3.3 1.1-7-1.8-8.3zm-1.1 1.3c-.4 2.5-1.6 4.2-3.4 5.5-1.7 1.2-2.8 2.4-3.2 4-.8-.9-1.1-2.4-.6-4.1.8-2.9 3.9-5.4 7.2-5.4z"/>
    </svg>`;

  // Resolusi Gambar Estetik untuk Gelembung Kategori maupun Gelembung Pilihan
  function resolveAestheticPhoto(explicitVal, nameHint, iconHint) {
    const raw = String(explicitVal || "").trim();
    if (raw === "none") return "";
    if (raw && PRESET_PHOTOS[raw]) return PRESET_PHOTOS[raw];
    if (raw && (raw.startsWith("http") || raw.startsWith("data:image/") || raw.startsWith("images/"))) {
      return raw;
    }

    // Otomatis cocokkan gambar estetik bawaan bila kolom foto di Google Sheet masih kosong
    const lower = String(nameHint || "").toLowerCase();
    const ic = String(iconHint || "").toLowerCase();
    if (lower.includes("mendoan")) return PRESET_PHOTOS["preset:tempe-mendoan"] || "";
    if (lower.includes("pisang")) return PRESET_PHOTOS["preset:pisang-goreng"] || "";
    if (lower.includes("mie")) return PRESET_PHOTOS["preset:mie-goreng"] || "";
    if (lower.includes("nasi")) return PRESET_PHOTOS["preset:nasi-goreng"] || "";
    if (lower.includes("wedang")) return PRESET_PHOTOS["preset:wedang-uwuh"] || "";
    if (lower.includes("kopi susu") || ic === "eskopsus") return PRESET_PHOTOS["preset:es-kopi-susu"] || "";
    if (lower.includes("es kopi") || (lower === "es" && ic === "v60")) return PRESET_PHOTOS["preset:es-kopi-hitam"] || "";
    if (lower.includes("vietnam") || ic === "vdrip") return PRESET_PHOTOS["preset:vietnam-drip"] || "";
    if (lower.includes("v60") || ic === "v60") return PRESET_PHOTOS["preset:v60-arabika"] || "";
    if (lower.includes("tubruk") || ic === "tubruk") return PRESET_PHOTOS["preset:kopi-tubruk"] || "";
    if (ic === "wedang") return PRESET_PHOTOS["preset:wedang-uwuh"] || "";
    if (ic === "makanan") return PRESET_PHOTOS["preset:tempe-mendoan"] || "";
    return PRESET_PHOTOS["preset:kopi-tubruk"] || "";
  }

  // ==========================================================================
  // EVALUASI JAM BUKA (17.30 - 12.00 MALAM, SENIN-SABTU) & HARI LIBUR
  // ==========================================================================
  function normalizeSheetTimeStr(val, fallback) {
    const s = String(val ?? "").trim();
    const mSimple = s.match(/^(\d{1,2})[:.](\d{2})/);
    if (mSimple && !/^1899-/.test(s)) {
      return String(Number(mSimple[1])).padStart(2, "0") + ":" + mSimple[2];
    }
    // Jika Google Sheet mengembalikan format tanggal epoch 1899-12-30T...Z untuk sel jam
    if (/^1899-12-/.test(s)) {
      const ms = Date.parse(s);
      if (!isNaN(ms)) {
        const sec = new Date(ms).getUTCSeconds();
        let offsetSec = 7 * 3600;
        if (sec === 56) offsetSec = 6 * 3600 + 42 * 60 + 4;
        else if (sec === 48) offsetSec = 7 * 3600 + 7 * 60 + 12;
        const d = new Date(ms + offsetSec * 1000);
        return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0");
      }
    }
    return fallback;
  }

  function parseTimeMins(str, isCloseTime, openMinsRef) {
    const fallback = isCloseTime ? "00:00" : "17:30";
    const clean = normalizeSheetTimeStr(str, fallback);
    const parts = clean.split(":");
    const hh = Number(parts[0] || 0);
    const mm = Number(parts[1] || 0);
    let mins = hh * 60 + mm;

    // Jika jam tutup ditulis "00:00", "24:00", atau "12:00" (padahal buka sore >= 14:00) -> 24:00 tengah malam (1440)
    if (isCloseTime) {
      if (mins === 0 || hh === 24 || (hh === 12 && mm === 0 && openMinsRef >= 14 * 60)) {
        return 1440;
      }
    }
    return mins;
  }

  function evaluateStoreStatus() {
    const mode = String(CFG.modeToko || "auto").toLowerCase();
    const holidayMsg = CFG.pesanLibur || "Mohon maaf Bone Kopi hari ini libur.";
    const scheduleLabel = CFG.teksJamBuka || "Senin – Sabtu • 17.30 – 12.00";

    if (mode === "libur") {
      return { state: "holiday", isHoliday: true, isOpen: false, message: holidayMsg, scheduleLabel };
    }
    if (mode === "buka") {
      return { state: "open", isHoliday: false, isOpen: true, message: "", scheduleLabel };
    }

    // Mode Otomatis mengikuti jadwal Hari & Jam WIB/Lokal
    const openDaysStr = CFG.hariBuka !== undefined ? String(CFG.hariBuka) : "1,2,3,4,5,6";
    const openDays = openDaysStr
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s !== "")
      .map(Number);

    const now = new Date();
    const todayDay = now.getDay(); // 0 = Minggu, 1 = Senin ... 6 = Sabtu
    const yesterdayDay = (todayDay + 6) % 7;
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const openMins = parseTimeMins(CFG.jamBuka || "17:30", false, 0);
    const closeMins = parseTimeMins(CFG.jamTutup || "00:00", true, openMins);

    // Cek apabila jam tutup lewat tengah malam (misal 17:30 - 01:00 dini hari)
    if (closeMins < openMins && nowMins < closeMins && openDays.includes(yesterdayDay)) {
      return { state: "open", isHoliday: false, isOpen: true, message: "", scheduleLabel };
    }

    // Jika hari ini tidak termasuk hari buka (contoh: Hari Minggu) -> LIBUR!
    if (!openDays.includes(todayDay)) {
      return { state: "holiday", isHoliday: true, isOpen: false, message: holidayMsg, scheduleLabel };
    }

    // Hari buka (Senin - Sabtu): cek jam operasional (17:30 s/d 24:00)
    const isWithinHours =
      closeMins > openMins
        ? nowMins >= openMins && nowMins < closeMins
        : nowMins >= openMins || nowMins < closeMins;

    if (isWithinHours) {
      return { state: "open", isHoliday: false, isOpen: true, message: "", scheduleLabel };
    }
    return { state: "closed_hours", isHoliday: false, isOpen: false, message: "", scheduleLabel };
  }

  function renderStoreStatusUI() {
    state.storeStatus = evaluateStoreStatus();
    const pillEl = document.getElementById("storeHoursPill");
    const textEl = document.getElementById("storeHoursText");
    const holidayCard = document.getElementById("holidayAlertCard");
    const holidayTitle = document.getElementById("holidayAlertTitle");
    const holidaySub = document.getElementById("holidayAlertSub");

    if (!pillEl || !textEl) return;
    pillEl.classList.remove("is-open", "is-closed-hour", "is-holiday");

    if (state.storeStatus.isHoliday) {
      pillEl.classList.add("is-holiday");
      textEl.textContent = `Hari Ini Libur • Buka ${state.storeStatus.scheduleLabel}`;
      if (holidayCard) {
        holidayTitle.textContent = state.storeStatus.message;
        holidaySub.textContent = `Jadwal buka: ${state.storeStatus.scheduleLabel}`;
        holidayCard.style.display = "block";
      }
    } else if (state.storeStatus.isOpen) {
      pillEl.classList.add("is-open");
      textEl.textContent = `Sedang Buka • ${state.storeStatus.scheduleLabel}`;
      if (holidayCard) holidayCard.style.display = "none";
    } else {
      pillEl.classList.add("is-closed-hour");
      textEl.textContent = `Jam Buka: ${state.storeStatus.scheduleLabel}`;
      if (holidayCard) holidayCard.style.display = "none";
    }
  }

  // ==========================================================================
  // PAPAN LIVE: PESANAN ONLINE & AUTO-HAPUS TRANSAKSI KEMARIN DI DASBOR DEPAN
  // ==========================================================================
  function getTodayWibYmd() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
    } catch (_) {
      const d = new Date();
      return (
        d.getFullYear() +
        "-" +
        String(d.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(d.getDate()).padStart(2, "0")
      );
    }
  }

  function isOrderStrictlyToday(ord, todayYmd) {
    if (!ord) return false;
    if (ord.tanggal && String(ord.tanggal).slice(0, 10) !== todayYmd) return false;
    // Pengaman ekstra bila server lama masih mengirim order jam malam kemarin saat lewat tengah malam (00:00 - 02:00)
    if (!ord.tanggal && ord.jam) {
      const ordHour = parseInt(String(ord.jam).slice(0, 2), 10);
      const nowHour = new Date().getHours();
      if (!isNaN(ordHour) && nowHour < 4 && ordHour >= 15) return false;
    }
    return true;
  }

  function sanitizeTodayOnlyQueue(rawQ) {
    const todayYmd = getTodayWibYmd();
    const lastFrontDate = localStorage.getItem("bonekopi_front_date_v1") || "";
    if (lastFrontDate !== todayYmd) {
      localStorage.setItem("bonekopi_front_date_v1", todayYmd);
    }
    const q = rawQ || {};
    if (q.tanggalHariIni && q.tanggalHariIni !== todayYmd) {
      return {
        tanggalHariIni: todayYmd,
        sedangDikerjakan: [],
        siapDisajikan: [],
        menunggu: [],
        ordersToday: [],
        totalOnlineToday: 0
      };
    }
    const ordersToday = (Array.isArray(q.ordersToday) ? q.ordersToday : []).filter((o) =>
      isOrderStrictlyToday(o, todayYmd)
    );
    const sedangDikerjakan = (Array.isArray(q.sedangDikerjakan) ? q.sedangDikerjakan : []).filter((o) =>
      isOrderStrictlyToday(o, todayYmd)
    );
    const siapDisajikan = (Array.isArray(q.siapDisajikan) ? q.siapDisajikan : []).filter((o) =>
      isOrderStrictlyToday(o, todayYmd)
    );
    const menunggu = (Array.isArray(q.menunggu) ? q.menunggu : []).filter((o) =>
      isOrderStrictlyToday(o, todayYmd)
    );
    return {
      tanggalHariIni: todayYmd,
      manualNowServing: q.manualNowServing || "",
      sedangDikerjakan,
      siapDisajikan,
      menunggu,
      ordersToday,
      totalOnlineToday: ordersToday.filter((o) => o.status !== "BATAL").length
    };
  }

  function renderLiveQueueBoard() {
    const cookEl = document.getElementById("liveCookingNumbers");
    const countEl = document.getElementById("liveOnlineCount");
    const feedEl = document.getElementById("liveOnlineFeed");
    if (!cookEl || !countEl || !feedEl) return;

    const q = sanitizeTodayOnlyQueue(state.liveQueue || {});
    state.liveQueue = q;
    const cookingList = q.sedangDikerjakan;
    const readyList = q.siapDisajikan;
    const ordersToday = q.ordersToday;
    const totalCount = Number(q.totalOnlineToday || ordersToday.length || 0);

    // 1. Nomor Pesanan yang Sedang Dikerjakan
    if (cookingList.length > 0) {
      cookEl.classList.remove("empty");
      cookEl.textContent = cookingList.map((o) => o.noNota).join(", ");
    } else if (readyList.length > 0) {
      cookEl.classList.remove("empty");
      cookEl.textContent = readyList[0].noNota + " (Siap!)";
    } else {
      cookEl.classList.add("empty");
      cookEl.textContent = "Menunggu pesanan";
    }

    // 2. Jumlah Pesanan Online Hari Ini
    countEl.textContent = `${totalCount} Pesanan`;

    // 3. Daftar Live Pesanan Online Hari Ini
    if (ordersToday.length === 0) {
      feedEl.innerHTML = `
        <div style="text-align:center; font-size:11.8px; color:var(--muted); padding:6px 4px;">
          ✨ Belum ada antrean pesanan online hari ini. Pesanan Anda akan langsung tampil di sini!
        </div>`;
      return;
    }

    const badgeLabels = {
      DIKERJAKAN: "👨‍🍳 Sedang Dikerjakan",
      SIAP: "🔔 Siap Disajikan",
      MENUNGGU: "⏳ Antrean Baru",
      SELESAI: "✅ Selesai"
    };

    feedEl.innerHTML = ordersToday
      .slice(0, 12)
      .map((ord) => {
        const st = ord.status || "MENUNGGU";
        const badgeTxt = badgeLabels[st] || "⏳ Antrean";
        return `
          <div class="online-feed-row">
            <div style="min-width:0; flex:1;">
              <div>
                <span class="feed-nota">${escapeHtml(ord.noNota)}</span>
                <span style="font-weight:700;"> • ${escapeHtml(ord.nama || "Pelanggan")}</span>
                <span style="color:var(--muted); font-size:11px;"> (${escapeHtml(ord.meja || "-")})</span>
              </div>
              ${
                ord.ringkasan
                  ? `<div style="font-size:11px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                       ${escapeHtml(ord.ringkasan)}
                     </div>`
                  : ""
              }
            </div>
            <span class="feed-badge st-${escapeAttr(st)}">${badgeTxt}</span>
          </div>
        `;
      })
      .join("");
  }

  async function pollLiveQueueOnly() {
    const scriptUrl = (CFG.googleScriptUrl || "").trim();
    if (!scriptUrl) return;
    const btn = document.getElementById("refreshQueueBtn");
    if (btn) btn.textContent = "⏳...";
    try {
      const sep = scriptUrl.includes("?") ? "&" : "?";
      const res = await fetch(`${scriptUrl}${sep}action=getQueue&t=${Date.now()}`);
      const data = await res.json();
      if (data && data.ok) {
        if (data.infoWarung && Object.keys(data.infoWarung).length > 0) {
          Object.assign(CFG, data.infoWarung);
          renderStoreStatusUI();
        }
        if (data.liveQueue) {
          state.liveQueue = data.liveQueue;
          renderLiveQueueBoard();
        }
      }
    } catch (e) {
    } finally {
      if (btn) btn.textContent = "🔄 Segarkan";
    }
  }

  function formatRupiah(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  function formatRbBadge(num) {
    const n = Number(num || 0);
    if (n >= 1000 && n % 1000 === 0) return (n / 1000) + "Rb";
    if (n >= 1000 && n % 500 === 0) return (n / 1000).toString().replace(".", ",") + "Rb";
    return formatRupiah(n);
  }

  function formatCategoryPriceRange(items) {
    if (!items || items.length === 0) return "-";
    const prices = items.map((i) => Number(i.harga || 0)).filter((p) => p > 0);
    if (prices.length === 0) return "-";
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? formatRbBadge(min) : `${formatRbBadge(min)} – ${formatRbBadge(max)}`;
  }

  function loadSavedReceipts() {
    try {
      const raw = localStorage.getItem("warung_riwayat_nota");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveReceiptToLocal(receipt) {
    state.receipts.unshift(receipt);
    if (state.receipts.length > 20) state.receipts = state.receipts.slice(0, 20);
    try {
      localStorage.setItem("warung_riwayat_nota", JSON.stringify(state.receipts));
      // Simpan juga ke buku besar lokal harian untuk Dasbor Laporan Admin bila mode offline/lokal
      const ledgerRaw = localStorage.getItem("bonekopi_ledger_v1");
      const ledger = ledgerRaw ? JSON.parse(ledgerRaw) : [];
      const todayYmd = getTodayWibYmd();
      const jamNow = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      const rincianStr = (receipt.items || [])
        .map((it) => `${it.qty}x ${it.namaLengkap || it.nama}${it.opsiRingkas ? " (" + it.opsiRingkas + ")" : ""}`)
        .join(" | ");
      ledger.unshift({
        noNota: receipt.noNota,
        tanggal: todayYmd,
        jam: jamNow,
        nama: receipt.namaPemesan || "Pelanggan",
        meja: receipt.mejaLabel || "-",
        rincianLengkap: rincianStr,
        catatan: receipt.catatanUmum || "",
        total: Number(receipt.totalHarga || 0),
        status: "MENUNGGU",
        statusAsli: "ANTRE / BELUM BAYAR"
      });
      localStorage.setItem("bonekopi_ledger_v1", JSON.stringify(ledger.slice(0, 800)));
    } catch (e) {}
  }

  let lastMenuSignature = JSON.stringify({
    nama: CFG.namaUtama,
    sub: CFG.subNama,
    kat: CFG.kategoriMenu
  });

  async function syncMenuFromGoogleSheet() {
    const scriptUrl = (CFG.googleScriptUrl || "").trim();
    if (!scriptUrl) return;
    try {
      const sep = scriptUrl.includes("?") ? "&" : "?";
      const res = await fetch(`${scriptUrl}${sep}action=getMenu&t=${Date.now()}`);
      const data = await res.json();
      if (data && data.ok) {
        if (data.infoWarung && Object.keys(data.infoWarung).length > 0) {
          Object.assign(CFG, data.infoWarung);
        }
        CFG.googleScriptUrl = scriptUrl;
        if (data.hasCustomMenu && Array.isArray(data.kategoriMenu)) {
          CFG.kategoriMenu = data.kategoriMenu;
        }
        if (data.liveQueue) {
          state.liveQueue = data.liveQueue;
        }
        try {
          localStorage.setItem(CUSTOM_CFG_KEY, JSON.stringify(CFG));
        } catch (e) {}

        const nextSignature = JSON.stringify({
          nama: CFG.namaUtama,
          sub: CFG.subNama,
          kat: CFG.kategoriMenu
        });
        initHeaderAndTable();
        renderStoreStatusUI();
        renderLiveQueueBoard();
        if (nextSignature !== lastMenuSignature) {
          lastMenuSignature = nextSignature;
          renderMenu();
          if (state.openedBubbleKatId) renderBloomModal(state.openedBubbleKatId);
        }
      }
    } catch (err) {}
  }

  function isDeliveryEnabled() {
    const val = CFG.aktifDelivery;
    if (val === false || String(val || "").toLowerCase() === "tidak") return false;
    return true;
  }

  function getCourierFee() {
    const val = CFG.ongkirKurir;
    if (val === undefined || val === null || String(val).trim() === "") return 5000;
    const raw = Number(val);
    return isNaN(raw) ? 5000 : Math.max(0, raw);
  }

  function getDeliveryMaxDistance() {
    return String(CFG.jarakMaksKurir || "Maksimal 1 KM").trim();
  }

  function renderDeliveryCardUI() {
    const cardEl = document.getElementById("deliveryPromoCard");
    const btnDeliv = document.getElementById("btnTypeDelivery");
    if (!cardEl) return;

    if (!isDeliveryEnabled()) {
      cardEl.style.display = "none";
      if (btnDeliv) btnDeliv.style.display = "none";
      if (state.orderType === "delivery") state.orderType = "dinein";
      return;
    }

    const fee = getCourierFee();
    const dist = getDeliveryMaxDistance();
    cardEl.style.display = "flex";
    if (btnDeliv) {
      btnDeliv.style.display = "block";
      btnDeliv.textContent = `🛵 Antar (+${formatRbBadge(fee)})`;
    }

    document.getElementById("deliveryCardTitle").textContent = `Layanan Pengantaran (${dist})`;
    document.getElementById("deliveryCardSub").textContent =
      `Pesan dari rumah/kos sekitar • Jasa Kurir ${formatRupiah(fee)}`;

    const badgeEl = document.getElementById("deliveryCardBadge");
    if (state.orderType === "delivery") {
      cardEl.classList.add("is-selected");
      badgeEl.textContent = "✓ Mode Antar Aktif";
    } else {
      cardEl.classList.remove("is-selected");
      badgeEl.textContent = `+${formatRbBadge(fee)} • Pilih`;
    }

    const boxHdr = document.getElementById("deliveryBoxHeader");
    const boxSub = document.getElementById("deliveryBoxSub");
    if (boxHdr) boxHdr.textContent = `🛵 Pengantaran Kurir (${dist}) — +${formatRupiah(fee)}`;
    if (boxSub) boxSub.textContent = CFG.infoBayarKurir || "Bisa bayar QRIS via WA Kasir atau Tunai ke kurir saat tiba.";
  }

  function renderBrandLogoUI() {
    const headerEl = document.getElementById("brandHeader");
    const logoWrap = document.getElementById("brandLogoWrap");
    const logoImg = document.getElementById("brandLogoImg");
    const lockupEl = document.getElementById("brandLockup");
    if (!headerEl || !logoWrap || !logoImg) return;

    const styleMode = String(CFG.gayaLogo || "emblem_bulat").trim();
    headerEl.classList.remove("logo-emblem_bulat", "logo-emblem_kotak", "logo-samping", "logo-banner_penuh");
    headerEl.classList.add("logo-" + styleMode);

    const configuredLogo = String(CFG.logoWarung || "").trim();
    const activeLogo = configuredLogo || state.resolvedLogoUrl || "";

    if (activeLogo) {
      state.resolvedLogoUrl = activeLogo;
      logoWrap.style.display = "inline-flex";
      if (logoImg.getAttribute("src") !== activeLogo) {
        logoImg.src = activeLogo;
      }
      logoImg.alt = (CFG.namaUtama || "Logo Warung") + (CFG.subJudul ? " " + CFG.subJudul : "");
      logoImg.onerror = () => {
        logoWrap.style.display = "none";
        headerEl.classList.remove("logo-banner_penuh");
        if (lockupEl) lockupEl.style.display = "";
        if (!configuredLogo) state.resolvedLogoUrl = "";
      };
    } else {
      logoWrap.style.display = "none";
      headerEl.classList.remove("logo-banner_penuh");
      // Deteksi otomatis file logo.jpg di folder utama GitHub bila pengguna mengunggah logo.jpg langsung
      if (!state.autoLogoChecked) {
        state.autoLogoChecked = true;
        const probe = new Image();
        probe.onload = () => {
          if (!String(CFG.logoWarung || "").trim() && probe.naturalWidth > 0) {
            state.resolvedLogoUrl = "logo.jpg";
            renderBrandLogoUI();
          }
        };
        probe.onerror = () => {};
        probe.src = "logo.jpg";
      }
    }
  }

  function initHeaderAndTable() {
    const parts = (CFG.namaUtama || "BONE KOPI").trim().split(/\s+/);
    if (parts.length >= 2) {
      document.getElementById("brandMain").textContent = parts[0];
      document.getElementById("brandBox").textContent = parts.slice(1).join(" ");
    } else {
      document.getElementById("brandMain").textContent = CFG.namaUtama;
      document.getElementById("brandBox").textContent = "MENU";
    }
    document.getElementById("brandSub").textContent = CFG.subJudul || "";
    document.getElementById("brandSlogan").textContent = CFG.slogan || "";
    const sloganWrap = document.getElementById("brandSloganWrap");
    if (sloganWrap) sloganWrap.style.display = CFG.slogan ? "block" : "none";
    document.getElementById("cashierNoticeText").textContent = CFG.pesanBayarKasir || "";
    document.getElementById("warungSubInfo").textContent =
      `Buka ${CFG.teksJamBuka || "Senin – Sabtu • 17.30 – 12.00"} • ` + (CFG.metodeBayarInfo || "");
    document.title = `${CFG.namaUtama} - ${CFG.subJudul} | Menu Gelembung QR`;
    renderBrandLogoUI();

    const tableSelect = document.getElementById("customerTableSelect");
    let optsHtml = `<option value="">-- Pilih Nomor Meja --</option>`;
    const totalMeja = Number(CFG.jumlahMeja) || 12;
    for (let i = 1; i <= totalMeja; i++) {
      optsHtml += `<option value="Meja ${i}">Meja ${i}</option>`;
    }
    optsHtml += `<option value="Lesehan / Teras">Lesehan / Teras</option>`;
    tableSelect.innerHTML = optsHtml;

    const btnTakeaway = document.getElementById("btnTypeTakeaway");
    if (btnTakeaway) {
      btnTakeaway.style.display = CFG.izinkanBungkus === false ? "none" : "block";
    }

    const params = new URLSearchParams(window.location.search);
    const mejaParam = params.get("meja");
    if (mejaParam && !state.selectedTable) {
      const clean = mejaParam.trim();
      if (/^antar|delivery|kurir$/i.test(clean) && isDeliveryEnabled()) {
        state.orderType = "delivery";
        state.selectedTable = "Pesan Antar (Kurir)";
      } else if (/^bungkus|takeaway$/i.test(clean) && CFG.izinkanBungkus) {
        state.orderType = "takeaway";
        state.selectedTable = "Bungkus / Bawa Pulang";
      } else {
        state.orderType = "dinein";
        const normalized = /^\d+$/.test(clean) ? `Meja ${clean}` : clean;
        const exists = Array.from(tableSelect.options).some((o) => o.value.toLowerCase() === normalized.toLowerCase());
        if (!exists) {
          const opt = document.createElement("option");
          opt.value = normalized;
          opt.textContent = normalized;
          tableSelect.appendChild(opt);
        }
        tableSelect.value = normalized;
        state.selectedTable = normalized;
      }
    } else if (state.selectedTable && state.orderType === "dinein") {
      tableSelect.value = state.selectedTable;
    }

    renderDeliveryCardUI();
    updateTopTableIndicator();
    document.getElementById("customerNameInput").value = state.customerName;
    const phoneInp = document.getElementById("customerPhoneInput");
    if (phoneInp) phoneInp.value = state.customerPhone;
    const addrInp = document.getElementById("deliveryAddressInput");
    if (addrInp) addrInp.value = state.deliveryAddress;
  }

  function updateTopTableIndicator() {
    const labelEl = document.getElementById("topTableLabel");
    if (state.orderType === "delivery") {
      labelEl.textContent = `🛵 Pesan Antar (+${formatRbBadge(getCourierFee())})`;
    } else if (state.orderType === "takeaway") {
      labelEl.textContent = "🛍️ Bungkus / Bawa Pulang";
    } else if (state.selectedTable && !state.selectedTable.includes("Pesan Antar") && !state.selectedTable.includes("Bungkus")) {
      labelEl.textContent = state.selectedTable;
    } else {
      labelEl.textContent = "Pilih Meja / Antar";
    }
    renderDeliveryCardUI();
  }

  function getItemQtyInCart(itemId) {
    return state.cart
      .filter((c) => c.itemId === itemId)
      .reduce((acc, c) => acc + c.qty, 0);
  }

  function getCategoryQtyInCart(kat) {
    const ids = new Set((kat.items || []).map((i) => i.id));
    return state.cart
      .filter((c) => ids.has(c.itemId))
      .reduce((acc, c) => acc + c.qty, 0);
  }

  // ==========================================================================
  // RENDER MENU: MODE GELEMBUNG ESTETIK BERGAMBAR vs MODE DAFTAR
  // ==========================================================================
  function renderMenu() {
    const hintEl = document.getElementById("bubbleHintText");
    const q = state.searchQuery.trim().toLowerCase();

    if (state.viewMode === "bubble" && !q) {
      hintEl.style.display = "flex";
      renderBubbleStage();
    } else if (state.viewMode === "bubble" && q) {
      hintEl.style.display = "none";
      renderSearchSubBubbles(q);
    } else {
      hintEl.style.display = "none";
      renderClassicList(q);
    }
  }

  function renderBubbleStage() {
    const container = document.getElementById("menuContainer");
    const cats = (CFG.kategoriMenu || []).filter((k) => (k.items || []).length > 0);

    if (cats.length === 0) {
      container.innerHTML = `<div style="text-align:center;padding:28px;color:var(--muted);">Belum ada menu tersedia.</div>`;
      return;
    }

    const isOddTotal = cats.length % 2 === 1;

    const bubblesHtml = cats
      .map((kat, idx) => {
        const catPhoto = resolveAestheticPhoto(kat.fotoKategori, kat.nama, kat.ikon);
        const illustSvg = ILLUSTRATIONS[kat.ikon] || ILLUSTRATIONS.tubruk;
        const previewNames = (kat.items || []).map((i) => i.nama).join(" • ");
        const priceRange = formatCategoryPriceRange(kat.items);
        const catQty = getCategoryQtyInCart(kat);
        const isLastLone = isOddTotal && idx === cats.length - 1;

        return `
          <div class="bubble-wrap ${isLastLone ? "center-lone" : ""}">
            <div class="category-bubble ${catQty > 0 ? "is-active" : ""}" data-open-bubble="${escapeAttr(kat.id)}" role="button" tabindex="0">
              ${catQty > 0 ? `<span class="bubble-qty-badge">✓ ${catQty}</span>` : ""}
              <div class="bubble-icon-orb ${catPhoto ? "has-photo" : ""}">
                ${
                  catPhoto
                    ? `<img src="${escapeAttr(catPhoto)}" alt="${escapeAttr(kat.nama)}" class="bubble-photo-img" loading="lazy" />`
                    : illustSvg
                }
              </div>
              <div class="bubble-cat-title">${escapeHtml(kat.nama)}</div>
              <div class="bubble-mini-preview">${escapeHtml(previewNames)}</div>
              <span class="bubble-price-tag">${escapeHtml(priceRange)}</span>
            </div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `<div class="bubble-stage ${cats.length >= 7 ? "many-cats" : ""}">${bubblesHtml}</div>`;

    container.querySelectorAll("[data-open-bubble]").forEach((el) => {
      el.addEventListener("click", () => {
        openBloomModal(el.dataset.openBubble);
      });
    });
  }

  function renderSearchSubBubbles(q) {
    const container = document.getElementById("menuContainer");
    const matches = [];
    (CFG.kategoriMenu || []).forEach((kat) => {
      (kat.items || []).forEach((item) => {
        if (
          item.nama.toLowerCase().includes(q) ||
          (item.namaLengkap && item.namaLengkap.toLowerCase().includes(q)) ||
          kat.nama.toLowerCase().includes(q)
        ) {
          matches.push({ kat, item });
        }
      });
    });

    if (matches.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:28px 16px; color:var(--muted);">
          <div style="font-size:32px; margin-bottom:6px;">🫧</div>
          <strong>Menu tidak ditemukan</strong>
          <div style="font-size:13px;">Coba kata kunci lain.</div>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div style="text-align:center; font-size:12px; color:var(--muted); margin-bottom:10px;">
        Hasil pencarian <strong>"${escapeHtml(state.searchQuery)}"</strong> (${matches.length} menu):
      </div>
      <div class="sub-bubbles-cluster">
        ${matches.map(({ kat, item }) => renderSubChoiceBubbleHtml(kat, item, true)).join("")}
      </div>
    `;

    bindSubBubbleClicks(container);
  }

  function openBloomModal(katId) {
    state.openedBubbleKatId = katId;
    renderBloomModal(katId);
    document.getElementById("bubbleBloomModal").classList.remove("hidden");
  }

  function closeBloomModal() {
    state.openedBubbleKatId = null;
    document.getElementById("bubbleBloomModal").classList.add("hidden");
  }

  function renderBloomModal(katId) {
    const kat = (CFG.kategoriMenu || []).find((k) => k.id === katId);
    if (!kat) return;

    const headerEl = document.getElementById("bloomHeader");
    const clusterEl = document.getElementById("bloomSubCluster");
    const catPhoto = resolveAestheticPhoto(kat.fotoKategori, kat.nama, kat.ikon);
    const illustSvg = ILLUSTRATIONS[kat.ikon] || ILLUSTRATIONS.tubruk;

    headerEl.innerHTML = `
      <div class="bloom-illust">
        ${catPhoto ? `<img src="${escapeAttr(catPhoto)}" alt="${escapeAttr(kat.nama)}" />` : illustSvg}
      </div>
      <div class="bloom-title-wrap">
        <h3 class="bloom-title">${escapeHtml(kat.nama)}</h3>
        ${kat.keterangan ? `<div class="bloom-sub">${escapeHtml(kat.keterangan)}</div>` : ""}
        ${kat.badgeInfo ? `<span class="bloom-note-pill">${escapeHtml(kat.badgeInfo)}</span>` : ""}
      </div>
      <button type="button" class="close-btn" id="bloomCloseX">×</button>
    `;

    clusterEl.innerHTML = (kat.items || [])
      .map((item) => renderSubChoiceBubbleHtml(kat, item, false))
      .join("");

    headerEl.querySelector("#bloomCloseX").addEventListener("click", closeBloomModal);
    bindSubBubbleClicks(clusterEl);
  }

  function renderSubChoiceBubbleHtml(kat, item, showCategoryPrefix) {
    const qty = getItemQtyInCart(item.id);
    const isAvailable = item.tersedia !== false;
    const displayTitle = showCategoryPrefix ? `${kat.nama} ${item.nama}` : item.nama;
    const itemPhoto = resolveAestheticPhoto(item.foto, item.namaLengkap || `${kat.nama} ${item.nama}`, kat.ikon);

    return `
      <div class="sub-choice-bubble ${qty > 0 ? "in-cart" : ""} ${!isAvailable ? "sold-out" : ""}"
           ${isAvailable ? `data-pick-item="${escapeAttr(kat.id)}::${escapeAttr(item.id)}"` : ""}>
        ${qty > 0 ? `<span class="sub-qty-orb">✓ ${qty}</span>` : ""}
        ${
          itemPhoto
            ? `<img src="${escapeAttr(itemPhoto)}" alt="${escapeAttr(item.nama)}" class="sub-bubble-photo" loading="lazy" />`
            : `<div class="sub-bubble-bean">${BEAN_SVG}</div>`
        }
        <div class="sub-bubble-name">${escapeHtml(displayTitle)}</div>
        <span class="sub-bubble-price">${formatRbBadge(item.harga)}</span>
        <div class="sub-bubble-action-hint">${isAvailable ? (qty > 0 ? "+ Tambah lagi" : "Sentuh pesan") : "Stok Habis"}</div>
      </div>
    `;
  }

  function bindSubBubbleClicks(rootEl) {
    rootEl.querySelectorAll("[data-pick-item]").forEach((orb) => {
      orb.addEventListener("click", () => {
        const [katId, itemId] = orb.dataset.pickItem.split("::");
        openItemOptionModal(katId, itemId);
      });
    });
  }

  function renderClassicList(q) {
    const container = document.getElementById("menuContainer");
    let html = "";

    (CFG.kategoriMenu || []).forEach((kat) => {
      const filteredItems = (kat.items || []).filter((item) => {
        if (!q) return true;
        return (
          item.nama.toLowerCase().includes(q) ||
          (item.namaLengkap && item.namaLengkap.toLowerCase().includes(q)) ||
          kat.nama.toLowerCase().includes(q)
        );
      });
      if (filteredItems.length === 0) return;

      const catPhoto = resolveAestheticPhoto(kat.fotoKategori, kat.nama, kat.ikon);
      const illustSvg = ILLUSTRATIONS[kat.ikon] || ILLUSTRATIONS.tubruk;
      html += `
        <section class="menu-section">
          <div class="section-top">
            <div class="section-illust" style="overflow:hidden; padding:${catPhoto ? "0" : "6px"};">
              ${catPhoto ? `<img src="${escapeAttr(catPhoto)}" alt="${escapeAttr(kat.nama)}" style="width:100%;height:100%;object-fit:cover;" />` : illustSvg}
            </div>
            <div class="section-body">
              <div>
                <span class="section-title-bar">${escapeHtml(kat.nama)}</span>
                ${kat.badgeInfo ? `<span class="section-badge-note">${escapeHtml(kat.badgeInfo)}</span>` : ""}
              </div>
              ${kat.keterangan ? `<p class="section-desc">${escapeHtml(kat.keterangan)}</p>` : ""}
            </div>
          </div>
          <div class="menu-items-list">
            ${filteredItems
              .map((item) => {
                const qtyInCart = getItemQtyInCart(item.id);
                const isAvailable = item.tersedia !== false;
                const itemPhoto = resolveAestheticPhoto(item.foto, item.namaLengkap || `${kat.nama} ${item.nama}`, kat.ikon);
                return `
                  <div class="menu-item-row ${!isAvailable ? "sold-out" : ""}">
                    ${itemPhoto ? `<img src="${escapeAttr(itemPhoto)}" alt="${escapeAttr(item.nama)}" class="item-photo-thumb" />` : BEAN_SVG}
                    <div class="item-name-wrap">
                      <span class="item-name">${escapeHtml(item.nama)}</span>
                      <span class="item-dots"></span>
                    </div>
                    <span class="price-pill">${formatRbBadge(item.harga)}</span>
                    ${
                      isAvailable
                        ? `<button type="button" class="add-btn ${qtyInCart > 0 ? "has-qty" : ""}" data-pick-item="${escapeAttr(kat.id)}::${escapeAttr(item.id)}">
                             ${qtyInCart > 0 ? `✓ (${qtyInCart}) +` : `+ Pesan`}
                           </button>`
                        : `<span class="sold-badge">Habis</span>`
                    }
                  </div>`;
              })
              .join("")}
          </div>
        </section>`;
    });

    container.innerHTML = html
      ? `<div class="menu-list-grid">${html}</div>`
      : `<div style="text-align:center;padding:28px;color:var(--muted);">Menu tidak ditemukan.</div>`;
    bindSubBubbleClicks(container);
  }

  function openItemOptionModal(katId, itemId) {
    // Jika hari ini libur, tampilkan pemberitahuan sopan
    renderStoreStatusUI();
    if (state.storeStatus.isHoliday) {
      alert(state.storeStatus.message + "\n\nJadwal buka kami: " + state.storeStatus.scheduleLabel);
      return;
    }

    const kat = (CFG.kategoriMenu || []).find((k) => k.id === katId);
    if (!kat) return;
    const item = (kat.items || []).find((i) => i.id === itemId);
    if (!item) return;

    const titleEl = document.getElementById("itemModalTitle");
    const bodyEl = document.getElementById("itemModalBody");
    const itemPhoto = resolveAestheticPhoto(item.foto, item.namaLengkap || `${kat.nama} ${item.nama}`, kat.ikon);

    titleEl.textContent = item.namaLengkap || `${kat.nama} - ${item.nama}`;

    const hasAddon = Array.isArray(item.opsiTambahan) && item.opsiTambahan.length > 0;
    const hasSuhu = Array.isArray(item.pilihanSuhu) && item.pilihanSuhu.length > 0;
    const hasGula = Array.isArray(item.pilihanGula) && item.pilihanGula.length > 0;

    let selectedAddonIdx = 0;
    let selectedSuhu = hasSuhu ? item.pilihanSuhu[0] : "";
    let selectedGula = hasGula ? item.pilihanGula[0] : "";
    let qty = 1;

    function computeUnitPrice() {
      const addonExtra = hasAddon ? Number(item.opsiTambahan[selectedAddonIdx].tambahHarga || 0) : 0;
      return Number(item.harga) + addonExtra;
    }

    function renderModalInner() {
      const unitPrice = computeUnitPrice();
      bodyEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
          <div style="display:flex; align-items:center; gap:10px;">
            ${
              itemPhoto
                ? `<img src="${escapeAttr(itemPhoto)}" alt="${escapeAttr(item.nama)}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid var(--navy);" />`
                : ""
            }
            <span style="font-size:13px; color:var(--muted);">Harga satuan</span>
          </div>
          <strong style="font-size:18px; color:var(--navy);">${formatRupiah(unitPrice)}</strong>
        </div>

        ${
          hasAddon
            ? `<div class="opt-group">
                 <span class="opt-group-label">Pilihan Racikan / Tambahan</span>
                 <div class="opt-pills">
                   ${item.opsiTambahan
                     .map(
                       (op, idx) => `
                         <button type="button" class="opt-pill ${idx === selectedAddonIdx ? "selected" : ""}" data-addon-idx="${idx}">
                           ${escapeHtml(op.label)} ${op.tambahHarga > 0 ? `(+${formatRbBadge(op.tambahHarga)})` : ""}
                         </button>`
                     )
                     .join("")}
                 </div>
               </div>`
            : ""
        }

        ${
          hasSuhu
            ? `<div class="opt-group">
                 <span class="opt-group-label">Penyajian</span>
                 <div class="opt-pills">
                   ${item.pilihanSuhu
                     .map(
                       (s) => `
                         <button type="button" class="opt-pill ${s === selectedSuhu ? "selected" : ""}" data-suhu="${escapeAttr(s)}">
                           ${escapeHtml(s)}
                         </button>`
                     )
                     .join("")}
                 </div>
               </div>`
            : ""
        }

        ${
          hasGula
            ? `<div class="opt-group">
                 <span class="opt-group-label">Selera Gula / Rasa</span>
                 <div class="opt-pills">
                   ${item.pilihanGula
                     .map(
                       (g) => `
                         <button type="button" class="opt-pill ${g === selectedGula ? "selected" : ""}" data-gula="${escapeAttr(g)}">
                           ${escapeHtml(g)}
                         </button>`
                     )
                     .join("")}
                 </div>
               </div>`
            : ""
        }

        <div class="form-field">
          <label for="itemCustomNote">Catatan khusus menu ini (opsional)</label>
          <input type="text" id="itemCustomNote" placeholder="Contoh: Gelas besar / es sedikit..." maxlength="60" />
        </div>

        <div class="qty-row">
          <span style="font-weight:800; color:var(--navy);">Jumlah Porsi / Gelas</span>
          <div class="qty-controls">
            <button type="button" class="qty-btn" id="decQtyBtn">−</button>
            <span class="qty-val" id="qtyValText">${qty}</span>
            <button type="button" class="qty-btn" id="incQtyBtn">+</button>
          </div>
        </div>

        <button type="button" class="primary-btn" id="confirmAddCartBtn">
          <span>🫧 Masukkan ke Pesanan — ${formatRupiah(unitPrice * qty)}</span>
        </button>
      `;

      bodyEl.querySelectorAll("[data-addon-idx]").forEach((b) => {
        b.addEventListener("click", () => {
          selectedAddonIdx = Number(b.dataset.addonIdx);
          renderModalInner();
        });
      });

      bodyEl.querySelectorAll("[data-suhu]").forEach((b) => {
        b.addEventListener("click", () => {
          selectedSuhu = b.dataset.suhu;
          renderModalInner();
        });
      });

      bodyEl.querySelectorAll("[data-gula]").forEach((b) => {
        b.addEventListener("click", () => {
          selectedGula = b.dataset.gula;
          renderModalInner();
        });
      });

      bodyEl.querySelector("#decQtyBtn").addEventListener("click", () => {
        if (qty > 1) {
          qty--;
          updateQtyDisplay();
        }
      });
      bodyEl.querySelector("#incQtyBtn").addEventListener("click", () => {
        qty++;
        updateQtyDisplay();
      });

      function updateQtyDisplay() {
        bodyEl.querySelector("#qtyValText").textContent = qty;
        bodyEl.querySelector("#confirmAddCartBtn").innerHTML =
          `<span>🫧 Masukkan ke Pesanan — ${formatRupiah(computeUnitPrice() * qty)}</span>`;
      }

      bodyEl.querySelector("#confirmAddCartBtn").addEventListener("click", () => {
        const customNote = bodyEl.querySelector("#itemCustomNote").value.trim();
        const optParts = [];
        if (hasAddon) optParts.push(item.opsiTambahan[selectedAddonIdx].label);
        if (selectedSuhu) optParts.push(selectedSuhu);
        if (selectedGula) optParts.push(selectedGula);
        if (customNote) optParts.push(`"${customNote}"`);

        const detailOpsi = optParts.join(", ");
        const unit = computeUnitPrice();
        const namaLengkap = item.namaLengkap || `${kat.nama} ${item.nama}`;
        const key = `${item.id}|${detailOpsi}|${unit}`;

        const existing = state.cart.find((c) => c.key === key);
        if (existing) {
          existing.qty += qty;
        } else {
          state.cart.push({
            key,
            itemId: item.id,
            namaLengkap,
            hargaSatuan: unit,
            qty,
            detailOpsi
          });
        }

        closeModal("itemModal");
        updateCartBar();
        renderMenu();
        if (state.openedBubbleKatId) {
          renderBloomModal(state.openedBubbleKatId);
        }
      });
    }

    renderModalInner();
    openModal("itemModal");
  }

  function getCartTotals() {
    let totalQty = 0;
    let subtotalMenu = 0;
    for (const c of state.cart) {
      totalQty += c.qty;
      subtotalMenu += c.qty * c.hargaSatuan;
    }
    const courierFee = totalQty > 0 && state.orderType === "delivery" && isDeliveryEnabled() ? getCourierFee() : 0;
    const totalHarga = subtotalMenu + courierFee;
    return { totalQty, subtotalMenu, courierFee, totalHarga };
  }

  function updateCartBar() {
    const bar = document.getElementById("floatingCart");
    const { totalQty, courierFee, totalHarga } = getCartTotals();
    if (totalQty === 0) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    document.getElementById("cartCountBadge").textContent = totalQty;
    document.getElementById("cartTotalText").textContent =
      formatRupiah(totalHarga) + (courierFee > 0 ? " (Termasuk Kurir)" : "");
  }

  function openCheckoutModal() {
    if (state.cart.length === 0) return;
    renderStoreStatusUI();
    if (state.storeStatus.isHoliday) {
      alert(state.storeStatus.message);
      return;
    }
    closeBloomModal();
    syncOrderTypeUI();
    renderCheckoutCart();
    document.getElementById("checkoutErrorMsg").style.display = "none";
    openModal("checkoutModal");
  }

  function syncOrderTypeUI() {
    document.querySelectorAll("#orderTypeSwitch .type-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === state.orderType);
    });
    const tableWrap = document.getElementById("tableFieldWrap");
    const delivWrap = document.getElementById("deliveryFieldsWrap");
    tableWrap.style.display = state.orderType === "dinein" ? "block" : "none";
    if (delivWrap) {
      delivWrap.style.display = state.orderType === "delivery" ? "block" : "none";
    }
    if (state.orderType === "dinein" && state.selectedTable && state.selectedTable.startsWith("Meja")) {
      document.getElementById("customerTableSelect").value = state.selectedTable;
    }
    updateCartBar();
    if (state.cart.length > 0) {
      const { courierFee, totalHarga } = getCartTotals();
      const cRow = document.getElementById("checkoutCourierRow");
      if (cRow) {
        if (courierFee > 0) {
          cRow.style.display = "flex";
          document.getElementById("checkoutCourierLabel").textContent = `🛵 Jasa Kurir (${getDeliveryMaxDistance()})`;
          document.getElementById("checkoutCourierAmount").textContent = `+${formatRupiah(courierFee)}`;
        } else {
          cRow.style.display = "none";
        }
      }
      document.getElementById("checkoutTotalAmount").textContent = formatRupiah(totalHarga);
    }
  }

  function renderCheckoutCart() {
    const listEl = document.getElementById("checkoutCartList");
    const { courierFee, totalHarga } = getCartTotals();

    if (state.cart.length === 0) {
      closeModal("checkoutModal");
      updateCartBar();
      renderMenu();
      return;
    }

    listEl.innerHTML = state.cart
      .map(
        (c, idx) => `
          <div class="cart-item">
            <div style="min-width:0; flex:1;">
              <div class="cart-item-title">${escapeHtml(c.namaLengkap)}</div>
              ${c.detailOpsi ? `<div class="cart-item-meta">${escapeHtml(c.detailOpsi)}</div>` : ""}
              <div style="font-size:13px; font-weight:700; color:var(--navy); margin-top:2px;">
                ${formatRupiah(c.hargaSatuan * c.qty)}
              </div>
            </div>
            <div class="cart-item-right">
              <button type="button" class="mini-qty-btn" data-cart-dec="${idx}">−</button>
              <strong style="min-width:18px; text-align:center;">${c.qty}</strong>
              <button type="button" class="mini-qty-btn" data-cart-inc="${idx}">+</button>
            </div>
          </div>`
      )
      .join("");

    const cRow = document.getElementById("checkoutCourierRow");
    if (cRow) {
      if (courierFee > 0) {
        cRow.style.display = "flex";
        document.getElementById("checkoutCourierLabel").textContent = `🛵 Jasa Kurir (${getDeliveryMaxDistance()})`;
        document.getElementById("checkoutCourierAmount").textContent = `+${formatRupiah(courierFee)}`;
      } else {
        cRow.style.display = "none";
      }
    }
    document.getElementById("checkoutTotalAmount").textContent = formatRupiah(totalHarga);

    listEl.querySelectorAll("[data-cart-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.cartDec);
        state.cart[idx].qty--;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        updateCartBar();
        renderMenu();
        renderCheckoutCart();
      });
    });

    listEl.querySelectorAll("[data-cart-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.cartInc);
        state.cart[idx].qty++;
        updateCartBar();
        renderMenu();
        renderCheckoutCart();
      });
    });
  }

  async function generateSequentialOrderNumber(payload) {
    const prefix = CFG.awalanNota || "";
    const scriptUrl = (CFG.googleScriptUrl || "").trim();

    if (scriptUrl) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 9500);
        const res = await fetch(scriptUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(Object.assign({ action: "createOrder" }, payload)),
          signal: controller.signal
        });
        clearTimeout(timer);
        const data = await res.json();
        if (data && data.ok && data.noNota) {
          if (data.liveQueue) {
            state.liveQueue = data.liveQueue;
            renderLiveQueueBoard();
          }
          return { noNota: data.noNota, source: "gsheet" };
        }
      } catch (err) {
        const now = new Date();
        const hhmm =
          String(now.getHours()).padStart(2, "0") +
          String(now.getMinutes()).padStart(2, "0") +
          String(now.getSeconds()).padStart(2, "0");
        return { noNota: `#${prefix}${hhmm}`, source: "fallback-offline" };
      }
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const savedDate = localStorage.getItem("warung_counter_date");
    let seq = Number(localStorage.getItem("warung_counter_seq") || "0");
    if (savedDate !== todayKey) {
      seq = 1;
      localStorage.setItem("warung_counter_date", todayKey);
    } else {
      seq += 1;
    }
    localStorage.setItem("warung_counter_seq", String(seq));
    return {
      noNota: `#${prefix}${String(seq).padStart(3, "0")}`,
      source: "local-demo"
    };
  }

  function buildWhatsAppMessage(receipt) {
    const lines = [];
    lines.push(`*PESANAN BARU - ${CFG.namaUtama}${CFG.subJudul ? ` (${CFG.subJudul})` : ""}*`);
    lines.push(`==============================`);
    lines.push(`🧾 *No. Nota : ${receipt.noNota}*`);
    lines.push(`👤 *Pemesan :* ${receipt.nama}`);
    lines.push(`📍 *Tipe :* ${receipt.mejaLabel}`);
    if (receipt.isDelivery) {
      lines.push(`📞 *WA Penerima :* ${receipt.customerPhone || "-"}`);
      lines.push(`🏠 *Alamat Antar :* ${receipt.deliveryAddress || "-"}`);
      if (receipt.gpsMapsUrl) lines.push(`🗺️ *Titik Maps :* ${receipt.gpsMapsUrl}`);
    }
    lines.push(`🕒 *Waktu :* ${receipt.waktuTampil}`);
    lines.push(`------------------------------`);
    lines.push(`*RINCIAN PESANAN:*`);

    receipt.items.forEach((it, i) => {
      lines.push(`${i + 1}. *${it.qty}x ${it.namaLengkap}* — ${formatRupiah(it.qty * it.hargaSatuan)}`);
      if (it.detailOpsi) lines.push(`   • _${it.detailOpsi}_`);
    });
    if (receipt.courierFee > 0) {
      lines.push(`🛵 *Jasa Kurir (${getDeliveryMaxDistance()})* — ${formatRupiah(receipt.courierFee)}`);
    }

    lines.push(`------------------------------`);
    lines.push(`💰 *TOTAL BAYAR : ${formatRupiah(receipt.totalHarga)}*`);
    if (receipt.catatanUmum) lines.push(`📝 *Catatan :* ${receipt.catatanUmum}`);
    lines.push(`==============================`);
    return lines.join("\n");
  }

  function buildWhatsAppUrl(messageText) {
    const cleanPhone = String(CFG.waKasir || "").replace(/\D/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
  }

  async function handleOrderSubmit() {
    const errEl = document.getElementById("checkoutErrorMsg");
    errEl.style.display = "none";

    renderStoreStatusUI();
    if (state.storeStatus.isHoliday) {
      errEl.textContent = "⚠️ " + state.storeStatus.message;
      errEl.style.display = "block";
      return;
    }

    const nama = document.getElementById("customerNameInput").value.trim();
    const tableSelectVal = document.getElementById("customerTableSelect").value;
    const customerPhone = (document.getElementById("customerPhoneInput")?.value || "").trim();
    const deliveryAddress = (document.getElementById("deliveryAddressInput")?.value || "").trim();
    const catatanUmum = document.getElementById("orderNoteInput").value.trim();

    if (state.orderType === "dinein" && !tableSelectVal) {
      errEl.textContent = "⚠️ Silakan pilih Nomor Meja terlebih dahulu.";
      errEl.style.display = "block";
      return;
    }
    if (state.orderType === "delivery") {
      if (!customerPhone) {
        errEl.textContent = "⚠️ Silakan isi Nomor WhatsApp Penerima agar kurir mudah menghubungi.";
        errEl.style.display = "block";
        document.getElementById("customerPhoneInput").focus();
        return;
      }
      if (!deliveryAddress) {
        errEl.textContent = `⚠️ Silakan isi Alamat Lengkap & Patokan (${getDeliveryMaxDistance()}).`;
        errEl.style.display = "block";
        document.getElementById("deliveryAddressInput").focus();
        return;
      }
    }
    if (!nama) {
      errEl.textContent = "⚠️ Silakan isi Nama Pemesan agar mudah dipanggil kasir/kurir.";
      errEl.style.display = "block";
      document.getElementById("customerNameInput").focus();
      return;
    }

    state.customerName = nama;
    localStorage.setItem("warung_nama_pelanggan", nama);
    if (state.orderType === "delivery") {
      state.customerPhone = customerPhone;
      state.deliveryAddress = deliveryAddress;
      localStorage.setItem("warung_hp_pelanggan", customerPhone);
      localStorage.setItem("warung_alamat_antar", deliveryAddress);
      state.selectedTable = "Pesan Antar (Kurir)";
    } else if (state.orderType === "takeaway") {
      state.selectedTable = "Bungkus / Bawa Pulang";
    } else {
      state.selectedTable = tableSelectVal;
    }
    updateTopTableIndicator();

    const submitBtn = document.getElementById("submitOrderBtn");
    const originalBtnHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>⏳ Mengambil Nomor Nota Urut...</span>`;

    const now = new Date();
    const waktuTampil =
      now.toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" }) +
      " " +
      now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

    const { courierFee, totalHarga } = getCartTotals();
    const isDelivery = state.orderType === "delivery";
    const mejaLabel = isDelivery
      ? `🛵 Pesan Antar (${getDeliveryMaxDistance()})`
      : state.orderType === "takeaway"
        ? "Bungkus / Bawa Pulang"
        : `${tableSelectVal} (Makan/Minum di Sini)`;

    const mejaSheetDetail = isDelivery
      ? `🛵 ANTAR - ${deliveryAddress} (WA: ${customerPhone})`
      : mejaLabel;

    const shortSummary = state.cart.map((c) => `${c.qty}x ${c.namaLengkap}`).join(", ");
    const rincianList = state.cart.map(
      (c) => `${c.qty}x ${c.namaLengkap}${c.detailOpsi ? ` (${c.detailOpsi})` : ""}`
    );
    if (courierFee > 0) {
      rincianList.push(`1x Jasa Kurir (${getDeliveryMaxDistance()}) +${formatRupiah(courierFee)}`);
    }

    const combinedNote = [
      catatanUmum,
      isDelivery && state.gpsMapsUrl ? `Maps: ${state.gpsMapsUrl}` : ""
    ]
      .filter(Boolean)
      .join(" | ");

    const payload = {
      awalanNota: CFG.awalanNota || "",
      nama,
      meja: mejaSheetDetail,
      rincianTeks: rincianList.join(" | "),
      catatan: combinedNote,
      total: totalHarga,
      items: state.cart
    };

    const result = await generateSequentialOrderNumber(payload);

    if (!state.liveQueue.ordersToday.some((o) => o.noNota === result.noNota)) {
      state.liveQueue.ordersToday.unshift({
        noNota: result.noNota,
        nama,
        meja: isDelivery ? "🛵 Pesan Antar" : state.orderType === "takeaway" ? "Bungkus" : tableSelectVal,
        ringkasan: shortSummary,
        status: "MENUNGGU"
      });
      state.liveQueue.totalOnlineToday = (state.liveQueue.totalOnlineToday || 0) + 1;
      renderLiveQueueBoard();
    }

    const receipt = {
      id: Date.now(),
      noNota: result.noNota,
      source: result.source,
      nama,
      mejaLabel,
      isDelivery,
      courierFee,
      customerPhone: isDelivery ? customerPhone : "",
      deliveryAddress: isDelivery ? deliveryAddress : "",
      gpsMapsUrl: isDelivery ? state.gpsMapsUrl : "",
      waktuTampil,
      catatanUmum,
      totalHarga,
      items: JSON.parse(JSON.stringify(state.cart))
    };
    receipt.waMessage = buildWhatsAppMessage(receipt);

    saveReceiptToLocal(receipt);

    state.cart = [];
    document.getElementById("orderNoteInput").value = "";
    updateCartBar();
    renderMenu();

    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHtml;
    closeModal("checkoutModal");

    showReceiptModal(receipt);
    setTimeout(pollLiveQueueOnly, 1500);
  }

  // ==========================================================================
  // GENERATOR GAMBAR STRUK RESMI (.JPG) DENGAN HTML5 CANVAS MURNI (TAJAM & CEPAT)
  // ==========================================================================
  function wrapCanvasLines(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    if (words.length === 0) return [""];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = current + " " + words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  async function generateReceiptJpg(receipt) {
    const W = 720;
    const PAD = 34;
    const CARD_X = PAD;
    const CARD_W = W - PAD * 2;
    const INNER_X = CARD_X + 34;
    const INNER_W = CARD_W - 68;

    const measureCanvas = document.createElement("canvas");
    const mctx = measureCanvas.getContext("2d");

    // Hitung tinggi setiap baris item agar struk panjang pun tidak pernah terpotong
    const allLinesToDraw = (receipt.items || []).slice();
    if (receipt.courierFee > 0) {
      allLinesToDraw.push({
        qty: 1,
        namaLengkap: "Jasa Kurir Pengantaran",
        hargaSatuan: receipt.courierFee,
        detailOpsi: getDeliveryMaxDistance()
      });
    }

    const preparedItems = allLinesToDraw.map((it) => {
      mctx.font = "bold 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
      const titleLines = wrapCanvasLines(mctx, `${it.qty}x ${it.namaLengkap}`, INNER_W - 165);
      let optLines = [];
      if (it.detailOpsi) {
        mctx.font = "italic 18px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
        optLines = wrapCanvasLines(mctx, "• " + it.detailOpsi, INNER_W - 140);
      }
      const rowH = titleLines.length * 28 + optLines.length * 23 + 18;
      return {
        titleLines,
        optLines,
        subtotalStr: formatRupiah(it.qty * it.hargaSatuan),
        rowH
      };
    });

    let addrLines = [];
    if (receipt.isDelivery && receipt.deliveryAddress) {
      mctx.font = "bold 17px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
      addrLines = wrapCanvasLines(mctx, receipt.deliveryAddress, INNER_W - 165);
    }

    let noteLines = [];
    if (receipt.catatanUmum) {
      mctx.font = "bold 18px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
      noteLines = wrapCanvasLines(mctx, "Catatan: " + receipt.catatanUmum, INNER_W - 28);
    }

    const itemsTotalH = preparedItems.reduce((acc, p) => acc + p.rowH, 0);
    const noteBoxH = noteLines.length > 0 ? noteLines.length * 24 + 26 : 0;
    const extraDelivMetaH = receipt.isDelivery ? 32 + Math.max(1, addrLines.length) * 23 + 10 : 0;

    // Muat gambar logo warung (.JPG / .PNG) bila ada, dengan pengecekan aman CORS
    let loadedLogoImg = null;
    const logoSrcToTry = String(CFG.logoWarung || state.resolvedLogoUrl || "").trim();
    if (logoSrcToTry) {
      loadedLogoImg = await new Promise((resolve) => {
        const img = new Image();
        let settled = false;
        const finish = (val) => {
          if (!settled) {
            settled = true;
            resolve(val);
          }
        };
        const timer = setTimeout(() => finish(null), 2200);
        if (/^https?:\/\//i.test(logoSrcToTry)) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          clearTimeout(timer);
          try {
            const tc = document.createElement("canvas");
            tc.width = 4;
            tc.height = 4;
            tc.getContext("2d").drawImage(img, 0, 0, 4, 4);
            tc.toDataURL("image/jpeg", 0.5);
            finish(img);
          } catch (e) {
            finish(null);
          }
        };
        img.onerror = () => {
          clearTimeout(timer);
          finish(null);
        };
        img.src = logoSrcToTry;
      });
    }

    const logoHeaderExtraH = loadedLogoImg ? 98 : 0;

    // Total tinggi dinamis
    const CARD_Y = 30;
    const CARD_H = 445 + logoHeaderExtraH + extraDelivMetaH + itemsTotalH + noteBoxH + 215;
    const H = CARD_Y + CARD_H + 30;

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 1. Latar Belakang Krem Porselen
    ctx.fillStyle = "#e6dfd0";
    ctx.fillRect(0, 0, W, H);

    // 2. Bayangan & Kertas Struk Putih Gading
    ctx.save();
    ctx.shadowColor = "rgba(11, 35, 71, 0.20)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    drawRoundedRect(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, 24);
    ctx.fillStyle = "#fffdf9";
    ctx.fill();
    ctx.restore();

    // Garis Bingkai Ganda Khas Pojok Biru
    drawRoundedRect(ctx, CARD_X, CARD_Y, CARD_W, CARD_H, 24);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#123366";
    ctx.stroke();

    drawRoundedRect(ctx, CARD_X + 8, CARD_Y + 8, CARD_W - 16, CARD_H - 16, 18);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#9bb5d6";
    ctx.stroke();

    // 3. Header Brand + Logo .JPG Warung (jika ada)
    let curY = CARD_Y + 34;
    if (loadedLogoImg) {
      const styleMode = String(CFG.gayaLogo || "emblem_bulat").trim();
      if (styleMode === "emblem_bulat") {
        const r = 42;
        const cx = W / 2;
        const cy = curY + r;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        const scale = Math.max((r * 2) / loadedLogoImg.naturalWidth, (r * 2) / loadedLogoImg.naturalHeight);
        const dw = loadedLogoImg.naturalWidth * scale;
        const dh = loadedLogoImg.naturalHeight * scale;
        ctx.drawImage(loadedLogoImg, cx - dw / 2, cy - dh / 2, dw, dh);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#123366";
        ctx.stroke();
      } else {
        const maxW = 220;
        const maxH = 82;
        const ratio = Math.min(maxW / loadedLogoImg.naturalWidth, maxH / loadedLogoImg.naturalHeight);
        const dw = loadedLogoImg.naturalWidth * ratio;
        const dh = loadedLogoImg.naturalHeight * ratio;
        ctx.drawImage(loadedLogoImg, W / 2 - dw / 2, curY + (maxH - dh) / 2, dw, dh);
      }
      curY += 120;
    } else {
      curY = CARD_Y + 56;
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#123366";
    ctx.font = "900 40px 'Arial Black', Impact, Arial, sans-serif";
    const mainBrand = (CFG.namaUtama || "BONE KOPI").toUpperCase();
    const subBrand = (CFG.subJudul || "POJOK BIRU").toUpperCase();
    ctx.fillText(mainBrand, W / 2, curY);

    curY += 30;
    ctx.font = "800 17px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#1e4d8c";
    ctx.fillText(subBrand + "  •  STRUK PEMESANAN ONLINE", W / 2, curY);

    if (CFG.slogan) {
      curY += 26;
      ctx.font = "italic 17px Georgia, serif";
      ctx.fillStyle = "#536884";
      ctx.fillText(`"${CFG.slogan}"`, W / 2, curY);
    }

    // 4. Kotak Besar Nomor Antrean / Nota
    curY += 22;
    const notaBoxH = 152;
    drawRoundedRect(ctx, INNER_X, curY, INNER_W, notaBoxH, 18);
    ctx.fillStyle = "#edf4fc";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#123366";
    ctx.stroke();

    ctx.fillStyle = "#536884";
    ctx.font = "800 15px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("NOMOR ANTREAN / NOTA PESANAN", W / 2, curY + 30);

    ctx.fillStyle = "#123366";
    ctx.font = "900 62px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
    ctx.fillText(String(receipt.noNota || "#001"), W / 2, curY + 94);

    // Lencana Peringatan Kasir / Kurir
    const alertW = INNER_W - 44;
    drawRoundedRect(ctx, W / 2 - alertW / 2, curY + 110, alertW, 30, 15);
    ctx.fillStyle = receipt.isDelivery ? "#dcfce7" : "#fee2e2";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = receipt.isDelivery ? "#4ade80" : "#f87171";
    ctx.stroke();
    ctx.fillStyle = receipt.isDelivery ? "#166534" : "#b91c1c";
    ctx.font = "800 13.5px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText(
      receipt.isDelivery
        ? `PESAN ANTAR (${getDeliveryMaxDistance().toUpperCase()}) • KONFIRMASI WA KASIR`
        : "TUNJUKKAN STRUK INI & BAYAR DI KASIR",
      W / 2,
      curY + 130
    );

    curY += notaBoxH + 20;

    // 5. Kotak Informasi Pemesan, Meja / Alamat Pengantaran
    const metaH = 104 + extraDelivMetaH;
    drawRoundedRect(ctx, INNER_X, curY, INNER_W, metaH, 14);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#cbd5e1";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText("Pemesan", INNER_X + 18, curY + 30);
    ctx.fillText("Layanan", INNER_X + 18, curY + 60);
    ctx.fillText("Waktu Nota", INNER_X + 18, curY + 90);

    ctx.fillStyle = "#0f172a";
    ctx.font = "800 19px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText(":  " + String(receipt.nama || "-"), INNER_X + 140, curY + 30);
    ctx.fillText(":  " + String(receipt.mejaLabel || "-").replace(/^🛵\s*/, ""), INNER_X + 140, curY + 60);
    ctx.font = "700 17px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillStyle = "#334155";
    ctx.fillText(":  " + String(receipt.waktuTampil || "-"), INNER_X + 140, curY + 90);

    if (receipt.isDelivery) {
      ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
      ctx.fillStyle = "#475569";
      ctx.fillText("WA Penerima", INNER_X + 18, curY + 120);
      ctx.fillText("Alamat Antar", INNER_X + 18, curY + 148);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 18px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
      ctx.fillText(":  " + String(receipt.customerPhone || "-"), INNER_X + 140, curY + 120);

      ctx.font = "bold 17px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
      ctx.fillStyle = "#123366";
      (addrLines.length > 0 ? addrLines : ["-"]).forEach((al, aIdx) => {
        ctx.fillText((aIdx === 0 ? ":  " : "   ") + al, INNER_X + 140, curY + 148 + aIdx * 23);
      });
    }

    curY += metaH + 26;

    // Garis Putus-putus Pembatas Rincian + Coakan Samping Kertas Struk
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "#9bb5d6";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(CARD_X + 18, curY);
    ctx.lineTo(CARD_X + CARD_W - 18, curY);
    ctx.stroke();
    ctx.restore();

    // Coakan setengah lingkaran kiri & kanan ala tiket
    ctx.fillStyle = "#e6dfd0";
    ctx.beginPath();
    ctx.arc(CARD_X, curY, 12, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(CARD_X + CARD_W, curY, 12, Math.PI / 2, -Math.PI / 2);
    ctx.fill();

    curY += 28;
    ctx.textAlign = "left";
    ctx.fillStyle = "#123366";
    ctx.font = "900 17px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("RINCIAN PESANAN", INNER_X, curY);
    ctx.textAlign = "right";
    ctx.fillText("SUBTOTAL", INNER_X + INNER_W, curY);

    curY += 16;

    // 6. Daftar Item Pesanan
    preparedItems.forEach((p, idx) => {
      curY += 24;
      ctx.textAlign = "left";
      ctx.fillStyle = "#102542";
      ctx.font = "bold 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
      p.titleLines.forEach((line, lIdx) => {
        ctx.fillText(line, INNER_X, curY + lIdx * 28);
      });

      // Harga di kanan baris pertama
      ctx.textAlign = "right";
      ctx.fillStyle = "#123366";
      ctx.font = "800 21px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
      ctx.fillText(p.subtotalStr, INNER_X + INNER_W, curY);

      curY += (p.titleLines.length - 1) * 28;

      if (p.optLines.length > 0) {
        ctx.textAlign = "left";
        ctx.fillStyle = "#536884";
        ctx.font = "italic 18px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
        p.optLines.forEach((ol) => {
          curY += 23;
          ctx.fillText(ol, INNER_X + 12, curY);
        });
      }

      curY += 14;
      if (idx < preparedItems.length - 1) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#dbe6f5";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(INNER_X, curY);
        ctx.lineTo(INNER_X + INNER_W, curY);
        ctx.stroke();
        ctx.restore();
      }
    });

    // 7. Kotak Catatan Umum (bila ada)
    if (noteLines.length > 0) {
      curY += 14;
      drawRoundedRect(ctx, INNER_X, curY, INNER_W, noteBoxH, 12);
      ctx.fillStyle = "#fffbeb";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#fde047";
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#854d0e";
      ctx.font = "bold 18px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
      noteLines.forEach((nl, nIdx) => {
        ctx.fillText(nl, INNER_X + 14, curY + 26 + nIdx * 24);
      });
      curY += noteBoxH + 8;
    }

    // 8. Pita Biru Dongker Total Pembayaran
    curY += 18;
    const totalBarH = 66;
    drawRoundedRect(ctx, INNER_X, curY, INNER_W, totalBarH, 16);
    ctx.fillStyle = "#123366";
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 20px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText("TOTAL BAYAR", INNER_X + 22, curY + 41);

    ctx.textAlign = "right";
    ctx.fillStyle = "#fde047";
    ctx.font = "900 30px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText(formatRupiah(receipt.totalHarga), INNER_X + INNER_W - 22, curY + 43);

    curY += totalBarH + 30;

    // 9. Barcode Dekoratif & Footer Struk Resmi
    const barTotalW = 280;
    let bx = W / 2 - barTotalW / 2;
    ctx.fillStyle = "#102542";
    const pattern = [3, 2, 5, 2, 2, 4, 2, 6, 3, 2, 4, 2, 3, 5, 2, 2, 4, 3, 2, 5, 3, 2, 4, 2, 5, 2, 3];
    for (let i = 0; i < pattern.length && bx < W / 2 + barTotalW / 2; i++) {
      const bw = pattern[i] * 1.9;
      if (i % 2 === 0) {
        ctx.fillRect(bx, curY, bw, 34);
      }
      bx += bw + 3;
    }

    curY += 54;
    ctx.textAlign = "center";
    ctx.fillStyle = "#536884";
    ctx.font = "700 15px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText(`Terima kasih telah memesan di ${CFG.namaUtama} (${CFG.subJudul})`, W / 2, curY);
    curY += 22;
    ctx.font = "600 13.5px -apple-system, BlinkMacSystemFont, Arial, sans-serif";
    ctx.fillText(`Jam Buka: ${CFG.teksJamBuka || "Senin – Sabtu • 17.30 – 12.00"}`, W / 2, curY);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    const cleanNota = String(receipt.noNota || "001").replace(/[^a-zA-Z0-9_-]/g, "");
    const fileName = `Struk-BoneKopi-${cleanNota}.jpg`;
    let file = null;
    try {
      file = new File([blob], fileName, { type: "image/jpeg" });
    } catch (e) {}

    return { dataUrl, blob, file, fileName, canvas };
  }

  function triggerDownloadDataUrl(dataUrl, fileName) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function showReceiptModal(receipt) {
    const bodyEl = document.getElementById("receiptModalBody");
    bodyEl.innerHTML = `<div style="text-align:center; padding:26px; color:var(--navy); font-weight:800;">⏳ Menyiapkan Gambar Struk (.JPG)...</div>`;
    openModal("receiptModal");

    const jpgObj = await generateReceiptJpg(receipt);

    const delivExtraLines = receipt.isDelivery
      ? `📞 WA Penerima: *${receipt.customerPhone || "-"}*\n` +
        `🏠 Alamat Antar: *${receipt.deliveryAddress || "-"}*\n` +
        (receipt.gpsMapsUrl ? `🗺️ Titik Maps: ${receipt.gpsMapsUrl}\n` : "")
      : "";

    const shortCaption =
      `🧾 *STRUK PESANAN ${receipt.noNota} - ${CFG.namaUtama}*\n` +
      `👤 Pemesan: *${receipt.nama}* (${receipt.mejaLabel})\n` +
      delivExtraLines +
      `💰 Total: *${formatRupiah(receipt.totalHarga)}*${receipt.courierFee > 0 ? ` _(Sudah termasuk Jasa Kurir ${formatRupiah(receipt.courierFee)})_` : ""}\n` +
      `_(Berikut saya lampirkan foto gambar struk .JPG pesanan saya)_`;
    const directWaUrl = buildWhatsAppUrl(shortCaption);

    const canNativeShareFile = Boolean(
      jpgObj.file &&
      navigator.canShare &&
      navigator.share &&
      navigator.canShare({ files: [jpgObj.file] })
    );

    bodyEl.innerHTML = `
      <div class="jpg-receipt-preview-wrap">
        <img src="${escapeAttr(jpgObj.dataUrl)}" alt="Struk ${escapeAttr(receipt.noNota)}" class="jpg-receipt-preview-img" />
        <div class="jpg-preview-caption">📸 Pratinjau Gambar Struk Resmi (<code>${escapeHtml(jpgObj.fileName)}</code>)</div>
      </div>

      <div class="step-guide">
        <strong>Cara Kirim Gambar Struk (.JPG) ke WA Kasir:</strong>
        <ol>
          <li>Klik tombol hijau di bawah — <strong>gambar struk <code>.JPG</code> otomatis terunduh</strong> & ruang chat <strong>WA Kasir</strong> langsung terbuka.</li>
          <li>Di ruang chat WA Kasir, lampirkan (📎/📷) <strong>gambar struk paling atas di Galeri</strong> lalu kirim & bayar di Kasir.</li>
        </ol>
      </div>

      <button type="button" class="wa-btn" id="downloadAndOpenWaBtn">
        <span>📲 1. Unduh Struk .JPG & Buka Chat WA Kasir</span>
      </button>

      ${
        canNativeShareFile
          ? `<button type="button" class="wa-share-jpg-btn" id="nativeShareJpgBtn">
               <span>📤 Lampirkan File .JPG Langsung via Menu Share WA</span>
             </button>`
          : ""
      }

      <div class="secondary-actions">
        <button type="button" class="outline-btn" id="saveJpgOnlyBtn">💾 Simpan Gambar .JPG</button>
        <button type="button" class="outline-btn" data-close="receiptModal">Selesai / Pantau Antrean</button>
      </div>
    `;

    // Tombol 1: Unduh otomatis file .JPG + salin ke clipboard (jika didukung) + buka chat langsung ke Nomor WA Kasir
    bodyEl.querySelector("#downloadAndOpenWaBtn").addEventListener("click", async () => {
      triggerDownloadDataUrl(jpgObj.dataUrl, jpgObj.fileName);

      // Di PC/Laptop (WhatsApp Web), bantu salin gambar ke clipboard supaya tinggal Ctrl+V
      try {
        if (navigator.clipboard && window.ClipboardItem) {
          const pngBlob = await new Promise((res) => jpgObj.canvas.toBlob(res, "image/png"));
          if (pngBlob) {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
          }
        }
      } catch (e) {}

      setTimeout(() => {
        window.open(directWaUrl, "_blank", "noopener,noreferrer");
      }, 350);
    });

    // Tombol 2 (Khusus HP Android/iPhone): Share file .JPG langsung ke aplikasi WhatsApp
    const shareBtn = bodyEl.querySelector("#nativeShareJpgBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", async () => {
        try {
          await navigator.share({
            files: [jpgObj.file],
            title: `Struk ${receipt.noNota} - ${CFG.namaUtama}`,
            text: shortCaption
          });
        } catch (err) {
          // Batal share oleh pengguna tidak masalah
        }
      });
    }

    // Tombol Simpan Gambar .JPG saja
    bodyEl.querySelector("#saveJpgOnlyBtn").addEventListener("click", (e) => {
      triggerDownloadDataUrl(jpgObj.dataUrl, jpgObj.fileName);
      e.currentTarget.textContent = "✅ Struk .JPG Tersimpan!";
    });

    bodyEl.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
  }

  function openHistoryModal() {
    const bodyEl = document.getElementById("historyModalBody");
    if (state.receipts.length === 0) {
      bodyEl.innerHTML = `
        <div style="text-align:center; padding:24px 12px; color:var(--muted);">
          <div style="font-size:32px; margin-bottom:8px;">🧾</div>
          <strong>Belum ada nota pesanan</strong>
          <div style="font-size:13px; margin-top:4px;">Nota pesanan Anda di HP ini akan tersimpan di sini untuk ditunjukkan ke kasir.</div>
        </div>`;
    } else {
      bodyEl.innerHTML = state.receipts
        .map(
          (r, idx) => `
            <div style="border:1.5px solid var(--blue-line); border-radius:14px; padding:12px; margin-bottom:10px; background:#fff; display:flex; justify-content:space-between; align-items:center; gap:10px;">
              <div>
                <div style="font-weight:900; font-size:17px; color:var(--navy);">Nota ${escapeHtml(r.noNota)} — ${formatRupiah(r.totalHarga)}</div>
                <div style="font-size:12.5px; color:var(--ink);">${escapeHtml(r.nama)} • ${escapeHtml(r.mejaLabel)}</div>
                <div style="font-size:11.5px; color:var(--muted);">${escapeHtml(r.waktuTampil)}</div>
              </div>
              <button type="button" class="add-btn" data-open-receipt="${idx}">Buka Nota</button>
            </div>`
        )
        .join("");

      bodyEl.querySelectorAll("[data-open-receipt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const r = state.receipts[Number(btn.dataset.openReceipt)];
          closeModal("historyModal");
          if (r) showReceiptModal(r);
        });
      });
    }
    openModal("historyModal");
  }

  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }
  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function bindEvents() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    let searchTimer = null;
    document.getElementById("searchInput").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(renderMenu, 90);
    });

    const refreshQueueBtn = document.getElementById("refreshQueueBtn");
    if (refreshQueueBtn) {
      refreshQueueBtn.addEventListener("click", pollLiveQueueOnly);
    }

    const viewBubbleBtn = document.getElementById("viewBubbleBtn");
    const viewListBtn = document.getElementById("viewListBtn");
    viewBubbleBtn.addEventListener("click", () => {
      state.viewMode = "bubble";
      viewBubbleBtn.classList.add("active");
      viewListBtn.classList.remove("active");
      renderMenu();
    });
    viewListBtn.addEventListener("click", () => {
      state.viewMode = "list";
      viewListBtn.classList.add("active");
      viewBubbleBtn.classList.remove("active");
      renderMenu();
    });

    document.getElementById("closeBloomBtn").addEventListener("click", closeBloomModal);
    document.getElementById("bubbleBloomModal").addEventListener("click", (e) => {
      if (e.target.id === "bubbleBloomModal") closeBloomModal();
    });

    document.getElementById("floatingCart").addEventListener("click", openCheckoutModal);
    document.getElementById("openHistoryBtn").addEventListener("click", openHistoryModal);

    const deliveryPromoCard = document.getElementById("deliveryPromoCard");
    if (deliveryPromoCard) {
      const handlePromoActivate = () => {
        if (!isDeliveryEnabled()) return;
        if (state.orderType === "delivery" && state.cart.length === 0) {
          state.orderType = "dinein";
          updateTopTableIndicator();
          updateCartBar();
          return;
        }
        state.orderType = "delivery";
        state.selectedTable = "Pesan Antar (Kurir)";
        updateTopTableIndicator();
        updateCartBar();
        if (state.cart.length > 0) {
          openCheckoutModal();
        }
      };
      deliveryPromoCard.addEventListener("click", handlePromoActivate);
      deliveryPromoCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handlePromoActivate();
        }
      });
    }

    const shareGpsBtn = document.getElementById("shareGpsBtn");
    if (shareGpsBtn) {
      shareGpsBtn.addEventListener("click", () => {
        const statusEl = document.getElementById("gpsStatusText");
        if (!navigator.geolocation) {
          alert("Browser HP ini belum mendukung deteksi GPS otomatis. Silakan tulis patokan alamat di kotak teks.");
          return;
        }
        shareGpsBtn.disabled = true;
        shareGpsBtn.textContent = "⏳ Mengambil titik GPS HP...";
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(6);
            const lng = pos.coords.longitude.toFixed(6);
            state.gpsMapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
            shareGpsBtn.disabled = false;
            shareGpsBtn.classList.add("has-gps");
            shareGpsBtn.textContent = "✅ Titik Google Maps Terlampir (Klik untuk perbarui)";
            if (statusEl) {
              statusEl.style.display = "block";
              statusEl.textContent = `📍 Koordinat ${lat}, ${lng} siap dikirim ke WA Kasir & Kurir.`;
            }
          },
          () => {
            shareGpsBtn.disabled = false;
            shareGpsBtn.textContent = "📍 Lampirkan Titik Lokasi GPS (Google Maps)";
            alert("Izin lokasi belum diaktifkan. Tidak masalah, cukup ketik alamat lengkap & patokan rumah/kos Anda.");
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });
    }

    document.getElementById("topTableBtn").addEventListener("click", () => {
      if (state.cart.length > 0) {
        openCheckoutModal();
      } else {
        const mejaBaru = prompt(
          "Masukkan Nomor Meja (1, 2, 3...), ketik 'Bungkus', atau ketik 'Antar' untuk Kurir (+Rp 5.000):",
          state.selectedTable.replace(/^Meja\s+/i, "")
        );
        if (mejaBaru !== null && mejaBaru.trim() !== "") {
          const val = mejaBaru.trim();
          if (/^antar|delivery|kurir$/i.test(val) && isDeliveryEnabled()) {
            state.orderType = "delivery";
            state.selectedTable = "Pesan Antar (Kurir)";
          } else if (/^bungkus|takeaway$/i.test(val) && CFG.izinkanBungkus) {
            state.orderType = "takeaway";
            state.selectedTable = "Bungkus / Bawa Pulang";
          } else {
            state.orderType = "dinein";
            state.selectedTable = /^\d+$/.test(val) ? `Meja ${val}` : val;
            const sel = document.getElementById("customerTableSelect");
            const exists = Array.from(sel.options).some((o) => o.value.toLowerCase() === state.selectedTable.toLowerCase());
            if (!exists) {
              const opt = document.createElement("option");
              opt.value = state.selectedTable;
              opt.textContent = state.selectedTable;
              sel.appendChild(opt);
            }
            sel.value = state.selectedTable;
          }
          updateTopTableIndicator();
          updateCartBar();
        }
      }
    });

    document.querySelectorAll("#orderTypeSwitch .type-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.orderType = btn.dataset.type;
        syncOrderTypeUI();
        updateTopTableIndicator();
      });
    });

    document.getElementById("customerTableSelect").addEventListener("change", (e) => {
      state.selectedTable = e.target.value;
      updateTopTableIndicator();
    });

    document.getElementById("submitOrderBtn").addEventListener("click", handleOrderSubmit);

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    // Jalan pintas tersembunyi khusus Pemilik Warung: ketuk Sub-Judul ("POJOK BIRU") atau Gambar Logo 5x cepat
    let secretTapCount = 0;
    let secretTapTimer = null;
    const handleSecretTap = () => {
      secretTapCount++;
      clearTimeout(secretTapTimer);
      secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 1600);
      if (secretTapCount >= 5) {
        secretTapCount = 0;
        window.location.href = "admin.html";
      }
    };
    const subLogoEl = document.getElementById("brandSub");
    const imgLogoEl = document.getElementById("brandLogoImg");
    if (subLogoEl) subLogoEl.addEventListener("click", handleSecretTap);
    if (imgLogoEl) imgLogoEl.addEventListener("click", handleSecretTap);

    // Pembaruan status antrean & jam buka otomatis setiap 20 detik
    setInterval(() => {
      renderStoreStatusUI();
      if (document.visibilityState === "visible") {
        pollLiveQueueOnly();
      }
    }, 20000);
  }

  initHeaderAndTable();
  renderStoreStatusUI();
  renderLiveQueueBoard();
  renderMenu();
  bindEvents();
  syncMenuFromGoogleSheet();
})();
