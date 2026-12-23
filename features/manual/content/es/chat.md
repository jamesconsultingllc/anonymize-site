# Chatear con un proveedor de IA

Abre **Chat** desde la barra de navegación o pulsa **Ctrl+6**. El texto que
Chat deja sin cambios en un mensaje se envía tal como está escrito y puede
llegar al proveedor.

Conecta un proveedor en [Settings](/manual/settings) antes de empezar. Chat
ofrece GitHub Copilot y Claude, además de OpenAI mediante el inicio de sesión
de Codex CLI. Chat restaura localmente los marcadores que reconoce en las
respuestas. Es posible que no reconozca un marcador que el modelo reescriba
como texto normal.

## Inicia un chat

1. Abre **Chat**.
2. Elige **Provider** y **Model** en el cuadro de mensaje. La lista muestra
   los proveedores conectados que tienen al menos un modelo cargado y los
   modelos que Anonymize ha cargado para ellos.
3. Escribe en **Message**. **Mayús+Enter** añade una línea; **Enter** o
   **Ctrl+Enter** inicia el envío normal. Chat aplica los reemplazos previstos,
   conserva las opciones válidas de **Keep as written** y puede detenerse para
   que revises el mensaje.
4. Revisa los reemplazos previstos si está activada la opción **Show matches
   while typing**. Puedes conservar una coincidencia tal como está escrita
   antes de enviar.
5. Selecciona **Send** y sigue el estado hasta que aparezca la respuesta.

![Chat en tema claro listo para escribir, con los controles Provider, Model, Show matches while typing y Send visibles.](/manual/images/chat-new-light.png)

![Chat en tema oscuro listo para escribir, con los controles Provider, Model, Show matches while typing y Send visibles.](/manual/images/chat-new-dark.png)

## Elige el proveedor y el modelo

El menú **Provider** muestra los proveedores conectados que tienen al menos
un modelo cargado. **Model** muestra los modelos que Anonymize ha cargado para
el proveedor seleccionado. Chat selecciona inicialmente el primer modelo
disponible. Si cambias de proveedor, los mensajes anteriores siguen visibles,
pero el siguiente mensaje inicia una conversación separada con el nuevo
proveedor.

En un envío normal, la línea debajo del mensaje indica el proveedor y el número
de valores reemplazados. Con **Send without anonymizing**, indica que el
mensaje se envió tal como estaba escrito. Conecta o quita proveedores desde
**Settings**. Consulta [Conecta un proveedor](/manual/settings#chapter-connect-a-provider)
para ver los pasos de inicio de sesión.

![Chat en tema claro con una respuesta de Claude y ese proveedor y modelo seleccionados.](/manual/images/chat-claude-light.png)

![Chat en tema oscuro con una respuesta de Claude y ese proveedor y modelo seleccionados.](/manual/images/chat-claude-dark.png)

## Revisa las coincidencias mientras escribes

Cuando está activada la opción **Show matches while typing**, Chat revisa el
borrador en este equipo y muestra los reemplazos previstos cuando dejas de
escribir. La lista indica qué texto escribiste y qué marcador de posición se
prevé usar. Esta comprobación no envía nada. Chat puede actualizar la lista
antes del envío; revísala si te lo pide.

Selecciona **Keep as written** junto a una coincidencia para conservar ese
texto sin cambios en este mensaje. Selecciona **Replace again** para usar el
marcador. La decisión solo se aplica a ese mensaje, no al perfil guardado. El
texto sensible que quede sin cambios se envía tal como está escrito. Si Chat
detiene el envío y te pide revisar el borrador, comprueba la lista actualizada
antes de volver a intentarlo.

![Chat en tema claro con texto que coincide con el perfil: una coincidencia se reemplaza por un marcador y otra se conserva tal como está escrita.](/manual/images/chat-matches-light.png)

![Chat en tema oscuro con texto que coincide con el perfil: una coincidencia se reemplaza por un marcador y otra se conserva tal como está escrita.](/manual/images/chat-matches-dark.png)

Si Chat bloquea el cuadro de mensaje mientras prepara el envío, selecciona
**Stop** o pulsa **Escape** desde el cuadro o la conversación para cancelarlo.
El borrador permanece en el cuadro y no se envía.

![Chat en tema claro comprobando un borrador antes de enviarlo; conserva el mensaje y muestra el control Stop.](/manual/images/chat-checking-light.png)

![Chat en tema oscuro comprobando un borrador antes de enviarlo; conserva el mensaje y muestra el control Stop.](/manual/images/chat-checking-dark.png)

## Envía el mensaje tal como lo escribiste

Para enviar exactamente el texto escrito, abre la flecha junto a **Send** y
selecciona **Send without anonymizing**, o pulsa **Ctrl+Mayús+Enter**. Antes,
Chat comprueba el mensaje con el perfil. Si encuentra valores del perfil o no
puede comprobar un texto que parece un marcador, pregunta si quieres enviar el
mensaje tal como está escrito. Selecciona **Send as written** para continuar o
**Cancel** para conservar el borrador. Si la comprobación falla por otro
motivo, Chat no envía el mensaje.

Esta opción solo se aplica a ese mensaje. El siguiente mensaje vuelve al
proceso habitual de coincidencias del perfil. Como el proveedor podría haber
recibido valores originales, las respuestas de ese chat dejan de indicar que
el proveedor recibió únicamente marcadores de posición.

![Chat en tema claro mostrando el texto exacto enviado a GitHub Copilot y un valor del perfil representado por un marcador.](/manual/images/chat-sent-light.png)

![Chat en tema oscuro mostrando el texto exacto enviado a GitHub Copilot y un valor del perfil representado por un marcador.](/manual/images/chat-sent-dark.png)

## Sigue el progreso de la respuesta

Mientras el proveedor prepara una respuesta, el primer paso indica si Chat
anonimizó el mensaje en este equipo, lo comprobó antes de enviarlo tal como
estaba escrito o no lo comprobó porque el texto parecía un marcador.
«Enviado» significa que Chat entregó el mensaje al proveedor. No confirma que
lo recibiera. Chat no muestra fragmentos mientras el proveedor genera la
respuesta; muestra la respuesta completa cuando llega y restaura los
marcadores que reconoce. El cuadro de mensaje permanece bloqueado hasta ese
momento.

Selecciona **Stop** para dejar de esperar. No se muestra una respuesta
detenida o fallida. La solicitud aún puede llegar al proveedor aunque dejes
de esperar.

![Chat en tema claro esperando una respuesta de GitHub Copilot: las etapas completadas tienen una marca, Waiting for the reply está en curso y Restore on this computer aún no ha empezado.](/manual/images/chat-waiting-light.png)

![Chat en tema oscuro esperando una respuesta de GitHub Copilot: las etapas completadas tienen una marca, Waiting for the reply está en curso y Restore on this computer aún no ha empezado.](/manual/images/chat-waiting-dark.png)

## Reintenta una respuesta detenida o fallida

**Retry** está disponible para el último mensaje detenido o fallido cuando
Chat está listo y desbloqueado, el modelo sigue en la lista y la conversación
no ha superado su límite. Antes de volver a intentarlo, Chat comprueba el
perfil. Si enviaste el mensaje tal como estaba escrito, Retry usa el mismo
texto. En un envío normal, reutiliza el texto si el perfil no ha cambiado; de
lo contrario, vuelve a comprobar el mensaje original. Si conservaste una
coincidencia y el perfil cambió, Retry se detiene. Solo
recupera el texto original si el cuadro de mensaje está vacío. Si supera estas
comprobaciones, el reintento hace otra solicitud al proveedor y puede iniciar
una conversación nueva; es posible que el intento anterior haya llegado.

Los intentos anteriores permanecen debajo del mensaje. La tarjeta de error
muestra un resumen limitado y ofrece **Retry**; no muestra ni conserva todo el
texto de error del proveedor, que podría incluir el mensaje.

![Chat en tema claro con una respuesta fallida, un resumen limitado del error y Retry en la tarjeta y el cuadro de mensaje.](/manual/images/chat-failed-light.png)

![Chat en tema oscuro con una respuesta fallida, un resumen limitado del error y Retry en la tarjeta y el cuadro de mensaje.](/manual/images/chat-failed-dark.png)

## Lee la respuesta

Debajo de la respuesta se indica cuántos valores se restauraron. Si Chat
encuentra un marcador que no puede restaurar, lo deja tal como lo escribió el
proveedor y muestra un aviso. Si el modelo reescribió un marcador como palabras
corrientes, es posible que Chat no lo detecte, así que revisa la respuesta
antes de usarla.

![Chat en tema claro con un nombre restaurado y un aviso independiente sobre un marcador que no se pudo restaurar.](/manual/images/chat-reply-light.png)

![Chat en tema oscuro con un nombre restaurado y un aviso independiente sobre un marcador que no se pudo restaurar.](/manual/images/chat-reply-dark.png)
