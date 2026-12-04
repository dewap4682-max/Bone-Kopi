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
  function parseTimeMins(str, isCloseTime, openMinsRef) {
    const clean = String(str || "").trim().replace(".", ":");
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
  // PAPAN LIVE: PESANAN ONLINE & NOMOR SEDANG DIKERJAKAN DI MENU DEPAN
  // ==========================================================================
  function renderLiveQueueBoard() {
    const cookEl = document.getElementById("liveCookingNumbers");
    const countEl = document.getElementById("liveOnlineCount");
    const feedEl = document.getElementById("liveOnlineFeed");
    if (!cookEl || !countEl || !feedEl) return;

    const q = state.liveQueue || {};
    const cookingList = Array.isArray(q.sedangDikerjakan) ? q.sedangDikerjakan : [];
    const readyList = Array.isArray(q.siapDisajikan) ? q.siapDisajikan : [];
    const ordersToday = Array.isArray(q.ordersToday) ? q.ordersToday : [];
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
    } catch (e) {}
  }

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
        initHeaderAndTable();
        renderStoreStatusUI();
        renderLiveQueueBoard();
        renderMenu();
        if (state.openedBubbleKatId) renderBloomModal(state.openedBubbleKatId);
      }
    } catch (err) {}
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
    document.getElementById("cashierNoticeText").textContent = CFG.pesanBayarKasir || "";
    document.getElementById("warungSubInfo").textContent =
      `Buka ${CFG.teksJamBuka || "Senin – Sabtu • 17.30 – 12.00"} • ` + (CFG.metodeBayarInfo || "");
    document.title = `${CFG.namaUtama} - ${CFG.subJudul} | Menu Gelembung QR`;

    const tableSelect = document.getElementById("customerTableSelect");
    let optsHtml = `<option value="">-- Pilih Nomor Meja --</option>`;
    const totalMeja = Number(CFG.jumlahMeja) || 12;
    for (let i = 1; i <= totalMeja; i++) {
      optsHtml += `<option value="Meja ${i}">Meja ${i}</option>`;
    }
    optsHtml += `<option value="Lesehan / Teras">Lesehan / Teras</option>`;
    tableSelect.innerHTML = optsHtml;

    if (!CFG.izinkanBungkus) {
      document.getElementById("orderTypeSwitch").style.display = "none";
    }

    const params = new URLSearchParams(window.location.search);
    const mejaParam = params.get("meja");
    if (mejaParam && !state.selectedTable) {
      const clean = mejaParam.trim();
      if (/^bungkus|takeaway$/i.test(clean) && CFG.izinkanBungkus) {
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

    updateTopTableIndicator();
    document.getElementById("customerNameInput").value = state.customerName;
  }

  function updateTopTableIndicator() {
    const labelEl = document.getElementById("topTableLabel");
    if (state.orderType === "takeaway") {
      labelEl.textContent = "Bungkus / Bawa Pulang";
    } else if (state.selectedTable) {
      labelEl.textContent = state.selectedTable;
    } else {
      labelEl.textContent = "Pilih Nomor Meja";
    }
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

    container.innerHTML = `<div class="bubble-stage">${bubblesHtml}</div>`;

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

    container.innerHTML = html || `<div style="text-align:center;padding:28px;color:var(--muted);">Menu tidak ditemukan.</div>`;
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
    let totalHarga = 0;
    for (const c of state.cart) {
      totalQty += c.qty;
      totalHarga += c.qty * c.hargaSatuan;
    }
    return { totalQty, totalHarga };
  }

  function updateCartBar() {
    const bar = document.getElementById("floatingCart");
    const { totalQty, totalHarga } = getCartTotals();
    if (totalQty === 0) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    document.getElementById("cartCountBadge").textContent = totalQty;
    document.getElementById("cartTotalText").textContent = formatRupiah(totalHarga);
  }

  function openCheckoutModal() {
    if (state.cart.length === 0) return;
    renderStoreStatusUI();
    if (state.storeStatus.isHoliday) {
      alert(state.storeStatus.message);
      return;
    }
    closeBloomModal();
    renderCheckoutCart();
    syncOrderTypeUI();
    document.getElementById("checkoutErrorMsg").style.display = "none";
    openModal("checkoutModal");
  }

  function syncOrderTypeUI() {
    document.querySelectorAll("#orderTypeSwitch .type-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === state.orderType);
    });
    const tableWrap = document.getElementById("tableFieldWrap");
    tableWrap.style.display = state.orderType === "takeaway" ? "none" : "block";
    if (state.orderType === "dinein" && state.selectedTable && state.selectedTable !== "Bungkus / Bawa Pulang") {
      document.getElementById("customerTableSelect").value = state.selectedTable;
    }
  }

  function renderCheckoutCart() {
    const listEl = document.getElementById("checkoutCartList");
    const { totalHarga } = getCartTotals();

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
    lines.push(`📍 *Meja / Tipe :* ${receipt.mejaLabel}`);
    lines.push(`🕒 *Waktu :* ${receipt.waktuTampil}`);
    lines.push(`------------------------------`);
    lines.push(`*RINCIAN PESANAN:*`);

    receipt.items.forEach((it, i) => {
      lines.push(`${i + 1}. *${it.qty}x ${it.namaLengkap}* — ${formatRupiah(it.qty * it.hargaSatuan)}`);
      if (it.detailOpsi) lines.push(`   • _${it.detailOpsi}_`);
    });

    lines.push(`------------------------------`);
    lines.push(`💰 *TOTAL BAYAR : ${formatRupiah(receipt.totalHarga)}*`);
    if (receipt.catatanUmum) lines.push(`📝 *Catatan :* ${receipt.catatanUmum}`);
    lines.push(`==============================`);
    lines.push(`_Saya segera membayar langsung ke Kasir (${receipt.noNota}) agar pesanan dapat dibuatkan. Terima kasih!_`);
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
    const catatanUmum = document.getElementById("orderNoteInput").value.trim();

    if (state.orderType === "dinein" && !tableSelectVal) {
      errEl.textContent = "⚠️ Silakan pilih Nomor Meja terlebih dahulu.";
      errEl.style.display = "block";
      return;
    }
    if (!nama) {
      errEl.textContent = "⚠️ Silakan isi Nama Pemesan agar mudah dipanggil kasir.";
      errEl.style.display = "block";
      document.getElementById("customerNameInput").focus();
      return;
    }

    state.customerName = nama;
    localStorage.setItem("warung_nama_pelanggan", nama);
    state.selectedTable = state.orderType === "takeaway" ? "Bungkus / Bawa Pulang" : tableSelectVal;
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

    const { totalHarga } = getCartTotals();
    const mejaLabel =
      state.orderType === "takeaway"
        ? "Bungkus / Bawa Pulang"
        : `${tableSelectVal} (Makan/Minum di Sini)`;

    const shortSummary = state.cart.map((c) => `${c.qty}x ${c.namaLengkap}`).join(", ");
    const payload = {
      awalanNota: CFG.awalanNota || "",
      nama,
      meja: mejaLabel,
      rincianTeks: state.cart
        .map((c) => `${c.qty}x ${c.namaLengkap}${c.detailOpsi ? ` (${c.detailOpsi})` : ""}`)
        .join(" | "),
      catatan: catatanUmum,
      total: totalHarga,
      items: state.cart
    };

    const result = await generateSequentialOrderNumber(payload);

    // Tampilkan langsung di papan antrean bila belum termuat dari respons
    if (!state.liveQueue.ordersToday.some((o) => o.noNota === result.noNota)) {
      state.liveQueue.ordersToday.unshift({
        noNota: result.noNota,
        nama,
        meja: state.orderType === "takeaway" ? "Bungkus" : tableSelectVal,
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

  function showReceiptModal(receipt) {
    const bodyEl = document.getElementById("receiptModalBody");
    const waUrl = buildWhatsAppUrl(receipt.waMessage);

    bodyEl.innerHTML = `
      <div class="receipt-ticket">
        <div class="receipt-badge-top">
          <div class="receipt-label">Nomor Antrean / Nota</div>
          <div class="receipt-number">${escapeHtml(receipt.noNota)}</div>
          <div class="receipt-pay-alert">⚠️ BAYAR DI KASIR SEBELUM DIBUATKAN</div>
        </div>

        <div class="receipt-meta-grid">
          <div>
            <span style="color:var(--muted); font-size:11.5px; display:block;">Pemesan</span>
            <strong>${escapeHtml(receipt.nama)}</strong>
          </div>
          <div>
            <span style="color:var(--muted); font-size:11.5px; display:block;">Meja / Tipe</span>
            <strong>${escapeHtml(receipt.mejaLabel)}</strong>
          </div>
          <div style="grid-column: span 2;">
            <span style="color:var(--muted); font-size:11.5px;">Waktu Nota: ${escapeHtml(receipt.waktuTampil)}</span>
          </div>
        </div>

        <div class="receipt-lines">
          ${receipt.items
            .map(
              (it) => `
                <div class="receipt-line">
                  <div>
                    <strong>${it.qty}x ${escapeHtml(it.namaLengkap)}</strong>
                    ${it.detailOpsi ? `<div style="font-size:11.5px; color:var(--muted);">${escapeHtml(it.detailOpsi)}</div>` : ""}
                  </div>
                  <div style="font-weight:700; white-space:nowrap;">${formatRupiah(it.qty * it.hargaSatuan)}</div>
                </div>`
            )
            .join("")}
        </div>

        ${
          receipt.catatanUmum
            ? `<div style="font-size:12px; color:var(--muted); margin-bottom:10px;">
                 <strong>Catatan:</strong> ${escapeHtml(receipt.catatanUmum)}
               </div>`
            : ""
        }

        <div class="receipt-total-row">
          <span>TOTAL BAYAR</span>
          <span>${formatRupiah(receipt.totalHarga)}</span>
        </div>
      </div>

      <div class="step-guide">
        <strong>Langkah Selanjutnya (Wajib):</strong>
        <ol>
          <li>Klik tombol hijau di bawah untuk <strong>mengirim pesanan ke WhatsApp Kasir</strong>.</li>
          <li>Pantau status <strong>Nota ${escapeHtml(receipt.noNota)}</strong> pada papan <em>Sedang Dikerjakan</em> di halaman depan setelah membayar di Kasir.</li>
        </ol>
      </div>

      <a href="${escapeAttr(waUrl)}" target="_blank" rel="noopener noreferrer" class="wa-btn">
        <span>📲 1. Kirim Pesanan ke WhatsApp Kasir</span>
      </a>

      <div class="secondary-actions">
        <button type="button" class="outline-btn" id="copyReceiptBtn">📋 Salin Teks Nota</button>
        <button type="button" class="outline-btn" data-close="receiptModal">Selesai / Pantau Antrean</button>
      </div>
    `;

    bodyEl.querySelector("#copyReceiptBtn").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(receipt.waMessage);
        e.currentTarget.textContent = "✅ Teks Tersalin!";
      } catch (err) {
        e.currentTarget.textContent = "Gagal menyalin";
      }
    });

    bodyEl.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });

    openModal("receiptModal");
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
    document.getElementById("searchInput").addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderMenu();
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

    document.getElementById("topTableBtn").addEventListener("click", () => {
      if (state.cart.length > 0) {
        openCheckoutModal();
      } else {
        const mejaBaru = prompt(
          "Masukkan Nomor Meja Anda (misal: 1, 2, 3 atau ketik Bungkus):",
          state.selectedTable.replace(/^Meja\s+/i, "")
        );
        if (mejaBaru !== null && mejaBaru.trim() !== "") {
          const val = mejaBaru.trim();
          if (/^bungkus|takeaway$/i.test(val) && CFG.izinkanBungkus) {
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

    // Jalan pintas tersembunyi khusus Pemilik Warung: ketuk tulisan Sub-Judul ("POJOK BIRU") 5x cepat
    let secretTapCount = 0;
    let secretTapTimer = null;
    const subLogoEl = document.getElementById("brandSub");
    if (subLogoEl) {
      subLogoEl.addEventListener("click", () => {
        secretTapCount++;
        clearTimeout(secretTapTimer);
        secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 1600);
        if (secretTapCount >= 5) {
          secretTapCount = 0;
          window.location.href = "admin.html";
        }
      });
    }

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
