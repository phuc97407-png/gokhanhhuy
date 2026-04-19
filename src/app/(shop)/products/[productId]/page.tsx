import { ProductDetailClient } from "@/components/shop/product-detail-client";

interface ProductDetailPageProps {
  params: Promise<{ productId: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { productId } = await params;

  return <ProductDetailClient productId={productId} />;
}
