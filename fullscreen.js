/* Pantalla completa nativa: no modifica estado, audio ni reglas. */
(() => {
  "use strict";
  const root = document.documentElement;
  const button = document.getElementById("fullscreen-btn");
  const label = document.getElementById("fullscreen-label");
  const status = document.getElementById("fullscreen-status");
  if (!button || !label || !status) return;
  let busy = false;
  const fullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen || root.webkitRequestFullScreen;
  const exit = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen;
  function message(text) {
    status.textContent = text;
    status.hidden = !text;
  }
  function sync() {
    const active = fullscreenElement() === root;
    root.classList.toggle("tv-fullscreen", active);
    button.setAttribute("aria-pressed", String(active));
    const text = active ? "Salir de pantalla completa" : "Pantalla completa";
    label.textContent = text;
    button.setAttribute("aria-label", text);
    button.title = text + " (F)";
    message("");
  }
  async function toggle() {
    if (busy) return;
    const active = fullscreenElement() === root;
    const method = active ? exit : enter;
    if (typeof method !== "function" || (!active && document.fullscreenEnabled === false && !root.webkitRequestFullscreen && !root.webkitRequestFullScreen)) {
      message("El navegador no permite este modo. En un PC puedes probar F11.");
      return;
    }
    busy = true;
    try {
      await method.call(active ? document : root);
      sync();
    } catch (error) {
      message("No se pudo cambiar a pantalla completa. Prueba de nuevo o usa F11 en un PC.");
      console.warn("Pantalla completa:", error);
    } finally {
      busy = false;
    }
  }
  function errorMessage() {
    message("El navegador rechazó la solicitud de pantalla completa. En un PC puedes probar F11.");
  }
  button.addEventListener("click", toggle);
  document.addEventListener("fullscreenchange", sync);
  document.addEventListener("webkitfullscreenchange", sync);
  document.addEventListener("fullscreenerror", errorMessage);
  document.addEventListener("webkitfullscreenerror", errorMessage);
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey || String(event.key).toLowerCase() !== "f") return;
    const target = event.target;
    if (target && (target.isContentEditable || target.closest?.("input,textarea,select,[contenteditable=true]"))) return;
    event.preventDefault();
    toggle();
  });
  sync();
})();
