# Millonario TV 2.0

Juego web de preguntas y respuestas inspirado en ¿Quién quiere ser millonario?, con estética televisiva azul y dorada. Incluye un editor independiente de preguntas y un modo de pantalla completa pensado para televisores y proyectores.

**Versión estable:** 2.0.0 · Código del juego validado en el commit [`72f3474`](https://github.com/f4rf1x/millonario-tv/commit/72f3474d1c5d983dcb859f171d75f64117e2bac8).

## Acceso directo

- [Jugar en GitHub Pages](https://f4rf1x.github.io/millonario-tv/)
- [Editor independiente de preguntas](https://f4rf1x.github.io/millonario-tv/editor.html)
- [Historial de cambios](CHANGELOG.md)

## Trivia Edition 1.0.0

Variante independiente con 15 preguntas por partida, sin premios monetarios, porcentaje de aciertos y banco aleatorio con historial.

- [Jugar Trivia Edition](https://f4rf1x.github.io/millonario-tv/trivia/)
- [Editor de bancos](https://f4rf1x.github.io/millonario-tv/trivia/editor.html)
- [Documentación](trivia/README.md) · [Historial de cambios](trivia/CHANGELOG.md)

Las dos ediciones funcionan de forma independiente. La versión clásica permanece en la raíz; Trivia se publica únicamente en `trivia/`.

## Características

- Partidas de 15 preguntas, distribuidas en tres etapas de cinco.
- Escalera de premios hasta $10.000.000, revelado de respuestas y avance manual.
- Comodín 50/50: si se utiliza en las primeras cinco preguntas, no vuelve a estar disponible. Si se reserva, puede utilizarse una vez en cada uno de los dos bloques siguientes.
- Música por etapa, transiciones de ocho segundos al pasar a las preguntas 6 y 11, efectos de acierto, error y victoria.
- Precarga y reutilización de los 28 archivos de audio.
- Pantalla completa mediante el botón inferior derecho o la tecla F. Para salir, utiliza el botón, F o Escape.
- Aplicación web progresiva (PWA) instalable en navegadores compatibles.
- Preparación sin conexión del juego, el editor y sus recursos multimedia.

## Ejecutar localmente

No requiere instalar paquetes de Python ni dependencias de JavaScript. Para probar el Service Worker se necesita un servidor HTTP local o HTTPS; abrir el HTML directamente desde el explorador de archivos no es suficiente.

1. Clona este repositorio con GitHub Desktop o Git.
2. Selecciona la rama `main`.
3. Abre una terminal en la carpeta del repositorio.
4. Ejecuta:

```powershell
python -m http.server 8080
```

En Windows, si `python` no está disponible, prueba `py -m http.server 8080`.

| Herramienta | Dirección local |
| --- | --- |
| Juego | http://localhost:8080/ |
| Editor | http://localhost:8080/editor.html |

Para detener el servidor, pulsa Ctrl+C en la terminal.

## Jugar

1. Abre el juego y pulsa **Comenzar**.
2. Selecciona un archivo JSON local y pulsa **Cargar set**. Hay tres archivos de ejemplo en `preguntas/`.
3. Selecciona una alternativa y pulsa **Revelar respuesta**.
4. Si aciertas, pulsa **Siguiente pregunta** cuando esté disponible.
5. Utiliza el comodín 50/50 según las reglas de cada etapa.

Si fallas, el juego termina con el premio correspondiente a la última pregunta acertada (o $0 si fallas la primera). Al acertar la pregunta 15, ganas el premio máximo.

El botón de sonido permite silenciar o reactivar los audios. El navegador puede impedir que la música de inicio se reproduzca automáticamente antes de una interacción.

## Editor independiente

El editor no necesita ejecutar el juego. Permite importar un JSON existente o crear un nuevo set, editar los enunciados y las cuatro alternativas, seleccionar la respuesta correcta y ordenar las preguntas dentro de cada dificultad. Para mover una pregunta a otro bloque, modifica su dificultad.

El borrador se guarda localmente en el navegador. Exporta el JSON para conservar una copia portátil; un borrador guardado no sustituye el archivo exportado.

La exportación requiere exactamente cinco preguntas fáciles, cinco medias y cinco difíciles. El editor numera automáticamente las preguntas del 1 al 15. Para jugar, carga el archivo exportado desde el juego.

### Formato JSON

Ejemplo de estructura de una pregunta (un set completo debe contener 15):

```json
{
  "questions": [
    {
      "id": 1,
      "question": "¿Quién construyó el arca?",
      "options": ["Abraham", "Noé", "Moisés", "David"],
      "correctIndex": 1
    }
  ]
}
```

- `id`: orden de la pregunta (1 a 15).
- `question`: enunciado.
- `options`: cuatro alternativas, en orden A, B, C y D.
- `correctIndex`: índice de la alternativa correcta, de 0 a 3.
- `difficulty`: campo opcional para el editor (`easy`, `medium`, `hard`). El juego determina la etapa por posición.

Se recomienda utilizar los archivos generados por el editor. El juego conserva una validación de importación menos estricta que la del editor y no está diseñado para sets con más de 15 preguntas o con datos incompletos.

## Instalación PWA y uso sin conexión

En Chrome o Edge, abre la versión pública y utiliza **Instalar app** cuando aparezca, o la opción de instalación en el menú del navegador.

La instalación y la preparación offline son independientes. Para preparar el juego:

1. Abre la aplicación con conexión a Internet.
2. Espera a que se active el Service Worker y se habilite **Preparar sin conexión**.
3. Pulsa ese botón. La aplicación verificará y guardará los 45 recursos (17 básicos y 28 audios; los audios suman aproximadamente 37 MB).
4. Espera el estado **Sin conexión: listo**.
5. Desconecta Internet y vuelve a abrir el juego o la PWA. Carga un JSON local para jugar.

El editor comparte la caché del mismo origen y también funciona sin conexión una vez preparados los recursos. Los tres sets de ejemplo están incluidos en la caché; el juego mantiene la carga manual de archivos JSON.

Si una descarga queda incompleta, recupera la conexión y vuelve a pulsar el botón. Los archivos completos se conservan en la caché de esa versión.

La caché de `localhost` es independiente de GitHub Pages, y el almacenamiento puede variar según el perfil o navegador utilizado. El borrado de datos del sitio, la navegación privada o la liberación de espacio por el navegador pueden eliminar los archivos guardados. Si se instala una nueva versión, vuelve a verificar el estado offline y prepara los recursos si es necesario.

Si aparece **Actualizar app**, realiza la actualización fuera de una partida o de una edición en curso, porque se recargará la página.

## Organización del repositorio

```text
millonario-tv/
├── index.html
├── style.css
├── game.js
├── fullscreen.js
├── editor.html
├── editor.css
├── editor.js
├── question-format.js
├── manifest.json
├── service-worker.js
├── pwa.js
├── pwa.css
├── audio/
├── img/
├── preguntas/
├── README.md
└── CHANGELOG.md
```

## Desarrollo y publicación

- `main`: versión estable, publicada en GitHub Pages.
- `pruebas/v2.0`: rama histórica de validación de la versión 2.0.
- Para nuevas funciones o correcciones, crea una rama desde el `main` vigente, realiza pruebas locales y revisa los cambios antes de integrarlos.

GitHub Desktop permite sincronizar los cambios con **Fetch origin** y **Pull origin**, seleccionar ramas y revisar el historial.

Antes de publicar una modificación del juego o de sus recursos, revisa el inventario y actualiza la constante `VERSION` en `service-worker.js` cuando cambien archivos cacheados. Comprueba el juego, el editor, el audio, el modo TV, la instalación PWA y la ejecución offline. Confirma también el despliegue en [GitHub Actions](https://github.com/f4rf1x/millonario-tv/actions).

## Estado de validación

La versión 2.0 fue comprobada por el usuario en el entorno local y en GitHub Pages, incluida la preparación y ejecución sin conexión. Las verificaciones automatizadas de lógica utilizaron simulaciones de JavaScript; no sustituyen las pruebas reales de reproducción multimedia e instalación.
