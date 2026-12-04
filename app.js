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
})();
