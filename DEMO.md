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

Los pasos 3 a 6 están en las ramas siguientes.
