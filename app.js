// Datos de contacto. Rellena los dos antes de publicar.
//   whatsapp: solo cifras, con el 34 delante (ejemplo: "34600111222")
//   correo:   la dirección que quieras que sea pública
const CONTACTO = { whatsapp: "34604109720", correo: "silentcodexx@gmail.com" };

(function () {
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

// Efectos de la página. Todos son opcionales: sin JS o con «reducir movimiento» la web se ve igual de completa.
(function () {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const raiz = document.documentElement;

  // Comparadores antes/después: la barra se arrastra con ratón, dedo o teclado (es un input range)
  document.querySelectorAll(".comparador").forEach((c) => {
    const barra = c.querySelector("input");
    const poner = () => c.style.setProperty("--pos", barra.value + "%");
    barra.addEventListener("input", poner);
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
