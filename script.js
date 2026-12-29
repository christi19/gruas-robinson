"use strict";

const raiz = document.documentElement;
raiz.classList.add("js"); /* también va en el <head> para que la página no brinque */

/* 1. Menú en celular */
const botonMenu = document.querySelector("[data-menu]");
const menu = document.getElementById("menu");
if (botonMenu && menu) {
  const abrirMenu = (abierto) => {
    menu.classList.toggle("abierto", abierto);
    botonMenu.setAttribute("aria-expanded", String(abierto));
    botonMenu.textContent = abierto ? "Cerrar" : "Menú";
  };
  botonMenu.addEventListener("click", () => abrirMenu(!menu.classList.contains("abierto")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("abierto")) { abrirMenu(false); botonMenu.focus(); }
  });
}

/* 2. Barra fija: aparece cuando los botones de arriba salen de la pantalla */
const barra = document.querySelector("[data-barra]");
const acciones = document.querySelector("[data-acciones]");
if (barra && acciones && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => barra.classList.toggle("visible", !e.isIntersecting)).observe(acciones);
}

/* 3. Pedir grúa. Sin JavaScript, los mismos enlaces abren WhatsApp directamente. */
const pedir = document.getElementById("pedir");
if (pedir && typeof pedir.showModal === "function") {
  const uno = (s) => pedir.querySelector(s);
  const datos = { mapa: "", precision: 0, vehiculo: "", situacion: "" };
  const referencia = uno("#referencia");
  const destino = uno("#destino");
  const botonGps = uno("[data-gps]");
  const textoGps = uno("[data-gps-texto]");
  const aviso = uno("[data-aviso]");
  const continuar = uno("[data-continuar]");
  let paso = 0;
  let intento = 0;

  const mensaje = () => {
    const lugar = [referencia.value.trim(), datos.mapa].filter(Boolean).join(" ");
    return [
      "Hola Grúas Robinson, necesito una grúa.",
      `Vehículo: ${datos.vehiculo}`,
      `Situación: ${datos.situacion}`,
      `Ubicación: ${lugar || "se la envío por aquí"}`,
      destino.value.trim() && `Destino: ${destino.value.trim()}`,
      "(Desde gruasrobinson.com)"
    ].filter(Boolean).join("\n");
  };

  const actualizar = () => {
    continuar.textContent = referencia.value.trim() || datos.mapa ? "Continuar" : "Continuar sin ubicación";
    const texto = mensaje();
    uno("[data-mensaje]").textContent = texto;
    uno("[data-enviar]").href = `https://wa.me/50688111708?text=${encodeURIComponent(texto)}`;
    uno("[data-falta-ubicacion]").hidden = Boolean(referencia.value.trim() || datos.mapa);
    uno("[data-aproximada]").hidden = !(datos.mapa && datos.precision > 500 && !referencia.value.trim());
    uno("[data-heridos]").hidden = !datos.situacion.startsWith("accidente");
    pedir.querySelectorAll("[data-dato]").forEach((b) => {
      b.setAttribute("aria-pressed", String(datos[b.dataset.dato] === b.dataset.valor));
    });
  };

  const terminarGps = (texto) => {
    botonGps.removeAttribute("aria-busy");
    textoGps.textContent = datos.mapa ? "Volver a buscar mi ubicación" : "Usar mi ubicación";
    aviso.textContent = texto;
  };

  const mostrar = (n) => {
    if (n > 2 && !datos.vehiculo) n = 2;
    if (n > 3 && !datos.situacion) n = 3;
    paso = n;
    if (!n) { intento += 1; terminarGps(""); if (pedir.open) pedir.close(); return; }
    if (!pedir.open) pedir.showModal();
    pedir.querySelectorAll("[data-paso]").forEach((s) => { s.hidden = Number(s.dataset.paso) !== n; });
    uno("[data-volver]").textContent = n === 1 ? "Cerrar" : "Volver";
    uno("[data-etiqueta]").textContent = n < 4 ? `Paso ${n} de 3` : "Mensaje listo";
    uno("[data-avance]").style.transform = `scaleX(${Math.min(1, n / 3)})`;
    actualizar();
    uno(".pedir__cuerpo").scrollTop = 0;
    uno(`[data-paso="${n}"] h2`).focus({ preventScroll: true });
  };

  /* Cada paso queda en el historial: el botón "atrás" del celular retrocede un paso. */
  const avanzar = (n) => { history.pushState({ paso: n }, "", "#pedir"); mostrar(n); };
  window.addEventListener("popstate", (e) => mostrar((e.state && e.state.paso) || 0));

  document.addEventListener("click", (e) => {
    const enlace = e.target.closest("[data-pedir]");
    if (enlace && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); avanzar(1); }
  });
  const cerrar = () => {
    if (!paso) return;
    const n = paso;
    paso = 0;
    history.go(-n);
  };
  uno("[data-volver]").addEventListener("click", () => { if (paso > 1) history.back(); else cerrar(); });
  pedir.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });
  pedir.addEventListener("close", cerrar);

  botonGps.addEventListener("click", () => {
    if (botonGps.getAttribute("aria-busy")) return;
    if (!navigator.geolocation) {
      terminarGps("Este navegador no comparte la ubicación. Escriba una referencia aquí abajo o envíela después por WhatsApp.");
      return;
    }
    const este = ++intento;
    botonGps.setAttribute("aria-busy", "true");
    textoGps.textContent = "Buscando su ubicación…";
    aviso.textContent = "Si el celular le pregunta, toque “Permitir”.";
    navigator.geolocation.getCurrentPosition((p) => {
      if (este !== intento) return;
      const { latitude, longitude, accuracy } = p.coords;
      datos.mapa = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
      datos.precision = accuracy;
      terminarGps("");
      if (paso === 1) avanzar(2); else actualizar();
    }, (error) => {
      if (este !== intento) return;
      terminarGps(error.code === 1
        ? "El celular no dio permiso para ver su ubicación. Escriba una referencia aquí abajo o envíela después por WhatsApp."
        : "No pudimos encontrar su ubicación. Pruebe otra vez, escriba una referencia aquí abajo o envíela después por WhatsApp.");
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  });

  uno("[data-formulario]").addEventListener("submit", (e) => {
    e.preventDefault();
    intento += 1;
    terminarGps("");
    avanzar(2);
  });
  referencia.addEventListener("input", actualizar);
  destino.addEventListener("input", actualizar);
  pedir.addEventListener("click", (e) => {
    const b = e.target.closest("[data-dato]");
    if (!b) return;
    datos[b.dataset.dato] = b.dataset.valor;
    avanzar(paso + 1);
  });

  /* Desde las otras páginas se llega con #pedir */
  if (location.hash === "#pedir") {
    history.replaceState(null, "", location.pathname);
    avanzar(1);
  }
}


/* 4. Accesos internos discretos. Si el navegador no admite dialog,
   el enlace de Robinson conserva su destino al CRM. */
const accesosInternos = document.getElementById("accesos-internos");
const abrirAccesos = document.querySelector("[data-accesos-internos]");
if (accesosInternos && abrirAccesos && typeof accesosInternos.showModal === "function") {
  abrirAccesos.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!accesosInternos.open) accesosInternos.showModal();
  });
  accesosInternos.querySelector("[data-accesos-cerrar]").addEventListener("click", () => accesosInternos.close());
  accesosInternos.addEventListener("click", (e) => {
    if (e.target !== accesosInternos) return;
    const rect = accesosInternos.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) accesosInternos.close();
  });
  accesosInternos.addEventListener("close", () => abrirAccesos.focus({ preventScroll: true }));
}
