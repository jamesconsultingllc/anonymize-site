# Procesar archivos

Usa **Workspace** para añadir archivos, elegir un perfil, iniciar el
procesamiento y buscar trabajos recientes. Abre esta pantalla desde la barra
de navegación o pulsa **Ctrl+1**. Anonymize procesa
los archivos en este equipo y guarda copias; no sobrescribe los originales.

## Elige y procesa archivos

1. Abre **Workspace**.
2. Añade uno o más archivos con **Choose files…**, añade una carpeta con
   **Choose folder…** o arrastra archivos o carpetas hasta **Drop files or folders to
   anonymize**.
3. Despliega **VIEW FILES** y revisa **QUEUED** y **EXCLUDED — UNSUPPORTED**
   cuando aparezcan. Los archivos excluidos no se procesan. Al añadir una carpeta solo se incluyen sus
   archivos directos; añade las subcarpetas por separado.
4. Elige un perfil en **Profile**. Comprueba que incluya los valores que quieres
   que detecte el motor, aunque ya haya un perfil seleccionado.
5. Comprueba la ubicación junto a **Save to**. Usa **Change** para abrir
   **Settings** y elegir otra carpeta.
6. Selecciona **Anonymize 1 file** o **Anonymize** seguido del número de
   archivos. Sigue el progreso y el estado del trabajo hasta que termine.

Los tipos de archivo admitidos aparecen en **All supported files** dentro de
**Choose files…**. El selector también ofrece filtros por tipo. Workspace solo
pone en cola archivos admitidos; antes de procesar, revisa **VIEW FILES** para
ver cuáles se procesarán y cuáles no.

Si añades dos veces la misma ruta, solo se pone en cola una vez. **Clear** vacía
las listas de archivos en cola y excluidos, pero no elimina archivos originales
ni el historial. No hay un control para quitar un solo archivo de la cola;
usa **Clear** y vuelve a añadir los que quieras. Durante el procesamiento,
los archivos admitidos que arrastres a Workspace quedan en cola para la
siguiente ejecución. Arrastrar una ruta que ya está en cola no añade otra
entrada. Los botones para elegir archivos o carpetas no están disponibles
durante una ejecución y no hay un botón para cancelarla.

![Workspace en tema claro después de que el motor rechazara un CSV cuyo contenido no coincide con su tipo de archivo. El mensaje ERROR indica que no se procesó y recomienda guardarlo como UTF-8.](/manual/images/anonymize-files-format-mismatch-light.png)

![Workspace en tema oscuro después de que el motor rechazara un CSV cuyo contenido no coincide con su tipo de archivo. El mensaje ERROR indica que no se procesó y recomienda guardarlo como UTF-8.](/manual/images/anonymize-files-format-mismatch-dark.png)

## Archivos rechazados por códigos de barras o QR

Cuando el motor informa de un código de barras o QR de un PDF sin coincidencia,
la aplicación rechaza ese archivo. El mensaje de error puede incluir el nombre
del archivo, pero nunca muestra el contenido del código.

Para volver a intentarlo, añade al perfil los datos usados para generar el
código, o quítalo del PDF original; después selecciona **Retry** en **Recent
jobs**. Retry usa el perfil actual de la ruta guardada solo si el trabajo
registró una versión del perfil y este sigue en **Profiles** y existe en el
equipo. De lo contrario, los archivos admitidos vuelven a la cola para que
elijas un perfil.

Si un PDF tiene demasiado contenido para buscar todos los códigos dentro de los
límites de seguridad, el error indica que no se guardó el PDF y sugiere
simplificarlo o dividirlo. Si falla la comprobación posterior al procesamiento,
la aplicación indica que no se guardó el resultado y pide revisar el archivo y
el perfil antes de volver a intentarlo.

![Workspace en tema claro con un mensaje ERROR que indica que no se pudieron revisar todos los códigos de barras de un PDF dentro de los límites de seguridad y que no se guardó.](/manual/images/anonymize-files-barcode-scan-limit-light.png)

![Workspace en tema oscuro con un mensaje ERROR que indica que no se pudieron revisar todos los códigos de barras de un PDF dentro de los límites de seguridad y que no se guardó.](/manual/images/anonymize-files-barcode-scan-limit-dark.png)

## Revisa los resultados y el historial

Cuando termina correctamente una ejecución iniciada desde la cola de Workspace,
sus archivos de entrada salen de ella. Un **Retry** directo no cambia la cola
pendiente. **Recent jobs** muestra el estado y el recuento **Findings** que
comunica el motor. **Completed**
significa que el proceso no informó de ningún fallo; no demuestra que se hayan
detectado todos los datos sensibles ni que el resultado esté listo para
compartir. Revisa cada archivo de salida.

Normalmente, los nombres de salida incluyen `.anon` antes de la extensión, como
`informe.anon.pdf`. **Filename anonymization** en **Settings** también puede
reemplazar valores detectados en el nombre. Usa **Open** para abrir la primera
salida registrada de un trabajo, o abre el menú de tres puntos del trabajo y
elige **Show in folder**. Para algunos tipos de archivo, **Open** muestra el
archivo en su carpeta en vez de abrirlo. En un trabajo con varios archivos,
estas acciones solo usan la primera salida registrada.

Si un trabajo falla, lee el mensaje **ERROR** o abre sus detalles desde el
menú de tres puntos. Corrige el problema y selecciona **Retry**. Los archivos
de entrada deben seguir disponibles; si se te pide, elige un perfil y vuelve
a procesar los archivos de la cola. Un fallo no demuestra que no haya
resultados parciales: revisa la carpeta de salida y todos los archivos antes
de compartirlos.

Consulta [Crear y editar perfiles](/manual/profiles) para elegir los valores
que puede detectar el motor y [Cambiar la configuración](/manual/settings)
para configurar la carpeta de salida y los nombres de archivo.
