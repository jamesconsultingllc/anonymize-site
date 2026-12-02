| Lo que ves | Qué hacer |
|---|---|
| **Run** no está disponible | Guarda un perfil, vuelve a Workspace, selecciónalo en **PROFILE** y comprueba que **VIEW FILES** contenga documentos compatibles en cola. Espera a que termine cualquier selección o ejecución en curso. |
| Faltan documentos en la cola | Comprueba la lista de exclusión, las extensiones, los permisos de carpeta y las subcarpetas. Prueba **Add Files** para un archivo concreto. |
| Falta un perfil en el menú | Confirma **Profile saved successfully** y vuelve a Workspace. La lista actual carga perfiles JSON; no enumera formatos anteriores. Vuelve a crear un perfil antiguo mediante el editor o pide ayuda para convertirlo. |
| **Save failed:** o **ERROR** en Profiles | Mantén abierto el editor, lee el mensaje, corrige el problema de validación o acceso a la carpeta y vuelve a seleccionar Save. No supongas que un guardado fallido conservó tus cambios. |
| **ERR** / motor no disponible en Settings o en la barra inferior de estado | Lee los detalles bajo **anonymize** en Settings. Reinicia tras reparar o reinstalar el motor correspondiente de la aplicación mediante tu distribuidor o administrador. Una comprobación **OK** solo establece la disponibilidad del motor, no que un documento se procese correctamente. |
| Trabajo **Failed** o **ERROR** en Workspace | Lee y anota el mensaje mostrado antes de volver a ejecutar. Comprueba el acceso a las entradas, el perfil guardado y la carpeta de salida. Corrige el problema y usa **Retry**, o vuelve a crear la cola si cambiaron las ubicaciones de los archivos o del perfil. |
| Error de carpeta o permisos | Elige una **OUTPUT FOLDER** existente y con permisos de escritura en Settings y confirma la ruta **OUTPUT** en Workspace. Comprueba que los archivos de entrada sigan siendo legibles. |
| Una ejecución se interrumpió al cerrar la aplicación o por un fallo | Vuelve a abrir Workspace. Los trabajos anteriores sin terminar se marcan como **Failed**; no se reanudan automáticamente. Busca resultados parciales antes de reintentar. |
| **Open** o **Reveal** no hace nada | Usa el explorador de archivos para abrir la carpeta de salida indicada para una ejecución nueva, o la que usaste para el trabajo anterior. Comprueba que el archivo siga existiendo y que haya una aplicación predeterminada adecuada. Estas acciones pueden fallar sin mostrar un error. |
| Local AI no funciona | Comprueba el servicio Ollama y el modelo realmente instalado, o desactiva **LOCAL AI** y vuelve a intentar sin esa capa opcional. No confíes en la fila de ejemplo Ollama OK. |
| El procesamiento termina pero queda información sensible | No compartas el resultado. Comprueba el perfil y los valores proporcionados, considera la solicitud de OCR para contenido escaneado y procesa de nuevo el original. Si el motor no puede tratar el contenido, usa otro proceso aprobado en lugar de suponer que tuvo éxito. |

Un lote fallido puede haber producido algunos archivos y **Open** / **Reveal**
pueden estar disponibles para ellos. Comprueba el destino manualmente incluso si
no aparecen esos botones: una operación interrumpida puede dejar archivos no
registrados como completos. No consideres que los resultados parciales están
revisados o son seguros.

Al pedir ayuda, proporciona las versiones de la aplicación y del motor y una
descripción del problema cuando estén disponibles. **Export diagnostics...** en
Settings guarda ambas versiones y el registro de eventos de la aplicación en un zip
sin tus archivos, valores ni rutas de carpetas; consulta
[Settings](/manual/settings#chapter-export-diagnostics). Revisa las capturas y los
mensajes de error para detectar nombres de archivo o rutas confidenciales antes
de compartirlos. No envíes documentos o perfiles sensibles salvo que lo permita
un acuerdo de soporte aprobado.

## Privacidad y limitaciones actuales

El procesamiento se delega al motor instalado en tu equipo. La aplicación de
escritorio no requiere una cuenta para el proceso descrito aquí y no integra
telemetría. La comunicación opcional de Local AI se describe en
[Settings](/manual/settings#chapter-optional-local-ai). Considera también tu propio
almacenamiento: una carpeta Documentos sincronizada con la nube, un recurso de red,
una herramienta de copia de seguridad o un visor externo pueden copiar o transmitir
archivos independientemente de esta aplicación.

La aplicación guarda el historial local de trabajos, incluidas las rutas de entrada,
perfil y salida, y almacena perfiles con los valores originales de identidad en
archivos JSON legibles. No supongas que están cifrados ni que se borran al vaciar
la cola o eliminar el historial. Usa controles de acceso al dispositivo y políticas
de almacenamiento apropiados.

Limitaciones actuales de la interfaz:

- **Inspect** es una pantalla de muestra, incluidos sus controles **BEFORE / DIFF /
  AFTER**, hallazgos y botones **Export audit log** / **Open**. No está conectada
  a los trabajos completados.
- **Verify** muestra un ejemplo fijo. **Replace**, **Re-run with these tokens**,
  **Open in inspector** y **Export verify log** no realizan esas acciones.
- **AUTO-VERIFY AFTER JOB: On** en Settings es una etiqueta estática, no prueba de
  que se haya ejecutado una comprobación. **Check for updates** no está conectado
  a un actualizador.
- La pantalla actual de Profiles no tiene un editor visual para pares arbitrarios
  de búsqueda y reemplazo ni para reglas de depuración. La depuración no está
  disponible en este proceso.

Este manual no promete detección completa, eliminación de toda clase de contenido
oculto, reversibilidad ni cumplimiento de una norma de privacidad concreta.
Considera que cada resultado necesita revisión según tus propios requisitos de
compartición y conservación.
