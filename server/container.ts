import "server-only";
import { createActivityRepo, type ActivityRepo } from "./activity/repository";
import { createCustomersRepo, type CustomersRepo } from "./customers/repository";
import { createProductsRepo, type ProductsRepo } from "./inventory/repository";
import { createInvoicesRepo, type InvoicesRepo } from "./invoices/repository";
import { createOrdersRepo, type OrdersRepo } from "./orders/repository";
import { buildSeed, type Seed } from "./seed";

export interface Container { customers: CustomersRepo; products: ProductsRepo; orders: OrdersRepo; invoices: InvoicesRepo; activity: ActivityRepo }

/** Fresh repositories from a seed. Tests build their own; the app uses getContainer(). */
export const createContainer = (seed: Seed): Container => ({
  customers: createCustomersRepo(seed.customers),
  products: createProductsRepo(seed.products),
  orders: createOrdersRepo(seed.orders),
  invoices: createInvoicesRepo(seed.invoices),
  activity: createActivityRepo(),
});

declare global { var __erpContainer: Container | undefined; }

/** Held on globalThis so dev hot reloads keep the data. */
export const getContainer = (): Container => (globalThis.__erpContainer ??= createContainer(buildSeed(new Date())));
export const resetContainer = () => { globalThis.__erpContainer = createContainer(buildSeed(new Date())); };
