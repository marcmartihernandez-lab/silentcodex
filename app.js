// Datos de contacto. Rellena los dos antes de publicar.
//   whatsapp: solo cifras, con el 34 delante (ejemplo: "34600111222")
//   correo:   la dirección que quieras que sea pública
const CONTACTO = { whatsapp: "34604109720", correo: "silentcodexx@gmail.com" };

(function () {
  const raiz0 = document.documentElement;
  // Enlaces de contacto
  const conWa = /^\d{9,15}$/.test(CONTACTO.whatsapp);
  const conCorreo = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CONTACTO.correo);
  if (conWa) {
    document.querySelectorAll("[data-wa]").forEach((a) => {
      a.href = "https://wa.me/" + CONTACTO.whatsapp + "?text=" + encodeURIComponent(a.dataset.wa);
      a.target = "_blank";
      a.rel = "noopener";
    });
  } else {
    document.getElementById("enlace-wa").hidden = true;
  }
  const correo = document.getElementById("enlace-correo");
  if (conCorreo) {
    correo.href = "mailto:" + CONTACTO.correo;
    correo.textContent = CONTACTO.correo;
  } else {
    correo.hidden = true;
  }
  if (!conWa && !conCorreo) document.getElementById("contacto-pendiente").hidden = false;

  // Demostración de reserva: todo ocurre en el navegador, no se envía nada
  const form = document.getElementById("form-demo");
  const dia = form.elements.dia;
  const iso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const hoy = new Date();
  dia.min = iso(hoy);
  hoy.setDate(hoy.getDate() + 1);
  dia.value = iso(hoy);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = form.elements.nombre.value.trim();
    const error = document.getElementById("error-demo");
    if (!nombre || !dia.value || !form.elements.hora.value) {
      error.hidden = false;
      (nombre ? dia : form.elements.nombre).focus();
      return;
    }
    error.hidden = true;
    const fecha = new Date(dia.value + "T12:00").toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    const ahora = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    const caja = document.getElementById("mensaje-demo");
    caja.className = "burbuja";
    caja.textContent = "";
    const linea = (etiqueta, texto) => {
      const el = document.createElement(etiqueta);
      el.textContent = texto; // textContent: lo que escribe la gente nunca se interpreta como HTML
      caja.appendChild(el);
    };
    linea("b", "Nueva reserva desde la web");
    linea("span", nombre);
    linea("span", form.elements.servicio.value);
    linea("span", fecha + ", " + form.elements.hora.value);
    linea("time", ahora);
  });
})();

// Efectos de la página. Todos son opcionales: sin JS (o con ?quieto=1) la web se ve igual de completa.
(function () {
  const raiz0 = document.documentElement;
  const quieto = raiz0.classList.contains("quieto");
  const raiz = document.documentElement;

  // Comparadores antes/después: la barra se arrastra con ratón, dedo o teclado (es un input range)
  // Al bajar, la barra se mueve sola y descubre el «después»; en cuanto la persona toca la foto, manda ella.
  document.querySelectorAll(".comparador").forEach((c) => {
    const barra = c.querySelector("input");
    let suya = false, x0 = 0, y0 = 0, dedo = null, arrastra = false;
    const poner = () => {
      c.style.setProperty("--pos", barra.value + "%");
      c.classList.toggle("sin-antes", +barra.value < 24); c.classList.toggle("sin-despues", +barra.value > 72);
    };
    const llevar = (x) => { const r = c.getBoundingClientRect(); barra.value = Math.min(100, Math.max(0, (x - r.left) / r.width * 100)); poner(); };
    barra.addEventListener("input", () => { suya = true; poner(); });
    c.addEventListener("pointerdown", (e) => {
      dedo = e.pointerId; x0 = e.clientX; y0 = e.clientY; arrastra = e.pointerType === "mouse";
      if (arrastra) { e.preventDefault(); barra.focus({ preventScroll: true }); suya = true; c.setPointerCapture(dedo); llevar(e.clientX); }
    });
    c.addEventListener("pointermove", (e) => {
      if (e.pointerId !== dedo) return;
      if (!arrastra && Math.abs(e.clientX - x0) > 6 && Math.abs(e.clientX - x0) > Math.abs(e.clientY - y0)) { arrastra = suya = true; c.setPointerCapture(dedo); }
      if (arrastra) llevar(e.clientX);
    });
    c.addEventListener("pointerup", (e) => { if (e.pointerId === dedo && !arrastra) { suya = true; llevar(e.clientX); } dedo = null; });
    c.addEventListener("pointercancel", () => { dedo = null; });
    const conScroll = () => {
      if (suya) return;
      const r = c.getBoundingClientRect(), centro = (r.top + r.height / 2) / innerHeight; // 1 = abajo de la pantalla, 0 = arriba
      if (centro < -.3 || centro > 1.3) return;
      const k = Math.min(1, Math.max(0, (.8 - centro) / .45)), s = k * k * (3 - 2 * k);
      barra.value = 90 - 78 * s; poner();
    };
    if (!quieto) { addEventListener("scroll", () => requestAnimationFrame(conScroll), { passive: true }); conScroll(); }
    poner();
  });

  // Aparición suave de los bloques al entrar en pantalla (una sola vez), escalonada entre hermanos
  const bloques = document.querySelectorAll(".aparece");
  bloques.forEach((b) => {
    const hermanos = [...b.parentElement.children].filter((h) => h.classList.contains("aparece"));
    const i = hermanos.indexOf(b);
    if (i > 0) b.style.setProperty("--i", Math.min(i, 5));
  });
  if (quieto || !("IntersectionObserver" in window)) {
    bloques.forEach((b) => b.classList.add("visto"));
  } else {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    bloques.forEach((b) => io.observe(b));
  }

  // Menú: marca la sección en la que estás
  const enlaces = [...document.querySelectorAll(".capsula nav a")];
  const secciones = enlaces.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const ioMenu = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        enlaces.forEach((a) => a.classList.toggle("activo", a.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secciones.forEach((s) => ioMenu.observe(s));
  }

  if (quieto) return;

  // Scroll: el cabezal de la jornada avanza y el nombre gigante del pie sube y se ilumina
  const cabezal = document.querySelector(".cabezal");
  const gigante = document.querySelector(".marca-gigante");
  let pendiente = false;
  const alHacerScroll = () => {
    pendiente = false;
    const total = raiz.scrollHeight - innerHeight;
    const avance = total > 0 ? scrollY / total : 0;
    if (cabezal) cabezal.style.setProperty("--avance", (0.1 + avance * 0.88).toFixed(4));
    if (gigante) {
      const r = gigante.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.55)));
      gigante.style.setProperty("--p", p.toFixed(3));
    }
  };
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alHacerScroll); } }, { passive: true });
  alHacerScroll();

  // Ratón: las tarjetas flotantes siguen al ratón con inercia (solo con ratón y pantalla ancha)
  const escena = document.querySelector(".escena");
  if (escena && matchMedia("(pointer: fine) and (min-width: 981px)").matches) {
    const tarjetas = [...escena.querySelectorAll(".flota")].map((t) => ({ t, prof: Number(t.dataset.prof) || 0 }));
    let objX = 0, objY = 0, x = 0, y = 0, animando = false;
    const paso = () => {
      x += (objX - x) * 0.12;
      y += (objY - y) * 0.12;
      tarjetas.forEach(({ t, prof }) => {
        t.style.setProperty("--x", (x * prof).toFixed(2) + "px");
        t.style.setProperty("--y", (y * prof).toFixed(2) + "px");
      });
      if (Math.abs(objX - x) > 0.001 || Math.abs(objY - y) > 0.001) requestAnimationFrame(paso);
      else animando = false;
    };
    escena.closest(".portada").addEventListener("pointermove", (e) => {
      objX = e.clientX / innerWidth - 0.5;
      objY = e.clientY / innerHeight - 0.5;
      if (!animando) { animando = true; requestAnimationFrame(paso); }
    });
  }
})();

// ===== v6 (2026-11-30): entrada, fondo animado, cinta, calculadora, globo, asistente y tarjetas 3D =====
(function () {
  const raiz0 = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = raiz0.classList.contains("quieto");
  const raiz = document.documentElement;
  const euros = (n) => Math.round(n).toLocaleString("es-ES") + " €";

  // Pantalla de entrada: se quita al cargar (y como mucho a los 2,5 s)
  const quitarEntrada = () => raiz.classList.add("listo");
  // (v9) Con la entrada del cubo, «listo» lo pone el clic en «Entrar» (bloque v9, al final)
  if (!raiz.classList.contains("intro")) quitarEntrada();

  // Lienzo que solo se redibuja mientras se ve y se adapta al tamaño
  function lienzo(cv, dibujar) {
    const cx = cv.getContext("2d");
    let W = 0, H = 0, visible = true, pedido = false;
    const tam = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dibujar(cx, W, H, performance.now());
    };
    const bucle = (t) => {
      pedido = false;
      if (!visible) return;
      const sigue = dibujar(cx, W, H, t); // con «reducir movimiento» solo se redibuja mientras haga falta
      if (!quieto || sigue) { pedido = true; requestAnimationFrame(bucle); }
    };
    const pedir = () => { if (visible && !pedido) { pedido = true; requestAnimationFrame(bucle); } };
    new ResizeObserver(tam).observe(cv);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }).observe(cv);
    return pedir;
  }

  // PORTADA: túnel de estrellas que salen de detrás del logo y suelo en perspectiva que avanza (v7, como la demo de Kronos)
  const fondo = $(".fondo-portada");
  if (fondo) {
    let rx = 0, ry = 0;
    addEventListener("pointermove", (e) => { rx = e.clientX / innerWidth - 0.5; ry = e.clientY / innerHeight - 0.5; }, { passive: true });
    const estrellas = Array.from({ length: 160 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), v: Math.random() * 0.006, azul: Math.random() < 0.45 }));
    lienzo(fondo, (cx, W, H, t) => {
      const claroAhora = raiz0.dataset.tema === "claro";
      cx.clearRect(0, 0, W, H);
      const ox = W / 2 + rx * 24;
      // halo azul detrás del cubo de puntos (v8)
      const fy = 190 + ry * 10, halo = cx.createRadialGradient(ox, fy, 0, ox, fy, Math.max(W, 700) * 0.45);
      halo.addColorStop(0, "rgba(124,155,255,.18)"); halo.addColorStop(1, "rgba(124,155,255,0)");
      cx.fillStyle = halo; cx.fillRect(0, 0, W, H);
      const esc = Math.max(W, H) * 0.11;
      for (const e of estrellas) {
        if (!quieto) { e.z -= 0.005 + e.v; if (e.z < 0.02) { e.x = Math.random() * 2 - 1; e.y = Math.random() * 2 - 1; e.z = 1; } }
        const z0 = Math.min(1, e.z + 0.05);
        const x1 = ox + e.x / e.z * esc, y1 = fy + e.y / e.z * esc, x0 = ox + e.x / z0 * esc, y0 = fy + e.y / z0 * esc;
        if (x1 < -20 || x1 > W + 20 || y1 < -20 || y1 > H + 20) { if (!quieto) e.z = 0; continue; }
        const luz = Math.min(1, (1 - e.z) * 1.3);
        cx.strokeStyle = e.azul || claroAhora ? `rgba(${claroAhora ? "53,88,230" : "124,155,255"},${luz * 0.75})` : `rgba(235,240,255,${luz * 0.55})`;
        cx.lineWidth = 0.6 + (1 - e.z) * 1.6; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke();
      }
      const hor = H * 0.52, avance = quieto ? 0 : (t / 45) % 60;
      cx.lineWidth = 1;
      for (let i = 0; i < 24; i++) {
        const z = (i * 60 + 60 - avance) / (24 * 60);
        const y = hor + Math.pow(z, 2.3) * (H - hor) * 1.25;
        cx.strokeStyle = `rgba(124,155,255,${Math.min(0.16, z * 0.3)})`;
        cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke();
      }
      for (let i = -18; i <= 18; i++) {
        cx.strokeStyle = `rgba(124,155,255,${0.11 - Math.abs(i) * 0.004})`;
        cx.beginPath(); cx.moveTo(ox + i * 16, hor); cx.lineTo(ox + i * 230, H * 1.25); cx.stroke();
      }
      const g = cx.createLinearGradient(0, hor - 2, 0, hor + 160);
      const f = claroAhora ? "245,246,250" : "10,10,11";
      g.addColorStop(0, `rgba(${f},1)`); g.addColorStop(1, `rgba(${f},0)`);
      cx.fillStyle = g; cx.fillRect(0, hor - 2, W, 162);
    });
  }

  // CINTA: lo que hace el sistema por un negocio a lo largo del día (ejemplos)
  const cinta = $("#cinta");
  if (cinta) {
    const cosas = [
      ["23:41", "Reserva nueva desde la web · corte y peinado", 0],
      ["21:12", "Llamada atendida por la recepcionista · cita para mañana", 1],
      ["09:05", "Reseña de 5 estrellas respondida en Google", 0],
      ["13:30", "Mesa para 4 apuntada en el calendario", 1],
      ["19:48", "El asistente contesta el horario del domingo", 0],
      ["08:00", "Vídeo nuevo publicado en Instagram y TikTok", 1],
      ["16:22", "Recado tomado: «llamadme para el presupuesto»", 0],
      ["10:15", "Ficha de Google actualizada con el horario de festivos", 1],
    ];
    cosas.concat(cosas).forEach(([h, txt, v]) => { // dos veces seguidas, para que la cinta no tenga final
      const s = document.createElement("span"), i = document.createElement("i"), hora = document.createElement("time");
      if (v) i.className = "v";
      hora.textContent = h;
      s.append(i, hora, txt); cinta.append(s);
    });
  }

  // CALCULADORA de clientes perdidos
  const rP = $("#r-perdidos"), rT = $("#r-ticket");
  if (rP && rT) {
    let mostrado = 0, anim = 0;
    const calc = () => {
      const p = +rP.value, tk = +rT.value, total = p * tk * 4.33 * 0.5;
      $("#c-perdidos").textContent = p;
      $("#c-ticket").textContent = tk + " €";
      cancelAnimationFrame(anim);
      const desde = mostrado, t0 = performance.now();
      const paso = (t) => {
        const k = quieto ? 1 : Math.min(1, (t - t0) / 350);
        mostrado = desde + (total - desde) * (1 - Math.pow(1 - k, 3));
        $("#c-total").textContent = euros(mostrado);
        if (k < 1) anim = requestAnimationFrame(paso);
      };
      anim = requestAnimationFrame(paso);
    };
    rP.addEventListener("input", calc); rT.addEventListener("input", calc); calc();
  }

  // MAPA DE ESPAÑA con zoom: Almería, Huelva, A Coruña y Barcelona unidas al resto del país
  const mapa = $(".mapa-zonas");
  if (mapa && typeof MAPA_IBERIA !== "undefined") {
    const COS = Math.cos(40 * Math.PI / 180), LON0 = -3.7, LAT0 = 40;
    // Canarias se dibuja en un recuadro al suroeste, como en los mapas de España
    const geo = (lo, la) => (la < 30 ? [(lo + 7.3 - LON0) * COS, -(la + 6.4 - LAT0)] : [(lo - LON0) * COS, -(la - LAT0)]);
    const anillos = (lista) => lista.map((a) => a.map(([lo, la]) => geo(lo, la)));
    const espana = anillos(MAPA_IBERIA.ESP), portugal = anillos(MAPA_IBERIA.PRT);
    const dentro = (x, y, r) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) s = !s; } return s; };
    // Rejilla de puntos dentro de España
    const puntos = [];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    espana.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }));
    const paso = 0.085;
    for (let y = y0; y <= y1; y += paso) for (let x = x0; x <= x1; x += paso) if (espana.some((r) => dentro(x, y, r))) puntos.push([x, y]);
    const canarias = [geo(-18.3, 29.5), geo(-13.3, 27.5)];

    const sitio = (n, la, lo, extra) => ({ n, p: geo(lo, la), ...extra });
    const bases = [sitio("Aguadulce · Almería", 36.81, -2.57, { lx: 1, ly: 1 }), sitio("Huelva", 37.26, -6.95, { lx: -1, ly: 1 }), sitio("A Coruña", 43.36, -8.41, { lx: -1, ly: -1 }), sitio("Barcelona", 41.39, 2.17, { lx: -1, ly: -1 })];
    const destinos = [sitio("Madrid", 40.42, -3.70), sitio("Valencia", 39.47, -0.38), sitio("Sevilla", 37.39, -5.98),
      sitio("Bilbao", 43.26, -2.93), sitio("Málaga", 36.72, -4.42), sitio("Zaragoza", 41.65, -0.88), sitio("Palma", 39.57, 2.65),
      sitio("Murcia", 37.98, -1.13), sitio("Oviedo", 43.36, -5.85), sitio("Valladolid", 41.65, -4.72), sitio("Las Palmas", 28.12, -15.43)];
    const arcos = destinos.map((d, i) => [bases[[1, 3, 1, 2, 0, 3, 3, 0, 2, 2, 1][i]].p, d.p]);

    // Vista: zoom y centro (en unidades del mapa), con animación suave hacia el objetivo
    const centroBase = [(x0 + x1) / 2, (y0 + y1) / 2];
    const vista = { z: 1, cx: centroBase[0], cy: centroBase[1] }, obj = { ...vista };
    const ZMIN = 1, ZMAX = 7;
    let W = 0, H = 0;
    const escala = (z) => Math.min(W / (x1 - x0 + 0.8), H / (y1 - y0 + 0.8)) * z;
    const aPantalla = ([x, y], v = vista) => [W / 2 + (x - v.cx) * escala(v.z), H / 2 + (y - v.cy) * escala(v.z)];
    const aMapa = (sx, sy, v = vista) => [v.cx + (sx - W / 2) / escala(v.z), v.cy + (sy - H / 2) / escala(v.z)];
    const limitar = () => {
      obj.z = Math.min(ZMAX, Math.max(ZMIN, obj.z));
      obj.cx = Math.min(x1, Math.max(x0, obj.cx)); obj.cy = Math.min(y1, Math.max(y0, obj.cy));
      if (obj.z === 1) { obj.cx = centroBase[0]; obj.cy = centroBase[1]; }
    };
    const zoomEn = (factor, sx = W / 2, sy = H / 2) => { // amplía manteniendo quieto el punto (sx, sy)
      const antes = aMapa(sx, sy, obj);
      obj.z *= factor; limitar();
      const despues = aMapa(sx, sy, obj);
      obj.cx += antes[0] - despues[0]; obj.cy += antes[1] - despues[1]; limitar();
      pedir();
    };

    // Ratón y dedos: arrastrar mueve, pellizcar o la rueda amplían, doble clic acerca
    const dedos = new Map();
    let pellizco = 0, activo = false;
    const caja = mapa.parentElement;
    mapa.addEventListener("pointerdown", (e) => { dedos.set(e.pointerId, [e.offsetX, e.offsetY]); mapa.setPointerCapture(e.pointerId); activo = true; caja.classList.add("activo"); });
    mapa.addEventListener("pointermove", (e) => {
      if (!dedos.has(e.pointerId)) return;
      const ant = dedos.get(e.pointerId); dedos.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (dedos.size === 1) {
        obj.cx -= (e.offsetX - ant[0]) / escala(obj.z); obj.cy -= (e.offsetY - ant[1]) / escala(obj.z);
        if (obj.z > 1) { limitar(); pedir(); } else { obj.cx = centroBase[0]; obj.cy = centroBase[1]; }
      } else if (dedos.size === 2) {
        const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pellizco) zoomEn(d / pellizco, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        pellizco = d;
      }
    });
    const fuera = (e) => { dedos.delete(e.pointerId); if (dedos.size < 2) pellizco = 0; };
    mapa.addEventListener("pointerup", fuera); mapa.addEventListener("pointercancel", fuera);
    caja.addEventListener("pointerleave", () => { activo = false; caja.classList.remove("activo"); });
    mapa.addEventListener("wheel", (e) => {
      if (!activo && !e.ctrlKey) return; // así la rueda no secuestra el scroll de la página
      e.preventDefault();
      zoomEn(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
    }, { passive: false });
    mapa.addEventListener("dblclick", (e) => zoomEn(2, e.offsetX, e.offsetY));
    $$("[data-zoom]", caja).forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.zoom === "0") { obj.z = 1; limitar(); pedir(); } else zoomEn(b.dataset.zoom === "+" ? 1.6 : 1 / 1.6);
    }));

    const mono = getComputedStyle(raiz).getPropertyValue("--mono");

    const pedir = lienzo(mapa, (cx, w, h, t) => {
      W = w; H = h;
      const k = quieto ? 1 : 0.18;
      vista.z += (obj.z - vista.z) * k; vista.cx += (obj.cx - vista.cx) * k; vista.cy += (obj.cy - vista.cy) * k;
      cx.clearRect(0, 0, W, H);
      const s = escala(vista.z);

      // Portugal: solo el contorno, tenue
      cx.lineWidth = 1; cx.strokeStyle = "rgba(155,179,255,.18)";
      portugal.forEach((r) => { cx.beginPath(); r.forEach((p, i) => { const [x, y] = aPantalla(p); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke(); });

      // España: relleno suave, puntos y borde con brillo
      cx.fillStyle = "rgba(124,155,255,.06)";
      espana.forEach((r) => { cx.beginPath(); r.forEach((p, i) => { const [x, y] = aPantalla(p); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.closePath(); cx.fill(); });
      const tam = Math.min(3, 1.4 + vista.z * 0.25);
      cx.fillStyle = "rgba(155,179,255,.5)";
      for (const p of puntos) {
        const [x, y] = aPantalla(p);
        if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
        cx.fillRect(x - tam / 2, y - tam / 2, tam, tam);
      }
      cx.save();
      cx.shadowColor = "rgba(124,155,255,.8)"; cx.shadowBlur = 10;
      cx.strokeStyle = "rgba(170,190,255,.8)"; cx.lineWidth = 1.3;
      espana.forEach((r) => { cx.beginPath(); r.forEach((p, i) => { const [x, y] = aPantalla(p); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.closePath(); cx.stroke(); });
      cx.restore();
      // recuadro de Canarias
      const [ca, cb] = canarias.map((p) => aPantalla(p));
      cx.setLineDash([4, 5]); cx.strokeStyle = "rgba(155,179,255,.3)"; cx.lineWidth = 1;
      cx.strokeRect(ca[0], ca[1], cb[0] - ca[0], cb[1] - ca[1]); cx.setLineDash([]);

      // Arcos desde nuestras ciudades
      arcos.forEach(([a, b], i) => {
        const [ax, ay] = aPantalla(a), [bx, by] = aPantalla(b);
        const d = Math.hypot(bx - ax, by - ay), mx = (ax + bx) / 2, my = (ay + by) / 2 - d * 0.35;
        cx.strokeStyle = "rgba(124,155,255,.5)"; cx.lineWidth = 1.2;
        cx.beginPath(); cx.moveTo(ax, ay); cx.quadraticCurveTo(mx, my, bx, by); cx.stroke();
        const k2 = quieto ? 0.5 : ((t / 2200 + i * 0.27) % 1), u = 1 - k2;
        cx.beginPath(); cx.arc(u * u * ax + 2 * u * k2 * mx + k2 * k2 * bx, u * u * ay + 2 * u * k2 * my + k2 * k2 * by, 2.2, 0, 7);
        cx.fillStyle = "#dfe6ff"; cx.fill();
      });

      // Ciudades a las que llegamos (el nombre sale al ampliar)
      cx.font = "500 10px " + mono;
      destinos.forEach((d) => {
        const [x, y] = aPantalla(d.p);
        cx.beginPath(); cx.arc(x, y, 2.6, 0, 7); cx.fillStyle = "#dfe6ff"; cx.fill();
        if (vista.z >= 1.7) { cx.fillStyle = `rgba(200,210,235,${Math.min(0.85, (vista.z - 1.7) * 1.5)})`; cx.fillText(d.n.toUpperCase(), x + 7, y + 3); }
      });

      // Nuestras cuatro ciudades
      cx.font = "600 11px " + mono;
      bases.forEach((b, i) => {
        const [x, y] = aPantalla(b.p), pulso = quieto ? 0.4 : ((t / 1400 + i * 0.33) % 1);
        cx.beginPath(); cx.arc(x, y, 5 + pulso * 18, 0, 7); cx.strokeStyle = `rgba(95,208,138,${1 - pulso})`; cx.lineWidth = 1.5; cx.stroke();
        cx.beginPath(); cx.arc(x, y, 5, 0, 7); cx.fillStyle = "#5fd08a"; cx.fill();
        const txt = b.n.toUpperCase(), wt = cx.measureText(txt).width;
        cx.fillStyle = "rgba(10,10,11,.75)";
        let tx = b.lx > 0 ? x + 12 : x - 12 - wt; const ty = y + (b.ly > 0 ? 18 : -10);
        if (tx + wt > W - 70) tx = x - 12 - wt; if (tx < 6) tx = x + 12; // que no se salga por los lados (los botones ocupan la derecha)
        cx.fillRect(tx - 4, ty - 11, wt + 8, 15);
        cx.fillStyle = "#f5f5f7"; cx.fillText(txt, tx, ty);
      });
      $(".mapa-nivel", caja).textContent = "× " + vista.z.toFixed(1).replace(".", ",");
      return Math.abs(obj.z - vista.z) > 0.001 || Math.abs(obj.cx - vista.cx) > 0.0005 || Math.abs(obj.cy - vista.cy) > 0.0005;
    });

    // Contadores de la sección
    if (!quieto) {
      const cifras = $$(".zonas [data-contar]");
      cifras.forEach((c) => (c.textContent = "0"));
      new IntersectionObserver((es, io) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        cifras.forEach((c) => {
          const fin = +c.dataset.contar, t0 = performance.now();
          const paso = (t) => { const k = Math.min(1, (t - t0) / 1400); c.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(paso); };
          requestAnimationFrame(paso);
        });
      }), { threshold: 0.4 }).observe($(".zonas"));
    }
  }

  // TARJETAS «Y además»: se inclinan siguiendo el ratón
  if (!quieto && matchMedia("(pointer: fine)").matches) {
    $$(".extras article").forEach((a) => {
      a.addEventListener("pointermove", (e) => {
        const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        a.classList.add("inclinada");
        a.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(10px)`;
      });
      a.addEventListener("pointerleave", () => { a.classList.remove("inclinada"); a.style.transform = ""; });
    });
  }

  // ASISTENTE de ejemplo (respuestas fijas, sin IA y sin enviar nada)
  const chat = $("#chat"), boton = $("#chat-boton"), msgs = $("#chat-msgs");
  if (chat && boton) {
    const wa = (txt) => (/^\d{9,15}$/.test(CONTACTO.whatsapp) ? "https://wa.me/" + CONTACTO.whatsapp + "?text=" + encodeURIComponent(txt) : "#contacto");
    const RESP = [
      [/tarda|plazo|dias|rapido/, "Una Web Esencial suele estar en uno o dos días desde que nos pasas fotos, precios y horario. La Web Cine lleva más trabajo: te damos la fecha con el presupuesto."],
      [/precio|cuesta|cuanto|vale|tarifa|presupuesto/, "Cada negocio es distinto, así que te damos un presupuesto cerrado y sin compromiso. Antes de pagar nada te preparamos una muestra gratis con tu nombre."],
      [/web|pagina|reserva/, "Hacemos dos clases de web. La Web Cine recrea tu local y el cliente lo recorre al deslizar. La Web Esencial es más sencilla: fotos, horario y reservas. En las dos, las reservas te llegan al WhatsApp o al calendario."],
      [/llamad|telefon|recepcion/, "La recepcionista virtual coge las llamadas que no puedes atender: da citas, responde dudas y toma recados. Tu número no cambia y se presenta como asistente virtual."],
      [/video|instagram|tiktok|redes|youtube|canal/, "Hacemos vídeos cortos para Instagram y TikTok y canales de YouTube que publican solos. Partimos de tus fotos y lo revisa una persona antes de publicarse."],
      [/google|resena|ficha|maps/, "Con «Google al día» dejamos tu ficha completa, te damos una tarjeta con QR para pedir reseñas y respondemos todas las reseñas cada mes."],
      [/donde|zona|ciudad|almeria|huelva|coruna|barcelona|lejos|espana/, "Estamos en Almería (Aguadulce y Roquetas), Huelva, A Coruña y Barcelona. Trabajamos a distancia con toda España y, en esas zonas, también vamos en persona."],
      [/permanencia|baja|contrato/, "No hay permanencia: las cuotas son mensuales y te das de baja cuando quieras."],
      [/\bia\b|inteligencia|robot|maquina/, "Usamos IA para trabajar más rápido, pero todo lo revisa una persona del equipo y nunca enseñamos como real algo que no lo es."],
      [/hola|buenas|hey/, "¡Hola! Pregúntame lo que quieras sobre webs, redes, Google o la recepcionista telefónica."],
    ];
    const decir = (txt, quien, enlace) => {
      const d = document.createElement("div");
      d.className = "msg " + quien;
      d.textContent = txt; // textContent: lo que escribe la gente nunca se interpreta como HTML
      if (enlace) {
        const a = document.createElement("a");
        a.href = wa(enlace); a.target = "_blank"; a.rel = "noopener"; a.textContent = " Escríbenos por WhatsApp →";
        d.appendChild(a);
      }
      msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    };
    const responder = (txt) => {
      decir(txt, "yo");
      const q = txt.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const r = RESP.find(([re]) => re.test(q));
      setTimeout(() => decir(r ? r[1] : "Eso prefiero que te lo conteste una persona del equipo.", "bot", "Hola, os escribo desde el asistente de la web: " + txt), 420);
    };
    const abrir = (si) => {
      chat.hidden = !si; boton.setAttribute("aria-expanded", si);
      if (si && !msgs.children.length) {
        decir("Hola, soy un asistente de ejemplo: así sería el de tu negocio, con tus precios y horarios. ¿Qué quieres saber?", "bot");
        ["¿Cuánto cuesta?", "¿Cuánto tarda una web?", "La recepcionista", "¿Dónde estáis?"].forEach((s) => {
          const b = document.createElement("button"); b.type = "button"; b.textContent = s; $("#chat-sug").append(b);
        });
      }
      if (si) $("#chat-txt").focus();
    };
    boton.addEventListener("click", () => abrir(chat.hidden));
    $(".chat-cerrar").addEventListener("click", () => { abrir(false); boton.focus(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !chat.hidden) { abrir(false); boton.focus(); } });
    $("#chat-sug").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") responder(e.target.textContent); });
    $("#chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("#chat-txt").value.trim();
      if (v) { responder(v); $("#chat-txt").value = ""; }
    });
  }
})();

// ===== v7 (2026-12-01): movimiento «vivo» como la demo de Kronos, en el azul de la marca =====
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = document.documentElement.classList.contains("quieto");

  // Fondo fijo: luces azules que flotan e iconos (código, móvil, chat, estrella, rayo) girando despacio
  const cv = $("#fondo-vivo");
  if (cv) {
    const cx = cv.getContext("2d");
    let W = 0, H = 0;
    const azar = (a, b) => a + Math.random() * (b - a);
    const luces = Array.from({ length: 6 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: azar(0.18, 0.34), vx: azar(-1, 1) * 0.00012,
      vy: azar(-1, 1) * 0.0001, c: i % 3 === 2 ? "95,208,138" : "124,155,255", a: azar(0.05, 0.09) }));
    const formas = ["codigo", "movil", "chat", "estrella", "rayo"];
    const iconos = Array.from({ length: innerWidth < 700 ? 9 : 16 }, () => ({ x: Math.random(), y: Math.random(), s: azar(20, 46), vx: azar(-1, 1) * 0.00009,
      vy: azar(-1, 1) * 0.00008, r: Math.random() * 6.3, vr: azar(-1, 1) * 0.004, f: formas[Math.floor(Math.random() * formas.length)], a: azar(0.07, 0.16) }));
    const icono = (i) => {
      const s = i.s;
      cx.save(); cx.translate(i.x * W, i.y * H); cx.rotate(i.r); cx.globalAlpha = i.a;
      cx.fillStyle = "#9bb3ff"; cx.strokeStyle = "#9bb3ff"; cx.lineWidth = 2.2; cx.lineCap = "round"; cx.lineJoin = "round"; cx.beginPath();
      if (i.f === "codigo") { // </>
        cx.moveTo(-s * 0.2, -s * 0.3); cx.lineTo(-s * 0.5, 0); cx.lineTo(-s * 0.2, s * 0.3);
        cx.moveTo(s * 0.2, -s * 0.3); cx.lineTo(s * 0.5, 0); cx.lineTo(s * 0.2, s * 0.3);
        cx.moveTo(s * 0.08, -s * 0.38); cx.lineTo(-s * 0.08, s * 0.38); cx.stroke();
      } else if (i.f === "movil") {
        cx.roundRect ? cx.roundRect(-s * 0.26, -s * 0.45, s * 0.52, s * 0.9, s * 0.1) : cx.rect(-s * 0.26, -s * 0.45, s * 0.52, s * 0.9); cx.stroke();
        cx.beginPath(); cx.arc(0, s * 0.33, s * 0.04, 0, 7); cx.fill();
      } else if (i.f === "chat") {
        cx.roundRect ? cx.roundRect(-s * 0.45, -s * 0.32, s * 0.9, s * 0.56, s * 0.14) : cx.rect(-s * 0.45, -s * 0.32, s * 0.9, s * 0.56); cx.stroke();
        cx.beginPath(); cx.moveTo(-s * 0.2, s * 0.24); cx.lineTo(-s * 0.3, s * 0.44); cx.lineTo(0, s * 0.24); cx.stroke();
      } else if (i.f === "estrella") {
        for (let k = 0; k < 10; k++) { const r = k % 2 ? s * 0.2 : s * 0.45, a = k * Math.PI / 5 - Math.PI / 2; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        cx.closePath(); cx.fill();
      } else {
        cx.moveTo(s * 0.1, -s * 0.5); cx.lineTo(-s * 0.25, s * 0.05); cx.lineTo(0, s * 0.05); cx.lineTo(-s * 0.1, s * 0.5); cx.lineTo(s * 0.25, -s * 0.05); cx.lineTo(0, -s * 0.05);
        cx.closePath(); cx.fill();
      }
      cx.restore();
    };
    const dibuja = () => {
      cx.clearRect(0, 0, W, H);
      for (const l of luces) {
        if (!quieto) { l.x += l.vx; l.y += l.vy; if (l.x < -0.2 || l.x > 1.2) l.vx *= -1; if (l.y < -0.2 || l.y > 1.2) l.vy *= -1; }
        const r = l.r * Math.max(W, H), g = cx.createRadialGradient(l.x * W, l.y * H, 0, l.x * W, l.y * H, r);
        g.addColorStop(0, `rgba(${l.c},${l.a})`); g.addColorStop(1, `rgba(${l.c},0)`); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      }
      for (const i of iconos) {
        if (!quieto) { i.x += i.vx; i.y += i.vy; i.r += i.vr; if (i.x < -0.05 || i.x > 1.05) i.vx *= -1; if (i.y < -0.05 || i.y > 1.05) i.vy *= -1; }
        icono(i);
      }
      if (!quieto) requestAnimationFrame(dibuja);
    };
    const tam = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (quieto) dibuja();
    };
    addEventListener("resize", tam); tam();
    if (!quieto) requestAnimationFrame(dibuja);
  }

  // Barra de lectura
  const barra = $("#progreso");
  let pend = false;
  addEventListener("scroll", () => {
    if (pend || !barra) return; pend = true;
    requestAnimationFrame(() => {
      pend = false;
      const total = document.documentElement.scrollHeight - innerHeight;
      barra.style.setProperty("--avance", total > 0 ? (scrollY / total).toFixed(4) : 0);
    });
  }, { passive: true });

  // Titulares que suben palabra a palabra al entrar en pantalla
  const titulares = $$(".antes-despues h2, .demo h2, .calculo h2, .precios h2, .proceso > h2, .zonas h2, .preguntas h2");
  const verTit = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); verTit.unobserve(e.target); }
  }), { threshold: 0.2 }) : null;
  titulares.forEach((h) => {
    let n = 0;
    const partir = (nodo) => [...nodo.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const w = document.createElement("span"); w.className = "palabra";
          const d = document.createElement("span"); d.textContent = t; d.style.setProperty("--n", n++);
          w.append(d); frag.append(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) partir(c);
    });
    partir(h);
    h.classList.add("sube");
    if (verTit && !quieto) verTit.observe(h); else h.classList.add("visto");
  });

  // Tarjetas que se inclinan y brillan donde pasas el ratón (en el móvil se quedan quietas)
  if (!quieto && matchMedia("(pointer: fine)").matches) {
    $$(".proceso li, .youtube, .calculo-resultado, .tabla-envoltura, .marco").forEach((el) => {
      el.classList.add("vivo");
      const fuerza = el.matches(".youtube, .tabla-envoltura") ? 3 : 8;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
        el.classList.add("moviendo");
        el.style.transform = `perspective(900px) rotateY(${(x - 0.5) * fuerza}deg) rotateX(${(0.5 - y) * fuerza}deg) translateY(-3px)`;
      });
      el.addEventListener("pointerleave", () => { el.classList.remove("moviendo"); el.style.transform = ""; });
    });
    // las tarjetas de «Y además» ya se inclinan: solo se les añade el brillo
    $$(".extras article").forEach((el) => {
      el.classList.add("vivo");
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%"); el.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });
  }
})();

// ===== v8 (2026-12-02): modo claro / oscuro y portada con el logo hecho de puntos en 3D =====
(function () {
  const raiz = document.documentElement;

  // Modo claro / oscuro (se recuerda en este aparato; ?tema=claro para probarlo)
  const boton = document.getElementById("tema-boton");
  const meta = document.querySelector('meta[name="theme-color"]');
  const pintarTema = () => {
    const claro = raiz.dataset.tema === "claro";
    if (boton) boton.setAttribute("aria-label", claro ? "Cambiar a modo oscuro" : "Cambiar a modo claro");
    if (meta) meta.content = claro ? "#f5f6fa" : "#0a0a0b";
  };
  pintarTema();
  if (boton) boton.addEventListener("click", () => {
    const claro = raiz.dataset.tema !== "claro";
    if (claro) raiz.dataset.tema = "claro"; else delete raiz.dataset.tema;
    try { localStorage.setItem("silentcodex-tema", claro ? "claro" : "oscuro"); } catch (e) {}
    pintarTema();
  });

  // ENTRADA (v9, petición de Marc): el cubo del logo se va montando con miles de puntos de abajo arriba mientras gira,
  // en ~2,5 s queda en la pose del logo, los puntos se deshacen y aparece el logo real. Al pulsar se entra en la web.
  // Sale una vez por sesión (?intro=1 la fuerza); sin JS o con ?quieto=1 no sale.
  const entrada = document.getElementById("entrada");
  const caja = document.getElementById("escultura");
  if (!entrada || !caja || !raiz.classList.contains("intro")) { raiz.classList.add("listo"); return; }
  entrada.style.animation = "none"; // el JS va bien: ya no hace falta la salida de emergencia
  const cv = caja.querySelector(".escultura-puntos"), cx = cv.getContext("2d");
  const logo = caja.querySelector(".escultura-logo");
  const palabra = entrada.querySelector(".palabra-fondo");
  const pct = document.getElementById("entrada-pct"), estado = entrada.querySelector(".entrada-estado"), entrar = document.getElementById("entrar");
  const movil = innerWidth < 700 || matchMedia("(pointer: coarse)").matches;
  const N = movil ? 22 : 30; // puntos por lado de cada cara
  const MONTAJE = 2500, DESHACER = 900; // ms
  const azar = (a, b) => a + Math.random() * (b - a);
  const suave = (k) => 1 - Math.pow(1 - k, 3);
  const limita = (v) => Math.min(1, Math.max(0, v));

  // Pose del logo: cubo isométrico (aristas verticales, cara de arriba en rombo)
  const Y0 = Math.PI / 4, X0 = Math.atan(1 / Math.SQRT2);
  const girar = (p, ay, ax) => {
    const cy = Math.cos(ay), sy = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
    const x1 = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
    return [x1, p[1] * cX - z1 * sX, p[1] * sX + z1 * cX];
  };

  // Puntos sobre las 6 caras (rejilla con algo de azar) y una línea más densa en las 12 aristas
  const P = [];
  const cara = (eje, signo) => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const u = (i + 0.5 + azar(-0.35, 0.35)) / N * 2 - 1, v = (j + 0.5 + azar(-0.35, 0.35)) / N * 2 - 1;
      const p = [0, 0, 0]; p[eje] = signo; p[(eje + 1) % 3] = u; p[(eje + 2) % 3] = v;
      P.push({ p, borde: false });
    }
  };
  for (let e = 0; e < 3; e++) { cara(e, 1); cara(e, -1); }
  const M = Math.round(N * 1.8);
  for (let e = 0; e < 3; e++) for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i <= M; i++) {
    const p = [0, 0, 0]; p[e] = i / M * 2 - 1; p[(e + 1) % 3] = a; p[(e + 2) % 3] = b;
    P.push({ p, borde: true });
  }
  for (const q of P) {
    const r = azar(1.8, 4.2), th = azar(0, 6.283), ph = Math.acos(azar(-1, 1));
    q.s = [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)]; // de dónde llega / adónde vuela
    q.d = limita((q.p[1] + 1) / 2 * 0.72 + azar(0, 0.28)); // turno de llegada: de abajo arriba, con algo de azar
    q.f = azar(0, 6.283); // fase del «respirar»
    q.c = [190, 205, 255]; q.a = 0.7;
  }

  // Colores sacados del logo de verdad: cada punto toma el color del píxel del logo que tapa en la pose isométrica
  const LOGO = { cx: 240, cy: 239.5, mx: 179, my: 217.5, lado: 480 }; // centro y semiejes del hexágono dentro de la imagen
  let hw = 0, hh = 0;
  for (const s of [-1, 1]) for (const t of [-1, 1]) for (const u of [-1, 1]) { const r = girar([s, t, u], Y0, X0); hw = Math.max(hw, Math.abs(r[0])); hh = Math.max(hh, Math.abs(r[1])); }
  let t0 = null; // empieza cuando el logo está cargado (para tener los colores)
  const empezar = () => { if (t0 === null) { t0 = performance.now(); pedir(); } };
  const muestra = new Image();
  muestra.onload = () => {
    try {
      const c = document.createElement("canvas"); c.width = c.height = LOGO.lado;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(muestra, 0, 0, LOGO.lado, LOGO.lado);
      const d = g.getImageData(0, 0, LOGO.lado, LOGO.lado).data;
      for (const q of P) {
        const r = girar(q.p, Y0, X0);
        const ix = Math.round(LOGO.cx + r[0] / hw * LOGO.mx), iy = Math.round(LOGO.cy - r[1] / hh * LOGO.my);
        const k = (Math.min(LOGO.lado - 1, Math.max(0, iy)) * LOGO.lado + Math.min(LOGO.lado - 1, Math.max(0, ix))) * 4;
        if (d[k + 3] > 8) { q.c = [d[k], d[k + 1], d[k + 2]]; q.a = 0.7 + 0.3 * d[k + 3] / 255; }
        else { q.c = [150, 175, 255]; q.a = 0.45; }
        if (q.borde) { q.c = q.c.map((v) => Math.min(255, v + 40)); q.a = Math.min(1, q.a + 0.25); }
      }
    } catch (e) {}
    empezar();
  };
  muestra.onerror = empezar;
  muestra.src = logo.currentSrc || logo.src;
  setTimeout(empezar, 1200); // si el logo tarda, empieza igualmente

  // Tamaño
  let W = 0, H = 0, lado = 300;
  const tam = () => {
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lado = Math.min(H * 0.78, W * 0.72); // alto del hexágono en pantalla
    // El logo real ocupa el mismo sitio que el cubo en su pose (en la imagen el hexágono mide 435 de 480 px)
    caja.style.setProperty("--lado", (lado * LOGO.lado / (LOGO.my * 2)).toFixed(1) + "px");
    pedir();
  };
  new ResizeObserver(tam).observe(cv);

  // Ratón: inclina un poco el cubo (y luego el logo) y aparta los puntos
  let objY = 0, objX = 0, raton = null, dentro = false;
  const mover = (e) => {
    if (e.pointerType === "mouse" || e.pointerType === "pen") { objY = (e.clientX / innerWidth - 0.5) * 0.7; objX = (e.clientY / innerHeight - 0.5) * -0.45; }
    const r = cv.getBoundingClientRect(); raton = [e.clientX - r.left, e.clientY - r.top];
    dentro = e.pointerType !== "touch";
    if (palabra) { palabra.style.setProperty("--px", (-objY * 30).toFixed(1) + "px"); palabra.style.setProperty("--py", (objX * 20).toFixed(1) + "px"); }
    caja.style.setProperty("--ry", (objY * 30).toFixed(1) + "deg"); caja.style.setProperty("--rx", (objX * 30).toFixed(1) + "deg");
  };
  addEventListener("pointermove", mover, { passive: true });

  // Entrar en la web
  let fuera = false, completo = false;
  const entrarWeb = () => {
    if (fuera) return;
    fuera = true;
    try { sessionStorage.setItem("silentcodex-intro", "1"); } catch (e) {}
    raiz.classList.add("listo");
    removeEventListener("pointermove", mover);
    removeEventListener("keydown", teclas);
    setTimeout(() => { raiz.classList.remove("intro"); entrada.hidden = true; }, 900);
  };
  const teclas = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); entrarWeb(); } };
  entrada.addEventListener("click", entrarWeb);
  addEventListener("keydown", teclas);

  let pedido = false;
  const orden = new Uint32Array(P.length), prof = new Float32Array(P.length), sx = new Float32Array(P.length), sy = new Float32Array(P.length), al = new Float32Array(P.length);
  let ry = -2.6, rx = 0.25; // empieza girado y llega a la pose del logo al completarse

  const dibujar = (t) => {
    const claro = raiz.dataset.tema === "claro";
    const k = limita((t - t0) / MONTAJE); // montaje del cubo
    const kd = limita((t - t0 - MONTAJE - 150) / DESHACER); // los puntos se deshacen y queda el logo
    if (kd > 0 && !caja.classList.contains("revelado")) caja.classList.add("revelado");
    if (kd >= 0.6 && !completo) { completo = true; entrada.classList.add("completo"); if (estado) estado.textContent = movil ? "Toca para entrar" : "Haz clic para entrar"; try { entrar.focus({ preventScroll: true }); } catch (e) {} }
    if (pct && !completo) pct.textContent = String(Math.round(suave(k) * 100));
    // giro: da vueltas mientras se monta y se frena justo en la pose del logo; el ratón lo inclina un poco
    const peso = 1 - suave(k);
    const tY = -2.6 * peso + objY * peso, tX = 0.25 * peso + objX * peso;
    ry += (tY - ry) * 0.12; rx += (tX - rx) * 0.12;
    const ay = Y0 + ry, ax = X0 + rx;
    const esc = lado / (2 * hh), ox = W / 2, oy = H / 2;
    const persp = 0.11 * peso;
    const R = lado * 0.22;
    let n = 0;
    for (let i = 0; i < P.length; i++) {
      const q = P[i];
      const llegada = suave(limita((k - q.d * 0.78) / 0.22)); // 0 = aún volando, 1 = en su sitio
      if (llegada <= 0) continue;
      const m = kd > 0 ? suave(limita((kd - q.d * 0.3) / 0.7)) * 0.6 : 1 - llegada; // hacia fuera: al llegar o al deshacerse
      const resp = 1 + Math.sin(t / 900 + q.f) * 0.012 * (1 - k);
      const bx = q.p[0] * resp, by = q.p[1] * resp, bz = q.p[2] * resp;
      const r = girar([bx + (q.s[0] - bx) * m, by + (q.s[1] - by) * m, bz + (q.s[2] - bz) * m], ay, ax);
      const f = 1 / (1 - r[2] * persp);
      let x = ox + r[0] * esc * f, y = oy - r[1] * esc * f;
      if (dentro && raton && kd === 0) { // los puntos se apartan del cursor
        const dx = x - raton[0], dy = y - raton[1], d2 = dx * dx + dy * dy;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 1, emp = (1 - d / R) * lado * 0.06; x += dx / d * emp; y += dy / d * emp; }
      }
      const luz = Math.max(0.3, Math.min(1, 0.5 + 0.6 * (r[2] / 1.75 + 0.5))); // los de delante brillan más
      const a = q.a * luz * llegada * (kd > 0 ? 1 - suave(limita((kd - q.d * 0.3) / 0.7)) : 1);
      if (a < 0.02) continue;
      sx[i] = x; sy[i] = y; prof[i] = r[2]; al[i] = a; orden[n++] = i;
    }
    const vista = orden.subarray(0, n).sort((a, b) => prof[a] - prof[b]);
    cx.clearRect(0, 0, W, H);
    const base = Math.max(1.3, lado / 170);
    for (const i of vista) {
      const q = P[i], c = q.c, s = base * (q.borde ? 1.2 : 1) * (0.7 + 0.4 * (prof[i] / 1.75 + 0.5));
      cx.globalAlpha = al[i];
      cx.fillStyle = claro ? `rgb(${c[0] * 0.42 + 14 | 0},${c[1] * 0.42 + 34 | 0},${c[2] * 0.42 + 110 | 0})` : `rgb(${c[0]},${c[1]},${c[2]})`;
      cx.fillRect(sx[i] - s / 2, sy[i] - s / 2, s, s);
    }
    cx.globalAlpha = 1;
    return !fuera && kd < 1; // al quedar el logo ya no hace falta dibujar
  };
  const bucle = (t) => {
    pedido = false;
    if (t0 === null || !W) return;
    if (dibujar(t)) pedir();
  };
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(bucle); } }
  tam();
})();

// ===== v10 (2026-12-05): vídeo de la Web Cine =====
// Se reproduce sin sonido cuando está a la vista y se para al salir. En vertical carga la versión de móvil.
(() => {
  const v = document.querySelector("#pelicula");
  if (!v) return;
  const mandos = document.querySelector(".mandos"), pausa = document.querySelector("#peli-pausa"), sonido = document.querySelector("#peli-sonido");
  if (matchMedia("(max-width: 700px) and (orientation: portrait)").matches) { v.poster = v.dataset.cartel; v.src = v.dataset.movil; v.width = 720; v.height = 1280; }
  v.controls = false; mandos.hidden = false;
  let parada = document.documentElement.classList.contains("quieto"); // la persona la ha parado
  const textos = () => { pausa.textContent = v.paused ? "Reproducir" : "Pausar"; sonido.textContent = v.muted ? "Ver con sonido" : "Quitar sonido"; };
  const play = () => v.play().catch(() => {});
  ["play", "pause", "volumechange"].forEach((e) => v.addEventListener(e, textos)); textos();
  pausa.addEventListener("click", () => { parada = !v.paused; if (parada) v.pause(); else play(); });
  sonido.addEventListener("click", () => { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; parada = false; play(); } });
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!parada) play(); }, { threshold: [0, .3] }).observe(v);
})();

// ===== v11 (2026-12-26): «La noche», la película que avanza al deslizar, y los vídeos cortos de redes =====
// Los fotogramas están en img/noche: «d» para pantallas anchas y «m» para verticales. Se cargan al acercarse a la sección.
(() => {
  if (document.documentElement.classList.contains("quieto")) return;

  // Vídeos cortos: se mueven solo mientras se ven
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .25 });
    document.querySelectorAll("video.reel").forEach((v) => { v.muted = true; io.observe(v); });
  }

  const sec = document.querySelector(".noche");
  if (!sec) return;
  const cv = sec.querySelector("canvas"), cx = cv.getContext("2d"), hora = document.getElementById("noche-hora"), reloj = sec.querySelector(".noche-reloj");
  const pasos = [...sec.querySelectorAll("[data-de]")].map((el) => ({ el, de: +el.dataset.de, a: +el.dataset.a }));
  const movil = sec.querySelector(".noche-movil");
  const JUEGOS = { d: { n: 121, w: 1600, h: 900 }, m: { n: 97, w: 720, h: 1280 } };
  const PANTALLA = { x: .4475, y: .298, w: .1056, h: .397 }; // dónde cae la pantalla del móvil en el último fotograma (en tanto por uno de 1600 x 900)
  const INICIO = .09, FIN = .86; // la película acaba aquí; el resto del recorrido se queda en el móvil
  const HORAS = [[0, 1260], [.2, 1262], [.5, 1272], [.56, 1350], [.62, 1421], [.76, 1500], [.88, 1925], [1, 1925]]; // avance -> minutos

  let tipo = "", fotos = [], W = 0, H = 0, p = 0, visible = false, pedido = false, cargando = false;
  const limita = (v) => Math.min(1, Math.max(0, v));

  const cargar = () => {
    const t = innerWidth / innerHeight < .85 ? "m" : "d";
    if (t === tipo) return;
    tipo = t; const lista = fotos = new Array(JUEGOS[t].n);
    // primero uno de cada ocho (ya se puede deslizar) y después los demás
    const orden = [], visto = new Set();
    for (const salto of [8, 4, 2, 1]) for (let i = 0; i < lista.length; i += salto) if (!visto.has(i)) { visto.add(i); orden.push(i); }
    let k = 0;
    const siguiente = () => {
      if (k >= orden.length || lista !== fotos) return;
      const i = orden[k++], im = new Image();
      im.onload = () => { lista[i] = im; pedir(); siguiente(); };
      im.onerror = siguiente;
      im.src = "img/noche/" + t + String(i).padStart(3, "0") + ".webp";
    };
    for (let i = 0; i < 6; i++) siguiente();
  };

  const encaje = () => { const j = JUEGOS[tipo], e = Math.max(W / j.w, H / j.h); return [e, (W - j.w * e) / 2, (H - j.h * e) / 2, j]; };
  const tam = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (cargando) cargar();
    if (tipo) {
      // el juego vertical es el centro del ancho: mismo alto, 9/16 de recorte
      const [e, ox, oy, j] = encaje(), anchoTotal = j.h * 16 / 9, corte = (anchoTotal - j.w) / 2;
      movil.style.setProperty("--mx", ox + (PANTALLA.x * anchoTotal - corte) * e + "px");
      movil.style.setProperty("--my", oy + PANTALLA.y * j.h * e + "px");
      movil.style.setProperty("--mw", PANTALLA.w * anchoTotal * e + "px");
      movil.style.setProperty("--mh", PANTALLA.h * j.h * e + "px");
    }
    pedir();
  };

  const pintar = () => {
    pedido = false;
    if (!visible || !tipo) return;
    const r = sec.getBoundingClientRect(), obj = limita(-r.top / (r.height - innerHeight));
    p += (obj - p) * .16;
    if (Math.abs(obj - p) < .0004) p = obj; else pedir();

    // fotograma: el más cercano que ya esté cargado
    const quiero = Math.round(limita((p - INICIO) / (FIN - INICIO)) * (fotos.length - 1));
    let im = null;
    for (let d = 0; d < fotos.length && !im; d++) im = fotos[quiero - d] || fotos[quiero + d];
    if (im) { const [e, ox, oy, j] = encaje(); cx.drawImage(im, ox, oy, j.w * e, j.h * e); }

    for (const s of pasos) {
      const o = Math.min(limita((p - s.de) / .045), limita((s.a - p) / .045));
      s.el.style.setProperty("--o", o.toFixed(3)); s.el.style.setProperty("--d", p > (s.de + s.a) / 2 ? -1 : 1);
      s.el.classList.toggle("ver", o > .01);
    }
    let k = 1; while (k < HORAS.length - 1 && p > HORAS[k][0]) k++;
    const [p0, m0] = HORAS[k - 1], [p1, m1] = HORAS[k], min = Math.round(m0 + (m1 - m0) * limita((p - p0) / (p1 - p0))) % 1440;
    hora.textContent = String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
    reloj.style.opacity = 1 - limita((p - .85) / .04); // al final la hora ya sale en el móvil
  };
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } }

  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); cargando = true; tam(); } }, { rootMargin: "150% 0px" }).observe(sec);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }).observe(sec);
  new ResizeObserver(tam).observe(cv);
  addEventListener("scroll", pedir, { passive: true });
})();

// ===== v12 (2026-12-26): el cubo de cristal que se abre en tres al deslizar (fotogramas en img/cubo) =====
(() => {
  const sec = document.querySelector(".cubo");
  if (!sec || document.documentElement.classList.contains("quieto")) return;
  const cv = sec.querySelector("canvas"), cx = cv.getContext("2d"), piezas = [...sec.querySelectorAll(".cubo-piezas li")];
  const N = 81, FIN = .62, fotos = new Array(N), limita = (v) => Math.min(1, Math.max(0, v));
  let p = 0, visible = false, pedido = false;
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
  const pintar = () => {
    pedido = false;
    if (!visible) return;
    const r = sec.getBoundingClientRect(), obj = limita((innerHeight * .35 - r.top) / (r.height - innerHeight * .65)); // empieza a girar un poco antes de llegar
    p += (obj - p) * .16;
    if (Math.abs(obj - p) < .0004) p = obj; else pedir();
    const quiero = Math.round(limita(p / FIN) * (N - 1));
    let im = null;
    for (let d = 0; d < N && !im; d++) im = fotos[quiero - d] || fotos[quiero + d];
    if (im) cx.drawImage(im, 0, 0, cv.width, cv.height);
    piezas.forEach((li, i) => { const o = limita((p - .5 - i * .07) / .07); li.style.setProperty("--o", o.toFixed(3)); li.classList.toggle("ver", o > .01); });
  };
  new ResizeObserver(() => { cv.width = cv.height = Math.min(900, Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2))); pedir(); }).observe(cv);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }).observe(sec);
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const orden = [], visto = new Set();
    for (const salto of [8, 4, 2, 1]) for (let i = 0; i < N; i += salto) if (!visto.has(i)) { visto.add(i); orden.push(i); }
    const siguiente = () => {
      if (!orden.length) return;
      const i = orden.shift(), im = new Image();
      im.onload = () => { fotos[i] = im; pedir(); siguiente(); };
      im.onerror = siguiente;
      im.src = "img/cubo/c" + String(i).padStart(3, "0") + ".webp";
    };
    for (let i = 0; i < 6; i++) siguiente();
  }, { rootMargin: "150% 0px" }).observe(sec);
  addEventListener("scroll", pedir, { passive: true });
})();

// ===== v13 (2026-12-26): el rótulo del local lleva el nombre que escribe la persona =====
// Lo escrito no sale del navegador: solo va en el mensaje de WhatsApp si pulsa el botón.
(() => {
  const campo = document.getElementById("rotulo-nombre"), texto = document.getElementById("rotulo-texto"), wa = document.getElementById("enlace-wa");
  const local = document.querySelector(".contacto-local"), rotulo = document.querySelector(".rotulo");
  if (!campo || !local) return;
  const R = { x: .41, y: .045, w: .18, h: .095 }; // el rótulo dentro del vídeo, en tanto por uno
  let ancho = 0, alto = 0;
  const letra = () => {
    texto.style.fontSize = "100px";
    const e = Math.min(ancho * .9 / texto.offsetWidth, alto * .62 / 100);
    texto.style.fontSize = (100 * e).toFixed(1) + "px";
  };
  const colocar = () => { // el vídeo se recorta para llenar su hueco («cover», pegado arriba)
    const W = local.clientWidth, H = local.clientHeight, e = Math.max(W / 1280, H / 720);
    ancho = R.w * 1280 * e; alto = R.h * 720 * e;
    rotulo.style.left = (W - 1280 * e) / 2 + R.x * 1280 * e + "px"; rotulo.style.top = R.y * 720 * e + "px";
    rotulo.style.width = ancho + "px"; rotulo.style.height = alto + "px";
    letra();
  };
  const escribir = () => {
    const n = campo.value.trim();
    texto.textContent = n || "Tu negocio"; local.classList.toggle("encendido", !!n); letra();
    const msg = n ? "Hola, he visto la web de SilentCodex y quiero una muestra gratis para mi negocio. Se llama: " + n : wa.dataset.wa;
    wa.href = "https://wa.me/" + CONTACTO.whatsapp + "?text=" + encodeURIComponent(msg);
  };
  campo.addEventListener("input", escribir);
  new ResizeObserver(colocar).observe(local);
  if (document.fonts) document.fonts.ready.then(colocar);
})();
