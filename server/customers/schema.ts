import { z } from "zod";

export interface Customer { id: string; name: string; company: string; email: string; country: string; tier: "Enterprise" | "Growth" | "SMB" }
export interface CustomerView extends Customer { orderCount: number; orderValueCents: number; outstandingCents: number }

export const getCustomerInput = z.object({ id: z.string().min(1) });
