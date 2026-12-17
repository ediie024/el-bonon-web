(() => {
  const WA_NUMBER = "51971385958";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const html = document.documentElement;

  // ================= LOGO REAL, EN PIEZAS =================
  // El logo real (img/logo.jpg) entero: entra con rebote y luego flota; al tocarlo salta.
  const NS = "http://www.w3.org/2000/svg";
  const PIECES = [["whole", 0, 0, -12, .5, 0]]; // el logo entero: solo cambia de escala/giro al entrar
  let logoUid = 0;
  function makeLogo(mod) {
    const id = ++logoUid;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 480 480");
    svg.setAttribute("class", "logo" + (mod ? ` logo--${mod}` : ""));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Logo de El Boñon: un cocinero con cucharón y el letrero El Boñon Restaurant, sabor cajamarquino");
    const defs = document.createElementNS(NS, "defs");
    const cc = document.createElementNS(NS, "clipPath"); cc.id = `lc-${id}`;
    const ci = document.createElementNS(NS, "circle"); ci.setAttribute("cx", 240); ci.setAttribute("cy", 240); ci.setAttribute("r", 240);
    cc.append(ci); defs.append(cc); svg.append(defs);
    PIECES.forEach(([cls, dx, dy, r, sc, d]) => {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", `p ${cls}`);
      g.setAttribute("style", `--dx:${dx};--dy:${dy};--r:${r};--s:${sc};--d:${d}s`);
      const im = document.createElementNS(NS, "image");
      im.setAttribute("href", "img/logo.jpg");
      im.setAttribute("width", "480"); im.setAttribute("height", "480");
      im.setAttribute("clip-path", `url(#lc-${id})`);
      g.append(im); svg.append(g);
    });
    return svg;
  }
  const mount = (host, mod) => { const svg = makeLogo(mod); host.append(svg); return svg; };
  const splashLogo = mount($('[data-logo="splash"]'));
  const miniLogo = mount($('[data-logo="mini"]'), "mini");
  const stageLogo = mount($('[data-logo="stage"]'), "scrub");
  miniLogo.setAttribute("aria-hidden", "true");
  miniLogo.removeAttribute("role");

  // ================= PANTALLA DE ENTRADA =================
  const splash = $("#splash");
  const name = $("#splash-name");
  name.setAttribute("aria-label", "El Boñon");
  name.replaceChildren(...[..."El Boñon"].map((ch, i) => {
    const s = document.createElement("span");
    s.textContent = ch === " " ? " " : ch;
    s.style.setProperty("--i", i);
    s.setAttribute("aria-hidden", "true");
    return s;
  }));

  function endSplash() {
    if (!html.classList.contains("splash-on")) return;
    splash.classList.add("leave");
    setTimeout(() => { html.classList.remove("splash-on"); splash.remove(); }, 950);
  }

  if (html.classList.contains("splash-on")) {
    try { sessionStorage.setItem("bonon-splash", "1"); } catch (e) {}
    splashLogo.classList.add("is-exploded");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      splashLogo.classList.remove("is-exploded");
      setTimeout(() => name.classList.add("in"), 1000);
      setTimeout(() => splashLogo.classList.add("is-idle"), 1400);
    }));
    setTimeout(endSplash, 3000);
    splash.addEventListener("click", endSplash);
    addEventListener("keydown", e => { if (e.key === "Escape") endSplash(); });
  } else {
    splash.remove();
  }

  // ================= MASCOTA: entra sola al aparecer en pantalla (no depende del scroll) =================
  const stage = $("#stage");
  stageLogo.classList.add("is-exploded");
  const stageIO = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    stageIO.disconnect();
    stageLogo.classList.remove("is-exploded");
    setTimeout(() => stageLogo.classList.add("is-idle"), 1300);
  }, { threshold: .35 });
  stageIO.observe(stage);

  // saludo al tocar
  const mascot = $("#mascot");
  const bubble = $("#bubble");

  const greetings = ["¡Bienvenido!", "¡Buen provecho!", "¿Ya reservaste tu mesa?", "¡Hoy hay lechón al palo!"];
  let gi = 0, bubbleTimer;
  mascot.addEventListener("click", () => {
    stageLogo.classList.remove("oink");
    void stageLogo.getBoundingClientRect();
    stageLogo.classList.add("oink");
    bubble.textContent = greetings[gi++ % greetings.length];
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { bubble.classList.remove("show"); stageLogo.classList.remove("oink"); }, 2200);
  });

  // ================= CARTA =================
  // Precios y platos: lista de precios publicada por el restaurante en Instagram.
  // Cuy frito y costillitas aparecen en sus redes pero sin precio publicado.
  const MENU = {
    lechon: {
      photos: ["img/fb04.jpg"],
      items: [
        ["Porción personal de lechón", "Una porción, con arroz, papa, ensalada y ají.", "S/ 30"],
        ["Lechón al palo · 6 personas", "Con arroz, papa, ensalada y ají.", "S/ 170"],
        ["1/4 de lechón al palo", "Con arroz, papa, ensalada y ají.", "S/ 170"],
        ["1/2 lechón al palo · 12 personas", "Con arroz, papa, ensalada y ají.", "S/ 320"],
        ["1 lechón entero · 25 personas", "Para celebrar en grupo. Con arroz, papa, ensalada y ají.", "S/ 650"]
      ]
    },
    barro: {
      photos: [],
      items: [
        ["Gallina al barro · 6 personas", "Cocida en barro. Con arroz, papa, ensalada y ají.", "S/ 130"],
        ["Gallina a la olla · 6 personas", "Con arroz, papa, ensalada y ají.", "S/ 120"]
      ]
    },
    cuy: {
      photos: ["img/cuy.jpg", "img/plato.jpg"],
      items: [
        ["Cuy frito", "Plato típico de Cajamarca, con mote. Pregunta por el precio.", ""],
        ["Costillitas de lechón", "Doradas a la brasa, con papa, choclo y ensalada. Pregunta por el precio.", ""]
      ]
    },
    bebidas: {
      photos: [],
      items: [
        ["Jarra de limonada o marcuyá", "", "S/ 10"],
        ["Cerveza", "Pilsen, Cristal o Cusqueña.", "S/ 10"],
        ["Gaseosa de 2 litros", "", "S/ 15"],
        ["Gaseosa de 1 litro", "", "S/ 8"],
        ["Gordita", "", "S/ 5"],
        ["Agua mineral", "", "S/ 3"]
      ]
    }
  };

  const list = $("#panel");
  const photo = $("#photo");
  // fotos de la carta: una capa por imagen, se cruzan al cambiar de pestaña
  const photoLayers = {};
  [...new Set(Object.values(MENU).flatMap(m => m.photos))].forEach(src => {
    const im = document.createElement("img");
    im.src = src; im.alt = ""; im.loading = "lazy";
    photo.append(im); photoLayers[src] = im;
  });
  const fallback = document.createElement("img");
  fallback.src = "img/logo.jpg"; fallback.alt = ""; fallback.className = "logo-fallback";
  photo.append(fallback);
  let photoTimer;
  function showPhoto(srcs, k) {
    Object.entries(photoLayers).forEach(([src, im]) => im.classList.toggle("on", src === srcs[k]));
    fallback.classList.toggle("on", srcs.length === 0);
  }
  function showPhotos(cat) {
    const srcs = MENU[cat].photos;
    showPhoto(srcs, 0);
    clearInterval(photoTimer);
    if (srcs.length > 1 && !reduce) {
      let k = 0;
      photoTimer = setInterval(() => { k = (k + 1) % srcs.length; showPhoto(srcs, k); }, 3200);
    }
  }
  const tabs = $$(".tabs [role=tab]");
  const pill = $(".tabs__pill");

  function movePill(tab) {
    pill.style.width = tab.offsetWidth + "px";
    pill.style.height = tab.offsetHeight + "px";
    pill.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
  }
  function renderMenu(cat) {
    list.replaceChildren(...MENU[cat].items.map(([nm, desc, price], i) => {
      const li = document.createElement("li");
      li.className = "dish";
      li.style.animationDelay = `${i * 70}ms`;
      li.style.setProperty("--i", i);
      const h = document.createElement("h3"); h.textContent = nm;
      li.append(h);
      if (desc) { const p = document.createElement("p"); p.textContent = desc; li.append(p); }
      const pr = document.createElement("span");
      pr.className = "price" + (price ? "" : " price--ask");
      pr.textContent = price || "Consultar";
      li.append(pr);
      return li;
    }));
    list.setAttribute("aria-labelledby", `tab-${cat}`);
    showPhotos(cat);
  }
  function selectTab(tab, focus) {
    tabs.forEach(t => { t.setAttribute("aria-selected", t === tab); t.tabIndex = t === tab ? 0 : -1; });
    renderMenu(tab.dataset.cat);
    movePill(tab);
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      selectTab(tabs[(i + dir + tabs.length) % tabs.length], true);
    });
  });
  selectTab(tabs[0]);
  pill.style.transition = "none";
  requestAnimationFrame(() => requestAnimationFrame(() => { pill.style.transition = ""; }));
  addEventListener("resize", () => { const cur = $(".tabs [aria-selected=true]"); pill.style.transition = "none"; movePill(cur); requestAnimationFrame(() => { pill.style.transition = ""; }); });
  document.fonts?.ready.then(() => { pill.style.transition = "none"; movePill($(".tabs [aria-selected=true]")); requestAnimationFrame(() => { pill.style.transition = ""; }); });

  // ================= MENÚ MÓVIL =================
  const btn = $(".menu-btn");
  const nav = $("#nav");
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", open);
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", e => {
    if (e.target.closest("a")) { btn.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { btn.click(); btn.focus(); }
  });

  // ================= SCROLL: barra, progreso, paralaje, mascota =================
  const bar = $("#bar");
  const progress = $("#progress");
  const heroPhoto = $(".hero__photo");
  const hero = $(".hero");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    bar.classList.toggle("is-stuck", y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    if (!reduce) {
      const hy = Math.min(y, hero.offsetHeight);
      heroPhoto.style.transform = `translateY(${(hy * 0.18).toFixed(1)}px)`;
    }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // ================= REVELADO =================
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  // las fotos tienen clip-path (el observador las vería vacías), así que se observa el contenedor
  $$(".wipe").forEach((el, i) => el.style.setProperty("--w", i));
  const bentoIO = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { $$(".wipe", en.target).forEach(f => f.classList.add("in")); bentoIO.unobserve(en.target); } });
  }, { threshold: 0.12 });
  bentoIO.observe($(".bento"));
  $$(".reveal").forEach(el => io.observe(el));

  // ================= RESERVA POR WHATSAPP =================
  const form = $("#form");
  const fecha = $("#fecha");
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  fecha.min = today;

  const rules = {
    nombre: v => v.trim().length >= 2 || "Escribe tu nombre.",
    fecha: v => (v && v >= today) || "Elige un día desde hoy.",
    hora: v => !!v || "Elige una hora.",
    personas: v => (Number(v) >= 1 && Number(v) <= 60) || "Indica entre 1 y 60 personas."
  };
  function check(n) {
    const el = form.elements[n];
    const res = rules[n](el.value);
    const ok = res === true;
    el.closest(".field").toggleAttribute("data-invalid", !ok);
    el.setAttribute("aria-invalid", !ok);
    $(`.err[data-for=${n}]`, form).textContent = ok ? "" : res;
    return ok;
  }
  Object.keys(rules).forEach(n => {
    const el = form.elements[n];
    const err = $(`.err[data-for=${n}]`, form);
    err.id = `err-${n}`; err.setAttribute("role", "alert"); el.setAttribute("aria-describedby", err.id);
    el.addEventListener("blur", () => check(n));
    el.addEventListener("input", () => el.closest(".field").hasAttribute("data-invalid") && check(n));
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const results = Object.keys(rules).map(check);
    if (results.includes(false)) { $("[aria-invalid=true]", form)?.focus(); return; }
    const d = new Date(fecha.value + "T12:00:00");
    const dia = d.toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
    const msg = `Hola, quisiera reservar una mesa en El Boñon.\nNombre: ${form.nombre.value.trim()}\nDía: ${dia}\nHora: ${form.hora.value}\nPersonas: ${Number(form.personas.value)}\n¿Tienen disponibilidad?`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  // ================= EXTRAS: brasas, títulos, inclinación, imán, foco =================
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Brasas que suben sobre la foto del hero
  const cv = $(".embers");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, run = false, raf = 0;
    const N = innerWidth < 720 ? 26 : 52;
    const sparks = [];
    const spawn = (s, init) => Object.assign(s || {}, {
      x: Math.random() * W, y: init ? Math.random() * H : H + 10,
      r: .8 + Math.random() * 2.2, v: 18 + Math.random() * 42, ph: Math.random() * 6.28,
      sw: 10 + Math.random() * 26, life: 0, max: 5 + Math.random() * 6, hue: 28 + Math.random() * 20
    });
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size(); addEventListener("resize", size);
    for (let i = 0; i < N; i++) sparks.push(spawn(null, true));
    let last = 0;
    const tick = t => {
      if (!run) return;
      const dt = Math.min((t - last) / 1000 || 0, .05); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (const p of sparks) {
        p.life += dt; p.y -= p.v * dt;
        const x = p.x + Math.sin(p.life * 1.2 + p.ph) * p.sw;
        const k = p.life / p.max;
        if (k >= 1 || p.y < -10) { spawn(p); continue; }
        const a = Math.sin(Math.PI * Math.min(k * 1.6, 1)) * (1 - k) * .95;
        const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 5);
        g.addColorStop(0, `hsla(${p.hue + 14},100%,72%,${a})`);
        g.addColorStop(.35, `hsla(${p.hue},100%,55%,${a * .5})`);
        g.addColorStop(1, `hsla(${p.hue},100%,45%,0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, p.y, p.r * 5, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const go = on => { if (on && !run) { run = true; last = performance.now(); raf = requestAnimationFrame(tick); } else if (!on) { run = false; cancelAnimationFrame(raf); } };
    new IntersectionObserver(([e]) => go(e.isIntersecting && !document.hidden), { threshold: 0 }).observe(hero);
    document.addEventListener("visibilitychange", () => go(!document.hidden));
  }

  // Títulos: palabra por palabra
  const heads = $$("h2.display");
  heads.forEach(h2 => {
    const txt = h2.textContent.trim();
    h2.setAttribute("aria-label", txt);
    h2.replaceChildren(...txt.split(/\s+/).flatMap((w, i, arr) => {
      const o = document.createElement("span"); o.className = "w"; o.setAttribute("aria-hidden", "true");
      const inn = document.createElement("span"); inn.textContent = w; inn.style.setProperty("--k", i);
      o.append(inn);
      return i < arr.length - 1 ? [o, document.createTextNode(" ")] : [o];
    }));
    h2.classList.add("words");
  });
  const headIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); headIO.unobserve(e.target); } }), { threshold: .3 });
  heads.forEach(h => headIO.observe(h));

  if (fine && !reduce) {
    // Fotos que se inclinan con el mouse
    $$(".bento figure").forEach(f => {
      f.classList.add("tilt");
      f.addEventListener("pointermove", e => {
        const r = f.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        f.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
        f.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
        f.style.setProperty("--gx", ((x + .5) * 100).toFixed(0) + "%");
        f.style.setProperty("--gy", ((y + .5) * 100).toFixed(0) + "%");
      });
      f.addEventListener("pointerleave", () => { f.style.setProperty("--rx", "0deg"); f.style.setProperty("--ry", "0deg"); });
    });
    // Botones con imán
    $$(".btn").forEach(b => {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left - r.width / 2) * .18).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .28).toFixed(1)}px`;
      });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
    // Foco de luz que sigue al mouse en las secciones oscuras
    $$(".fuego, .reserva").forEach(sec => {
      sec.addEventListener("pointermove", e => {
        const r = sec.getBoundingClientRect();
        sec.style.setProperty("--mx", (e.clientX - r.left) + "px");
        sec.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  // Precios que cuentan hacia arriba al cambiar de pestaña
  const priceObs = new MutationObserver(() => {
    if (reduce) return;
    $$(".dish .price:not(.price--ask)").forEach(el => {
      const m = el.textContent.match(/^S\/\s*(\d+)$/); if (!m) return;
      const end = +m[1], t0 = performance.now(), delay = 250 + (+el.parentElement.style.getPropertyValue("--i") || 0) * 70;
      const step = t => {
        const k = clamp((t - t0 - delay) / 650);
        el.textContent = "S/ " + Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step);
      };
      el.textContent = "S/ 0"; requestAnimationFrame(step);
    });
  });
  priceObs.observe($("#panel"), { childList: true });

  $$("a[data-wa]").forEach(a => {
    a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hola, quisiera hacer una reserva en El Boñon.")}`;
    a.target = "_blank"; a.rel = "noopener";
  });
})();
