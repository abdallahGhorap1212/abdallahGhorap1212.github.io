(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* ---------- Project figures: reuse the hero tile drawings ---------- */
  document.querySelectorAll(".feature-fig[data-fig]").forEach(function (fig) {
    var source = document.querySelector("#" + fig.getAttribute("data-fig") + " svg");
    if (source) fig.appendChild(source.cloneNode(true));
  });

  /* ---------- Animations: run only while on screen ---------- */
  var drawings = Array.prototype.slice.call(document.querySelectorAll("svg.anim"));
  function setRunning(svg, running) {
    svg.classList.toggle("is-off", !running);
    if (typeof svg.pauseAnimations !== "function") return;
    if (running) svg.unpauseAnimations(); else svg.pauseAnimations();
  }
  if (reduceMotion) {
    drawings.forEach(function (svg) { setRunning(svg, false); });
  } else if (hasIO) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { setRunning(entry.target, entry.isIntersecting); });
    }, { rootMargin: "80px 0px" });
    drawings.forEach(function (svg) { watcher.observe(svg); });
  }

  /* ---------- Nav: border once scrolled, mobile menu, active link ---------- */
  var nav = document.querySelector(".nav");
  var menuBtn = document.querySelector(".menu-toggle");
  var menu = document.getElementById("nav-links");

  function closeMenu() {
    if (!menu || !menuBtn) return;
    menu.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = "Menu";
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "Close" : "Menu";
    });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-links a[href^='#']"));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  if (hasIO && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (hasIO && !reduceMotion) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealEls.forEach(function (el) { revealer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Timeline line draws as you scroll ---------- */
  var timeline = document.querySelector(".timeline");
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-stuck", y > 8);
    if (timeline && !reduceMotion) {
      var rect = timeline.getBoundingClientRect();
      var progress = (window.innerHeight * 0.7 - rect.top) / rect.height;
      progress = Math.max(0, Math.min(1, progress));
      timeline.style.setProperty("--p", progress.toFixed(3));
    }
  }
  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();

  /* ---------- Copy email ---------- */
  var toast = document.querySelector(".toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  }
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () {
          showToast("Copied: " + value);
        }, function () {
          window.location.href = "mailto:" + value;
        });
      } else {
        window.location.href = "mailto:" + value;
      }
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
