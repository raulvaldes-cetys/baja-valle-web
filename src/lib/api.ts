import { API_URL } from "astro:env/server";
import { z } from "zod";

export const tokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export const perfilSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  role: z.enum(["ADMIN", "CLIENT"]),
});

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`La API respondió ${status}`);
  }
}

interface Opciones {
  method?: "GET" | "POST" | "PATCH";
  token?: string;
  body?: unknown;
}

// Todas las llamadas salen del servidor de Astro: el navegador nunca ve los tokens ni la API
export async function api<T>(ruta: string, schema: z.ZodType<T>, { method = "GET", token, body }: Opciones = {}) {
  const respuesta = await fetch(new URL(ruta, API_URL), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!respuesta.ok) throw new ApiError(respuesta.status);
  if (respuesta.status === 204) return schema.parse(undefined);
  return schema.parse(await respuesta.json());
}
