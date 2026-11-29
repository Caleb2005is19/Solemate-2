import { Product } from '../types';

/**
 * Returns products sorted so that any IDs in `featuredProductIds` appear first
 * in exact configured order, followed by the remaining catalog products in their
 * original order.
 */
export function getOrderedFeaturedProducts(
  products: Product[],
  featuredProductIds?: string[]
): Product[] {
  if (!featuredProductIds || featuredProductIds.length === 0) {
    return products;
  }

  const byId = new Map<string, Product>();
  for (const product of products) {
    byId.set(product.id, product);
  }

  const ordered: Product[] = [];
  const seen = new Set<string>();

  for (const id of featuredProductIds) {
    if (seen.has(id)) continue;
    const match = byId.get(id);
    if (match) {
      ordered.push(match);
      seen.add(id);
    }
  }

  for (const product of products) {
    if (!seen.has(product.id)) {
      ordered.push(product);
    }
  }

  return ordered;
}

/**
 * Filters out stale/deleted IDs from a configured featured ID list.
 */
export function sanitizeFeaturedIds(
  products: Product[],
  featuredProductIds?: string[]
): string[] {
  if (!featuredProductIds || featuredProductIds.length === 0) return [];
  const validIds = new Set(products.map(p => p.id));
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const id of featuredProductIds) {
    if (validIds.has(id) && !seen.has(id)) {
      cleaned.push(id);
      seen.add(id);
    }
  }
  return cleaned;
}

export function pinProductFirst(currentIds: string[], productId: string): string[] {
  return [productId, ...currentIds.filter(id => id !== productId)];
}

export function appendFeaturedProduct(currentIds: string[], productId: string): string[] {
  if (currentIds.includes(productId)) return currentIds;
  return [...currentIds, productId];
}

export function removeFeaturedProduct(currentIds: string[], productId: string): string[] {
  return currentIds.filter(id => id !== productId);
}

export function moveFeaturedProduct(
  currentIds: string[],
  productId: string,
  direction: 'up' | 'down'
): string[] {
  const index = currentIds.indexOf(productId);
  if (index === -1) return currentIds;
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= currentIds.length) return currentIds;

  const next = [...currentIds];
  [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
  return next;
}
