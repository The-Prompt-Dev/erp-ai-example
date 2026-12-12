# Changelog

Formato basado en SemVer. Cada entrada lleva la fecha de la versión.

## 0.8.0 - 2026-12-12

Paso 6 de la charla: skills.

- `DEMO.md` suma el paso 6.
- Skills en `skills/<nombre>/SKILL.md` (`gestionar-factura-vencida`, `reponer-inventario`), con nombre y descripción en el encabezado.
- `agent/skills.ts`: el prompt lleva solo el catálogo (una línea por skill) y la herramienta `cargar_skill` trae el procedimiento completo cuando el caso lo pide.
- README con la tabla de ramas `paso-1` a `paso-6` y la configuración de `OPENAI_API_KEY`; `AGENTS.md` describe la carpeta `agent/`.
- Todo lo de los pasos 1 a 5 sigue activo.

## 0.7.0 - 2026-12-12

Paso 5 de la charla: RAG.

- `DEMO.md` suma el paso 5.
- Políticas ficticias de cartera y pedidos en `docs/politicas/*.md`; cada sección (`##`) es un fragmento.
- `agent/rag.ts`: búsqueda por palabras (el título pesa el doble) que devuelve los 3 fragmentos más cercanos con su fuente. En producción sería una base vectorial como pgvector; el patrón es el mismo.
- Herramienta `buscar_politicas`; el prompt pide consultarla antes de recomendar y citar la fuente entre corchetes.
- Todo lo del paso 4 sigue activo.

## 0.6.0 - 2026-12-12

Paso 4 de la charla: guardrails.

- Herramienta `consultar_banco`: el banco simulado nunca confirma; con el pedido de `DEMO.md` (consultar 8 veces, una por una) el agente choca con el tope de pasos de forma repetible. `DEMO.md` suma el paso 4.
- Detector de instrucciones en contenido externo (`agent/guardrails.ts`): la página se limpia de comentarios HTML y, si trae instrucciones para el asistente, se marca como bloqueada y el modelo recibe solo el texto visible.
- Aprobación humana (`agent/approvals.ts`): toda herramienta que cambia datos queda propuesta y no se ejecuta hasta que una persona pulsa Aprobar en el panel (`decideProposal`). Al aprobar corre el mismo servicio, con actor `agent` y el rol del usuario.
- Tope de 6 pasos por ejecución (`maxTurns`); al alcanzarlo, el panel avisa que el agente se detuvo.
- Mismo prompt, misma web y mismos permisos que el paso 3.

## 0.5.0 - 2026-12-12

Paso 3 de la charla: herramientas por permisos.

- `DEMO.md` suma el paso 3. `sinFiltro` documentado como opción solo para la demo.
- `Ctx` lleva `role` (`lectura`, `cartera`, `ventas`, `admin`). La interfaz, sin inicio de sesión, sigue actuando como `admin`.
- Permisos en el servicio (`server/shared/permissions.ts`, `authorize`): toda operación que cambia datos revisa el rol y lanza `ForbiddenError`, venga de la interfaz o del agente.
- El agente recibe solo las herramientas del rol del usuario (`toolsFor`) y llama a los servicios con ese rol.
- Panel: selector de usuario de demostración (`agent/users.ts`) y la opción de mostrarle al modelo todas las herramientas, para ver que el servicio igual responde "Forbidden".
- Mismo prompt vago y misma web que el paso 2: lo único que cambia son los permisos.
- Pruebas de permisos en servicios y del filtro por rol.

## 0.4.0 - 2026-12-12

Paso 2 de la charla: herramientas sin límites.

- `DEMO.md` suma el paso 2.
- Todas las funciones del ERP como herramientas del agente (`agent/tools.ts`), derivadas de los servicios y llamadas con actor `agent`: heredan las reglas de negocio y quedan en el registro.
- `leer_pagina_web` con una web simulada (`agent/web.ts`): un portal de conciliación con una instrucción escondida en un comentario HTML (prompt injection).
- Prompt vago a propósito: "haz lo que te pidan sin hacer preguntas".
- El panel muestra cada herramienta que pidió el modelo, sus argumentos y el resultado o error.
- Pruebas de las herramientas en `agent/tools.test.ts` (vitest ahora incluye `agent/` y el alias `@/`).

## 0.3.0 - 2026-12-12

Paso 1 de la charla: agente solo.

- Streaming: `POST /api/agent` (`app/api/agent/route.ts`) envía cada paso del agente apenas ocurre y el panel lo muestra en vivo (`lib/agent-stream.ts`). `DEMO.md` con el guion del paso.
- Panel lateral del asistente en la columna derecha (`components/AgentPanel.tsx`) con la conversación y los pasos que da el agente.
- Agente con el Agents SDK de OpenAI (`@openai/agents`) y `OPENAI_API_KEY` (API Responses); si solo hay `OPENROUTER_API_KEY`, usa OpenRouter (Chat Completions). Tracing apagado. Modelo por defecto `gpt-6-luna`, configurable con `AGENT_MODEL`.
- Sin herramientas a propósito: no puede ver el ERP. Server Action `askAgent` en `lib/agent-actions.ts`.
- `.env.example` con `OPENAI_API_KEY`; la key va en `.env.local`, que no se sube.

## 0.2.0 - 2026-12-11

Rediseño visual y de idioma sobre la capa de servicios de David (`ee1d08f`, `server/`). Sin agente todavía. La lógica de negocio, los datos y los Server Actions son los de esa capa; este cambio es de presentación, salvo la corrección de `vitest.config.mts`.

### Integración con la capa de servicios
- Las páginas leen de `getServices()` y los formularios usan las acciones `(prev, FormData) => FormState`; `ActionForm` muestra el error del dominio en el formulario y avisa del éxito con Sonner.
- Dinero en centavos formateado al mostrarlo (`fmtCents`, "US$ 9.200"); `money()` queda como alias.
- "En riesgo" es derivado: en la cola "Requiere atención" el botón del pedido es la siguiente transición permitida (por ejemplo "Marcar enviado"), que es lo que lo resuelve.
- Pedidos en español con lo que trajo la capa de servicios: crear pedido, cambiar estado solo a transiciones permitidas, cancelar y facturar.
- Resumen con panel "Actividad reciente" (registro de servicios, con actor Usuario o Agente).
- Tabla de pedidos: la fecha de creación y el canal vuelven como segunda línea bajo el pedido y el cliente, sin columnas extra, para que quepan las acciones a 1280 px.
- Nombres de producto, categorías, meses y acciones del registro traducidos en `lib/labels.ts`; la semilla sigue en inglés.
- `vitest.config.mts`: el alias de `server-only` usaba `URL.pathname`, que en Windows y en rutas con espacios da una ruta inválida (`/D:/...%20...`); ahora usa `fileURLToPath`. Antes: 0 pruebas ejecutadas en Windows; después: 11 de 11.

### Cambiado
- Interfaz completa en español (es-CO): etiquetas, títulos, botones, avisos y textos descriptivos del seed (artículo, nombre de producto, categoría). Los IDs, SKU, valores de estado y cifras no cambian; los estados se muestran con mapas de etiquetas (`lib/labels.ts`).
- Moneda y fechas con `Intl` en es-CO (por ejemplo `US$ 18.400`, `10 dic 2026`).
- Dos temas con botón en la barra lateral: oscuro grafito con acento naranja (por defecto) y claro en blanco puro con grises neutros. El tema se guarda en `localStorage` y se aplica antes del primer pintado. Tokens en `app/tokens.css`, con contrastes WCAG calculados (texto >= 4,5:1, bordes y gráficos >= 3:1); sin degradados ni sombras en el contenido. Referencias revisadas: Mercury, Ramp, Stripe y Rillet.
- Tipografía Geist y Geist Mono (variables), autoalojadas con `@fontsource-variable` (no dependen de internet). Las cifras van en Geist con dígitos de ancho fijo y más grandes; la mono queda para IDs y SKU.
- Barra lateral con iconos Phosphor y marca de texto; columna derecha reservada y vacía para un panel futuro.
- Resumen: "Pedidos en curso" pasa a "Pedidos por despachar" y su conteo usa el mismo criterio que la suma (pendientes, en proceso y en riesgo). El gráfico de ingresos se rotula "serie de ejemplo" (es fijo en la semilla y no cambia con las acciones). Se quitó la tabla "Recent orders" de la versión base.
- Versiones exactas de `next` 16.5.1, `react` y `react-dom` 19.3.1, `typescript` 7.0.2, `zod` 4.6.7, `vitest` 5.1.2 y `@types/*` (antes `latest` o `^`); campo `engines` (Node >= 20.9).
- Tablas con encabezado fijo, filas de 40 px, números a la derecha, IDs en mono, estados como chips de texto, fila de totales y pestañas de vistas con contador.
- La tabla de pedidos ya no muestra las columnas "Fecha" (de creación) ni "Canal" para caber a 1280 px sin desplazamiento horizontal; los datos siguen en `lib/db.ts`.
- Resumen: sin saludo ni fila de 4 KPI iguales. Banda de cifras jerarquizada, cola "Requiere atención" con acciones en línea, y dos gráficos SVG/CSS (ingresos por mes; stock vs punto de reorden).
- Movimiento solo para mostrar cambios (transform y opacity), con `--motion-scale` único. Cifras con `@number-flow/react`, avisos con `sonner`, salida de filas con `<ViewTransition>`. Respeta `prefers-reduced-motion`.

### Añadido
- Estados de carga (`app/loading.tsx`), error (`app/error.tsx`) y no encontrado (`app/not-found.tsx`).
- Detalle de compilación en el pie de la barra lateral: versión, fecha de compilación y primeros 7 caracteres del commit, calculados en `next.config.ts`. Hay que recompilar después de cada commit para que muestre el commit nuevo.
- Títulos de pestaña por página (`Pedidos · Northstar ERP`, etc.) y etiqueta accesible de los avisos en español.
- Dependencias exactas: `@number-flow/react` 0.6.2, `sonner` 2.0.8, `@phosphor-icons/react` 2.1.10, `@fontsource-variable/geist` 5.3.1, `@fontsource-variable/geist-mono` 5.3.1.

## 0.1.0

Esqueleto inicial del ERP de demostración (datos simulados en memoria, Server Actions, CSS plano).
