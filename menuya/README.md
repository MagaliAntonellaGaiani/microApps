# MenuYa · Menú digital con QR

Micro app para que bares, cafés y restaurantes tengan su menú online con código QR.

## Qué tiene

- **Página de venta** (`/`) con planes Gratis y Pro.
- **Registro e inicio de sesión** (`/registro`, `/ingresar`).
- **Panel del dueño** (`/panel`): categorías, platos con foto y precio, botón "sin stock", ordenar con flechitas.
- **Mi local** (`/panel/ajustes`): nombre, logo, portada, color, WhatsApp, Instagram y dirección.
- **Código QR** (`/panel/qr`): cartel listo para imprimir y descarga en PNG o SVG.
- **Menú público** (`/m/nombre-del-local`): lo que ve el cliente al escanear.

El plan gratis permite hasta 20 platos y muestra "Hecho con MenuYa" al pie del menú.

## Cómo correrlo en tu compu

1. Instalá las dependencias: `npm install`
2. Copiá `.env.example` a `.env`.
3. Creá la base de datos: `npx prisma migrate dev`
4. Cargá el menú de ejemplo: `npx prisma db seed`
5. Levantá la app: `npm run dev` y abrí http://localhost:3000

Usuario de prueba: `demo@menuya.app` / `demo1234`

## Lo que falta para venderla

- Cobrar el plan Pro con Mercado Pago (suscripción mensual).
- Subirla a internet: base de datos en la nube (Postgres, por ejemplo Neon o Supabase) y fotos en un servicio de archivos (Cloudinary o Supabase Storage).
- Un dominio propio.
