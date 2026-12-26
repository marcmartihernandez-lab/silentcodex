# Web de SilentCodex

La web pública de SilentCodex. Es HTML, CSS y JavaScript sin nada que instalar ni compilar.

- **Dirección de la web:** https://silentcodex.es (GitHub Pages; el archivo `CNAME` la conecta, no lo borres)
- **Copia en Cloudflare Pages:** https://silentcode.pages.dev (dirección antigua)

## Cómo se publica

Todo lo que se guarda en la rama `main` se publica solo en las dos direcciones en uno o dos minutos.
Puedes ver si ha ido bien en la pestaña **Actions** del repositorio.

## Cómo hacer un cambio

1. Clona el repositorio (solo la primera vez):
   ```
   git clone https://github.com/marcmartihernandez-lab/silentcodex.git
   ```
2. Antes de empezar, baja lo último que hayan subido los demás:
   ```
   git pull
   ```
3. Haz el cambio y míralo en tu ordenador antes de subirlo. Abre una consola en la carpeta y ejecuta:
   ```
   python -m http.server 8778
   ```
   Después abre http://localhost:8778
4. Súbelo:
   ```
   git add -A
   git commit -m "Qué has cambiado"
   git push
   ```
   Si `git push` dice que hay cambios nuevos, haz `git pull` y vuelve a hacer `git push`.

Si usáis Claude Code o Codex, basta con abrir la carpeta y pedirle el cambio. Leerá este archivo.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página principal: textos, secciones y datos para Google |
| `estilo.css` | Todo el diseño |
| `inicio.js` | Lo primero que se ejecuta: modo claro/oscuro y pantalla de entrada |
| `_config.yml` | Le dice a GitHub qué archivos no debe publicar en la web (estas guías) |
| `mapa.js` | El contorno de España y Portugal para el mapa de «Dónde estamos» (Natural Earth, dominio público) |
| `app.js` | WhatsApp y correo de contacto, la reserva de prueba, el comparador antes/después y las animaciones |
| `contador.js` | El contador de visitas propio: avisa a silentcodex-contador.pages.dev cada vez que se abre una página |
| `privacidad.html` | La página de privacidad |
| `img/cubo/` | Los fotogramas del cubo de cristal que se abre en tres en «Servicios» |
| `video/` | El recorrido de la Web Cine (ordenador y móvil) y los vídeos cortos: `reel_…` (redes), `faro` (YouTube) y `manana` (cierre) |
| `ejemplo-esencial/` | Ejemplo de Web Esencial, con un negocio inventado |
| `img/` | Fotos (de ejemplo, hechas con IA) |
| `img/noche/` | Los fotogramas de «La noche», la película que avanza al deslizar: `d…` para pantallas anchas y `m…` para móvil. Hechos con Higgsfield |
| `fuentes/` | Tipografías (alojadas aquí: la web no llama a ningún servidor de fuera) |
| `.github/workflows/cloudflare.yml` | La publicación automática en Cloudflare |

## Normas

- **Hablamos en plural:** somos un equipo (Almería, Huelva, A Coruña y Barcelona). Nada de «yo hago».
- **Vendemos dos clases de web:** la **Web Cine** (la principal y más cara: el local recreado por ordenador, que se recorre al deslizar) y la **Web Esencial** (la sencilla: fotos, horario y reservas).
- **Estilo:** oscuro premium, fondo casi negro, un único acento azul `#7c9bff`. Las explicaciones están al principio de `estilo.css`.
- **Si cambias `estilo.css` o `app.js`**, sube el número `?v=` con el que se enlazan en `index.html` (y en `privacidad.html`). Si no lo haces, los navegadores seguirán mostrando la versión vieja.
- **Fotos:** en formato `.jpg`, de menos de 300 KB cada una. Si son de IA, que se diga en la página.
- **Nunca subas** contraseñas, claves, tokens ni datos de clientes. **El repositorio es público.**
- **No pongas** maquetas con el nombre de negocios reales sin su permiso.
- Esta web no usa cookies ni analítica de otras empresas. Solo tiene un contador de visitas propio (`contador.js`), sin IP. Si se cambia lo que apunta o se añade otra cosa, hay que cambiar `privacidad.html`.
- **Para que no cuenten tus visitas**, abre una vez https://silentcodex.es/?yo=1 en cada navegador que uses.

## Seguridad

La web lleva una «Content-Security-Policy» (la etiqueta `<meta http-equiv=…>` del principio de cada página). Con ella el navegador solo carga archivos de esta misma web, solo puede enviar datos a nuestro contador de visitas y no ejecuta nada más, aunque alguien consiguiera colar código. Por eso:

- **Nada de JavaScript ni estilos dentro del HTML** (`<script>…</script>`, `onclick=`, `<style>`, `style=`): no funcionarían. Van en los archivos `.js` y `.css`. Desde JavaScript sí se puede usar `elemento.style`.
- **Nada de `innerHTML`**: está bloqueado. Se usa `textContent` y `createElement`.
- **Nada de fuera** (tipografías de Google, mapas, analítica, vídeos de YouTube…) sin añadir antes su dirección a esa etiqueta y revisar `privacidad.html`.
- **Página nueva:** copia las dos etiquetas de seguridad de `privacidad.html`.
- Si algo no se ve después de un cambio, abre la consola del navegador (F12): ahí sale qué se ha bloqueado.
- **Verificación en dos pasos obligatoria** en GitHub para todo el que pueda publicar: quien entre en una de nuestras cuentas puede cambiar la web.
