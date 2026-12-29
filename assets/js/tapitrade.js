/* TapiTrade — comportements du site (sans dépendance).
   Le contenu reste lisible sans JavaScript : ce fichier n'ajoute que du confort. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, body = doc.body;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* En-tête : filet sous l'en-tête après défilement */
  var header = doc.getElementById("header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var burger = doc.getElementById("burger");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (burger) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    }
    body.style.overflow = open ? "hidden" : "";
  }
  if (burger) {
    burger.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
    doc.querySelectorAll("#mobile-menu a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* Menu « Outils » */
  var tools = doc.getElementById("tools");
  if (tools) {
    var toggle = tools.querySelector(".tools-toggle");
    var setTools = function (open) { tools.classList.toggle("is-open", open); toggle.setAttribute("aria-expanded", open ? "true" : "false"); };
    /* Avec souris, le survol a déjà ouvert le menu : le clic le garde ouvert au lieu de le refermer. */
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var hover = window.matchMedia("(hover: hover)").matches;
      setTools(hover ? true : !tools.classList.contains("is-open"));
    });
    tools.addEventListener("mouseenter", function () { if (window.matchMedia("(hover: hover)").matches) setTools(true); });
    tools.addEventListener("mouseleave", function () { if (window.matchMedia("(hover: hover)").matches) setTools(false); });
    doc.addEventListener("click", function (e) { if (!tools.contains(e.target)) setTools(false); });
  }
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (tools) { tools.classList.remove("is-open"); tools.querySelector(".tools-toggle").setAttribute("aria-expanded", "false"); }
    if (body.classList.contains("menu-open")) setMenu(false);
  });

  /* Navigation : section courante soulignée */
  var navLinks = {};
  doc.querySelectorAll(".nav > a[href^='#']").forEach(function (a) { navLinks[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(navLinks).forEach(function (k) { navLinks[k].classList.toggle("is-active", k === en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(navLinks).forEach(function (id) { var s = doc.getElementById(id); if (s) spy.observe(s); });
  }

  /* Apparitions : seulement pour ce qui est encore sous la ligne de flottaison */
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    doc.querySelectorAll(".rv").forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add("in");
      else io.observe(el);
    });
  } else {
    doc.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });
  }

  /* Film de présentation : la vidéo ne se charge qu'au clic */
  doc.querySelectorAll(".film-play").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var wrap = btn.parentNode, v = doc.createElement("video");
      v.src = btn.getAttribute("data-src");
      v.controls = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", "");
      wrap.innerHTML = ""; wrap.appendChild(v);
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });

  /* Vidéos YouTube : miniature d'abord, lecteur (youtube-nocookie) au clic */
  doc.querySelectorAll(".yt[data-yt]").forEach(function (btn) {
    var id = btn.getAttribute("data-yt"), title = btn.getAttribute("data-title") || "Vidéo TapiTrade";
    btn.setAttribute("aria-label", "Lire la vidéo : " + title);
    var img = doc.createElement("img");
    img.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    img.alt = ""; img.loading = "lazy"; img.decoding = "async";
    btn.insertBefore(img, btn.firstChild);
    var play = doc.createElement("span");
    play.className = "play";
    play.innerHTML = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M6 4.5v15l13-7.5z"/></svg>';
    btn.appendChild(play);
    btn.addEventListener("click", function () {
      var f = doc.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0&playsinline=1";
      f.title = title;
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      var box = doc.createElement("div");
      box.className = "yt"; box.appendChild(f);
      btn.replaceWith(box);
    }, { once: true });
  });

  /* Rails horizontaux : boutons précédent / suivant */
/* Témoignages écrits : extrait + « Lire plus » (texte entier si le script manque) */
  doc.querySelectorAll("figure.q").forEach(function (q) {
    var ps = q.querySelectorAll("blockquote p"), who = q.querySelector(".who");
    if (!ps.length || !who) return;
    q.classList.add("is-cut");
    if (ps.length < 2 && ps[0].scrollHeight <= ps[0].clientHeight + 2) { q.classList.remove("is-cut"); return; }
    var nom = q.querySelector(".meta b"), b = doc.createElement("button");
    b.type = "button"; b.className = "q-more"; b.lang = "fr"; b.textContent = "Lire plus";
    b.setAttribute("aria-expanded", "false");
    if (nom) b.setAttribute("aria-label", "Lire plus : témoignage de " + nom.textContent);
    b.addEventListener("click", function () {
      var cut = q.classList.toggle("is-cut");
      b.textContent = cut ? "Lire plus" : "Réduire";
      b.setAttribute("aria-expanded", String(!cut));
      if (nom) b.setAttribute("aria-label", (cut ? "Lire plus" : "Réduire") + " : témoignage de " + nom.textContent);
    });
    q.insertBefore(b, who);
  });

    doc.querySelectorAll("[data-rail]").forEach(function (b) {
    b.addEventListener("click", function () {
      var rail = doc.getElementById(b.getAttribute("data-rail"));
      if (!rail) return;
      rail.scrollBy({ left: parseInt(b.getAttribute("data-dir"), 10) * rail.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* Événements : tout ce qui porte data-at disparaît une fois passé ; le prochain Zoom est mis en avant */
  var now = Date.now(), next = null, list = doc.getElementById("zoom-dates");
  doc.querySelectorAll("#events [data-at]").forEach(function (el) {
    var at = new Date(el.getAttribute("data-at")).getTime();
    if (isNaN(at)) return;
    if (at + 2 * 3600 * 1000 < now) el.classList.add("is-past");
    else if (list && list.contains(el) && (!next || at < next.at)) next = { el: el, at: at };
  });
  if (next) next.el.classList.add("is-next");
  else if (list) { var empty = doc.getElementById("zoom-empty"); if (empty) empty.hidden = false; }
  /* Bande défilante : la date du prochain Zoom suit la liste des événements */
  doc.querySelectorAll(".zoom-next").forEach(function (el) {
    var d = next && new Date(next.at);
    el.textContent = "Prochain Zoom mensuel " + (d ? "le " + (d.getDate() === 1 ? "1er" : d.getDate()) + " " + d.toLocaleDateString("fr-FR", { month: "long" }) : "bientôt annoncé");
  });

  /* ------------------------------------------------------------------
     Hero : six piliers en orbite autour de TapiTrade
     Survol = pause · clic = le pilier vient devant · hors écran = arrêt
     ------------------------------------------------------------------ */
  (function () {
    var box = doc.getElementById("orbit");
    if (!box) return;
    var stage = box.querySelector(".orbit-stage"), cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    var lis = [].slice.call(box.querySelectorAll("li")), orbs = lis.map(function (l) { return l.firstElementChild; });
    var say = box.querySelector(".orbit-say"), sayB = say.querySelector("b"), sayS = say.querySelector("span");
    var N = lis.length, TAU = Math.PI * 2, FRONT = Math.PI / 2, STEP = TAU / N;
    var rot = FRONT, goal = null, hold = 0, over = false, seen = true, front = -1, last = 0, t = 0, W = 0, H = 0, RX = 0, RY = 0, raf = 0, sayT = 0;
    function size() {
      W = stage.clientWidth; H = stage.clientHeight;
      var d = Math.min(window.devicePixelRatio || 1, 2), bw = orbs[0].offsetWidth, bh = orbs[0].offsetHeight;
      cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      RX = Math.min(300, W / 2 - bw * 0.54); RY = H / 2 - bh * 0.62;
    }
    function setFront(i) {
      if (i === front) return;
      front = i;
      orbs.forEach(function (o, k) { o.classList.toggle("is-front", k === i); });
      say.classList.add("is-out"); clearTimeout(sayT);
      sayT = setTimeout(function () {
        sayB.textContent = orbs[i].querySelector(".nm").textContent; sayS.textContent = orbs[i].getAttribute("data-q");
        say.classList.remove("is-out");
      }, reduce ? 0 : 220);
    }
    function ring(k, a) { cx.beginPath(); cx.ellipse(W / 2, H / 2, RX * k, RY * k, 0, 0, TAU); cx.strokeStyle = "rgba(140,178,255," + a + ")"; cx.lineWidth = 1.2; cx.stroke(); }
    function draw() {
      var best = 0, bz = -2, pos = [];
      for (var i = 0; i < N; i++) {
        var a = rot + i * STEP, x = Math.cos(a) * RX, z = Math.sin(a), y = z * RY, s = 0.93 + z * 0.13;
        pos.push([x, y, z]);
        lis[i].style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + s.toFixed(3) + ")";
        lis[i].style.zIndex = Math.round(50 + z * 40);
        lis[i].style.opacity = (0.88 + z * 0.12).toFixed(2);
        if (z > bz) { bz = z; best = i; }
      }
      setFront(best);
      cx.clearRect(0, 0, W, H);
      ring(1, 0.3); ring(0.7, 0.13); ring(1.17, 0.1);
      pos.forEach(function (p, k) {
        var on = k === best, X = W / 2 + p[0], Y = H / 2 + p[1], g = cx.createLinearGradient(X, Y, W / 2, H / 2);
        g.addColorStop(0, on ? "rgba(236,208,145,.9)" : "rgba(120,165,255,.34)"); g.addColorStop(1, on ? "rgba(236,208,145,.75)" : "rgba(120,165,255,.55)");
        cx.beginPath(); cx.moveTo(X, Y); cx.lineTo(W / 2, H / 2); cx.strokeStyle = g; cx.lineWidth = on ? 3.5 : 1.4; cx.stroke();
        for (var q = 0; q < 2; q++) {            /* la lumière voyage du pilier vers TapiTrade */
          var u = (t * 0.32 + k * 0.17 + q * 0.5) % 1, px = X + (W / 2 - X) * u, py = Y + (H / 2 - Y) * u;
          cx.beginPath(); cx.arc(px, py, on ? 3.6 : 2.2, 0, TAU); cx.fillStyle = "rgba(225,236,255," + (on ? 1 : 0.7) * Math.sin(u * Math.PI) + ")"; cx.fill();
        }
      });
    }
    function tick(ts) {
      raf = 0;
      var dt = Math.min((ts - last) / 1000, 0.05); last = ts; t += dt;
      if (goal !== null) {
        rot += (goal - rot) * Math.min(1, dt * 4.5);
        if (Math.abs(goal - rot) < 0.002) { rot = goal; goal = null; hold = 5; }
      } else if (hold > 0) { if (!over) hold -= dt; }
      else if (!over) rot += dt * 0.17;
      draw(); go();
    }
    function go() { if (!raf && seen && !doc.hidden && !reduce) raf = requestAnimationFrame(tick); }
    lis.forEach(function (l, i) {
      orbs[i].addEventListener("click", function () {
        var d = (FRONT - (rot + i * STEP)) % TAU;
        if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
        if (reduce) { rot += d; draw(); } else { hold = 0; goal = rot + d; go(); }
      });
    });
    stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over = true; });
    stage.addEventListener("pointerleave", function () { over = false; });
    stage.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) over = true; });
    stage.addEventListener("focusout", function () { over = false; });
    window.addEventListener("resize", function () { size(); draw(); });
    doc.addEventListener("visibilitychange", function () { last = performance.now(); go(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; last = performance.now(); go(); }).observe(stage);
    size(); draw(); last = performance.now(); go();
  })();

  /* ------------------------------------------------------------------
     Méthode : les piliers montent, la décision se pose ; en enlever un la fait pencher
     ------------------------------------------------------------------ */
  (function () {
    var tp = doc.getElementById("temple");
    if (!tp) return;
    var deck = tp.querySelector(".deck"), word = tp.querySelector(".deck-t");
    var cols = [].slice.call(tp.querySelectorAll(".col")), notes = [].slice.call(tp.querySelectorAll(".pillar-notes article"));
    var say = doc.querySelector(".temple-say"), sayB = say.querySelector("b"), sayS = say.querySelector("span");
    var b0 = sayB.textContent, s0 = sayS.textContent, touched = false;
    function lean() {
      var off = [], ang = 0, side = 0;
      cols.forEach(function (c, i) {
        var o = c.classList.contains("is-off");
        c.setAttribute("aria-pressed", o ? "true" : "false"); notes[i].classList.toggle("is-off", o);
        if (o) { off.push(i); side += (i - 2.5); }
      });
      if (off.length === cols.length) { deck.style.transformOrigin = "50% 100%"; deck.style.transform = "translateY(70px)"; }
      else if (!off.length) deck.style.transform = "";
      else {
        /* la plateforme bascule du côté du vide, en appui sur le pilier restant le plus proche */
        var right = side >= 0, p = right ? 5 : 0;
        while (cols[p].classList.contains("is-off")) p += right ? -1 : 1;
        if (!off.some(function (i) { return right ? i > p : i < p; })) p = right ? Math.max(0, Math.min.apply(0, off) - 1) : Math.min(5, Math.max.apply(0, off) + 1);
        ang = Math.min(4.2, 1.1 + Math.abs(side) * 0.45) * (right ? 1 : -1) * (tp.clientWidth < 700 ? 1.5 : 1);
        deck.style.transformOrigin = ((p + 0.5) / 6 * 100) + "% 100%";
        deck.style.transform = "rotate(" + ang + "deg)";
      }
      word.textContent = off.length ? "Ta décision vacille" : "Ta décision";
      if (off.length === 1) {
        sayB.textContent = notes[off[0]].querySelector("h3").textContent + " en moins : " + notes[off[0]].querySelector(".q").textContent;
        sayS.textContent = "Sans réponse à cette question, la décision vacille.";
      } else { sayB.textContent = b0; sayS.textContent = s0; }
    }
    cols.forEach(function (c) { c.addEventListener("click", function () { touched = true; c.classList.toggle("is-off"); lean(); }); });
    function settle() { tp.classList.add("is-up"); tp.classList.remove("is-rising"); }
    if (reduce || !("IntersectionObserver" in window)) { settle(); return; }
    var io2 = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      io2.disconnect();
      tp.classList.add("is-rising"); void tp.offsetWidth; tp.classList.add("is-up");
      setTimeout(settle, 2600);
      /* une seule démonstration : le dernier pilier s'éteint, puis revient */
      setTimeout(function () { if (!touched) { cols[5].classList.add("is-off"); lean(); } }, 3600);
      setTimeout(function () { if (!touched) { cols[5].classList.remove("is-off"); lean(); } }, 6600);
    }, { threshold: 0.3 });
    io2.observe(tp);
  })();

  /* Année du pied de page */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
