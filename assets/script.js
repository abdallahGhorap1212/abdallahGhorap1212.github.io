(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* ---------- Try-it lab: three small demos with made-up data ---------- */
  var lab = document.querySelector(".lab");
  if (lab) {
    var tabs = Array.prototype.slice.call(lab.querySelectorAll('[role="tab"]'));
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });

    var money = function (n) {
      return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " EGP";
    };
    var out = function (name) { return lab.querySelector('[data-out="' + name + '"]'); };
    var logList = function (name) { return lab.querySelector('[data-log="' + name + '"]'); };
    var log = function (name, state, lead, rest) {
      var list = logList(name);
      var li = document.createElement("li");
      var strong = document.createElement("strong");
      li.className = state;
      strong.textContent = lead;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(" " + rest));
      list.appendChild(li);
      while (list.children.length > 3) list.removeChild(list.firstChild);
    };

    // 1. The same order paid twice is charged once.
    var paid = false;
    var attempts = 0;
    var pay = function () {
      attempts += 1;
      if (!paid) {
        paid = true;
        out("charged").textContent = money(250);
        log("twice", "is-good", "Charged 250.00 EGP.", "Order #1042 is paid.");
      } else {
        log("twice", "is-held", "Try " + attempts + ": same order.", "Recognized as a repeat, nothing charged.");
      }
    };
    var resetTwice = function () {
      paid = false;
      attempts = 0;
      logList("twice").textContent = "";
      out("charged").textContent = money(0);
    };

    // 2. A message whose amount was changed after signing is refused.
    var amountInput = document.getElementById("fake-amount");
    var realAmount = "250.00";
    var demoKey = "demo key shared by the gateway and the shop";
    var realSignature = null;
    var hex = function (buffer) {
      return Array.prototype.map.call(new Uint8Array(buffer), function (x) {
        return ("0" + x.toString(16)).slice(-2);
      }).join("");
    };
    var sign = function (text) {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        var enc = new TextEncoder();
        return window.crypto.subtle
          .importKey("raw", enc.encode(demoKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
          .then(function (key) { return window.crypto.subtle.sign("HMAC", key, enc.encode(text)); })
          .then(hex);
      }
      var h = 2166136261;
      var s = demoKey + "|" + text;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return Promise.resolve(("00000000" + (h >>> 0).toString(16)).slice(-8));
    };
    var signedText = function (amount) { return "order 1042, status paid, amount " + amount; };
    var normalAmount = function (value) {
      var n = parseFloat(String(value).replace(/,/g, ""));
      return isFinite(n) && n >= 0 ? n.toFixed(2) : null;
    };
    var defaultVerdict = function () {
      var v = out("verdict");
      v.className = "verdict";
      v.textContent = "Change the amount, then check the message.";
    };
    sign(signedText(realAmount)).then(function (sig) {
      realSignature = sig;
      out("signature").textContent = sig.slice(0, 24) + "…";
    });
    var verify = function () {
      var v = out("verdict");
      var amount = normalAmount(amountInput.value);
      if (amount === null) {
        v.className = "verdict is-bad";
        v.textContent = "Type an amount first.";
        return;
      }
      sign(signedText(amount)).then(function (sig) {
        if (sig === realSignature) {
          v.className = "verdict is-good";
          v.textContent = "Accepted. The signature matches, so the gateway really reported " + money(+amount) + ".";
        } else {
          v.className = "verdict is-bad";
          v.textContent = "Rejected. The signature was made for " + money(+realAmount) + ", not " + money(+amount) +
            ". Without the gateway's secret key nobody can sign the new amount, so the shop ignores the message.";
        }
      });
    };
    amountInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); verify(); }
    });

    // 3. A payment can only be refunded once.
    var refunded = false;
    var refund = function () {
      if (!refunded) {
        refunded = true;
        out("refunded").textContent = money(250);
        out("balance").textContent = money(750);
        log("refund", "is-good", "Refunded 250.00 EGP.", "The amount is held from the merchant's balance.");
      } else {
        log("refund", "is-held", "Already refunded.", "Nothing is sent a second time.");
      }
    };
    var resetRefund = function () {
      refunded = false;
      logList("refund").textContent = "";
      out("refunded").textContent = money(0);
      out("balance").textContent = money(1000);
    };

    lab.addEventListener("click", function (e) {
      var act = e.target.closest("[data-act]");
      var reset = e.target.closest("[data-reset]");
      if (act) {
        var what = act.getAttribute("data-act");
        if (what === "pay") pay();
        else if (what === "verify") verify();
        else if (what === "refund") refund();
      } else if (reset) {
        var which = reset.getAttribute("data-reset");
        if (which === "twice") resetTwice();
        else if (which === "refund") resetRefund();
        else if (which === "fake") { amountInput.value = realAmount; defaultVerdict(); }
      }
    });
  }

  /* ---------- Navbar ---------- */
  var navbar = document.querySelector(".navbar");
  var menuBtn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");

  function setMenu(open) {
    menu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
    });
  }

  window.addEventListener("scroll", function () {
    if (navbar) navbar.classList.toggle("scrolled", window.scrollY > 10);
  }, { passive: true });

  // highlight the menu link of the section on screen (none for sections that aren't in the menu)
  var links = Array.prototype.slice.call(document.querySelectorAll(".menu a[href^='#']"));
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("active", !!entry.target.id && a.getAttribute("href") === "#" + entry.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section").forEach(function (section) { spy.observe(section); });
  }

  /* ---------- Typing effect ---------- */
  var typed = document.querySelector("[data-rotate]");
  if (typed && !reduceMotion) {
    var words = JSON.parse(typed.getAttribute("data-rotate"));
    var w = 0;
    var c = words[0].length;
    var deleting = true;
    var tick = function () {
      var word = words[w];
      c += deleting ? -1 : 1;
      typed.textContent = word.slice(0, c);
      var delay = deleting ? 40 : 80;
      if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      else if (!deleting && c === words[w].length) { deleting = true; delay = 1800; }
      window.setTimeout(tick, delay);
    };
    window.setTimeout(tick, 2000);
  }

  /* ---------- Fade in on scroll ---------- */
  var items = document.querySelectorAll(".reveal");
  if (hasIO && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el) { observer.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Copy email ---------- */
  var toast = document.querySelector(".toast");
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("show"); }, 2200);
  }
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-copy");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { showToast("Email copied!"); }, function () {
          window.location.href = "mailto:" + email;
        });
      } else {
        window.location.href = "mailto:" + email;
      }
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
