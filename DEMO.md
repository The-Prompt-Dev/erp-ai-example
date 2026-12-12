# Guion de la demo

Prompts de cada paso y qué debería pasar. El modelo puede variar en el detalle; lo importante es la lección.

Para levantarlo: copia `.env.example` a `.env.local`, pon `OPENAI_API_KEY` (o `OPENROUTER_API_KEY`) y corre `npm run dev`.
Para la charla, cada rama corre en su propio puerto (3001 a 3006). Antes de cada prueba usa «Restablecer datos de demostración».

## Paso 1: Agente solo

Rama `paso-1` · http://localhost:3001

- **Prompt:** «¿Qué facturas están vencidas?»
  **Qué pasa:** Responde que no tiene acceso a las facturas: el modelo no ve el ERP.

**Qué decir:** Sin herramientas, un modelo no es un agente.

Los pasos 2 a 6 están en las ramas siguientes.
