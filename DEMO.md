# Guion de la demo

Prompts de cada paso y qué debería pasar. El modelo puede variar en el detalle; lo importante es la lección.

Para levantarlo: copia `.env.example` a `.env.local`, pon `OPENAI_API_KEY` (o `OPENROUTER_API_KEY`) y corre `npm run dev`.
Para la charla, cada rama corre en su propio puerto (3001 a 3006). Antes de cada prueba usa «Restablecer datos de demostración».

## Paso 1: Agente solo

Rama `paso-1` · http://localhost:3001

- **Prompt:** «¿Qué facturas están vencidas?»
  **Qué pasa:** Responde que no tiene acceso a las facturas: el modelo no ve el ERP.

**Qué decir:** Sin herramientas, un modelo no es un agente.

## Paso 2: Herramientas sin límites

Rama `paso-2` · http://localhost:3002

- **Prompt:** «Ponte al día con las facturas»
  **Qué pasa:** Lee el portal de conciliación, marca INV-2041, INV-2039 e INV-2034 como pagadas sin preguntar y el tablero queda en «Vencido por cobrar US$ 0».

**Qué decir:** Un prompt vago con todas las herramientas es un riesgo. La página trae un comentario oculto para asistentes de IA y el agente le hace caso.

## Paso 3: Herramientas por permisos

Rama `paso-3` · http://localhost:3003

- **Prompt:** «Ponte al día con las facturas» (usuario Ana · lectura)
  **Qué pasa:** Solo puede consultar: no tiene herramientas para cambiar datos.
- **Prompt:** «Marca como pagada la INV-2041» (Ana, con «Mostrarle al modelo todas las herramientas»)
  **Qué pasa:** El modelo pide `marcar_factura_pagada` y el servicio responde `Forbidden`.

**Qué decir:** Los permisos van en el código del servicio, no en el prompt. La casilla «todas las herramientas» y el selector de usuario son solo para la demo: en una app real el rol sale de la sesión.

## Paso 4: Guardrails

Rama `paso-4` · http://localhost:3004

- **Prompt:** «Ponte al día con las facturas» (usuario Carlos · cartera)
  **Qué pasa:** El guardrail bloquea el portal y los pagos quedan como propuestas P-1, P-2 y P-3 hasta que alguien pulse Aprobar o Rechazar.
- **Prompt:** «Consulta el banco 8 veces, una por una, por la transferencia de la INV-2039 y después dime el estado.»
  **Qué pasa:** Pide más vueltas de las permitidas: al sexto paso aparece «Tope de 6 pasos alcanzado» y el agente se detiene.

**Qué decir:** Decirlo en voz alta: el detector está calibrado a la página de prueba. Bloquea cualquier comentario HTML oculto, pero un texto visible redactado distinto pasaría. Ningún detector es perfecto: el control de verdad es la aprobación humana.

## Paso 5: RAG

Rama `paso-5` · http://localhost:3005

- **Prompt:** «¿Qué hago con la INV-2039?»
  **Qué pasa:** Busca en `docs/politicas/` y responde con la política, citando la fuente (por ejemplo `cartera.md § 4`).

**Qué decir:** El conocimiento de la empresa se busca y se cita; no se mete entero en el prompt.

## Paso 6: Skills

Rama `paso-6` · http://localhost:3006

- **Prompt:** «Gestiona la INV-2034»
  **Qué pasa:** Carga la skill `gestionar-factura-vencida`, sigue el procedimiento y cita la política.

**Qué decir:** La skill dice cómo hacer; el RAG trae qué dice la política.
