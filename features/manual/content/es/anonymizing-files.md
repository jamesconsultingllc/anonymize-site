El motor preliminar procesa **archivos PDF (`.pdf`) y archivos de texto plano
compatibles**. La cola de la aplicación de escritorio puede ofrecer otros tipos de
archivo, pero poder seleccionar uno no demuestra que el motor pueda procesarlo.
Usa un PDF de prueba pequeño para el proceso siguiente. Cambiar el nombre de una
extensión no convierte un documento.

1. Selecciona **Workspace**.
2. Usa **Add Files** para seleccionar uno o más documentos, usa **Add Folder** o
   arrastra archivos o carpetas a **Drop files or folders to anonymize**.
3. Despliega **VIEW FILES**. Comprueba las listas **QUEUED** y **EXCLUDED**. Los
   archivos excluidos no se procesarán.
4. Selecciona tu perfil guardado en el menú **PROFILE**. Compruébalo incluso si
   se seleccionó uno automáticamente.
5. Comprueba la ruta de la carpeta **OUTPUT**.
6. Selecciona **Run** y espera a que terminen la barra de progreso y el estado del trabajo.

La selección de archivos es acumulativa: cada selección se añade a la cola
existente y una misma ruta no se añade dos veces. **Add Folder** y las carpetas
arrastradas solo incluyen archivos directamente dentro de ellas, **no los archivos
de subcarpetas**. Añade las subcarpetas por separado. Las rutas o carpetas
arrastradas que falten o no se puedan leer pueden omitirse sin un mensaje detallado;
compara **VIEW FILES** con lo que pretendías procesar.

Usa **Clear** para vaciar las listas de archivos en cola y excluidos si
seleccionaste documentos incorrectos; después añade el conjunto correcto. No hay
un control para eliminar un archivo individual de la cola. Clear no elimina los
documentos originales ni el historial de trabajos.

**Run** requiere un perfil seleccionado y al menos un documento compatible en cola.
No está disponible durante el procesamiento o mientras se gestiona una selección
de entrada. Actualmente no hay un botón para cancelar una ejecución activa en
Workspace. Evita cerrar la aplicación durante el procesamiento.

**RECENT JOBS** muestra el estado del trabajo y el recuento **FINDINGS** comunicado
por el motor. **Completed** significa que el proceso no informó de ningún fallo,
no que el documento sea adecuado para divulgarse. Un recuento de cero no demuestra
que el original no contuviera información sensible. Actualmente no se muestran las
advertencias informativas del motor.

Tras una ejecución completada, sus archivos salen de la cola. Una ejecución fallida
conserva la selección en cola para que puedas corregir el problema y volver a ejecutar.
