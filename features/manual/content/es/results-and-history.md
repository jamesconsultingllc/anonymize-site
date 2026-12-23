La aplicación guarda copias procesadas en la carpeta de salida configurada. Por
ejemplo, `report.pdf` se convierte en `report.anon.pdf`. Si ya existe un archivo
con ese nombre, se usa el siguiente nombre disponible, como `report.anon (1).pdf`.

**Este sistema conserva el nombre del archivo original.** Si contiene un nombre,
número de cuenta u otro dato sensible, cambia manualmente el nombre del resultado
por uno apropiado antes de compartirlo. La marca `.anon` no anonimiza el nombre.

En **ACTIONS** del trabajo:

- Selecciona **Open** para abrir el primer resultado registrado en la aplicación
  predeterminada del sistema para ese tipo de archivo.
- Selecciona **Reveal** para mostrar el primer resultado registrado en Explorer o
  Finder. En Linux se abre la carpeta que lo contiene.

En un trabajo con varios archivos, estos botones no abren todos los resultados.
Usa Reveal o navega a la carpeta de salida y comprueba todos los archivos previstos.
Todos los resultados se guardan en esa carpeta; no se recrea la jerarquía de
carpetas de origen. Los archivos con el mismo nombre base reciben nombres
numerados cuando es necesario.

Antes de compartir, abre cada resultado real y revisa sus páginas, busca los datos
sensibles originales y comprueba los nombres de archivo y cualquier otro contenido
relevante para lo que vas a divulgar. La revisión visual y la búsqueda de texto
son comprobaciones útiles, pero no prueban que toda la información integrada o
los metadatos sean seguros. No uses la vista previa de ejemplo de **Inspect** ni
los resultados de ejemplo de **Verify** como prueba. Si queda algún dato o no
puedes determinar que el resultado es apropiado, no lo compartas.

## Reintentar un trabajo u ordenar el historial

En **RECENT JOBS**, selecciona **Retry** para crear un trabajo nuevo con las rutas
de entrada y del perfil del trabajo anterior. Esos archivos deben seguir existiendo.
Retry lee el perfil guardado actualmente en esa ruta y utiliza las opciones actuales
de salida, OCR y Local AI; no es una copia congelada de la configuración anterior.
No sustituye la cola actual. Si permanecen resultados anteriores en el destino, un
reintento normalmente crea resultados adicionales numerados.

El historial se muestra del más reciente al más antiguo, con 25 trabajos por
página. Usa **Prev** y **Next** para buscar entradas anteriores.

Para ver los trabajos de un solo perfil, elígelo en **Show jobs for**. La lista
ofrece **All profiles** (la opción predeterminada), cada perfil que todavía
existe, **Profiles that no longer exist** para los trabajos cuyo archivo de
perfil se eliminó o se movió, y **No profile**. La paginación, el número de
trabajos y **Delete jobs older than** siguen esa selección.

Selecciona **Delete** en una fila, o **7d**, **30d** o **90d** junto a **Delete
jobs older than**, y confirma con **Delete** o elige **Cancel**. Para eliminar
varios trabajos a la vez, marca la casilla al principio de cada fila, o
selecciona **Select all** para seleccionar todos los trabajos que muestra el
filtro, en todas las páginas; después selecciona **Delete selected** y confirma.
**Clear selection** desmarca todos. Los trabajos en ejecución o en cola no se
pueden seleccionar, y los botones por antigüedad no los eliminan. Estas acciones
eliminan permanentemente registros del historial, **no archivos originales,
archivos procesados ni perfiles**. Eliminar el historial no es un borrado seguro
de los datos de los documentos.

### Eliminar trabajos antiguos automáticamente

En **Settings**, dentro de **JOB HISTORY**, **Delete jobs automatically after**
puede ser **Never** (la opción predeterminada), **7 days**, **30 days**,
**90 days** o **Custom**. Un valor predefinido se guarda al elegirlo. Con
**Custom**, escribe un número entero de días entre 1 y 3650 y selecciona
**Save**; no se guarda nada mientras escribes.

Cuando está activada, los registros de trabajos más antiguos se eliminan al
iniciar la aplicación y después cada hora mientras está abierta, y **RECENT
JOBS** indica cuánto tiempo se conservan los trabajos. Los trabajos en ejecución
o en cola nunca se eliminan automáticamente. Como con la eliminación manual,
solo se eliminan registros del historial: los archivos originales, los archivos
procesados y los perfiles se conservan. Si la opción no se puede leer, no se
elimina nada automáticamente.
