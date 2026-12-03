import type { AstroCookies } from "astro";
import { z } from "zod";
import { ApiError, api, perfilSchema, tokensSchema } from "./api";

const ACCESS = "bv_access";
const REFRESH = "bv_refresh";
const SIETE_DIAS = 7 * 24 * 60 * 60;

const opciones = { httpOnly: true, secure: true, sameSite: "strict", path: "/" } as const;

export type Tokens = z.infer<typeof tokensSchema>;
export type Perfil = z.infer<typeof perfilSchema>;

export function guardarTokens(cookies: AstroCookies, tokens: Tokens) {
  cookies.set(ACCESS, tokens.accessToken, { ...opciones, maxAge: 15 * 60 });
  cookies.set(REFRESH, tokens.refreshToken, { ...opciones, maxAge: SIETE_DIAS });
}

export function borrarTokens(cookies: AstroCookies) {
  cookies.delete(ACCESS, { path: "/" });
  cookies.delete(REFRESH, { path: "/" });
}

export function tokenDeAcceso(cookies: AstroCookies) {
  return cookies.get(ACCESS)?.value;
}

async function renovar(cookies: AstroCookies) {
  const refreshToken = cookies.get(REFRESH)?.value;
  if (!refreshToken) return undefined;
  const tokens = await api("/auth/refresh", tokensSchema, { method: "POST", body: { refreshToken } });
  guardarTokens(cookies, tokens);
  return tokens.accessToken;
}

// Devuelve el perfil de la sesión, renovándola si el access token venció; undefined si no hay sesión válida
export async function obtenerSesion(cookies: AstroCookies): Promise<{ perfil: Perfil; token: string } | undefined> {
  let token = tokenDeAcceso(cookies) ?? (await renovar(cookies).catch(() => undefined));
  if (!token) return undefined;
  try {
    return { perfil: await api("/users/me", perfilSchema, { token }), token };
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    token = await renovar(cookies).catch(() => undefined);
    if (!token) return undefined;
    return { perfil: await api("/users/me", perfilSchema, { token }), token };
  }
}
