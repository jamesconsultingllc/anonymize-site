# Chatear con un proveedor de IA

Abre **Chat** desde la barra de navegación o pulsa **Ctrl+6**. Antes de
enviar un mensaje, Chat reemplaza los valores del perfil que detecta por
marcadores de posición. El texto que no figure en el perfil se envía tal como
está escrito. El proveedor puede recibir valores originales si conservas una
coincidencia sin reemplazar o eliges expresamente enviar un mensaje sin
anonimizarlo.

Conecta un proveedor en [Settings](/manual/settings) antes de empezar. Chat
ofrece GitHub Copilot y Claude, además de OpenAI mediante el inicio de sesión
de Codex CLI. La aplicación restaura en este equipo los marcadores que
reconoce en una respuesta; no puede restaurar un marcador que el modelo haya
reescrito como texto normal.

## Inicia un chat

1. Abre **Chat**.
2. Elige **Provider** y **Model** en el cuadro de mensaje. La lista muestra
   los proveedores y modelos disponibles para tus cuentas conectadas.
3. Escribe en **Message**. **Mayús+Enter** añade una línea; **Enter** o
   **Ctrl+Enter** envía el mensaje con las coincidencias del perfil
   reemplazadas.
4. Revisa la lista si está activada la opción **Show matches while typing**.
   Puedes conservar una coincidencia tal como está escrita antes de enviar.
5. Selecciona **Send** y sigue el estado hasta que aparezca la respuesta.

![Chat en tema claro listo para escribir, con los controles Provider, Model, Show matches while typing y Send visibles.](/manual/images/chat-new-light.png)

![Chat en tema oscuro listo para escribir, con los controles Provider, Model, Show matches while typing y Send visibles.](/manual/images/chat-new-dark.png)

## Elige el proveedor y el modelo

El menú **Provider** muestra los proveedores conectados. **Model** muestra los
modelos disponibles del proveedor seleccionado. Chat selecciona inicialmente
el primer modelo disponible. Si cambias de proveedor, los mensajes anteriores
siguen visibles, pero el siguiente mensaje inicia una conversación separada
con el nuevo proveedor.

Debajo de cada mensaje enviado aparece el proveedor y el número de valores del
perfil que se reemplazaron. Conecta o quita proveedores desde **Settings**.
Consulta [Conecta un proveedor](/manual/settings#chapter-connect-a-provider)
para ver los pasos de inicio de sesión.

![Chat en tema claro con una respuesta de Claude y ese proveedor y modelo seleccionados.](/manual/images/chat-claude-light.png)

![Chat en tema oscuro con una respuesta de Claude y ese proveedor y modelo seleccionados.](/manual/images/chat-claude-dark.png)

## Revisa las coincidencias mientras escribes

Cuando está activada la opción **Show matches while typing**, Chat revisa el
borrador en este equipo y muestra las coincidencias del perfil cuando dejas
de escribir. La lista indica qué texto escribiste y qué marcador de posición
se enviará. Esta comprobación no envía nada.

Selecciona **Keep as written** junto a una coincidencia para conservar ese
texto sin cambios en este mensaje. Selecciona **Replace again** para usar el
marcador. La decisión solo se aplica a ese mensaje, no al perfil guardado.
Los valores que no aparecen en el perfil no se reemplazan automáticamente.
**Send** usa la lista de coincidencias actual; si todavía se está preparando,
espera a que termine la comprobación o detenla y vuelve a intentarlo.

![Chat en tema claro con texto que coincide con el perfil: una coincidencia se reemplaza por un marcador y otra se conserva tal como está escrita.](/manual/images/chat-matches-light.png)

![Chat en tema oscuro con texto que coincide con el perfil: una coincidencia se reemplaza por un marcador y otra se conserva tal como está escrita.](/manual/images/chat-matches-dark.png)

Si la comprobación sigue en curso, el cuadro de mensaje queda bloqueado.
Selecciona **Stop** o pulsa **Escape** para cancelarla; el mensaje permanece
en el cuadro y no se envía.

![Chat en tema claro comprobando un borrador antes de enviarlo; conserva el mensaje y muestra el control Stop.](/manual/images/chat-checking-light.png)

![Chat en tema oscuro comprobando un borrador antes de enviarlo; conserva el mensaje y muestra el control Stop.](/manual/images/chat-checking-dark.png)

## Envía el mensaje tal como lo escribiste

Para enviar exactamente el texto escrito, abre la flecha junto a **Send** y
selecciona **Send without anonymizing**, o pulsa **Ctrl+Mayús+Enter**. Antes,
Chat comprueba el mensaje con el perfil. Si encuentra valores del perfil, te
pide confirmar que llegarán al proveedor seleccionado tal como están escritos.
Selecciona **Send as written** para continuar o **Cancel** para conservar el
borrador.

Esta opción solo se aplica a ese mensaje. El siguiente mensaje vuelve al
proceso habitual de coincidencias del perfil. Como el proveedor podría haber
recibido valores originales, las respuestas de ese chat dejan de indicar que
el proveedor recibió únicamente marcadores de posición.

![Chat en tema claro mostrando el texto exacto enviado a GitHub Copilot y un valor del perfil representado por un marcador.](/manual/images/chat-sent-light.png)

![Chat en tema oscuro mostrando el texto exacto enviado a GitHub Copilot y un valor del perfil representado por un marcador.](/manual/images/chat-sent-dark.png)

## Sigue el progreso de la respuesta

Mientras el proveedor prepara una respuesta, la tarjeta muestra cada etapa:
anonimización en este equipo, envío al proveedor, espera de la respuesta y
restauración en este equipo. Una etapa solo aparece como completada después
de que ocurra. Chat no muestra fragmentos mientras el proveedor genera la
respuesta; muestra la respuesta completa cuando llega y restaura los
marcadores que reconoce. El cuadro de mensaje permanece bloqueado hasta ese
momento.

Selecciona **Stop** para dejar de esperar. No se muestra una respuesta
detenida o fallida. Si el proveedor ya había recibido el mensaje antes de
detenerlo, es posible que ya lo haya recibido.

![Chat en tema claro esperando una respuesta de GitHub Copilot: las etapas completadas tienen una marca, Waiting for the reply está en curso y Restore on this computer aún no ha empezado.](/manual/images/chat-waiting-light.png)

![Chat en tema oscuro esperando una respuesta de GitHub Copilot: las etapas completadas tienen una marca, Waiting for the reply está en curso y Restore on this computer aún no ha empezado.](/manual/images/chat-waiting-dark.png)

## Reintenta una respuesta detenida o fallida

Cuando una respuesta se detiene o falla, selecciona **Retry** para volver a
intentarlo. Retry usa el mismo mensaje y el mismo proveedor y modelo del
intento anterior. Si el perfil no ha cambiado, Retry vuelve a enviar el mismo
texto anonimizado. Si el perfil cambió, Chat vuelve a anonimizar el mensaje
original con el perfil actualizado antes de enviarlo. Cada reintento es otra
solicitud al proveedor; es posible que haya recibido el intento anterior.

Los intentos anteriores permanecen debajo del mensaje. La tarjeta de error
muestra un resumen limitado y ofrece **Retry**; no muestra ni conserva todo el
texto de error del proveedor, que podría incluir el mensaje.

![Chat en tema claro con una respuesta fallida, un resumen limitado del error y Retry en la tarjeta y el cuadro de mensaje.](/manual/images/chat-failed-light.png)

![Chat en tema oscuro con una respuesta fallida, un resumen limitado del error y Retry en la tarjeta y el cuadro de mensaje.](/manual/images/chat-failed-dark.png)

## Lee la respuesta

Anonymize restaura localmente los marcadores que reconoce. Debajo de la
respuesta se indica cuántos valores se restauraron. Si no puede restaurar un
marcador, lo deja tal como lo escribió el proveedor y Chat muestra un aviso;
revisa la respuesta antes de usarla. Si el modelo reescribe un marcador como
texto normal, Chat no puede identificarlo ni restaurarlo.

![Chat en tema claro con un nombre restaurado y un aviso independiente sobre un marcador que no se pudo restaurar.](/manual/images/chat-reply-light.png)

![Chat en tema oscuro con un nombre restaurado y un aviso independiente sobre un marcador que no se pudo restaurar.](/manual/images/chat-reply-dark.png)
