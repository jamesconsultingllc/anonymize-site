Un perfil es un conjunto guardado de identidades y valores que se proporciona al
motor de procesamiento. Introduce los datos reales que necesitas reemplazar, no los
nombres de reemplazo que quisieras ver. No supongas que el motor encontrará
automáticamente un dato que no incluyas.

1. Selecciona **Profiles**.
2. Selecciona **+ New profile**, salvo que ya haya un perfil nuevo abierto.
3. Sustituye **Profile name** por un nombre descriptivo y no sensible, como
   `Sample household`. Evita datos confidenciales en los nombres de perfil, pues se
   convierten en nombres de archivo y aparecen en la interfaz.
4. Añade las entradas pertinentes mediante las secciones siguientes. Desplázate
   hacia abajo para verlas todas.
5. Selecciona **Save** cerca de la parte superior del editor. Espera a que aparezca
   **Profile saved successfully** antes de salir de la pantalla.

## Introducir identidades

| Sección y control | Datos que puedes introducir |
|---|---|
| **People** / **+ Add person** | **ID**, **FIRST**, **MIDDLE**, **LAST**, **SUFFIX** y **SSN**. |
| **Businesses** / **+ Add business** | **ID**, **NAME** y **EIN**. |
| **Cards** / **+ Add card** | **ID** y **NUMBER** de la tarjeta. |
| **Accounts** / **+ Add account** | **ID**, **NUMBER** de la cuenta y número **ROUTING** opcional. |

Cada entrada de identidad no vacía necesita un **ID**. Usa un identificador breve
y estable, como `person-1`, `business-1` o `checking`, no el nombre, correo
electrónico o número de cuenta de una persona. Una empresa también necesita
**NAME**; las tarjetas y cuentas necesitan **NUMBER**. Para una persona, proporciona
las partes del nombre y otros datos que realmente quieras detectar.

Debajo de cada persona o empresa también puedes usar:

- **+ Add address**: completa **LINE 1**, **LINE 2**, **LINE 3**, **CITY**, **STATE**,
  **ZIP** y **COUNTRY** según sea necesario.
- **+ Add phone** y **+ Add email**: añade cada número o dirección por separado.
- **+ Add custom property**: introduce un **ID**, una **LABEL** opcional, el **VALUE**
  original que debe detectarse y un **TYPE**. Las opciones de tratamiento son
  `string`, `alnum`, `digits`, `name`, `date` y `email`; `alnum` es la predeterminada.

Usa **Remove** junto a la fila correspondiente para eliminar una entrada y después
**Save**. Los campos numéricos admiten formatos habituales, como espacios y guiones;
los caracteres no válidos pueden impedir guardar. Comprueba los números con cuidado,
incluidos los ceros iniciales.

Mantén los ID estables si deseas reemplazos generados coherentes. Los ID de
propiedades personalizadas pueden aparecer sin cambios en la salida del motor, por
lo que nunca debes incluir información sensible en ellos. La advertencia de que un
ID parece contener datos personales es informativa y no impide guardar. Las entradas
personalizadas dependen de su posición: eliminar una puede cambiar los reemplazos
generados para las entradas posteriores.

## Guardar los cambios deliberadamente

**Unsaved changes** significa que tus cambios aún no se han guardado. Seleccionar
otro perfil o salir de Profiles y regresar puede descartar los cambios sin guardar;
guárdalos primero.

Si **Save** está desactivado, lee **Cannot save:** y el mensaje de validación.
Entre las causas habituales están un nombre de perfil ausente, un nombre que
coincide con el archivo de otro perfil, una entrada parcial sin ID o valor
obligatorio, o un número no válido. Una fila completamente vacía puede desaparecer
al guardar.

Los perfiles nuevos reciben un valor interno generado automáticamente llamado
*salt*, usado para mantener la coherencia de los reemplazos. Esta pantalla no
permite editarlo. Si un perfil existente indica que las entidades necesitan un
salt, crea un perfil nuevo e introduce los datos necesarios, o pide a quien
proporcionó el perfil que lo corrija.

Los perfiles se guardan como archivos JSON legibles que contienen los datos sensibles
originales. Protégelos igual que los documentos originales; no compartas un perfil
con alguien que solo deba recibir el resultado procesado.
