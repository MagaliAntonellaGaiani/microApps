import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const menu = [
  ["Cafetería", [
    ["Espresso", "Corto e intenso, de nuestro blend de la casa", 2400, "espresso"],
    ["Cappuccino", "Espresso, leche texturizada y cacao", 3600, "cappuccino"],
    ["Flat white", "Doble ristretto con leche texturizada", 3900, "flat-white"],
    ["Latte helado", "Con hielo y leche fría, ideal para el verano", 4200, "latte-helado"],
  ]],
  ["Pastelería", [
    ["Medialunas x3", "De manteca, recién horneadas", 2800, "medialunas"],
    ["Donas glaseadas", "Chocolate o frutilla, con granas de colores", 3200, "donas"],
    ["Parfait de frutillas", "Yogur natural, granola casera y frutillas", 3800, "parfait"],
    ["Tiramisú", "Receta clásica con mascarpone y café", 5200, "tiramisu", false],
  ]],
  ["Desayunos y brunch", [
    ["Pancakes", "Con arándanos, banana y miel", 6800, "pancakes"],
    ["Tostadas francesas", "Pan brioche, frutas frescas y maple", 7200, "tostadas-francesas"],
    ["Bowl verde", "Palta, garbanzos, calabaza asada, hojas verdes y semillas", 7900, "bowl"],
  ]],
  ["Almuerzo", [
    ["Burger Lunares", "Doble carne, cheddar, panceta y salsa de la casa. Con papas", 9800, "burger"],
  ]],
  ["Batidos", [
    ["Milkshake de chocolate", "Helado de chocolate, crema y cookies", 5600, "milkshake"],
  ]],
];

await db.user.deleteMany({ where: { email: "demo@menuya.app" } });
await db.user.create({
  data: {
    email: "demo@menuya.app",
    passwordHash: await bcrypt.hash("demo1234", 10),
    restaurant: {
      create: {
        name: "Café Lunares",
        slug: "cafe-lunares",
        description: "Café de especialidad y pastelería casera",
        address: "Av. Corrientes 1234, CABA",
        whatsapp: "5491112345678",
        instagram: "cafelunares",
        coverUrl: "/demo/portada.jpg",
        categories: {
          create: menu.map(([name, items], position) => ({
            name,
            position,
            items: {
              create: items.map(([itemName, description, price, img, available = true], i) => ({
                name: itemName,
                description,
                price,
                imageUrl: `/demo/${img}.jpg`,
                available,
                position: i,
              })),
            },
          })),
        },
      },
    },
  },
});
console.log("Demo lista: demo@menuya.app / demo1234 → /m/cafe-lunares");
await db.$disconnect();
