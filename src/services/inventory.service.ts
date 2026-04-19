import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { InventoryCsvColumn } from "@/lib/validators/inventory";

type InventoryFilterInput = {
  q?: string;
  type?: "IMPORT" | "EXPORT";
  productId?: string;
  from?: string;
  to?: string;
};

function buildInventoryWhere(input?: InventoryFilterInput) {
  const where: Prisma.InventoryLogWhereInput = {};

  if (input?.type) {
    where.type = input.type;
  }

  if (input?.q) {
    where.OR = [
      {
        note: {
          contains: input.q,
          mode: "insensitive",
        },
      },
      {
        variant: {
          is: {
            sku: {
              contains: input.q,
              mode: "insensitive",
            },
          },
        },
      },
      {
        variant: {
          is: {
            material: {
              contains: input.q,
              mode: "insensitive",
            },
          },
        },
      },
      {
        variant: {
          is: {
            color: {
              contains: input.q,
              mode: "insensitive",
            },
          },
        },
      },
      {
        variant: {
          is: {
            product: {
              name: {
                contains: input.q,
                mode: "insensitive",
              },
            },
          },
        },
      },
    ];
  }

  if (input?.productId) {
    const existingAnd = Array.isArray(where.AND)
      ? where.AND
      : where.AND
        ? [where.AND]
        : [];

    where.AND = [
      ...existingAnd,
      {
        variant: {
          is: {
            productId: input.productId,
          },
        },
      },
    ];
  }

  if (input?.from || input?.to) {
    const createdAt: Prisma.DateTimeFilter = {};

    if (input.from) {
      createdAt.gte = new Date(`${input.from}T00:00:00.000Z`);
    }

    if (input.to) {
      createdAt.lte = new Date(`${input.to}T23:59:59.999Z`);
    }

    where.createdAt = createdAt;
  }

  return where;
}

export async function importInventory(input: {
  variantId: string;
  quantity: number;
  note?: string;
}) {
  return prisma.$transaction(async (tx) => {
    await tx.productVariant.update({
      where: { id: input.variantId },
      data: {
        stock: {
          increment: input.quantity,
        },
      },
    });

    return tx.inventoryLog.create({
      data: {
        variantId: input.variantId,
        quantity: input.quantity,
        type: "IMPORT",
        note: input.note,
      },
    });
  });
}

export async function listInventoryLogs(input?: {
  page?: number;
  pageSize?: number;
  limit?: number;
  q?: string;
  type?: "IMPORT" | "EXPORT";
  productId?: string;
  from?: string;
  to?: string;
}) {
  const where = buildInventoryWhere(input);

  const pageSize = input?.pageSize ?? input?.limit ?? 50;
  const page = input?.page ?? 1;
  const skip = (page - 1) * pageSize;

  const total = await prisma.inventoryLog.count({ where });

  const items = await prisma.inventoryLog.findMany({
    where,
    include: {
      variant: {
        select: {
          id: true,
          sku: true,
          material: true,
          color: true,
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    skip,
    take: pageSize,
  });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return {
    items,
    meta: {
      total,
      page,
      pageSize,
      totalPages,
    },
  };
}

export async function listInventoryLogsForExport(input?: {
  q?: string;
  type?: "IMPORT" | "EXPORT";
  productId?: string;
  from?: string;
  to?: string;
  columns?: InventoryCsvColumn[];
}) {
  const where = buildInventoryWhere(input);

  const items = await prisma.inventoryLog.findMany({
    where,
    include: {
      variant: {
        select: {
          id: true,
          sku: true,
          material: true,
          color: true,
          product: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return items;
}
