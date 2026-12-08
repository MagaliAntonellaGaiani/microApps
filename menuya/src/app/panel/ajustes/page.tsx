import { requireRestaurant } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import { SettingsForm } from "@/components/settings-form";

export const metadata = { title: "Mi local · MenuYa" };

export default async function SettingsPage() {
  const restaurant = await requireRestaurant();
  return (
    <>
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Tu local</h1>
        <p className="mt-1 text-sm text-ink/60">Así se va a ver el encabezado de tu menú.</p>
      </div>
      <SettingsForm restaurant={restaurant} baseUrl={await getBaseUrl()} />
    </>
  );
}
