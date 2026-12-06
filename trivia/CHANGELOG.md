# Historial de cambios

## [2.0.0] — Versión estable

Código funcional validado: [`72f3474`](https://github.com/f4rf1x/millonario-tv/commit/72f3474d1c5d983dcb859f171d75f64117e2bac8).

### Editor independiente
- Creación, importación, edición, eliminación y ordenamiento de preguntas.
- Selección de la alternativa correcta y clasificación en tres dificultades.
- Validación de 15 preguntas, cinco por bloque, con numeración automática.
- Guardado local de borradores y exportación JSON compatible con el juego.

### Audio
- Precarga y reutilización de los 28 archivos de audio mediante una caché de objetos.
- Corrección de la referencia a `intro_theme.mp3`.
- Control de efectos, transiciones, fade-out y silenciamiento.
- Cancelación de temporizadores y sonidos al reiniciar.
- Reproducción secuencial del efecto de la última pregunta y del sonido de victoria.

### Modo TV
- Restauración de la pantalla completa nativa.
- Control disponible en el inicio, el tablero y la pantalla final.
- Atajo F, salida por Escape y escalado adaptable a la resolución.

### PWA y funcionamiento offline
- Restauración del manifiesto y registro del Service Worker.
- Iconos de aplicación de 192 y 512 píxeles.
- Caché de 45 recursos: 17 básicos y 28 audios.
- Descarga explícita y verificación de recursos, con reintento de archivos faltantes.
- Respuestas a solicitudes parciales HTTP Range para audio sin conexión.
- Actualizaciones de la aplicación mediante confirmación del usuario.

### Validación y publicación
- Pruebas del juego y del editor, audio, pantalla completa e instalación offline en localhost.
- Publicación en GitHub Pages y prueba de funcionamiento offline confirmadas por el usuario.
- Conservación de los audios originales, los tres sets de preguntas y el logo.

### Limitaciones conocidas
- El navegador puede bloquear el audio automático hasta una interacción.
- El juego conserva la validación de JSON original; utilizar sets completos generados por el editor.
- La disponibilidad offline depende de que el navegador conserve los datos del sitio.

### Commits de desarrollo
- [c009d4f](https://github.com/f4rf1x/millonario-tv/commit/c009d4f399cce7cb881c88ffb367804bd3322425) — Editor independiente.
- [a128595](https://github.com/f4rf1x/millonario-tv/commit/a128595d3a3be84eb17d4da8cc3f3a6e495fa026) — Optimización de audio.
- [53e685d](https://github.com/f4rf1x/millonario-tv/commit/53e685d42c757d79ec0516e8d4e0cec1ed5e92ee) — Pantalla completa.
- [72f3474](https://github.com/f4rf1x/millonario-tv/commit/72f3474d1c5d983dcb859f171d75f64117e2bac8) — PWA y offline.
