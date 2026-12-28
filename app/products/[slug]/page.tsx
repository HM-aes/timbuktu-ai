import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductPage from "@/components/products/product-page";
import TankSlimPage from "@/components/products/tankslim-page";
import { PRODUCTS, type ProductSlug } from "@/lib/products";

type Params = Promise<{ slug: string }>;

/** Every product page is generated at build time; unknown slugs 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

function find(slug: string) {
  return PRODUCTS.find((p) => p.slug === (slug as ProductSlug));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = find((await params).slug);
  if (!product) return {};
  return { title: product.metadata.title, description: product.metadata.description };
}

export default async function ProductRoute({ params }: { params: Params }) {
  const product = find((await params).slug);
  if (!product) notFound();
  // TankSlim is still in development and has its own page shape.
  return product.slug === "tankslim" ? <TankSlimPage product={product} /> : <ProductPage product={product} />;
}
