import "server-only";
import { createContainer, getContainer, resetContainer, type Container } from "./container";
import { createCustomersService } from "./customers/service";
import { createDashboardService } from "./dashboard/service";
import { createInventoryService } from "./inventory/service";
import { createInvoicesService } from "./invoices/service";
import { createOrdersService } from "./orders/service";

export function createServices(c: Container) {
  const inventory = createInventoryService(c);
  const orders = createOrdersService(c);
  const invoices = createInvoicesService(c);
  const customers = createCustomersService(c);
  const dashboard = createDashboardService({ orders, invoices, inventory, activity: c.activity });
  return { orders, invoices, inventory, customers, dashboard };
}
export type Services = ReturnType<typeof createServices>;

/** The app's services, wired to the shared in-memory store. Pages and Server Actions call only these. */
export const getServices = (): Services => createServices(getContainer());
export const resetDemoData = resetContainer;

export { createContainer };
export { getCtx } from "./shared/ctx";
export { DomainError } from "./shared/errors";
