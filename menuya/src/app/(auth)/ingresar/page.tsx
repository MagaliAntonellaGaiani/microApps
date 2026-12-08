import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Entrar · MenuYa" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-serif text-3xl font-semibold">¡Hola de nuevo!</h1>
      <p className="mt-1 mb-6 text-sm text-ink/60">Entrá para actualizar tu menú.</p>
      <AuthForm mode="login" />
    </>
  );
}
