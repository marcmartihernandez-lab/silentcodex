// Se ejecuta antes de pintar la página: modo claro/oscuro y pantalla de entrada.
// Va en un archivo aparte porque la web tiene prohibido ejecutar código escrito dentro del HTML (ver «Seguridad» en README.md).
(function () {
  const raiz = document.documentElement, busca = location.search;
  try {
    const tema = new URLSearchParams(busca).get("tema") || localStorage.getItem("silentcodex-tema");
    if (tema === "claro") raiz.dataset.tema = "claro";
  } catch (e) {}
  raiz.classList.add("js");
  const quieto = /[?&]quieto=1/.test(busca);
  if (quieto) raiz.classList.add("quieto");
  try {
    if (!quieto && (/[?&]intro=1/.test(busca) || !sessionStorage.getItem("silentcodex-intro"))) raiz.classList.add("intro");
  } catch (e) {}
})();
