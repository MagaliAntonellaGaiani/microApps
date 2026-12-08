import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "MenuYa · Tu menú digital con QR",
  description: "Creá el menú digital de tu bar o restaurante en minutos, con código QR y precios que actualizás al instante.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${poppins.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
