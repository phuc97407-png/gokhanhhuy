import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { CreateProductInput } from "@/lib/validators/product";
import type {
  CreateVariantInput,
  UpdateVariantInput,
} from "@/lib/validators/variant";

export async function listProducts() {
  return prisma.product.findMany({
    include: {
      category: true,
      variants: true,
      images: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createProduct(input: CreateProductInput) {
  return prisma.product.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description,
      categoryId: input.categoryId,
      weight: input.weight,
      length: input.length,
      width: input.width,
      height: input.height,
      images: input.imageUrls?.length
        ? {
            create: input.imageUrls.map((url) => ({ url })),
          }
        : undefined,
    },
  });
}

export async function listVariantsForAdmin() {
  return listVariantsForAdminWithQuery({
    page: 1,
    pageSize: 20,
  });
}

export async function listVariantsForAdminWithQuery(input: {
  page: number;
  pageSize: number;
  q?: string;
  productId?: string;
  all?: boolean;
}) {
  const where: Prisma.ProductVariantWhereInput = {};

  if (input.productId) {
    where.productId = input.productId;
  }

  if (input.q) {
    where.OR = [
      {
        sku: {
          contains: input.q,
          mode: "insensitive",
        },
      },
      {
        material: {
          contains: input.q,
          mode: "insensitive",
        },
      },
      {
        color: {
          contains: input.q,
          mode: "insensitive",
        },
      },
      {
        product: {
          name: {
            contains: input.q,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  const include = {
    product: {
      select: {
        id: true,
        name: true,
      },
    },
  } satisfies Prisma.ProductVariantInclude;

  const total = await prisma.productVariant.count({ where });

  if (input.all) {
    const items = await prisma.productVariant.findMany({
      where,
      include,
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      items,
      meta: {
        total,
        page: 1,
        pageSize: items.length || input.pageSize,
        totalPages: 1,
      },
    };
  }

  const skip = (input.page - 1) * input.pageSize;
  const items = await prisma.productVariant.findMany({
    where,
    include,
    orderBy: {
      createdAt: "desc",
    },
    skip,
    take: input.pageSize,
  });

  const totalPages = Math.max(1, Math.ceil(total / input.pageSize));

  return {
    items,
    meta: {
      total,
      page: input.page,
      pageSize: input.pageSize,
      totalPages,
    },
  };
}

export async function createVariant(input: CreateVariantInput) {
  return prisma.$transaction(async (tx) => {
    const variant = await tx.productVariant.create({
      data: {
        productId: input.productId,
        color: input.color,
        material: input.material,
        price: new Prisma.Decimal(input.price),
        stock: input.stock,
        sku: input.sku,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (input.stock > 0) {
      await tx.inventoryLog.create({
        data: {
          variantId: variant.id,
          quantity: input.stock,
          type: "IMPORT",
          note: "Khởi tạo tồn kho ban đầu",
        },
      });
    }

    return variant;
  });
}

export async function updateVariant(
  variantId: string,
  input: UpdateVariantInput,
) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.productVariant.findUnique({
      where: { id: variantId },
    });

    if (!current) {
      throw new Error("Không tìm thấy biến thể");
    }

    const nextStock = input.stock ?? current.stock;
    const stockDiff = nextStock - current.stock;

    const updated = await tx.productVariant.update({
      where: { id: variantId },
      data: {
        color: input.color,
        material: input.material,
        sku: input.sku,
        price:
          input.price !== undefined
            ? new Prisma.Decimal(input.price)
            : undefined,
        stock: input.stock,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (stockDiff !== 0) {
      await tx.inventoryLog.create({
        data: {
          variantId,
          quantity: Math.abs(stockDiff),
          type: stockDiff > 0 ? "IMPORT" : "EXPORT",
          note: "Điều chỉnh tồn kho từ trang quản trị biến thể",
        },
      });
    }

    return updated;
  });
}

export async function deleteVariant(variantId: string) {
  const relatedOrderItem = await prisma.orderItem.findFirst({
    where: { variantId },
    select: { id: true },
  });

  if (relatedOrderItem) {
    throw new Error("Biến thể đã phát sinh đơn hàng, không thể xóa");
  }

  return prisma.$transaction(async (tx) => {
    await tx.inventoryLog.deleteMany({
      where: { variantId },
    });

    return tx.productVariant.delete({
      where: { id: variantId },
    });
  });
}

export async function listVariantsByIds(variantIds: string[]) {
  return prisma.productVariant.findMany({
    where: {
      id: { in: variantIds },
    },
    include: {
      product: true,
    },
  });
}
