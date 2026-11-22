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

Selecciona **Delete** en una fila, o **7d**, **30d** o **90d** junto a **Delete
jobs older than**, y confirma con **Delete** o elige **Cancel**. Estas acciones
eliminan permanentemente registros del historial, **no archivos originales,
archivos procesados ni perfiles**. Eliminar el historial no es un borrado seguro
de los datos de los documentos.
