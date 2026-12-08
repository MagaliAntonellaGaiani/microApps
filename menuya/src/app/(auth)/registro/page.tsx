import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Crear cuenta · MenuYa" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold">Creá tu menú digital</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">Listo en 5 minutos. $6.900 por mes, cancelás cuando quieras.</p>
      <AuthForm mode="register" />
    </>
  );
}
