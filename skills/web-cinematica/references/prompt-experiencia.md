# El prompt de experiencia

Las librerías de "immersive website prompts" (como la del vídeo de referencia) funcionan porque describen
la web como **una secuencia de momentos sensoriales**, no como una lista de secciones. Ese párrafo es el
contrato creativo: todo lo que se construye debe poder señalarse en él.

## Anatomía

> **[Tipo de web] de [marca/sector]** donde **[momento de apertura con un verbo de transformación]**,
> **[objeto] [acción física que el usuario puede hacer: agarrar, girar, arrastrar]**,
> **[n] [elementos] [reaccionan a la mano/cursor]**, **[algo] [cambia] al hacer scroll**,
> **[elemento ambiental] [flota/deriva/brilla]**, y **[cierre: un gesto que lleva a la acción]**.

Reglas:
- Presente de indicativo, frases encadenadas con comas, 3–6 momentos.
- Cada momento = **sujeto concreto + verbo de movimiento + disparador** (carga, scroll, hover, drag).
- Al menos un momento **interactivo** (el usuario hace algo) y uno **ligado al scroll**.
- El cierre conecta con la conversión (reservar, comprar, pedir presupuesto).
- Nada de adjetivos vacíos ("moderno", "innovador", "profesional"). Si no se puede animar, no va.

## Ejemplos

**Café (referencia Brewns)**
> Un one-pager de una cafetería de especialidad donde una taza dibujada se llena y se vierte para abrir la página, una bolsa y una taza de grano posan en un estudio iluminado que puedes agarrar y girar, cuatro tarjetas de producto se inclinan hacia tu mano, un latte con hielo gira sobre la esfera de un reloj al hacer scroll, los granos de café flotan ingrávidos tras una taza inclinada, y una impresora térmica saca tu ticket por su ranura.

**Sastrería (referencia The Anatomy of a Suit)**
> Una web de sastrería a medida donde, en un estudio azul noche bajo un único haz de luz, una camisa blanca flota sola y, con cada gesto de scroll, se le abrochan el chaleco, la corbata y la chaqueta hasta formar la silueta completa; un hombre con sombrero da un paso al frente y la escena se abre a una calle mojada llena de trajes de colores; al final, la cámara se acerca a un ojal cosido a mano mientras la palabra Tailoring sube desde el fondo.

**Clínica dental (referencia PureSmile)**
> Una clínica dental de lujo donde un molar de porcelana flota en un estudio blanco y puedes girarlo con la mano; al bajar se vuelve translúcido como una radiografía y revela su estructura mientras la página pasa a modo tecnología; cuatro tarjetas de cristal se inclinan hacia tu cursor; una sonrisa se transforma al deslizar; y un arco de luz dorada dibuja la curva de una sonrisa alrededor del botón de reservar.

**SaaS (referencia aurora verde)**
> Una landing de un runtime de agentes donde una aurora verde respira detrás del titular "The handoffs run themselves", una banda ácida cruza la pantalla con una sola frase, los paneles del producto se montan pieza a pieza mientras sus métricas cuentan hacia arriba, un diagrama conecta tus apps con líneas de luz al hacer scroll, y el precio se calcula en directo cuando arrastras el número de ejecuciones.

**Reformas**
> Una web de reformas integrales donde una maqueta blanca de una casa gira en el centro y puedes darle la vuelta con el dedo; al bajar sus paredes se vuelven transparentes y aparecen las instalaciones en líneas de luz; cuatro fases de obra se suceden como capítulos numerados; arrastras un divisor y una cocina de los noventa se convierte en la cocina terminada; y al final un plano se dibuja trazo a trazo hasta el botón de pedir presupuesto.

**Perfumería**
> Una perfumería de autor donde un frasco facetado emerge del humo bajo un haz de luz ámbar y gira lentamente cuando lo arrastras; cada nota —bergamota, rosa, ámbar— tiñe la escena de su color mientras pétalos o chispas derivan alrededor; los ingredientes desfilan en una galería horizontal; y el frasco se posa sobre el botón de comprar.

## Del prompt al storyboard

Convierte cada momento en una fila:

| # | Escena | Qué se ve | Qué se mueve / disparador | Copy | Módulo |
|---|---|---|---|---|---|
| 1 | Apertura | Taza en línea SVG | se dibuja y se llena al cargar | "Café lento." | `svg-draw` (no scrub) + `ui` preloader |
| 2 | Estudio | Taza 3D | drag para girar, autorotate | "Tostado aquí" | `hero-object` cup + `data-hero-drag` |
| 3 | Carta | 4 tarjetas | se inclinan al cursor | nombres + precio | `tilt-cards` |
| … | | | | | |

Comprueba antes de construir:
- [ ] Hay un único "momento wow" claramente mayor que el resto.
- [ ] El objeto héroe tiene estaciones coherentes (no salta sin motivo).
- [ ] Ninguna escena tiene más de una animación protagonista.
- [ ] El CTA aparece en hero, nav y cierre.

## Anti-patrones

- Fade-in en todo → monotonía. Usa 2–3 tipos de entrada como máximo y resérvalos.
- Scroll-jacking total (bloquear la rueda) → nunca. Pin sí; secuestrar el scroll no.
- Texto encima del objeto 3D sin contraste → mueve el objeto (estaciones) o baja su opacidad.
- 4 tipografías, 5 colores de acento → 2 tipografías, 1 acento.
- Preloader de más de 2 s.
- Vídeos de stock genéricos que no cuentan nada de la marca.
