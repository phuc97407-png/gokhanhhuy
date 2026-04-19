import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [products, categories, variants, orders, consultations, images] =
    await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.productVariant.count(),
      prisma.order.count(),
      prisma.consultation.count(),
      prisma.image.count(),
    ]);

  console.log("📊 Neon Database Status:");
  console.log("========================");
  console.log(`Categories:    ${categories}`);
  console.log(`Products:      ${products}`);
  console.log(`Variants:      ${variants}`);
  console.log(`Images:        ${images}`);
  console.log(`Orders:        ${orders}`);
  console.log(`Consultations: ${consultations}`);

  if (products > 0) {
    const sampleProducts = await prisma.product.findMany({
      take: 3,
      include: { category: true, variants: true, images: true },
    });
    console.log("\n🔍 Sample Products:");
    sampleProducts.forEach((p) => {
      console.log(
        `  - ${p.name} | ${p.variants.length} variants | ${p.images.length} images | cat: ${p.category.name}`
      );
    });
  } else {
    console.log("\n⚠️ Database TRỐNG! Chưa có data.");
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
