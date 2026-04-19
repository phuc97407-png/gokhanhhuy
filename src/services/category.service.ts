import { prisma } from "@/lib/prisma";
import type { CategoryAxis } from "@prisma/client";

export interface CategoryListQuery {
  axis?: CategoryAxis;
  parentId?: string | null;
}

export interface CategoryTreeNode {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  axis: CategoryAxis;
  parentId: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  children: CategoryTreeNode[];
}

export async function listCategories(input?: CategoryListQuery) {
  return prisma.category.findMany({
    where: {
      axis: input?.axis,
      parentId:
        input?.parentId === undefined ? undefined : (input.parentId ?? null),
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      parent: {
        select: {
          id: true,
          name: true,
          slug: true,
          axis: true,
        },
      },
    },
  });
}

export async function listCategoryTree(axis?: CategoryAxis) {
  const categories = await prisma.category.findMany({
    where: {
      axis,
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const nodeMap = new Map<string, CategoryTreeNode>();

  for (const category of categories) {
    nodeMap.set(category.id, {
      ...category,
      children: [],
    });
  }

  const roots: CategoryTreeNode[] = [];

  for (const category of categories) {
    const node = nodeMap.get(category.id);
    if (!node) {
      continue;
    }

    if (!category.parentId) {
      roots.push(node);
      continue;
    }

    const parentNode = nodeMap.get(category.parentId);
    if (!parentNode) {
      roots.push(node);
      continue;
    }

    parentNode.children.push(node);
  }

  return roots;
}

export async function createCategory(input: {
  name: string;
  slug: string;
  description?: string;
  axis: CategoryAxis;
  parentId?: string;
  sortOrder?: number;
}) {
  if (input.parentId) {
    const parent = await prisma.category.findUnique({
      where: {
        id: input.parentId,
      },
      select: {
        id: true,
        axis: true,
      },
    });

    if (!parent) {
      throw new Error("Không tìm thấy danh mục cha");
    }

    if (parent.axis !== input.axis) {
      throw new Error("Danh mục cha phải cùng trục phân loại");
    }
  }

  return prisma.category.create({
    data: {
      name: input.name,
      slug: input.slug,
      description: input.description,
      axis: input.axis,
      parentId: input.parentId,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}
