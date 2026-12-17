(() => {
  "use strict";

  const config = window.PIKSEL || {};
  const metaId = String(config.metaPixelId || "").trim();
  const tiktokId = String(config.tiktokPixelId || "").trim();
  const meta = /^\d+$/.test(metaId);
  const tiktok = /^[a-zA-Z0-9]+$/.test(tiktokId);
  if (!meta && !tiktok) return;

  const banner = document.getElementById("izin-piksel");
  const text = document.getElementById("teks-izin");
  const preferences = document.getElementById("pengaturan-privasi");
  const reject = document.getElementById("tolak");
  const allow = document.getElementById("izinkan");
  if (!banner || !text || !preferences || !reject || !allow) return;

  const platforms = [meta && "Meta", tiktok && "TikTok"].filter(Boolean).join(" dan ");
  const key = "sbn:izin-iklan:v1:" + (meta ? metaId : "") + ":" + (tiktok ? tiktokId : "");
  const stores = new Set([
  "shopee",
  "tiktok_shop",
  "tokopedia",
  "whatsapp"
]);
  let consent = false;
  let metaStarted = false;
  let tiktokStarted = false;

  // Kedua SDK hanya dimuat setelah pengunjung memberi izin.
  function load(src) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  function initMeta() {
    if (!window.fbq) {
      const fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      window.fbq = fbq;
      window._fbq = window._fbq || fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = "2.0";
      fbq.queue = [];
      load("https://connect.facebook.net/en_US/fbevents.js");
    }
    window.fbq("consent", "grant");
    window.fbq("init", metaId);
    window.fbq("track", "PageView");
    metaStarted = true;
  }

  function initTiktok() {
    window.TiktokAnalyticsObject = "ttq";
    const ttq = window.ttq = window.ttq || [];
    if (!ttq.load) {
      ttq.methods = [
        "page", "track", "identify", "instances", "debug", "on", "off", "once",
        "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent",
        "revokeConsent", "grantConsent"
      ];
      ttq.setAndDefer = (queue, method) => {
        queue[method] = (...args) => queue.push([method, ...args]);
      };
      ttq.methods.forEach(method => ttq.setAndDefer(ttq, method));
      ttq.instance = id => {
        const queue = ttq._i[id] || [];
        ttq.methods.forEach(method => ttq.setAndDefer(queue, method));
        return queue;
      };
      ttq.load = (id, options) => {
        const src = "https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i = ttq._i || {};
        ttq._i[id] = [];
        ttq._i[id]._u = src;
        ttq._t = ttq._t || {};
        ttq._t[id] = Date.now();
        ttq._o = ttq._o || {};
        ttq._o[id] = options || {};
        load(src + "?sdkid=" + encodeURIComponent(id) + "&lib=ttq");
      };
    }
    ttq.load(tiktokId);
    ttq.grantConsent();
    ttq.page();
    tiktokStarted = true;
  }

  // Kegagalan satu layanan tidak boleh mengganggu tautan belanja atau layanan lain.
  function attempt(fn) {
    try { fn(); } catch { /* SDK atau penyimpanan dapat diblokir peramban. */ }
  }

  function applyChoice(value) {
    consent = value === "yes";
    banner.hidden = consent || value === "no";
    preferences.hidden = false;
    preferences.setAttribute("aria-expanded", String(!banner.hidden));
    if (meta) attempt(() => {
      if (metaStarted) window.fbq("consent", consent ? "grant" : "revoke");
      else if (consent) initMeta();
    });
    if (tiktok) attempt(() => {
      if (tiktokStarted) {
        if (consent) window.ttq.grantConsent();
        else window.ttq.revokeConsent();
      } else if (consent) initTiktok();
    });
  }

  function choose(value) {
    attempt(() => localStorage.setItem(key, value));
    applyChoice(value);
    preferences.focus({ preventScroll: true });
  }

  text.textContent = "Izinkan kami memakai piksel " + platforms +
  " untuk mengukur kunjungan dan klik ke toko atau WhatsApp? Anda tetap bisa belanja jika menolak.";
  preferences.setAttribute("aria-controls", banner.id);
  preferences.addEventListener("click", () => {
    banner.hidden = false;
    preferences.setAttribute("aria-expanded", "true");
    reject.focus({ preventScroll: true });
  });
  reject.addEventListener("click", () => choose("no"));
  allow.addEventListener("click", () => choose("yes"));
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) applyChoice(event.newValue);
  });

  // Satu klik ke marketplace menunjukkan minat, bukan transaksi.
  function trackClick(event) {
    if (!consent || event.defaultPrevented) return;
    if (event.type === "auxclick" && event.button !== 1) return;
    const link = event.target.closest?.("a[data-marketplace]");
    if (!link || !stores.has(link.dataset.marketplace)) return;
    const data = { marketplace: link.dataset.marketplace };
    if (link.dataset.varian) data.varian = link.dataset.varian;
   const eventName = data.marketplace === "whatsapp"
  ? "WhatsAppClick"
  : "MarketplaceClick";

if (metaStarted) {
  attempt(() => window.fbq("trackCustom", eventName, data));
}

if (tiktokStarted) {
  attempt(() => window.ttq.track(eventName, data));
}
  }

  document.addEventListener("click", trackClick);
  document.addEventListener("auxclick", trackClick);
  let saved;
  attempt(() => { saved = localStorage.getItem(key); });
  applyChoice(saved);
})();
