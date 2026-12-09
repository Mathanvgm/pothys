'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { TryWithAi } from '@/components/ai/TryWithAi';
import { getAllProducts, getDetailedProduct } from '@/data/catalog';

export function TryWithAiClient() {
  const searchParams = useSearchParams();
  const productId = searchParams.get('productId') || undefined;
  const image = searchParams.get('image') || '0';

  const product =
    (productId ? getDetailedProduct(productId) : undefined) ||
    (() => {
      const first = getAllProducts()[0];
      return first ? getDetailedProduct(first.id) : undefined;
    })();

  const parsedIdx = Number.parseInt(image, 10);
  const initialImageIndex = Number.isFinite(parsedIdx) && parsedIdx >= 0 ? parsedIdx : 0;

  return (
    <TryWithAi
      productId={product?.id}
      productTitle={product?.title}
      productImages={
        product?.images && product.images.length > 0
          ? product.images
          : product?.image
          ? [product.image]
          : []
      }
      initialImageIndex={initialImageIndex}
    />
  );
}
