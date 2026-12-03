import { z } from "zod";

export const ESTADOS = ["PENDING", "SENT", "ACCEPTED", "REJECTED"] as const;
export type Estado = (typeof ESTADOS)[number];

export const ROLES = ["ADMIN", "CLIENT"] as const;

export const estadisticasSchema = z.object({
  users: z.object({ total: z.number(), admins: z.number(), clients: z.number() }),
  productsByCategory: z.array(z.object({ category: z.string(), products: z.number() })),
  quotes: z.object({
    total: z.number(),
    totalAmount: z.number(),
    byStatus: z.record(z.enum(ESTADOS), z.number()),
    perWeek: z.array(z.object({ week: z.string(), quotes: z.number(), amount: z.number() })),
  }),
  contactRequests: z.object({ total: z.number(), last30Days: z.number() }),
});

const pagina = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), page: z.number(), pageSize: z.number(), total: z.number() });

const cliente = {
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  company: z.string().nullable(),
  location: z.string(),
};

export const cotizacionSchema = z.object({
  id: z.string(),
  folio: z.string(),
  status: z.enum(ESTADOS),
  ...cliente,
  subtotal: z.number(),
  items: z.number(),
  createdAt: z.string(),
});
export const cotizacionesSchema = pagina(cotizacionSchema);

export const detalleCotizacionSchema = cotizacionSchema.omit({ items: true }).extend({
  userId: z.string().nullable(),
  items: z.array(
    z.object({
      productId: z.string().nullable(),
      name: z.string(),
      quantity: z.number(),
      unitPrice: z.number(),
      total: z.number(),
    }),
  ),
});

export const contactosSchema = pagina(
  z.object({
    id: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    email: z.string(),
    message: z.string(),
    userId: z.string().nullable(),
    createdAt: z.string(),
  }),
);

export const usuariosSchema = pagina(
  z.object({
    id: z.string(),
    email: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.enum(ROLES),
    createdAt: z.string(),
  }),
);

export const bitacoraSchema = pagina(
  z.object({
    id: z.string(),
    actorId: z.string().nullable(),
    action: z.string(),
    resource: z.string(),
    resourceId: z.string().nullable(),
    ip: z.string().nullable(),
    metadata: z.record(z.string(), z.unknown()).nullable(),
    createdAt: z.string(),
  }),
);
