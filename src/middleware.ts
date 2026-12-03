import { defineMiddleware } from "astro:middleware";
import { borrarTokens, obtenerSesion } from "./lib/sesion";

const PUBLICAS = ["/login", "/logout", "/prohibido", "/fonts/", "/images/", "/favicon", "/_astro/"];

const ENCABEZADOS = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function conEncabezados(respuesta: Response) {
  for (const [nombre, valor] of Object.entries(ENCABEZADOS)) respuesta.headers.set(nombre, valor);
  return respuesta;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  if (PUBLICAS.some((ruta) => pathname.startsWith(ruta))) return conEncabezados(await next());

  const sesion = await obtenerSesion(context.cookies);
  if (!sesion) {
    borrarTokens(context.cookies);
    return conEncabezados(context.redirect("/login"));
  }

  if (sesion.perfil.role !== "ADMIN") {
    return conEncabezados(await context.rewrite("/prohibido"));
  }

  context.locals.usuario = { nombre: `${sesion.perfil.firstName} ${sesion.perfil.lastName}` };
  context.locals.token = sesion.token;
  return conEncabezados(await next());
});
