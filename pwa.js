(() => {
  "use strict";
  const scriptUrl = document.currentScript ? document.currentScript.src : location.href;
  const appRoot = new URL("./", scriptUrl);
  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  let deferredInstallPrompt = null;

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = new URL("pwa.css", appRoot).href;
  document.head.appendChild(style);

  const toast = document.createElement("div");
  toast.className = "pwa-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.appendChild(toast);
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  const backdrop = document.createElement("div");
  backdrop.className = "pwa-help-backdrop";
  backdrop.innerHTML = `
    <section class="pwa-help-dialog" role="dialog" aria-modal="true" aria-labelledby="pwaHelpTitle">
      <button class="pwa-close" type="button" aria-label="Tutup">×</button>
      <h2 id="pwaHelpTitle">Bawa cerita ini ke layar utama.</h2>
      <p id="pwaHelpIntro">Pasang R. / Memoirs agar rak cerita bisa dibuka langsung dari perangkatmu.</p>
      <ol id="pwaHelpSteps"></ol>
      <div class="pwa-note" id="pwaHelpNote">Halaman novel yang pernah dibuka saat online dapat tersimpan untuk dibaca offline. Pemutar Spotify tetap membutuhkan internet.</div>
    </section>`;
  document.body.appendChild(backdrop);

  const closeDialog = () => backdrop.classList.remove("is-open");
  backdrop.querySelector(".pwa-close").addEventListener("click", closeDialog);
  backdrop.addEventListener("click", event => {
    if (event.target === backdrop) closeDialog();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDialog();
  });

  function openInstallGuide() {
    const steps = backdrop.querySelector("#pwaHelpSteps");
    const intro = backdrop.querySelector("#pwaHelpIntro");
    const ua = navigator.userAgent;
    const isIOS = /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isChrome = /Chrome|CriOS/i.test(ua);

    steps.innerHTML = "";
    if (isIOS) {
      intro.textContent = "Di iPhone atau iPad, instalasi dilakukan dari menu berbagi Safari.";
      [
        "Buka halaman ini menggunakan Safari.",
        "Ketuk tombol Share (ikon kotak dengan panah ke atas).",
        "Pilih Add to Home Screen / Tambahkan ke Layar Utama.",
        "Pastikan Open as Web App aktif bila opsi tersebut tersedia, lalu ketuk Add."
      ].forEach(text => {
        const li = document.createElement("li"); li.textContent = text; steps.appendChild(li);
      });
    } else if (isAndroid) {
      intro.textContent = "Gunakan Chrome atau browser yang mendukung instalasi aplikasi web.";
      [
        "Ketuk tombol menu ⋮ di Chrome.",
        "Pilih Install app / Tambahkan ke layar utama.",
        "Ikuti konfirmasi instalasi, lalu buka R. / Memoirs dari ikon aplikasi."
      ].forEach(text => {
        const li = document.createElement("li"); li.textContent = text; steps.appendChild(li);
      });
    } else {
      intro.textContent = "Di desktop, instal aplikasi melalui menu browser.";
      [
        "Di Chrome atau Edge, buka menu browser.",
        "Pilih Install page as app / Install R. / Memoirs, atau gunakan ikon instalasi di address bar bila tersedia.",
        "Konfirmasi instalasi. Website akan terbuka dalam jendelanya sendiri."
      ].forEach(text => {
        const li = document.createElement("li"); li.textContent = text; steps.appendChild(li);
      });
    }
    backdrop.classList.add("is-open");
  }

  function createInstallButton() {
    let button = document.querySelector(".pwa-install-btn");
    if (!button) {
      const topbar = document.querySelector(".topbar");
      if (!topbar) return;
      button = document.createElement("button");
      button.className = "pwa-install-btn";
      button.type = "button";
      button.innerHTML = '<span class="pwa-install-icon" aria-hidden="true">＋</span><span>Pasang aplikasi</span>';
      if (document.body.classList.contains("reader-mode")) {
        const right = topbar.querySelector(".top-right");
        if (right) {
          right.insertAdjacentElement("afterend", button);
        } else {
          topbar.appendChild(button);
        }
      } else {
        topbar.appendChild(button);
      }
    }
    if (isStandalone()) button.hidden = true;

    button.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === "accepted") {
          showToast("R. / Memoirs sedang dipasang di perangkatmu.");
        } else {
          showToast("Instalasi belum dilakukan. Kamu bisa memasangnya kapan saja.");
        }
        return;
      }
      openInstallGuide();
    });
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });
  window.addEventListener("appinstalled", () => {
    const button = document.querySelector(".pwa-install-btn");
    if (button) button.hidden = true;
    showToast("R. / Memoirs berhasil dipasang.");
  });

  createInstallButton();

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const swUrl = new URL("sw.js", appRoot);
    navigator.serviceWorker.register(swUrl.href, {scope: appRoot.pathname})
      .then(() => {
        document.documentElement.classList.add("pwa-supported");
      })
      .catch(error => {
        console.warn("R. / Memoirs offline support could not be registered.", error);
      });
  }

  // Keep internal install-guide button available from a small keyboard shortcut on desktop.
  window.RMemoirsPWA = {openInstallGuide, showToast};
})();
