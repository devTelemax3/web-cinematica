# Los 9 layouts

Todos comparten esqueleto (menú lateral plegable —o rail de iconos en bento—, barra superior,
pestañas, paleta de comandos, modo claro/oscuro) y funcionan con cualquiera de los 7 temas:
`layouts/crm.html?tema=neon&modo=dark`.
El «tema por defecto» es solo con el que mejor se presenta.

| Layout | Archivo | Para | Tema por defecto | Pieza distintiva |
|---|---|---|---|---|
| Hábitos y finanzas personales | `habitos.html` | apps de retos, ahorro, salud, productividad personal | orgánico | anillo de progreso, calendario de racha, tarjetas de «impulso» con decisión |
| Analítica SaaS | `analitica.html` | métricas de producto y negocio: MRR, churn, embudo | clínico | fila de KPI con minigráfico, serie de 12 meses, tabla de cuentas ordenable |
| Ventas / e-commerce | `ventas.html` | tiendas, pedidos, inventario, punto de venta | terracota | venta del día con meta, más vendidos, tabla de pedidos con estado |
| CRM kanban | `crm.html` | embudos comerciales, agencias, reclutamiento, soporte | aurora | tablero arrastrable con totales por columna |
| Educación / LMS | `educacion.html` | panel del estudiante o del docente, academias, cursos | editorial | «sigue donde lo dejaste», tarjetas de curso con avance, calificaciones |
| Operaciones en vivo | `operaciones.html` | monitorización, logística, IoT, call center | neón (oscuro) | cifras y gráficos que se actualizan solos, incidentes |
| Agenda y recursos | `agenda.html` | muelles, salas, consultas, canchas, turnos: cualquier recurso con franjas horarias | clínico | timeline por carriles (`data-timeline`) con línea de «ahora», bloques por estado y retraso, tabla avanzada |
| Clínica y recepción | `clinica.html` | recepción de clínicas, peluquerías, talleres: citas del día y conflictos | marfil | barras apiladas por estado, «requiere atención», actividad en vivo, cajón con pasos (`data-steps`), antes/después, interruptores |
| Resumen ejecutivo bento | `bento.html` | dirección, inversores, suscripciones: pocas cifras, muy visibles | aurora | rejilla bento de alturas mixtas, tarjetas de color (`card--tint`), gauge, rail + píldoras arriba |

## Cómo elegir

- **¿Quién lo mira y cada cuánto?** Una persona, a diario, sobre sí misma → hábitos o educación.
  Un equipo, sobre el negocio → analítica o ventas. Un turno, todo el día → operaciones.
- **¿Qué hace después de mirar?** Si mueve cosas de estado → CRM kanban. Si busca una fila →
  layout con tabla (analítica, ventas). Si solo comprueba que todo va bien → operaciones.
  Si reparte tiempo entre recursos → agenda. Si atiende personas que llegan y resuelve choques →
  clínica. Si presenta a alguien que mira cinco cifras y se va → bento.
- Si el caso no encaja en ninguno, parte del más cercano por **forma** (no por sector): un
  panel de reservas de un hotel es «agenda» (habitaciones como carriles) o «ventas»; el de un
  taller mecánico es «clínica».

## Adaptar un layout

1. Marca, menú y usuario (`aside.side`).
2. Las pestañas: tres vistas como máximo; cada una responde a una pregunta («¿cómo voy hoy?»,
   «¿qué tengo pendiente?», «¿qué patrón hay?»).
3. La tarjeta protagonista: la cifra que justifica abrir el panel.
4. KPI y gráficos: cambia `data-values`, `data-labels`, `data-suffix`. Cuadra los totales.
5. Tablas y listas: columnas reales del negocio; cifras con `.is-num`.
6. Borra lo que no se use. Un panel con ocho tarjetas claras es mejor que uno con catorce.

## Combinar

Las piezas son intercambiables: el kanban cabe en una pestaña del layout de ventas, el
calendario de racha en educación, los KPI en vivo en analítica. Copia el bloque `<article
class="card …">` entero y respeta la rejilla (`span-*` que sumen 12 por fila). En `.bento`
además vale `row-2` para que una tarjeta ocupe dos filas; cuida que cada fila quede llena.
