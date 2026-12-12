---
name: gestionar-factura-vencida
description: Procedimiento paso a paso para una factura vencida. Úsala cuando pregunten qué hacer con una factura vencida o con la cartera atrasada.
---

# Gestionar una factura vencida

1. Consulta la factura con listar_facturas y calcula cuántos días lleva vencida (hoy menos la fecha de vencimiento).
2. Busca la política con buscar_politicas ("factura vencida") y aplica el tramo que corresponde: recordatorio (1 a 7 días), llamada (8 a 20) o escalamiento (más de 20).
3. Revisa el saldo del cliente con listar_clientes: si tiene otras facturas vencidas, dilo.
4. Nunca marques la factura como pagada sin confirmación de tesorería (política de cartera § 4).
5. Responde con este formato:
   - Factura, cliente, monto y días vencida.
   - Acción recomendada según la política, con la cita.
   - Siguiente paso concreto para la persona de cartera.
