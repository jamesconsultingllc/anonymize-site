# Crear y editar perfiles

Un perfil contiene los datos de identidad que quieres que el motor detecte y
reemplace. Abre **Profiles** desde la barra de navegación o pulsa **Ctrl+3**.
Los perfiles no son una lista de reglas generales para eliminar categorías:
el editor actual usa los valores específicos que introduces.

## Crea un perfil

1. Abre **Profiles** y selecciona **+**, junto a **PROFILES**, para crear uno.
2. Escribe un nombre no sensible en el campo del perfil. El nombre aparece en
   la aplicación y en los nombres de archivo; no incluyas datos confidenciales.
3. Añade solo los datos de identidad que quieras que detecte el motor.
4. Selecciona **Save**. Resuelve cualquier mensaje debajo del nombre antes de
   confiar en los cambios.

Para editar un perfil guardado, selecciónalo en **PROFILES**, modifica sus
entradas y selecciona **Save**. Elige **Cancel** para descartar los cambios sin
guardar. Debajo del nombre de un perfil guardado aparecen su ruta y las
acciones **Copy location** y **Show in folder**.

![Editor de Profiles en tema claro con un registro de una persona y su identificador sensible oculto.](/manual/images/profiles-identifiers-masked-light.png)

![Editor de Profiles en tema oscuro con un registro de una persona y su identificador sensible oculto.](/manual/images/profiles-identifiers-masked-dark.png)

## Elige qué valores reemplazar

Usa las secciones de **EDIT PROFILE** para introducir valores específicos:

| Sección | Valores y controles |
|---|---|
| **People** | **+ Add person**; introduce un **ID**, partes del nombre, **SSN** y, si corresponde, dirección, teléfono, correo o una propiedad personalizada. |
| **Businesses** | **+ Add business**; introduce un **ID**, **NAME**, **EIN** y, si corresponde, dirección, teléfono, correo o una propiedad personalizada. |
| **Cards** | **+ Add card**; introduce un **ID** y el **NUMBER** de la tarjeta. |
| **Accounts** | **+ Add account**; introduce un **ID**, el **NUMBER** de la cuenta y, de forma opcional, el número **ROUTING**. |

Cada entrada no vacía necesita un **ID**, como `person-1` o `account-1`.
Elige un ID que no contenga datos sensibles y mantenlo estable al editar el
perfil. Una empresa también necesita **NAME**; una tarjeta o cuenta necesita
**NUMBER**. Para una persona puedes añadir **FIRST**,
**MIDDLE**, **LAST**, **SUFFIX** y **SSN**. Para una propiedad personalizada,
introduce un **ID**, una **LABEL** opcional, el **VALUE** original y un
**TYPE**, como `string`, `alnum`, `digits`, `name`, `date` o `email`.

Añade los valores que quieras que detecte el motor; no confíes en que la
aplicación encuentre todos los datos sensibles por su cuenta. El editor actual
no permite definir pares arbitrarios de búsqueda y reemplazo ni elegir
categorías completas para eliminarlas.

## Si un perfil pide eliminar categorías automáticamente

La aplicación actual no admite la opción `scrub` de los archivos de perfil. Si
un perfil la incluye, no lo uses para procesar archivos ni enviar mensajes de
chat. Si contiene una lista `scrub` válida con categorías, **Save** no está
disponible y el procesamiento se detiene antes de empezar. Al guardar una
lista vacía, se elimina ese campo. Si el campo no es válido o está repetido,
la aplicación muestra un error y deja intacto el archivo original.

Para usar el perfil, quita el campo `scrub` del archivo con un editor de texto,
vuelve a abrir **Profiles**, añade las entradas de identidad específicas que
quieras que detecte el motor y guarda. Revisa el mensaje debajo del nombre; si
sigue apareciendo un error, no des por hecho que el perfil se guardó.

![Editor de Profiles en tema claro que indica que no se puede guardar un perfil con la opción scrub no admitida y explica cómo sustituirla por entradas.](/manual/images/profiles-scrub-unsupported-light.png)

![Editor de Profiles en tema oscuro que indica que no se puede guardar un perfil con la opción scrub no admitida y explica cómo sustituirla por entradas.](/manual/images/profiles-scrub-unsupported-dark.png)

![Pantalla Profiles en tema claro con un perfil omitido por una opción scrub no válida o repetida.](/manual/images/profiles-scrub-invalid-light.png)

![Pantalla Profiles en tema oscuro con un perfil omitido por una opción scrub no válida o repetida.](/manual/images/profiles-scrub-invalid-dark.png)

## Protege los datos del perfil

El editor oculta campos sensibles, como SSN, EIN y números de tarjetas o
cuentas. **Show** revela un valor temporalmente; la aplicación vuelve a
ocultarlo cuando sales del editor o cambias de perfil. Ocultarlo solo cambia
lo que se muestra en pantalla.

El perfil guardado contiene los valores de identidad originales que el motor
necesita para detectarlos. Trata el perfil como información sensible, protege
el acceso a su archivo y no lo compartas con quien solo deba recibir el
resultado procesado. Mantén los ID estables al editar; no incluyas datos
sensibles en los ID de propiedades personalizadas.

Consulta [Procesar archivos](/manual/anonymizing-files) para usar un perfil
en Workspace y [Chatear con un proveedor de IA](/manual/chat) para saber cómo
se gestionan las coincidencias del perfil en el chat.
