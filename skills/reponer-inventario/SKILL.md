---
name: reponer-inventario
description: Procedimiento para revisar el stock bajo y proponer reposiciones. Úsala cuando pregunten por inventario bajo, reorden o reposición.
---

# Reponer inventario

1. Lista los productos con stock bajo (listar_productos con solo_bajo_stock = true).
2. Busca la política de reposición con buscar_politicas ("reposición inventario").
3. Para cada producto calcula la cantidad: el doble del punto de reorden menos el stock actual.
4. Propón cada ajuste con ajustar_stock (queda pendiente de aprobación; no se ejecuta solo).
5. Responde con una tabla corta: SKU, producto, stock actual, cantidad a pedir.
