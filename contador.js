// Contador de visitas propio: avisa a nuestro servidor de que se ha abierto una página.
// Sin cookies. Solo manda qué página es y de qué web se viene (el dominio). La respuesta no se usa.
// Los del equipo no contamos: abre una vez https://silentcodex.es/?yo=1 en cada navegador (?yo=0 lo deshace).
(function () {
  if (location.hostname !== "silentcodex.es") return;
  try {
    const yo = new URLSearchParams(location.search).get("yo");
    if (yo === "1") localStorage.setItem("silentcodex-yo", "1");
    if (yo === "0") localStorage.removeItem("silentcodex-yo");
    if (localStorage.getItem("silentcodex-yo")) return;
  } catch (e) {}
  let origen = "";
  try { origen = new URL(document.referrer).hostname; } catch (e) {}
  const pagina = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "");
  try { navigator.sendBeacon("https://silentcodex-contador.pages.dev/v", JSON.stringify({ pagina, origen })); } catch (e) {}
})();
