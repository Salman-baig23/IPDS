import { Metadata } from 'next';
import ProductDetailContent from '@/components/ProductDetailContent';

interface Props {
  params: Promise<{ id: string }>;
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/product/${resolvedParams.id}`);
        const data = await res.json();
        const product = data.product;

        if (!product) return { title: "Product Not Found" };

        return {
            title: `${product.title} - Best Price Reviews`,
            description: `Check reviews and buy ${product.title} from ${product.source}.`,
            openGraph: { images: [product.image] }
        };
    } catch (e) { return { title: "Product Detail" }; }
}

export default async function ProductPage({ params }: Props) {
    const resolvedParams = await params;
    return <ProductDetailContent productId={resolvedParams.id} />;
}