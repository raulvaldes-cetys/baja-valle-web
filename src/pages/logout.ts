import type { APIRoute } from "astro";
import { z } from "zod";
import { api } from "../lib/api";
import { borrarTokens, tokenDeAcceso } from "../lib/sesion";

export const POST: APIRoute = async ({ cookies, redirect }) => {
  const token = tokenDeAcceso(cookies);
  // La sesión se cierra en el navegador aunque la API no responda
  if (token) await api("/auth/logout", z.undefined(), { method: "POST", token }).catch(() => undefined);
  borrarTokens(cookies);
  return redirect("/login");
};
