import type { Estado } from "./esquemas";

export const ETIQUETA_ESTADO: Record<Estado, string> = {
  PENDING: "Pendiente",
  SENT: "Enviada",
  ACCEPTED: "Aceptada",
  REJECTED: "Rechazada",
};

export const ETIQUETA_ROL = { ADMIN: "Admin", CLIENT: "Cliente" } as const;

export const mxn = (n: number, decimales = 2) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: decimales,
    minimumFractionDigits: decimales,
  }).format(n);

const ZONA = "America/Tijuana";

export const fecha = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric", timeZone: ZONA })
    .format(new Date(iso))
    .replace(/\./g, "");

export const fechaHora = (iso: string) =>
  new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: ZONA })
    .format(new Date(iso))
    .replace(/\./g, "");

// Página de la URL: entero positivo o 1
export const paginaDe = (url: URL) => Math.max(1, Math.floor(Number(url.searchParams.get("pagina"))) || 1);
