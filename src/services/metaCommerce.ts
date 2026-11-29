import { FinishId, ProductBrochureSpec } from '../types/product';

/**
 * Future Meta Commerce / Instagram Shop Graph API Integration Stub
 *
 * Currently inactive (`commerce.mode === 'brochure'`).
 * When ready to connect selling via Instagram / Meta Commerce Manager:
 * 1. Set `VITE_COMMERCE_MODE=instagram_shop` and provide `VITE_META_CATALOG_ID` / storefront URL.
 * 2. Use `toMetaCatalogFeedItem()` to sync Light & Dark SKUs into Meta's Product Catalog API
 *    (`POST https://graph.facebook.com/v21.0/{catalog_id}/items_batch`).
 * 3. Enable Instagram Product Tagging & IG Checkout / WhatsApp-Instagram Direct Order handoff.
 */
export interface MetaCatalogItemPayload {
  retailer_id: string;
  item_group_id: string;
  title: string;
  description: string;
  availability: 'in stock' | 'preorder';
  condition: 'new';
  price: string;
  link: string;
  image_link: string;
  brand: string;
  color: string;
  material: string;
}

export function toMetaCatalogFeedItem(
  product: ProductBrochureSpec,
  finishId: FinishId,
  originUrl: string
): MetaCatalogItemPayload {
  const variant = product.finishes[finishId];
  const heroRender = product.renderedPhotos[0].srcByFinish[finishId];

  return {
    retailer_id: variant.metaRetailerItemId,
    item_group_id: product.id,
    title: `${product.name} — ${variant.name}`,
    description: `${product.subtitle}. ${product.summary}`,
    availability: 'preorder',
    condition: 'new',
    price: `${product.commerce.indicativePriceINR} INR`,
    link: `${originUrl}/?variant=${finishId}`,
    image_link: `${originUrl}${heroRender}`,
    brand: 'Jatayu Furniture',
    color: variant.name,
    material: variant.timberSpecies,
  };
}
