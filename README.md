# Northstar ERP — demostración

ERP de demostración para una charla. Sin inicio de sesión y sin base de datos real. Versión **0.2.0** (rediseño visual y de idioma).

**Agente en seis pasos.** El panel derecho es un asistente hecho con el Agents SDK de OpenAI (`@openai/agents`). Cada rama `paso-N` muestra un paso de la charla «De cero agente a agente real» y la versión de la app indica el paso:

Guion de la demo con los prompts de cada paso: [`DEMO.md`](DEMO.md).

| Rama | Versión | Paso | Qué agrega |
|---|---|---|---|
| `paso-1` | 0.3.0 | Agente solo | Panel lateral y modelo sin herramientas: no ve el ERP. |
| `paso-2` | 0.4.0 | Herramientas sin límites | Todas las funciones del ERP, web simulada con instrucción escondida y prompt vago. |
| `paso-3` | 0.5.0 | Permisos | Rol en `Ctx`, permisos revisados en el servicio y herramientas filtradas por rol. |
| `paso-4` | 0.6.0 | Guardrails | Detector de inyección, aprobación humana para lo que cambia datos y tope de pasos. |
| `paso-5` | 0.7.0 | RAG | Políticas en `docs/politicas`, búsqueda y citas de la fuente. |
| `paso-6` | 0.8.0 | Skills | Procedimientos en `skills/*/SKILL.md` que el agente carga cuando los necesita. |

Para ver qué agrega cada paso: `git diff paso-2..paso-3`.

Configuración: copia `.env.example` a `.env.local` y pon `OPENAI_API_KEY` (opcional `AGENT_MODEL`, por defecto `gpt-6-luna`). Sin key, el panel muestra el aviso y el resto del ERP funciona igual. Las pruebas (`npm test`) no llaman al modelo.

Los datos viven en memoria del servidor, detrás de una capa de servicios y repositorios como la de una app real (`server/`, ver `AGENTS.md`). Las páginas y los Server Actions (`lib/actions.ts`) solo llaman a los servicios, que aplican las reglas de negocio: máquina de estados de pedidos, reserva de stock, una factura por pedido, pagar una sola vez, sin cancelar después de enviar. El dinero se guarda en centavos enteros y "Vencida" / "En riesgo" se calculan con la fecha de hoy. "Restablecer datos de demostración" (barra lateral) restaura la semilla (`server/seed.ts`, con fechas relativas a hoy): un pedido en riesgo, tres facturas vencidas y cuatro productos con stock bajo. Cada cambio queda en el registro de actividad, con quién lo hizo (usuario o agente).

## Stack

- Next.js 16 (App Router) + React 19.3 + TypeScript, CSS plano. Sin Tailwind ni shadcn.
- `zod` 4.6.7 (validación de entradas en los servicios) y `vitest` 5.1.2 (pruebas de servicios).
- `@number-flow/react` 0.6.2 (cifras que cambian), `sonner` 2.0.8 (avisos), `@phosphor-icons/react` 2.1.10 (iconos).
- Tipografía autoalojada con `@fontsource-variable`: Geist y Geist Mono. Salen del propio dominio (`/_next/static/media`), no dependen de internet.
- Gráficos hechos a mano en SVG/CSS (sin librería de gráficos ni de tablas).

## Cómo ejecutarlo

```bash
npm ci                      # instala exactamente lo del package-lock.json
npm run dev                 # http://localhost:3000 (desarrollo)
npm run build && npm start  # ensayo de la charla (recomendado)
npm test                    # pruebas de los servicios (vitest)
```

Para la charla usa `npm run build && npm start`: es lo que se verificó. Los datos de demostración se reinician al reiniciar el servidor (o con el botón de la barra lateral). En un despliegue serverless pueden reiniciarse en frío.

Páginas: Resumen `/`, Pedidos `/orders`, Inventario `/inventory`, Facturas `/invoices`, Clientes `/customers`.

## Diseño

- Dos temas: oscuro grafito con acento naranja (por defecto) y claro en blanco puro. Se cambian con el botón "Modo claro / Modo oscuro" de la barra lateral; la elección se guarda en el navegador. Todos los tokens (colores, tipografía, radios, espacios, movimiento) están en `app/tokens.css`; `app/globals.css` solo los consume.
- Sin degradados ni sombras en el contenido (bordes de 1 px). La única sombra es la del aviso flotante de Sonner (`app/layout.tsx`).
- Radios: 4 px chips y barras, 6 px botones e inputs, 8 px contenedores. Rejilla de 4 px. Base 15 px; tablas 14 px. Cifras del resumen en Geist de 36 y 22 px con dígitos de ancho fijo.
- Los estados se muestran siempre como chip de texto. Sus valores internos no cambian (`Processing`, `Overdue`…); `lib/labels.ts` los traduce, igual que los nombres de producto y categorías de la semilla, que siguen en inglés.
- Idioma: español de Colombia. Moneda (USD, como en la semilla) y fechas con `Intl` en `es-CO` (`lib/format.ts`).
- El layout deja una columna derecha vacía (`#aside-slot`, `.shell[data-aside="open"]`) para un panel lateral futuro. No hay panel.
- Pie de la barra lateral: versión, fecha de compilación y los primeros 7 caracteres del commit. Se calculan al compilar en `next.config.ts`; con cambios sin commit aparece "(local, con cambios)".

## Movimiento

Solo `transform` y `opacity` (y fondo para la marca de cambio), solo para mostrar qué cambió: sin entradas al cargar ni al hacer scroll.

- Cambio de estado: el chip se remonta y anima fundido + subida de `--shift`, con aviso de Sonner.
- Factura pagada o excepción resuelta en "Requiere atención": la fila sale con `<ViewTransition>` y las de abajo suben.
- Cifras de resumen y de stock: NumberFlow. El ajuste de stock añade una marca de fondo en un `<span>` hermano.
- Con `prefers-reduced-motion: reduce`: `--shift: 0px`, las view transitions duran 0, NumberFlow no anima y Sonner desactiva sus transiciones.

### Cambiar la velocidad (`--motion-scale`)

En `app/tokens.css`:

```css
--motion-scale: 1.25; /* multiplica las duraciones de la interfaz y de las cifras */
```

Sube el valor para proyectar (por ejemplo `1.6`) o bájalo a `1` para las duraciones base. Los avisos de Sonner usan sus propias duraciones y no se escalan. Las duraciones base están en el mismo archivo (`--dur-*`); las cifras de NumberFlow leen esos mismos tokens desde CSS (`lib/motion.ts`). Hay que recompilar (`npm run build`) para ver el cambio en `npm start`.

## Estado de la verificación

Verificado (versión 0.2.0, 2026-12-11): `npx tsc --noEmit` y `npm run build` sin errores ni advertencias; en el navegador integrado (Chromium) los dos temas, el cambio de tema y su persistencia al recargar, sin desplazamiento horizontal a 1280×720 ni a 1024×768, y las acciones "Marcar pagada" y "Restablecer datos" con la pestaña al frente. Revisión QA independiente sobre la versión anterior del diseño: aprobada con observaciones, corregidas aquí. Ver `CHANGELOG.md`.

Sin verificar: otros navegadores (Firefox y Safari no animan `<ViewTransition>` igual), prefers-reduced-motion en ejecución real, lectores de pantalla y despliegue. En una pestaña de fondo las animaciones se frenan y la vista puede tardar en actualizarse: proyecta con la pestaña al frente.
