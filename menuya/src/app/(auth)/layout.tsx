import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { getRestaurant } from "@/lib/auth";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getRestaurant()) redirect("/panel");
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-40 -right-40 size-[520px] rounded-full bg-brand/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 size-[520px] rounded-full bg-olive/15 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <div className="card p-8">{children}</div>
      </div>
    </main>
  );
}
