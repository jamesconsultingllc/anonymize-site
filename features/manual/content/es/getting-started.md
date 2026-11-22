Anonymize Desktop crea copias procesadas de documentos mediante un perfil que
contiene los datos sensibles que deseas reemplazar. Esta guía describe la versión
preliminar de escritorio actual, no una versión de producción.

> **Antes de compartir cualquier resultado:** revisa tú mismo los archivos procesados.
> Un trabajo completado, un recuento de hallazgos o un nombre con `.anon` no demuestra
> que se haya eliminado toda la información sensible. **Inspect y Verify muestran
> contenido de demostración, no comprobaciones de tus documentos.**

## Primeros pasos

Abre tu copia instalada de **Anonymize Desktop**. El título de la ventana puede decir
**Anonymize**. Esta guía presupone que ya están instalados la aplicación y su motor
de procesamiento correspondiente; no explica cómo compilarlos desde el código fuente.

Usa los botones de la izquierda para cambiar de pantalla:

| Pantalla | Uso actual |
|---|---|
| **Workspace** | Pon documentos en cola, selecciona un perfil, ejecuta el procesamiento y busca trabajos recientes. |
| **Profiles** | Introduce y guarda las identidades sensibles utilizadas en un trabajo. |
| **Settings** | Elige la carpeta de salida, el modo OCR y las opciones de Local AI; comprueba la disponibilidad del motor. |
| **Inspect** | Solo demostración. Sus archivos, vista previa y sustituciones no son los resultados de tu trabajo. |
| **Verify** | Solo demostración. Sus comprobaciones de tokens y ejemplos de aprobación o fallo no verifican tus resultados. |

En el primer inicio sin perfiles guardados, la aplicación normalmente abre
**Profiles** con un perfil nuevo listo para editar. De lo contrario, comienza en
**Workspace**. Puedes ir a **Profiles** en cualquier momento.

Comienza con un documento de prueba pequeño y sin datos sensibles para aprender el
proceso. Guarda copias de seguridad de los documentos originales y elige una carpeta
de salida fácil de identificar. La aplicación prepara archivos de salida separados,
en lugar de sobrescribir las entradas. La referencia en Workspace a eliminar
«originals» no es una instrucción para borrar los archivos originales.
