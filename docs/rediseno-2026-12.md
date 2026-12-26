# Rediseño, diciembre de 2026

Sitio estático, sin build. Páginas: `index.html`, `traslado-de-maquinaria/`, `nosotros/` y `404.html`. Encabezado, pie y barra se repiten en cada una: si cambia un teléfono, cámbielo en todas (`grep -rn 88111708 .`).

- **Volver a la versión anterior:** rama `respaldo/2026-12-26-antes-rediseno` (commit `aeb4dad`).
- **Pedir grúa:** `script.js` arma el mensaje y abre WhatsApp. La ubicación solo se usa para escribir el mensaje; el sitio no la guarda ni la envía a otro lado. Sin JavaScript, el botón abre WhatsApp directo.
- **Medición:** los mensajes que salen del sitio terminan con “(Desde gruasrobinson.com)”.
- **Al cambiar `styles.css` o `script.js`:** suba el número `?v=` en las cuatro páginas.
- **Letra:** Archivo (licencia OFL en `assets/fuentes/`). La tipografía oficial del manual está sin confirmar.
- **Por confirmar con el negocio:** 7 grúas, 15 años, atención 24/7 y Facebook oficial. Son datos que ya estaban publicados.
