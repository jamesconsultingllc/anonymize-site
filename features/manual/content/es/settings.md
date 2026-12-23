# Cambiar la configuración

Abre **Settings** desde la barra de navegación o pulsa **Ctrl+5**. La pantalla
usa una sola columna. Desplázate o usa **Tab** para recorrer **Defaults**,
**Engine**, **AI providers** y las secciones restantes. La mayoría de las
opciones se guardan automáticamente; lee cualquier error antes de confiar en
un cambio.

![Settings en tema claro, con la sección Defaults y los controles de la carpeta de salida en la parte superior.](/manual/images/settings-layout-defaults-light.png)

![Settings en tema oscuro, con la sección Defaults y los controles de la carpeta de salida en la parte superior.](/manual/images/settings-layout-defaults-dark.png)

## Valores predeterminados

En **OUTPUT FOLDER**, selecciona **Choose folder…** y elige una carpeta en la
que puedas escribir. De forma predeterminada se usa una carpeta **Anonymize**
dentro de Documentos. Antes de iniciar un trabajo, comprueba **Save to** en
**Workspace**.

**FILENAME ANONYMIZATION** está activado de forma predeterminada. Anonymize
añade `.anon` a cada nombre de salida y conserva la extensión del archivo. Con
esta opción activada, también reemplaza en el nombre los valores detectados.
Estos pueden incluir valores que la IA local encontró en el archivo, si la
usas. Si desactivas la opción, los valores detectados permanecen en el nombre.

**Let me review details that could match other people** está desactivado de
forma predeterminada. Al activarlo, abre **Profiles** y selecciona **Review
matches** para decidir cómo tratar los valores ambiguos del perfil. Las nuevas
decisiones empiezan como **Undecided**. Los valores correspondientes del
perfil pueden permanecer en el resultado hasta que elijas **Replace it**.
Revisa el resultado antes de compartirlo.

## OCR y motor

En **OCR MODE**, selecciona **OFF**, **AUTO** o **ALWAYS**. **AUTO** es la
opción predeterminada. En los PDF, solicita OCR en las páginas donde las
imágenes ocupan una parte suficiente, aunque también tengan texto integrado.
**OFF** omite el OCR; **ALWAYS** lo solicita en todas las páginas y
puede tardar más. El OCR puede pasar por alto o leer mal contenido, y no
permite añadir archivos de imagen independientes a la cola de Workspace.

Usa **Tab** para enfocar la opción seleccionada, las flechas para moverte entre
las opciones y **Espacio** para seleccionar una. El indicador relleno muestra
la selección; el contorno independiente muestra el foco del teclado. Si el
modo guardado no se puede leer o no es válido, la aplicación no elige uno por
su cuenta: selecciona y guarda un modo válido antes de ejecutar.

## IA local opcional

**LOCAL AI** está desactivada de forma predeterminada. Para usarla, activa la
opción, selecciona **Refresh Ollama** y elige un modelo
instalado. La detección mediante IA local es opcional y puede pasar por alto
o clasificar mal contenido. La aplicación usa un servicio Ollama en este
equipo; ver un nombre sugerido no demuestra que el modelo esté instalado o
listo.

![Settings en tema claro desplazada hasta Engine, con AI providers debajo.](/manual/images/settings-layout-engine-light.png)

![Settings en tema oscuro desplazada hasta Engine, con AI providers debajo.](/manual/images/settings-layout-engine-dark.png)

![Settings en tema claro que muestra un modo OCR guardado no válido e indica que hay que elegir un modo válido antes de ejecutar.](/manual/images/settings-ocr-invalid-light.png)

![Settings en tema oscuro que muestra un modo OCR guardado no válido e indica que hay que elegir un modo válido antes de ejecutar.](/manual/images/settings-ocr-invalid-dark.png)

## Revisar los hallazgos de verificación

**Reveal verification finding values** está **Disabled** de forma
predeterminada. Al activarlo, se guarda el permiso para que una ejecución
posterior solicite valores de hallazgos al motor. La aplicación no muestra esos
valores.

![Settings en tema claro con los valores de hallazgos de verificación desactivados y una nota que indica que no se muestran.](/manual/images/settings-verification-hidden-light.png)

![Settings en tema oscuro con los valores de hallazgos de verificación desactivados y una nota que indica que no se muestran.](/manual/images/settings-verification-hidden-dark.png)

## Conecta un proveedor

En **AI providers**, conecta un proveedor antes de abrir **Chat**. Anonymize
envía tu mensaje al proveedor junto con las instrucciones de la aplicación y
la información del modelo. Las solicitudes posteriores del chat también
pueden incluir mensajes anteriores. Las comprobaciones dependen del proveedor.
Una conexión con clave de API comprueba la clave al solicitar la lista de
modelos. Una conexión mediante inicio de sesión puede usar una sesión de cuenta
existente. Consulta [Chatear con un proveedor de IA](/manual/chat) para saber
qué ocurre con tus mensajes.

### GitHub Copilot

1. Selecciona **Sign in to GitHub Copilot**. Settings muestra un código
   temporal para introducir en GitHub e intenta abrir su página de inicio de
   sesión.
2. Introduce o pega el código en GitHub y aprueba la solicitud. Si la página
   no se abrió, selecciona **Open github.com/login/device**.
3. Cuando la tarjeta muestre **Signed in**, comprueba **Models shown in chat**.

Anonymize no ve tu contraseña de GitHub. El token de inicio de sesión se
guarda en el almacén de credenciales de este equipo; no se muestra ni se
escribe en el registro de la aplicación.

![Settings en tema claro con el código de inicio de sesión por dispositivo de GitHub Copilot y sus acciones.](/manual/images/settings-copilot-code-light.png)

![Settings en tema oscuro con el código de inicio de sesión por dispositivo de GitHub Copilot y sus acciones.](/manual/images/settings-copilot-code-dark.png)

![Settings en tema claro con GitHub Copilot conectado y los modelos disponibles para Chat.](/manual/images/settings-copilot-signed-in-light.png)

![Settings en tema oscuro con GitHub Copilot conectado y los modelos disponibles para Chat.](/manual/images/settings-copilot-signed-in-dark.png)

### Claude

1. Crea una clave en Claude Console.
2. Introdúcela en **Anthropic API key** y selecciona **Add key**.
3. Cuando la tarjeta indique **Connected**, comprueba los modelos disponibles.

La clave se guarda en el almacén de credenciales de este equipo solo después
de que Anthropic la acepte. Anonymize solo la envía a Anthropic, no vuelve a
mostrarla ni la escribe en el registro de la aplicación. Selecciona **Remove
key** para desconectar Claude de Anonymize.

![Settings en tema claro con una clave de Anthropic oculta antes de añadirla.](/manual/images/settings-claude-key-light.png)

![Settings en tema oscuro con una clave de Anthropic oculta antes de añadirla.](/manual/images/settings-claude-key-dark.png)

![Settings en tema claro con Claude conectado y sus modelos disponibles.](/manual/images/settings-claude-connected-light.png)

![Settings en tema oscuro con Claude conectado y sus modelos disponibles.](/manual/images/settings-claude-connected-dark.png)

### OpenAI

El inicio de sesión en OpenAI usa Codex CLI con cuentas personales
de ChatGPT compatibles. No admite espacios de trabajo administrados ni planes
desconocidos. Se requiere Codex CLI **0.174.0**; se rechazan otras versiones.

Para conectar, abre **Settings**, desplázate hasta **AI providers** y
selecciona **Sign in with ChatGPT**. Si se solicita, completa el inicio de
sesión en el navegador. Si falla la conexión o la comprobación de la cuenta,
la tarjeta muestra un error y se detiene el inicio de sesión.

Después de conectar un proveedor, consulta [cómo iniciar un chat](/manual/chat#chapter-start-a-chat)
para elegir un modelo e iniciar una conversación.

## Conserva el historial y exporta diagnósticos

En **JOB HISTORY**, **Delete jobs automatically after** puede configurarse
como **Never**, **7 days**, **30 days**, **90 days** o **Custom**. Para
**Custom**, introduce un número entero de días entre 1 y 3650 y selecciona
**Save**. La limpieza automática elimina registros antiguos y las versiones
cifradas de perfiles guardadas que ya no use ningún trabajo. Conserva los
archivos originales, los procesados y tus archivos de perfil actuales.

### Exportar diagnósticos

Si el soporte solicita información de diagnóstico, selecciona **Export
diagnostics…** en **DIAGNOSTICS** y elige dónde guardar el archivo zip.
Revísalo antes de compartirlo. La exportación contiene códigos de eventos y
versiones de la aplicación, no el contenido de los documentos ni los valores
del perfil. No se envía nada automáticamente.

Consulta [Procesar archivos](/manual/anonymizing-files) para revisar los
resultados y [Crear y editar perfiles](/manual/profiles) para administrar los
valores del perfil.
