/* ==========================================================================
   BONE KOPI — NATIVE PWA ENGINE (PELANGGAN & ADMIN KASIR)
   Mendukung GitHub Pages (https://dewap4682-max.github.io/Bone-Kopi/)
   - Install App Native Android/Chrome/Desktop (beforeinstallprompt)
   - Panduan Install Native iPhone/iPad Safari (Add to Home Screen)
   - Mode Standalone Fullscreen + Safe-Area + Haptic Feedback
   - Indikator Offline/Online Otomatis
   - Khusus Admin: Bel Kasir "Ting-Tong" Otomatis + Notifikasi + WakeLock Layar
   ========================================================================== */
(function () {
  "use strict";

  const role = document.body.dataset.pwaRole || "pelanggan";
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone) {
    document.documentElement.classList.add("pwa-standalone");
  }

  const ua = window.navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
  const dismissKey = "bonekopi_pwa_banner_hide_" + role;

  let deferredPrompt = null;
  let swRegistration = null;

  // 1. Registrasi Service Worker
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("./sw.js", { scope: "./" })
        .then((reg) => {
          swRegistration = reg;
        })
        .catch(() => {});
    });
  }

  // 2. Suntikkan Gaya Komponen Native PWA
  const styleEl = document.createElement("style");
  styleEl.textContent = `
    html {
      -webkit-tap-highlight-color: transparent;
    }
    button, a, .bubble-item, .cat-orb-btn, .tab-btn {
      -webkit-user-select: none;
      user-select: none;
      touch-action: manipulation;
    }
    .bk-offline-pill {
      position: fixed;
      top: calc(env(safe-area-inset-top, 0px) + 8px);
      left: 50%;
      transform: translateX(-50%);
      z-index: 9999;
      background: #991b1b;
      color: #fff;
      font-size: 12px;
      font-weight: 800;
      padding: 6px 14px;
      border-radius: 999px;
      box-shadow: 0 6px 20px rgba(0,0,0,0.28);
      display: none;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    .bk-offline-pill.show { display: inline-flex; }
    .bk-offline-pill.online { background: #15803d; }

    /* Banner Install Native App */
    .bk-install-banner {
      margin: 0 auto 12px;
      max-width: 560px;
      background: linear-gradient(135deg, #0b2246 0%, #17407d 100%);
      color: #fffdf8;
      border: 1.5px solid rgba(255,255,255,0.25);
      border-radius: 16px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 10px 26px rgba(11, 34, 70, 0.24);
    }
    .bk-install-banner.admin-theme {
      max-width: 1040px;
      background: linear-gradient(135deg, #07142b 0%, #123366 100%);
      border-color: #f59e0b;
    }
    .bk-install-banner.hidden { display: none !important; }
    .bk-install-icon {
      width: 44px;
      height: 44px;
      border-radius: 11px;
      flex-shrink: 0;
      box-shadow: 0 3px 10px rgba(0,0,0,0.3);
      border: 1px solid rgba(255,255,255,0.25);
    }
    .bk-install-text {
      flex: 1;
      min-width: 0;
      text-align: left;
    }
    .bk-install-title {
      font-size: 13px;
      font-weight: 900;
      line-height: 1.25;
      color: #ffffff;
    }
    .bk-install-sub {
      font-size: 11px;
      color: #dbeafe;
      margin-top: 2px;
      line-height: 1.3;
    }
    .bk-install-cta {
      background: #fbbf24;
      color: #091e3e;
      border: none;
      border-radius: 999px;
      padding: 8px 13px;
      font-size: 12px;
      font-weight: 900;
      cursor: pointer;
      white-space: nowrap;
      box-shadow: 0 3px 10px rgba(251, 191, 36, 0.35);
    }
    .bk-install-cta:active { transform: scale(0.96); }
    .bk-install-dismiss {
      background: transparent;
      border: none;
      color: rgba(255,255,255,0.7);
      font-size: 18px;
      line-height: 1;
      padding: 4px 6px;
      cursor: pointer;
    }

    /* Sheet Panduan Install iOS / Manual */
    .bk-ios-modal {
      position: fixed;
      inset: 0;
      z-index: 10000;
      background: rgba(9, 30, 62, 0.65);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 14px;
    }
    .bk-ios-modal.hidden { display: none !important; }
    .bk-ios-sheet {
      width: 100%;
      max-width: 430px;
      background: #fffdf9;
      color: #102542;
      border-radius: 22px;
      border: 2.5px solid #123366;
      padding: 20px 18px calc(18px + env(safe-area-inset-bottom, 0px));
      box-shadow: 0 18px 44px rgba(0,0,0,0.35);
    }
    .bk-ios-step {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #f0f5fc;
      border: 1px solid #c5d6ec;
      border-radius: 12px;
      padding: 10px 12px;
      margin-top: 8px;
      font-size: 13px;
      font-weight: 700;
    }
    .bk-ios-num {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #123366;
      color: #fff;
      font-size: 12px;
      font-weight: 900;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Bottom Navigation Bar Native khusus Admin di HP */
    .bk-admin-bottom-nav {
      display: none;
    }
    @media (max-width: 680px) {
      body[data-pwa-role="admin"].admin-unlocked {
        padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;
      }
      body[data-pwa-role="admin"].admin-unlocked .bk-admin-bottom-nav {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 950;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        background: #091e3e;
        border-top: 2px solid #f59e0b;
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
        box-shadow: 0 -8px 24px rgba(9, 30, 62, 0.28);
      }
      .bk-adm-nav-item {
        background: transparent;
        border: none;
        color: #9bb5d6;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 5px 2px;
        border-radius: 10px;
        font-size: 10.5px;
        font-weight: 800;
        cursor: pointer;
        position: relative;
      }
      .bk-adm-nav-item .ico { font-size: 17px; line-height: 1.1; }
      .bk-adm-nav-item.active {
        color: #fbbf24;
        background: rgba(251, 191, 36, 0.14);
      }
      .bk-adm-badge {
        position: absolute;
        top: 2px;
        right: 16%;
        background: #dc2626;
        color: #fff;
        font-size: 9.5px;
        font-weight: 900;
        min-width: 16px;
        height: 16px;
        padding: 0 4px;
        border-radius: 999px;
        display: none;
        align-items: center;
        justify-content: center;
      }
      .bk-adm-badge.show { display: inline-flex; }
    }
  `;
  document.head.appendChild(styleEl);

  // 3. Indikator Koneksi Offline / Online
  const netPill = document.createElement("div");
  netPill.className = "bk-offline-pill";
  document.body.appendChild(netPill);

  function updateNetworkBanner(justReconnected) {
    if (!navigator.onLine) {
      netPill.classList.remove("online");
      netPill.innerHTML = "📡 Mode Offline — Menu Tersimpan Aktif";
      netPill.classList.add("show");
    } else if (justReconnected) {
      netPill.classList.add("online", "show");
      netPill.innerHTML = "✅ Koneksi Kembali Online";
      setTimeout(() => netPill.classList.remove("show", "online"), 2400);
    } else {
      netPill.classList.remove("show");
    }
  }
  window.addEventListener("offline", () => updateNetworkBanner(false));
  window.addEventListener("online", () => updateNetworkBanner(true));
  if (!navigator.onLine) updateNetworkBanner(false);

  // 4. Haptic Ringan Native untuk Sentuhan Tombol Utama di HP
  document.addEventListener(
    "click",
    (e) => {
      if (!navigator.vibrate) return;
      const hit = e.target.closest("button, .bubble-item, .cat-orb-btn");
      if (hit) {
        try { navigator.vibrate(10); } catch (_) {}
      }
    },
    { passive: true }
  );

  // 5. Modal Panduan Install (iOS Safari / Browser tanpa auto-prompt)
  const iosModal = document.createElement("div");
  iosModal.className = "bk-ios-modal hidden";
  const appTitle = role === "admin" ? "Admin Kasir BONE KOPI" : "BONE KOPI Pojok Biru";
  const appIcon = role === "admin" ? "./icons/admin-192.png" : "./icons/pelanggan-192.png";
  iosModal.innerHTML = `
    <div class="bk-ios-sheet">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
        <img src="${appIcon}" alt="" style="width:52px; height:52px; border-radius:13px; border:1.5px solid #123366;" />
        <div style="flex:1;">
          <div style="font-size:16px; font-weight:900; color:#123366;">Pasang ${appTitle}</div>
          <div style="font-size:12px; color:#536884;">Tampil layar penuh di layar utama HP Anda seperti aplikasi Native!</div>
        </div>
      </div>
      <div id="bkInstallStepsBody"></div>
      <button type="button" id="bkCloseIosModal" style="margin-top:14px; width:100%; padding:11px; border:none; border-radius:12px; background:#123366; color:#fff; font-weight:800; font-size:13.5px; cursor:pointer;">
        Mengerti
      </button>
    </div>
  `;
  document.body.appendChild(iosModal);
  iosModal.addEventListener("click", (e) => {
    if (e.target === iosModal || e.target.id === "bkCloseIosModal") {
      iosModal.classList.add("hidden");
    }
  });

  function showManualInstallGuide() {
    const body = document.getElementById("bkInstallStepsBody");
    if (isIOS) {
      body.innerHTML = `
        <div class="bk-ios-step"><span class="bk-ios-num">1</span><span>Ketuk tombol <b>Bagikan (Share ⬆️)</b> di bar bawah Safari.</span></div>
        <div class="bk-ios-step"><span class="bk-ios-num">2</span><span>Geser ke bawah lalu pilih <b>"Tambah ke Layar Utama" (Add to Home Screen ➕)</b>.</span></div>
        <div class="bk-ios-step"><span class="bk-ios-num">3</span><span>Ketuk <b>Tambah (Add)</b> di pojok kanan atas. Selesai!</span></div>
      `;
    } else {
      body.innerHTML = `
        <div class="bk-ios-step"><span class="bk-ios-num">1</span><span>Ketuk ikon <b>Menu (⋮)</b> di pojok kanan atas browser Chrome/HP Anda.</span></div>
        <div class="bk-ios-step"><span class="bk-ios-num">2</span><span>Pilih <b>"Instal aplikasi"</b> atau <b>"Tambahkan ke Layar Utama"</b>.</span></div>
        <div class="bk-ios-step"><span class="bk-ios-num">3</span><span>Konfirmasi <b>Instal</b> — ikon <b>${appTitle}</b> langsung muncul di HP Anda!</span></div>
      `;
    }
    iosModal.classList.remove("hidden");
  }

  async function triggerInstallFlow() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === "accepted") {
          hideAllInstallPrompts();
        }
      } catch (_) {}
      deferredPrompt = null;
      return;
    }
    showManualInstallGuide();
  }

  function hideAllInstallPrompts() {
    document.querySelectorAll("[data-pwa-install-wrap]").forEach((el) => el.classList.add("hidden"));
    document.querySelectorAll("[data-pwa-install-btn]").forEach((el) => {
      if (el.dataset.hideWhenInstalled === "1") el.style.display = "none";
    });
  }

  function syncInstallButtonsVisibility() {
    if (isStandalone) {
      hideAllInstallPrompts();
      return;
    }
    const dismissed = sessionStorage.getItem(dismissKey) === "1";
    document.querySelectorAll("[data-pwa-install-wrap]").forEach((el) => {
      if (!dismissed) el.classList.remove("hidden");
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    syncInstallButtonsVisibility();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    hideAllInstallPrompts();
  });

  // Hubungkan semua tombol [data-pwa-install-btn] dan [data-pwa-dismiss-btn]
  document.addEventListener("click", (e) => {
    const installBtn = e.target.closest("[data-pwa-install-btn]");
    if (installBtn) {
      e.preventDefault();
      triggerInstallFlow();
      return;
    }
    const dismissBtn = e.target.closest("[data-pwa-dismiss-btn]");
    if (dismissBtn) {
      sessionStorage.setItem(dismissKey, "1");
      document.querySelectorAll("[data-pwa-install-wrap]").forEach((el) => el.classList.add("hidden"));
    }
  });

  // Tampilkan banner install otomatis di HP/Desktop jika belum mode standalone
  syncInstallButtonsVisibility();

  // =========================================================================
  // 6. FITUR NATIVE KHUSUS ADMIN KASIR (Bel Otomatis, WakeLock, Shortcut Tab)
  // =========================================================================
  let audioCtx = null;
  function playCashierChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      // Nada ganda khas bel meja kasir ("Ting - Tong!")
      const notes = [
        { freq: 987.77, start: 0, dur: 0.28 },   // B5
        { freq: 783.99, start: 0.22, dur: 0.55 } // G5
      ];
      notes.forEach((n) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.freq, now + n.start);
        gain.gain.setValueAtTime(0.001, now + n.start);
        gain.gain.exponentialRampToValueAtTime(0.32, now + n.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.02);
      });
      if (navigator.vibrate) navigator.vibrate([180, 90, 220]);
    } catch (_) {}
  }

  async function sendCashierSystemNotification(title, body) {
    try {
      if (!("Notification" in window)) return;
      if (Notification.permission === "granted") {
        if (swRegistration && swRegistration.showNotification) {
          await swRegistration.showNotification(title, {
            body,
            icon: "./icons/admin-192.png",
            badge: "./icons/admin-192.png",
            tag: "bonekopi-new-order",
            renotify: true,
            data: { url: "./admin.html?pwa=admin&tab=queue" }
          });
        } else {
          new Notification(title, { body, icon: "./icons/admin-192.png" });
        }
      }
    } catch (_) {}
  }

  let wakeLockSentinel = null;
  async function toggleWakeLock(enable) {
    if (!("wakeLock" in navigator)) return false;
    try {
      if (enable) {
        wakeLockSentinel = await navigator.wakeLock.request("screen");
        wakeLockSentinel.addEventListener("release", () => {
          wakeLockSentinel = null;
        });
        return true;
      } else if (wakeLockSentinel) {
        await wakeLockSentinel.release();
        wakeLockSentinel = null;
      }
    } catch (_) {}
    return false;
  }

  window.BoneKopiPWA = {
    isStandalone,
    triggerInstallFlow,
    playCashierChime,
    sendCashierSystemNotification,
    toggleWakeLock,
    requestNotificationPermission: async function () {
      if ("Notification" in window && Notification.permission === "default") {
        try { return await Notification.requestPermission(); } catch (_) {}
      }
      return ("Notification" in window) ? Notification.permission : "denied";
    }
  };
})();
