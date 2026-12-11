/* Lakk — interactions légères, sans dépendance. */
(function () {
  "use strict";

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var panel = document.getElementById("nav-panel");

  function closeMenu() {
    if (!toggle || !panel) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
    panel.hidden = true;
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Ouvrir le menu" : "Fermer le menu");
      panel.hidden = open;
    });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 880) closeMenu();
    });
  }

  /* ---------- Apparition au scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
    );

    reveals.forEach(function (el, index) {
      el.style.transitionDelay = Math.min(index % 3, 2) * 70 + "ms";
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------- Rail horizontal ---------- */
  var rail = document.getElementById("rail");

  if (rail) {
    document.querySelectorAll("[data-rail]").forEach(function (button) {
      button.addEventListener("click", function () {
        var card = rail.querySelector(".rail-card");
        var gap = parseFloat(getComputedStyle(rail).columnGap) || 24;
        var step = card ? card.getBoundingClientRect().width + gap : rail.clientWidth * 0.8;
        rail.scrollBy({
          left: button.dataset.rail === "prev" ? -step : step,
          behavior: "smooth"
        });
      });
    });
  }

  /* ---------- Onglets du terminal ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  function selectTab(tab) {
    tabs.forEach(function (other) {
      var selected = other === tab;
      other.setAttribute("aria-selected", String(selected));
      other.tabIndex = selected ? 0 : -1;
      var target = document.getElementById(other.getAttribute("aria-controls"));
      if (target) target.hidden = !selected;
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectTab(tab);
    });

    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });
  });

  /* ---------- Copier la commande ---------- */
  var copyButton = document.querySelector("[data-copy]");

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var active = document.querySelector('[role="tabpanel"]:not([hidden]) code');
      if (!active) return;
      var text = active.textContent
        .replace(/^\s*#.*\n/gm, "")
        .replace(/^\s*\$\s?/gm, "")
        .trim();
      var label = copyButton.textContent;

      function done() {
        copyButton.textContent = "Copié ✓";
        window.setTimeout(function () {
          copyButton.textContent = label;
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand("copy");
        } catch (error) {
          /* silencieux */
        }
        document.body.removeChild(area);
        done();
      }
    });
  }

  /* ---------- Téléchargement intelligent selon l'appareil ---------- */
  var GITHUB = "https://github.com/idrissabalde042010-jpg/lakk";
  var RELEASES = GITHUB + "/releases";
  var API_LATEST = "https://api.github.com/repos/idrissabalde042010-jpg/lakk/releases/latest";

  // Liens de repli si l'API GitHub est indisponible.
  var links = {
    appimage: RELEASES + "/download/v0.1.4/Lakk_0.1.4_amd64.AppImage",
    deb: RELEASES + "/download/v0.1.4/Lakk_0.1.4_amd64.deb",
    apk: RELEASES + "/latest/download/lakk.apk",
    ipa: RELEASES + "/latest/download/lakk.ipa"
  };

  function detectOS(ua, platform, maxTouchPoints) {
    ua = ua || "";
    platform = platform || "";
    maxTouchPoints = maxTouchPoints || 0;

    // iPadOS 13+ se présente comme un Mac : on le repère au tactile.
    var ios = /iPad|iPhone|iPod/i.test(ua) || (platform === "MacIntel" && maxTouchPoints > 1);
    var android = /Android/i.test(ua);
    var windows = /Windows/i.test(ua);
    var mac = /Macintosh|Mac OS X/i.test(ua) && !ios;
    var linux = /Linux|X11/i.test(ua) && !android;

    if (ios) return "ios";
    if (android) return "android";
    if (windows) return "windows";
    if (mac) return "mac";
    if (linux) return "linux";
    return "other";
  }

  function pickAsset(assets, suffix) {
    if (!assets || !assets.length) return null;
    var lower = suffix.toLowerCase();
    for (var i = 0; i < assets.length; i++) {
      var name = assets[i] && assets[i].name;
      if (typeof name === "string" && name.toLowerCase().slice(-lower.length) === lower) {
        return assets[i].browser_download_url || null;
      }
    }
    return null;
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setHref(id, href) {
    var el = document.getElementById(id);
    if (el) el.setAttribute("href", href);
  }

  function setHint(text) {
    var hint = document.getElementById("download-hint");
    if (!hint) return;
    hint.textContent = text || "";
    hint.hidden = !text;
  }

  var os = detectOS(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
  var smart = document.getElementById("smart-download");
  var linuxCards = document.querySelectorAll('[data-os="linux"]');

  function toggleLinuxCards(show) {
    for (var i = 0; i < linuxCards.length; i++) linuxCards[i].hidden = !show;
  }

  function applyOS() {
    var href = links.appimage;
    var label = "Télécharger pour Linux";
    var finalLabel = "Télécharger Lakk";
    var hint = "";
    var showLinux = true;
    var smartTitle = "";
    var smartSub = "";
    var smartHref = RELEASES;

    if (os === "android") {
      href = links.apk;
      label = "Télécharger l'APK Android";
      finalLabel = "Télécharger pour Android";
      showLinux = false;
      smartTitle = "Android · APK";
      smartSub = "Installation directe, hors Play Store";
      smartHref = links.apk;
    } else if (os === "ios") {
      href = links.ipa;
      label = "Télécharger l'IPA iPhone";
      finalLabel = "Télécharger pour iPhone";
      hint = "Nécessite AltStore ou TrollStore pour l'installation.";
      showLinux = false;
      smartTitle = "iPhone · IPA";
      smartSub = "AltStore ou TrollStore requis";
      smartHref = links.ipa;
    } else if (os === "windows") {
      href = RELEASES;
      label = "Bientôt sur Windows";
      finalLabel = "Voir les versions";
      hint = "Version Windows bientôt disponible. En attendant, suis les sorties sur GitHub.";
      showLinux = false;
      smartTitle = "Windows";
      smartSub = "Bientôt disponible";
    } else if (os === "mac") {
      href = RELEASES;
      label = "Bientôt sur macOS";
      finalLabel = "Voir les versions";
      hint = "Version macOS bientôt disponible. En attendant, suis les sorties sur GitHub.";
      showLinux = false;
      smartTitle = "macOS";
      smartSub = "Bientôt disponible";
    }

    setHref("hero-download", href);
    setText("hero-download-label", label);
    setHref("final-download", href);
    setText("final-download-label", finalLabel);
    setHint(hint);
    toggleLinuxCards(showLinux);

    var terminal = document.getElementById("linux-terminal");
    if (terminal) terminal.hidden = !showLinux;

    var osNames = { android: "Android", ios: "iOS", windows: "Windows", mac: "macOS", linux: "Linux", other: "Linux" };
    setText("hero-os", osNames[os]);

    if (smart) {
      smart.hidden = showLinux;
      if (!showLinux) {
        setText("smart-download-title", smartTitle);
        setText("smart-download-sub", smartSub);
        smart.setAttribute("href", smartHref);
      }
    }

    setHref("linux-appimage", links.appimage);
    setHref("linux-deb", links.deb);
  }

  function upgradeLinks() {
    if (!window.fetch) return;
    fetch(API_LATEST, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) {
        return response.ok ? response.json() : null;
      })
      .then(function (release) {
        if (!release || !release.assets) return;
        var appimage = pickAsset(release.assets, ".appimage");
        var deb = pickAsset(release.assets, ".deb");
        var apk = pickAsset(release.assets, ".apk");
        var ipa = pickAsset(release.assets, ".ipa");
        if (appimage) links.appimage = appimage;
        if (deb) links.deb = deb;
        if (apk) links.apk = apk;
        if (ipa) links.ipa = ipa;
        applyOS();
      })
      .catch(function () {
        /* on garde les liens de repli */
      });
  }

  applyOS();
  upgradeLinks();

  // Exposé pour le débogage et les vérifications.
  window.LakkDownload = { os: os, detectOS: detectOS, pickAsset: pickAsset, links: links };
})();
