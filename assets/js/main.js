// Menü, Vollbild-Galerie, Video (erst nach Klick laden) und Anfrage-Formular
(function () {
  "use strict";

  /* ---------- Menü am Handy ---------- */
  var knopf = document.querySelector(".menue-knopf");
  var menue = document.getElementById("menue");
  if (knopf && menue) {
    var schalteMenue = function (offen) {
      menue.hidden = !offen;
      knopf.setAttribute("aria-expanded", String(offen));
      knopf.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
    };
    knopf.addEventListener("click", function () { schalteMenue(menue.hidden); });
    // Tippen daneben oder Escape schließt das Menü
    document.addEventListener("pointerdown", function (e) {
      if (!menue.hidden && !menue.contains(e.target) && !knopf.contains(e.target)) schalteMenue(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menue.hidden) { schalteMenue(false); knopf.focus(); }
    });
  }

  /* ---------- Vollbild-Galerie ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-galerie] a")).filter(function (a) { return a.querySelector("img"); });
  if (links.length) {
    // Seitenverhältnis jedes Fotos für das Ziegel-Raster setzen
    links.forEach(function (a) {
      var img = a.querySelector("img");
      var setze = function () {
        if (img.naturalWidth) a.style.setProperty("--r", (img.naturalWidth / img.naturalHeight).toFixed(3));
      };
      if (img.complete) setze(); else img.addEventListener("load", setze);
    });
    var box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Foto im Vollbild");
    box.innerHTML =
      '<img class="lightbox__bild" alt="">' +
      '<button type="button" class="lightbox__zu" aria-label="Schließen">✕</button>' +
      '<button type="button" class="lightbox__zurueck" aria-label="Vorheriges Foto">←</button>' +
      '<button type="button" class="lightbox__weiter" aria-label="Nächstes Foto">→</button>' +
      '<p class="lightbox__zaehler"></p>';
    document.body.appendChild(box);
    var bild = box.querySelector(".lightbox__bild");
    var zaehler = box.querySelector(".lightbox__zaehler");
    var aktuell = 0;

    var zeige = function (i) {
      aktuell = (i + links.length) % links.length;
      var a = links[aktuell];
      bild.src = a.href;
      bild.alt = a.querySelector("img").alt;
      zaehler.textContent = (aktuell + 1) + " / " + links.length;
      // nächstes Bild schon vorladen
      new Image().src = links[(aktuell + 1) % links.length].href;
    };
    var oeffne = function (i) {
      zeige(i);
      if (box.showModal) box.showModal(); else box.setAttribute("open", "");
      document.body.style.overflow = "hidden";
    };
    var schliesse = function () {
      if (box.close) box.close(); else box.removeAttribute("open");
    };
    box.addEventListener("close", function () {
      document.body.style.overflow = "";
      links[aktuell].focus();
    });

    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) { e.preventDefault(); oeffne(i); });
    });
    box.querySelector(".lightbox__zu").addEventListener("click", schliesse);
    box.querySelector(".lightbox__zurueck").addEventListener("click", function () { zeige(aktuell - 1); });
    box.querySelector(".lightbox__weiter").addEventListener("click", function () { zeige(aktuell + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) schliesse(); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") zeige(aktuell - 1);
      if (e.key === "ArrowRight") zeige(aktuell + 1);
    });

    // Wischen
    var startX = null, startY = null;
    box.addEventListener("touchstart", function (e) {
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
    }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) zeige(aktuell + (dx < 0 ? 1 : -1));
      else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) schliesse();
      startX = null;
    });
    // Tippen auf das Bild: links zurück, rechts weiter
    bild.addEventListener("click", function (e) {
      var r = bild.getBoundingClientRect();
      zeige(aktuell + (e.clientX - r.left < r.width / 3 ? -1 : 1));
    });
  }

  /* ---------- Bewegung: Inhalte beim Scrollen sanft einblenden ---------- */
  var ruhig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!ruhig && "IntersectionObserver" in window) {
    var beobachter = new IntersectionObserver(function (eintraege) {
      var nr = 0;
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.transitionDelay = (nr++ * 80) + "ms";
        e.target.classList.add("ist-da");
        beobachter.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    var ziele = document.querySelectorAll(".abschnitt h2, .kacheln > li, .karten > li, .bewertung, .archiv__jahr, .kunden > li, .galerie__bild, .bilderraster a, .paar, .bildtext, .erzaehlung, .zitat, .breit figcaption");
    Array.prototype.forEach.call(ziele, function (el) {
      // Was beim Laden schon zu sehen ist, bleibt stehen
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      el.classList.add("wartet");
      beobachter.observe(el);
    });
  }

  /* ---------- Startseite: stummer Videoloop über dem Titelbild ---------- */
  var film = document.querySelector(".held__video");
  var sparen = navigator.connection && navigator.connection.saveData;
  if (film && !ruhig && !sparen) {
    var pause = document.querySelector(".held__pause");
    film.addEventListener("playing", function () { film.classList.add("ist-da"); pause.hidden = false; });
    film.muted = true;
    film.src = film.getAttribute("data-src");
    var start = function () { var p = film.play(); if (p) p.catch(function () {}); };
    start();
    pause.addEventListener("click", function () {
      var an = film.paused;
      if (an) start(); else film.pause();
      pause.classList.toggle("ist-angehalten", !an);
      pause.setAttribute("aria-label", an ? "Video anhalten" : "Video abspielen");
    });
  }

  /* ---------- Umschalter Firmen / DJs ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-umschalter]"), function (el) {
    var reiter = Array.prototype.slice.call(el.querySelectorAll('[role="tab"]'));
    var waehle = function (r) {
      reiter.forEach(function (x) {
        var an = x === r;
        x.setAttribute("aria-selected", String(an));
        x.tabIndex = an ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).hidden = !an;
      });
    };
    reiter.forEach(function (r, i) {
      r.addEventListener("click", function () { waehle(r); });
      r.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        var n = reiter[(i + (e.key === "ArrowRight" ? 1 : reiter.length - 1)) % reiter.length];
        waehle(n);
        n.focus();
      });
    });
  });

  /* ---------- Video erst nach Klick laden (Datenschutz) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-video]"), function (el) {
    var url = el.getAttribute("data-video");
    var yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
    var vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    var src = yt ? "https://www.youtube-nocookie.com/embed/" + yt[1] + "?autoplay=1&rel=0"
            : vm ? "https://player.vimeo.com/video/" + vm[1] + "?autoplay=1&dnt=1"
            : null;
    var start = el.querySelector(".video__start");
    if (!src) { start.querySelector("span:last-of-type").textContent = "Video-Link fehlt"; return; }
    start.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = src;
      f.title = "Video";
      f.allow = "autoplay; fullscreen; picture-in-picture";
      f.allowFullscreen = true;
      el.innerHTML = "";
      el.appendChild(f);
    });
  });

  /* ---------- Anfrage-Formular ---------- */
  var form = document.querySelector("[data-formular]");
  if (form) {
    // ?leistung=events vorauswählen (von den Leistungs-Seiten)
    var slug = new URLSearchParams(location.search).get("leistung");
    if (slug) {
      var vorwahl = form.querySelector('[data-slug="' + slug.replace(/[^\w-]/g, "") + '"]');
      if (vorwahl) vorwahl.checked = true;
    }

    // Mindestens eine Leistung ist Pflicht, "Sonstiges" blendet ein Textfeld ein
    var leistungen = Array.prototype.slice.call(form.querySelectorAll('[name="Leistung"]'));
    var sonstiges = form.querySelector("[data-sonstiges]");
    var sonstigesFeld = form.querySelector("[data-sonstiges-feld]");
    var pruefeLeistungen = function () {
      var eine = leistungen.some(function (x) { return x.checked; });
      leistungen[0].setCustomValidity(eine ? "" : "Bitte wähle mindestens eine Leistung aus.");
      sonstigesFeld.hidden = !sonstiges.checked;
    };
    leistungen.forEach(function (x) { x.addEventListener("change", pruefeLeistungen); });
    pruefeLeistungen();

    // Daten für die Benachrichtigungs-Mail aufbereiten: feste Reihenfolge,
    // leere Felder mit Strich (Netlify zeigt sie sonst als Lücke), Datum als TT.MM.JJJJ, aussagekräftiger Betreff
    var anfrageDaten = function (f) {
      var fd = new FormData(f);
      var datum = fd.get("Wunschdatum") || "";
      var m = datum.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) datum = m[3] + "." + m[2] + "." + m[1];
      var werte = {
        "Name": fd.get("Name"),
        "email": fd.get("email"),
        "Leistung": fd.getAll("Leistung").join(", "),
        "Sonstiges": sonstiges.checked ? fd.get("Sonstiges") : "",
        "Foto oder Video": fd.get("Foto oder Video"),
        "Wunschdatum": datum,
        "Ort": fd.get("Ort"),
        "Budget": fd.get("Budget"),
        "Nachricht": fd.get("Nachricht"),
        "Datenschutz": fd.get("Datenschutz")
      };
      var betreff = "Anfrage: " + [werte.Leistung, datum, werte.Name].filter(Boolean).join(" · ");
      var p = new URLSearchParams();
      p.append("form-name", fd.get("form-name"));
      p.append("subject", betreff);
      if (fd.get("bot-field")) p.append("bot-field", fd.get("bot-field"));
      Object.keys(werte).forEach(function (k) {
        var v = (werte[k] || "").toString().trim();
        p.append(k, v || "–");
      });
      return p;
    };

    var status = form.querySelector(".formular__status");
    var danke = document.querySelector(".danke");
    danke.querySelector("[data-neue-anfrage]").addEventListener("click", function () {
      danke.hidden = true;
      form.hidden = false;
      form.querySelector("#f-name").focus();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var senden = form.querySelector('button[type="submit"]');
      senden.disabled = true;
      status.textContent = "Wird gesendet …";
      fetch(form.getAttribute("action"), {
        method: "POST",
        body: anfrageDaten(form).toString(),
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        status.textContent = "";
        form.reset();
        pruefeLeistungen();
        senden.disabled = false;
        form.hidden = true;
        danke.hidden = false;
        danke.focus();
      }).catch(function () {
        senden.disabled = false;
        status.textContent = "Das hat leider nicht geklappt. Bitte versuch es noch einmal oder schreib mir direkt per E-Mail.";
      });
    });
  }
})();
