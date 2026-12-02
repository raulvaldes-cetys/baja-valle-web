import { useState, type FormEvent } from "react";
import "./login.css";

type ErrorKind = "credenciales" | "intentos" | null;

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState<ErrorKind>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contrasena }),
      });

      if (res.ok) {
        window.location.href = "/resumen";
        return;
      }

      if (res.status === 429) {
        setError("intentos");
      } else {
        setError("credenciales");
      }
    } catch {
      setError("credenciales");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <div className="login__card">
        <div className="login__logo">LOGO</div>

        <h1>Panel de administración</h1>
        <p>Usa tu cuenta de la app de Baja Valle.</p>

        {error && (
          <div className="login__error" role="alert">
            {error === "intentos"
              ? "Espera unos minutos e inténtalo de nuevo."
              : "Correo o contraseña incorrectos."}
          </div>
        )}

        <form onSubmit={onSubmit}>
          <label htmlFor="correo">Correo</label>
          <input
            id="correo"
            type="email"
            autoComplete="email"
            placeholder="nombre@correo.com"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            aria-invalid={error === "credenciales"}
            required
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            aria-invalid={error === "credenciales"}
            required
          />

          <button type="submit" disabled={enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </button>
        </form>
      </div>
    </main>
  );
}