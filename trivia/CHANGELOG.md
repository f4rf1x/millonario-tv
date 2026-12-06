# Historial de cambios — Trivia Edition

## 1.0.0 — Primera versión estable

- Consolidación documental de la versión 0.2.0 validada por el usuario en GitHub Pages.
- Confirmación de que las dos ediciones funcionan, incluyendo la instalación independiente, el historial y el juego y editor sin conexión.
- Sin cambios en código ejecutable, banco, audio, manifiesto ni Service Worker respecto de la versión validada.
- La clave interna de caché permanece en `trivia-0.2.0` para evitar descargar de nuevo los recursos por un cambio documental.

## 0.2.0

- Historial persistente por banco y dificultad, registrado al mostrar las preguntas.
- Selección prioritaria de inéditas; rotación por ciclos y reinicio manual.
- Funcionamiento en memoria cuando el almacenamiento está bloqueado.
- Registro PWA propio, sin consultar el Service Worker padre de la edición clásica.
- Publicación independiente en `trivia/` de `main`.
- Caché de 47 recursos: 19 básicos y 28 audios.

Desarrollo: [3ed02d1](https://github.com/f4rf1x/millonario-tv/commit/3ed02d14b41dd8ef30b27e4977236912606322b5). Publicación: [a8a6e22](https://github.com/f4rf1x/millonario-tv/commit/a8a6e2289920ddb37348c46a3d0e7280796f25cd).

## 0.1.0

- Escalera de progreso sin premios monetarios, con estados de acierto y error.
- Partidas de 15 preguntas aunque se produzcan errores.
- Porcentaje final, aciertos, errores y desglose por dificultad.
- Banco inicial de 45 preguntas y selección aleatoria de cinco por nivel.
- Orden aleatorio de alternativas con índice correcto recalculado.
- Banco incluido y carga de bancos personalizados.
- Editor ampliado con búsqueda, filtros, combinación de JSON y detección de duplicados.
- Audio, modo TV, comodín y PWA heredados de la edición clásica.

Desarrollo: [dd15bc2](https://github.com/f4rf1x/millonario-tv/commit/dd15bc2f13bff62caf98c766538b9842b369e4e4).

## Base original

Millonario TV 2.0.0. Consulta su [Release](https://github.com/f4rf1x/millonario-tv/releases/tag/2.0.0) y su historial en la raíz del repositorio.
