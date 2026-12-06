# Millonario TV – Trivia Edition 1.0.0

Primera versión estable de la variante de Millonario TV 2.0.0. Validada en localhost y GitHub Pages, incluyendo instalación PWA, ejecución sin conexión y rotación de preguntas. El código funcional es el del commit [3ed02d1](https://github.com/f4rf1x/millonario-tv/commit/3ed02d14b41dd8ef30b27e4977236912606322b5), publicado inicialmente en [a8a6e22](https://github.com/f4rf1x/millonario-tv/commit/a8a6e2289920ddb37348c46a3d0e7280796f25cd).

## Acceso

- [Trivia Edition](https://f4rf1x.github.io/millonario-tv/trivia/)
- [Editor de bancos](https://f4rf1x.github.io/millonario-tv/trivia/editor.html)
- [Millonario TV clásico](https://f4rf1x.github.io/millonario-tv/)
- [Historial de cambios](CHANGELOG.md)

## Cómo jugar

Pulsa **Comenzar** para usar el banco incluido, o **Cargar banco personalizado** para seleccionar un JSON local. Cada partida consta de 15 preguntas: cinco fáciles, cinco medias y cinco difíciles. Selecciona una alternativa, revela la respuesta y avanza manualmente, tanto si aciertas como si fallas.

La escalera muestra las preguntas pendientes, la actual, los aciertos (verde, ✓) y los errores (rojo, ✕), sin premios monetarios. Al terminar se muestra el porcentaje de aciertos, el total de respuestas correctas e incorrectas y el desglose por dificultad. El porcentaje se presenta con hasta un decimal.

Se conservan la música, los efectos, el comodín 50/50 y la pantalla completa (F; Escape para salir). El efecto final Yes99 se reserva para 15 aciertos.

## Banco de preguntas e historial

El archivo `preguntas.json` contiene 45 preguntas provenientes de los tres sets originales: 15 por dificultad. El juego selecciona cinco por nivel y mezcla las alternativas sin alterar la respuesta correcta.

El historial local registra las preguntas mostradas por banco y dificultad. Se priorizan las que no se han mostrado hasta agotar el ciclo de cada nivel. Si quedan menos de cinco inéditas, se completa el bloque con preguntas del nuevo ciclo, sin repetir dentro de la partida. Con el banco incluido es posible completar tres partidas sin repeticiones, empezando con historial vacío. Al comenzar otro ciclo pueden aparecer preguntas de la última partida.

El botón **Reiniciar historial de preguntas** borra, previa confirmación, el historial de todos los bancos de Trivia Edition en ese navegador. Si el almacenamiento está bloqueado, se mantiene el historial en memoria durante la sesión.

### Formato JSON

```json
{
  "questions": [
    {
      "id": 1,
      "difficulty": "easy",
      "question": "¿Quién construyó el arca?",
      "options": ["Abraham", "Noé", "Moisés", "David"],
      "correctIndex": 1
    }
  ]
}
```

Ejemplo de una pregunta; para jugar se necesitan al menos cinco preguntas distintas de cada dificultad. No hay un límite fijo de tamaño en el código. Las dificultades son `easy`, `medium`, `hard`; también se aceptan fácil, medio y difícil. En sets clásicos de exactamente 15 preguntas se puede inferir la dificultad por posición; los bancos de otros tamaños requieren dificultad explícita. El índice correcto va de 0 a 3.

## Editor de bancos

Permite crear, editar, ordenar, eliminar, buscar y filtrar preguntas, importar y combinar JSON, y exportar bancos completos o parciales. Los duplicados idénticos se consolidan y los conflictos se informan. El borrador se guarda en el navegador con una clave distinta de la edición clásica. Exporta el JSON para conservar una copia portátil.

El banco personalizado se carga manualmente en el juego; editar o exportar un banco no modifica automáticamente el archivo predeterminado del repositorio.

## PWA y modo offline

En un navegador compatible (por ejemplo, Chrome o Edge), instala la aplicación desde su botón o menú. Después pulsa **Preparar sin conexión** y espera «Sin conexión: listo». Se almacenan 47 recursos (19 básicos y 28 audios), incluido el banco predeterminado y el editor.

La edición clásica y Trivia tienen manifiestos, ámbitos de Service Worker y cachés independientes. En GitHub Pages ambas comparten origen, pero sus claves de borrador e historial son distintas. Borrar los datos del sitio puede afectar a ambas. El almacenamiento depende del navegador y del perfil.

## Ejecutar localmente y desarrollar

Desde la rama `main`, abre PowerShell en la raíz del repositorio:

```powershell
python -m http.server 8080
```

- Trivia: http://localhost:8080/trivia/
- Editor Trivia: http://localhost:8080/trivia/editor.html
- Clásico: http://localhost:8080/

Para desarrollar exclusivamente Trivia, selecciona `pruebas/trivia-edition` y utiliza `python -m http.server 8081`. El juego estará en http://localhost:8081/ y el editor en http://localhost:8081/editor.html. Así se evita reutilizar el Service Worker de la versión clásica.

Los cambios de Trivia se validan en su rama y después se publican exclusivamente en `trivia/` de `main`; no se fusiona toda la rama sobre la raíz clásica. El número de versión de la publicación es independiente de la clave interna de caché. Se mantiene `trivia-0.2.0` como identificador de los recursos validados en esta consolidación documental para no invalidar la caché existente. Cuando cambien recursos de la aplicación, actualiza el inventario y la versión interna de su Service Worker.

Versionado: 1.0.x para correcciones, 1.x.0 para mejoras compatibles y 2.0.0 para cambios mayores de Trivia. Las etiquetas de Trivia llevan el prefijo `trivia-` para distinguirlas de las de la edición clásica.
