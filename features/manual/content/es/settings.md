Selecciona **Settings** para abrir **Engine & defaults**. Las opciones siguientes
se guardan al cambiarlas; no hay un botón independiente para guardar Settings.
Resuelve cualquier error mostrado en la página antes de confiar en un cambio.

## Carpeta de salida

En **Defaults**, busca **OUTPUT FOLDER** y selecciona **Choose folder...**
(aparece con puntos suspensivos en la aplicación). Elige una carpeta accesible
en la que puedas crear archivos.

La opción predeterminada es una carpeta **Anonymize** dentro de la carpeta
Documentos del sistema. Vuelve a **Workspace** y comprueba la ruta **OUTPUT**
antes de ejecutar. Si una carpeta elegida anteriormente ya no existe, la
aplicación vuelve a la ubicación predeterminada de Documentos.

## Modo OCR

OCR significa reconocimiento de texto en páginas escaneadas o con muchas imágenes.
Aquí se describe la versión preliminar actual de Desktop; Desktop aún no tiene
una versión publicada. En **OCR MODE**, selecciona el modo que se solicitará
para las siguientes ejecuciones:

| Control | Comportamiento solicitado |
|---|---|
| **OFF** | Omite el OCR. Puede pasar por alto texto que solo esté en documentos escaneados. |
| **AUTO** | Usa OCR en páginas con poco o ningún texto integrado. Es la opción predeterminada. |
| **ALWAYS** | Solicita OCR en todas las páginas, lo que puede tardar más. |

Pulsa **Tab** o **Mayús+Tab** para entrar en el selector con el modo
seleccionado enfocado. Usa las flechas para mover el foco del teclado entre las
opciones y pulsa **Espacio** para seleccionar el modo enfocado. **Tab** y
**Mayús+Tab** salen del selector en lugar de moverse entre las opciones. El
indicador relleno del botón de opción muestra el modo seleccionado; el contorno
independiente muestra el foco del teclado. Los lectores de pantalla anuncian las
opciones como botones de opción e indican cuál está seleccionada.

La selección se guarda automáticamente y se restaura al volver a abrir Settings
o reiniciar la aplicación. El modo guardado se aplica a la siguiente ejecución;
los resultados anteriores no cambian. Una ejecución iniciada mientras aún se
guarda una selección espera a que termine el guardado y luego usa tu nueva
selección si se guardó, o el modo anterior si no se pudo guardar. Si no se puede
guardar, el selector vuelve al modo anterior y muestra un error. Si nunca se ha
guardado ningún modo, el modo anterior es **AUTO**, la opción predeterminada. Si
el modo guardado no era válido, no queda ningún modo seleccionado y las
ejecuciones siguen deteniéndose hasta que se guarde un modo. Comprueba que la
aplicación pueda escribir su configuración y vuelve a seleccionar el modo.

La aplicación de escritorio transmite esta selección al motor instalado. La
disponibilidad y los resultados del OCR dependen del motor y del documento. Ningún
modo garantiza la detección de todos los datos sensibles. Las opciones de OCR no
permiten añadir archivos de imagen independientes a la cola de Workspace.

Si no se puede leer el modo de OCR guardado, no hay ningún modo seleccionado, las
opciones no están disponibles y un mensaje debajo de ellas lo indica. Comprueba
que la aplicación pueda leer su configuración y vuelve a abrir Settings para
intentarlo de nuevo. Si el modo guardado no es uno que la aplicación reconozca,
la aplicación no supone **AUTO**: no hay ningún modo seleccionado y las
ejecuciones se detienen antes de procesar hasta que elijas **OFF**, **AUTO** o
**ALWAYS** y se guarde la selección. Una ejecución que no puede leer un modo de
OCR válido se detiene antes de iniciar el motor y no escribe ningún resultado.

## IA local opcional

**LOCAL AI** está desactivada de forma predeterminada. Déjala desactivada para el
proceso básico. Si ya tienes un servicio y un modelo de Ollama adecuados, actívala
y selecciona o escribe la etiqueta del modelo en **OLLAMA MODEL**. La aplicación
transmite el modelo y el host configurados al motor.

La lista incluye sugerencias incluso cuando no se puede conectar con Ollama; ver
un modelo en la lista no demuestra que esté instalado o listo. Seleccionar una
etiqueta no confirma que se haya descargado el modelo. La fila `ollama` **OK** que
se muestra es contenido de ejemplo, no una comprobación de estado en tiempo real.
La pantalla actual no permite editar el host.

La versión preliminar del motor limita la detección opcional mediante IA a un punto
de conexión literal de retorno local. El host predeterminado es
`http://localhost:11434`, que apunta a este equipo. Un modelo puede pasar por alto
o clasificar mal contenido; siguen siendo necesarias las reglas deterministas y la
revisión de resultados. Activa esta opción solo con una configuración de confianza.

## Exportar diagnósticos

La aplicación guarda en este equipo un registro breve de lo que ha pasado, como
un perfil omitido o un inicio de sesión en GitHub Copilot. Contiene códigos de
evento y horas, nunca tus archivos, valores, nombres ni carpetas. Guarda hasta
cinco archivos de 1 MiB y borra el más antiguo cuando necesita espacio.

Si el soporte te lo pide, abre **Settings**, ve a **DIAGNOSTICS** al final de la
página y selecciona **Export diagnostics...** (en la aplicación aparece con puntos
suspensivos). Elige dónde guardar el zip; el nombre sugerido es
`anonymize-diagnostics-<fecha>.zip`. El zip contiene:

- `desktop.log`: todos los eventos registrados, del más antiguo al más reciente.
  Cada línea se vuelve a comprobar antes de guardarla: se omite cualquier línea
  que la aplicación no escriba, y cada línea que se conserva se reconstruye a
  partir de su código de evento, nivel y hora.
- `about.json`: las versiones de la aplicación, el motor, el sistema operativo y
  .NET, cuándo exportaste, cuántas líneas se omitieron y cuántos archivos eran
  demasiado grandes para leerlos enteros. No contiene rutas de
  carpetas, nombre de usuario ni nombre del equipo.

No se envía nada a ningún sitio; tú eliges quién recibe el zip. Si cancelas, no se
escribe nada. Si el zip no se puede guardar en esa ubicación, la tarjeta lo indica
y no deja ningún archivo a medias; elige otra carpeta y vuelve a intentarlo.
