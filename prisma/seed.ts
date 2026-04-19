import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function upsertCategory(input: {
  name: string;
  slug: string;
  description: string;
  axis: "SPACE" | "PRODUCT_TYPE";
  sortOrder: number;
  parentId?: string;
}) {
  return prisma.category.upsert({
    where: {
      slug: input.slug,
    },
    update: {
      name: input.name,
      description: input.description,
      axis: input.axis,
      sortOrder: input.sortOrder,
      parentId: input.parentId,
    },
    create: input,
  });
}

async function upsertProduct(input: {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  imageUrl: string;
}) {
  return prisma.product.upsert({
    where: {
      slug: input.slug,
    },
    update: {
      name: input.name,
      description: input.description,
      categoryId: input.categoryId,
      weight: input.weight,
      length: input.length,
      width: input.width,
      height: input.height,
      images: {
        deleteMany: {},
        create: [
          {
            url: input.imageUrl,
          },
        ],
      },
    },
    create: {
      name: input.name,
      slug: input.slug,
      description: input.description,
      categoryId: input.categoryId,
      weight: input.weight,
      length: input.length,
      width: input.width,
      height: input.height,
      images: {
        create: [
          {
            url: input.imageUrl,
          },
        ],
      },
    },
  });
}

async function upsertVariant(input: {
  productId: string;
  color: string;
  material: string;
  price: number;
  stock: number;
  sku: string;
}) {
  return prisma.productVariant.upsert({
    where: {
      sku: input.sku,
    },
    update: {
      productId: input.productId,
      color: input.color,
      material: input.material,
      price: input.price,
      stock: input.stock,
    },
    create: input,
  });
}

async function main() {
  const spaceLivingRoom = await upsertCategory({
    name: "Phong khach",
    slug: "phong-khach",
    description: "Danh muc khong gian phong khach",
    axis: "SPACE",
    sortOrder: 10,
  });

  const spaceBedroom = await upsertCategory({
    name: "Phong ngu",
    slug: "phong-ngu",
    description: "Danh muc khong gian phong ngu",
    axis: "SPACE",
    sortOrder: 20,
  });

  const categoryTable = await upsertCategory({
    name: "Ban ghe",
    slug: "ban-ghe",
    description: "Danh muc loai san pham ban ghe",
    axis: "PRODUCT_TYPE",
    sortOrder: 10,
  });

  const categoryDining = await upsertCategory({
    name: "Ban an",
    slug: "ban-an",
    description: "Ban an go tu nhien",
    axis: "PRODUCT_TYPE",
    parentId: categoryTable.id,
    sortOrder: 20,
  });

  const categoryCabinet = await upsertCategory({
    name: "Tu ke",
    slug: "tu-ke",
    description: "Tu ke phong khach va phong ngu",
    axis: "PRODUCT_TYPE",
    sortOrder: 30,
  });

  const categoryShoeCabinet = await upsertCategory({
    name: "Tu giay",
    slug: "tu-giay",
    description: "Tu giay va tu do de giay",
    axis: "PRODUCT_TYPE",
    parentId: categoryCabinet.id,
    sortOrder: 40,
  });

  const categoryWoodVase = await upsertCategory({
    name: "Binh go",
    slug: "binh-go",
    description: "Binh go trang tri phong khach va showroom",
    axis: "PRODUCT_TYPE",
    sortOrder: 50,
  });

  const diningTable = await upsertProduct({
    name: "Ban an go soi 6 ghe",
    slug: "ban-an-go-soi-6-ghe",
    description: "Bo ban an phong cach toi gian, ben dep",
    categoryId: categoryDining.id,
    weight: 85,
    length: 180,
    width: 90,
    height: 75,
    imageUrl:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=80",
  });

  const diningChair = await upsertProduct({
    name: "Ghe ban an go soi",
    slug: "ghe-ban-an-go-soi",
    description: "Ghe tua cong cho bo ban an cao cap",
    categoryId: categoryTable.id,
    weight: 12,
    length: 48,
    width: 52,
    height: 95,
    imageUrl:
      "https://images.unsplash.com/photo-1519947486511-46149fa0a254?auto=format&fit=crop&w=1400&q=80",
  });

  const teaTable = await upsertProduct({
    name: "Ban tra go oc cho",
    slug: "ban-tra-go-oc-cho",
    description: "Ban tra mat da ket hop khung go oc cho",
    categoryId: categoryTable.id,
    weight: 42,
    length: 120,
    width: 70,
    height: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1400&q=80",
  });

  const shoeCabinet = await upsertProduct({
    name: "Tu giay go oc cho",
    slug: "tu-giay-go-oc-cho",
    description: "Tu giay tiet kiem dien tich",
    categoryId: categoryShoeCabinet.id,
    weight: 35,
    length: 100,
    width: 35,
    height: 110,
    imageUrl:
      "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1400&q=80",
  });

  const displayCabinet = await upsertProduct({
    name: "Tu trung bay go go do",
    slug: "tu-trung-bay-go-go-do",
    description: "Tu kinh trung bay sang trong cho phong khach",
    categoryId: categoryCabinet.id,
    weight: 75,
    length: 160,
    width: 45,
    height: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=1400&q=80",
  });

  const wineCabinet = await upsertProduct({
    name: "Tu ruou go soi",
    slug: "tu-ruou-go-soi",
    description: "Tu ruou ket hop den led cho phong tiep khach",
    categoryId: categoryCabinet.id,
    weight: 58,
    length: 120,
    width: 40,
    height: 180,
    imageUrl:
      "https://images.unsplash.com/photo-1595514535215-8f580e5d376c?auto=format&fit=crop&w=1400&q=80",
  });

  const tallWoodVase = await upsertProduct({
    name: "Binh go trang tri cao",
    slug: "binh-go-trang-tri-cao",
    description: "Binh go chieu cao 90cm cho khu tiep tan",
    categoryId: categoryWoodVase.id,
    weight: 6,
    length: 28,
    width: 28,
    height: 90,
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1400&q=80",
  });

  const miniWoodVase = await upsertProduct({
    name: "Binh go phong thuy mini",
    slug: "binh-go-phong-thuy-mini",
    description: "Bo binh go de ban lam viec va ban tra",
    categoryId: categoryWoodVase.id,
    weight: 2,
    length: 14,
    width: 14,
    height: 28,
    imageUrl:
      "https://images.unsplash.com/photo-1467043198406-dc953a3defa0?auto=format&fit=crop&w=1400&q=80",
  });

  await upsertVariant({
    productId: diningTable.id,
    color: "Natural",
    material: "Go soi",
    price: 12900000,
    stock: 12,
    sku: "BAN-AN-SOI-NA-01",
  });

  await upsertVariant({
    productId: diningTable.id,
    color: "Walnut",
    material: "Go soi",
    price: 13600000,
    stock: 8,
    sku: "BAN-AN-SOI-WA-02",
  });

  await upsertVariant({
    productId: diningChair.id,
    color: "Natural",
    material: "Go soi",
    price: 2200000,
    stock: 30,
    sku: "GHE-BAN-SOI-NA-01",
  });

  await upsertVariant({
    productId: teaTable.id,
    color: "Walnut",
    material: "Go oc cho",
    price: 7900000,
    stock: 10,
    sku: "BAN-TRA-OCCHO-WA-01",
  });

  await upsertVariant({
    productId: shoeCabinet.id,
    color: "Walnut",
    material: "Go oc cho",
    price: 5400000,
    stock: 24,
    sku: "TU-GIAY-OCCHO-NA-01",
  });

  await upsertVariant({
    productId: displayCabinet.id,
    color: "Canh gian",
    material: "Go go do",
    price: 18200000,
    stock: 6,
    sku: "TU-TRUNG-BAY-GODO-01",
  });

  await upsertVariant({
    productId: wineCabinet.id,
    color: "Natural",
    material: "Go soi",
    price: 11600000,
    stock: 9,
    sku: "TU-RUOU-SOI-01",
  });

  await upsertVariant({
    productId: tallWoodVase.id,
    color: "Nau am",
    material: "Go huong",
    price: 1890000,
    stock: 40,
    sku: "BINH-GO-CAO-01",
  });

  await upsertVariant({
    productId: miniWoodVase.id,
    color: "Canh gian",
    material: "Go cam",
    price: 890000,
    stock: 55,
    sku: "BINH-GO-MINI-01",
  });

  await prisma.appSetting.upsert({
    where: { key: "PRIMARY_COLOR" },
    update: {},
    create: {
      key: "PRIMARY_COLOR",
      value: "#7a5132",
    },
  });

  await prisma.appSetting.upsert({
    where: { key: "HOME_BANNERS" },
    update: {},
    create: {
      key: "HOME_BANNERS",
      value: [],
    },
  });

  await prisma.appSetting.upsert({
    where: { key: "HOME_VIDEO_URL" },
    update: {},
    create: {
      key: "HOME_VIDEO_URL",
      value: "",
    },
  });

  void spaceLivingRoom;
  void spaceBedroom;
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
