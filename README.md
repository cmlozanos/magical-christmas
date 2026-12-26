# Navidades mágicas · Magical Christmas

[Preparar el sorteo](https://cmlozanos.github.io/magical-christmas/). Aplicación en español, sin audio, sin cuentas y sin tarjeta en Games. La configuración no se envía al repositorio. Se usa Playwrite ES con [licencia OFL](OFL.txt).

## Antes de enseñar la pantalla

1. Pulsa **Preparar sorteo**. Elige Reyes Magos, Papá Noel, Cumpleaños o Sorteo familiar. Añade una fila por destinatario; para un regalo compartido, escribe los nombres juntos en otra fila y marca **Grupo**.
2. Indica el número de papeletas, no el de personas. Cada turno consume una. Aleatorio elige entre todas las papeletas restantes. Equilibrado excluye la última fila mientras sea posible. Rondas elige entre las filas con menos turnos que aún tengan papeletas. Orden personalizado requiere una lista exacta de números de fila. Sorpresa final reserva una papeleta de la fila elegida. Un grupo es independiente de las filas individuales.
3. En **Textos** puedes editar cada etapa del tema, una variante por línea. El anuncio muestra siempre el nombre. Se evitan repeticiones mientras haya alternativas y se añade una frase especial al último turno. Usa {nombre} en el anuncio, no en el suspense. Cambiar de tema carga sus propios textos.
4. Descarga la configuración si quieres conservarla o trasladarla. No compartas ni subas ese JSON. **Ensayar** no altera el sorteo real; con la primera fila vacía usa grupos ficticios. Al salir del ensayo se recupera el sorteo guardado. Exporta antes de ensayar si quieres conservar un borrador.
5. **Empezar sorteo** guarda una sesión en el almacenamiento del navegador, reemplazando la anterior previa confirmación. Usa una sola pestaña. Avanza con el botón principal, espacio, Intro o flecha derecha. Turnos muestra historial y pendientes y permite deshacer el último. Al recargar se conserva el resultado, incluso durante la animación. Si el navegador bloquea almacenamiento, no cierres la página.

Después de una primera carga completa en Pages con conexión, se puede reabrir sin red en el mismo navegador compatible con service workers. Los datos del navegador no son una caja fuerte: otras personas con acceso al perfil o scripts del mismo origen podrían leerlos. El panel de configuración no lleva contraseña. Para aislar datos familiares de Pages usa la versión local.

## Mando de móvil opcional

Pages sirve una aplicación estática y no empareja dispositivos. En un ordenador con Node 18 o posterior, abre la carpeta del proyecto y ejecuta `make run HOST=192.168.1.20` sustituyendo el ejemplo por la IP del ordenador en tu **red privada de confianza**. No requiere Internet, cuentas o dependencias externas. No abras puertos en el router. Usa el enlace **Pantalla** en el ordenador conectado a la tele y **Mando** en el móvil de la misma wifi. Los enlaces privados cambian en cada arranque; no los proyectes. Mantén la pantalla activa en primer plano. Detén el servidor con Ctrl+C al terminar.

El mando permite avanzar, pausar, continuar y deshacer con confirmación. Muestra el contador, no los nombres. La pantalla es la única que sortea y conserva el historial. El servidor local intercambia comandos y contadores por HTTP sin cifrar, con enlaces de acceso aleatorios. Quien tenga el enlace del mando puede actuar durante esa sesión. No lo uses en una red compartida o pública. Cambiar de origen o puerto no traslada el progreso. La importación recupera la configuración, no los resultados.

## Desarrollo

`make install` comprueba Node sin descargar paquetes; `make run` sirve solo en loopback por defecto. `make check` valida sintaxis, reglas, órdenes inválidos y rotación de frases. Al cambiar recursos, actualizar también la versión en `sw.js` y comprobar la recarga offline. No incluir archivos de configuraciones personales, claves ni capturas de la familia en Git.
