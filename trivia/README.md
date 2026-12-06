# Millonario TV – Trivia Edition

Variante independiente de Millonario TV 2.0.0, en desarrollo en `pruebas/trivia-edition`. La versión clásica permanece en `main`.

- 15 preguntas por partida (5 fáciles, 5 medias, 5 difíciles).
- Se continúa después de respuestas incorrectas. El progreso muestra ✓ y ✕, sin premios monetarios.
- Resultado final: porcentaje, aciertos, errores y desglose por dificultad.
- Banco incluido `preguntas.json`: 45 preguntas procedentes de los tres sets originales, sin cambiar sus enunciados ni alternativas.
- Selección aleatoria sin repetición dentro de la partida; también se mezclan las alternativas conservando la respuesta correcta.
- Se admiten bancos personalizados con al menos 5 preguntas distintas por nivel. Los sets anteriores de 15 preguntas sin dificultad se interpretan por posición.
- El editor permite agregar preguntas sin límite fijo, buscar, filtrar y combinar archivos. Los duplicados idénticos se consolidan; conflictos de respuesta o dificultad se informan.
- Conserva audio, comodín, pantalla completa y preparación offline. El sonido final de victoria se reserva para 15 aciertos.

## Pruebas locales

Selecciona `pruebas/trivia-edition` en GitHub Desktop y ejecuta:

```powershell
python -m http.server 8081
```

Juego: http://localhost:8081/ · Editor: http://localhost:8081/editor.html

Se recomienda el puerto 8081 para aislar el Service Worker, la PWA y el almacenamiento local de la versión clásica en 8080. La publicación independiente utiliza la subruta `https://f4rf1x.github.io/millonario-tv/trivia/` y su editor `https://f4rf1x.github.io/millonario-tv/trivia/editor.html`. La edición clásica permanece en la raíz del sitio.

## Formato

`{"questions":[{"id":1,"difficulty":"easy","question":"…","options":["A","B","C","D"],"correctIndex":0}]}`

Dificultad: easy, medium, hard (también se aceptan fácil, medio, difícil). Un banco mayor de 15 requiere dificultad explícita. El editor permite guardar bancos parciales, pero para jugar deben tener al menos cinco por nivel.

El banco predeterminado y el editor se incluyen en la caché offline. Tras instalar, pulsa «Preparar sin conexión» y espera la confirmación. Los archivos JSON personalizados se cargan manualmente; no se guardan automáticamente en el banco incluido. El historial registra las preguntas al mostrarlas, por banco y dificultad. Se priorizan las inéditas hasta completar cada ciclo; si quedan menos de cinco, se completa el bloque sin duplicar preguntas dentro de la partida. Se puede reiniciar el historial desde la pantalla inicial. Si el almacenamiento local está bloqueado, el historial funciona durante la sesión.
