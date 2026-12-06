import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const shop = await prisma.shop.upsert({
    where: { slug: "kkgs-karachi" },
    update: {},
    create: {
      slug: "kkgs-karachi",
      name: "Kamran Karyana General Store",
      nameUr: "کامران کریانہ جنرل اسٹور",
      phone: "+923001234567",
      isSample: true,
    },
  });

  const sampleItems = [
    { sku: "RICE-BASMATI-1KG", name: "Super Kernel Basmati Rice", nameUr: "باسمتی چاول", baseUnit: "kg", pricePaisa: 34000, stockThousandths: 50000 },
    { sku: "SUGAR-1KG", name: "Refined White Sugar", nameUr: "چینی", baseUnit: "kg", pricePaisa: 15500, stockThousandths: 80000 },
    { sku: "OIL-DALDA-1L", name: "Cooking Oil Pouch 1L", nameUr: "کوکنگ آئل", baseUnit: "pcs", pricePaisa: 52000, stockThousandths: 36000 },
    { sku: "ATTA-10KG", name: "Chakki Atta 10kg Bag", nameUr: "چکی آٹا", baseUnit: "pcs", pricePaisa: 145000, stockThousandths: 20000 },
  ];

  for (const item of sampleItems) {
    await prisma.item.upsert({
      where: { shopId_sku: { shopId: shop.id, sku: item.sku } },
      update: {},
      create: {
        shopId: shop.id,
        ...item,
        isSample: true,
      },
    });
  }

  console.log(`Seeded sample shop: ${shop.name} (${shop.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
