import "server-only";
import type { Ctx } from "../shared/ctx";
import { NotFoundError } from "../shared/errors";
import { parse } from "../shared/parse";
import type { InvoicesRepo } from "../invoices/repository";
import { orderTotalCents } from "../orders/schema";
import type { OrdersRepo } from "../orders/repository";
import type { CustomersRepo } from "./repository";
import { getCustomerInput, type Customer, type CustomerView } from "./schema";

interface Deps { customers: CustomersRepo; orders: OrdersRepo; invoices: InvoicesRepo }

export function createCustomersService({ customers, orders, invoices }: Deps) {
  async function views(list: Customer[]): Promise<CustomerView[]> {
    const [allOrders, allInvoices] = await Promise.all([orders.list(), invoices.list()]);
    return list.map((c) => {
      const mine = allOrders.filter((o) => o.customerId === c.id && o.status !== "Cancelled");
      return {
        ...c,
        orderCount: mine.length,
        orderValueCents: mine.reduce((s, o) => s + orderTotalCents(o), 0),
        outstandingCents: allInvoices.filter((i) => i.customerId === c.id && i.status !== "Paid").reduce((s, i) => s + i.amountCents, 0),
      };
    });
  }

  return {
    list: async (_ctx: Ctx): Promise<CustomerView[]> => views(await customers.list()),
    get: async (_ctx: Ctx, input: unknown): Promise<CustomerView> => {
      const { id } = parse(getCustomerInput, input);
      const c = await customers.get(id);
      if (!c) throw new NotFoundError("Customer", id);
      return (await views([c]))[0];
    },
  };
}
