import type { NewProduct, Product } from '@agridess/shared'
import { apiFetch } from '../lib/api'
import { fetchWithCache } from '../lib/read-cache'

export async function getAvailableProducts(
  region?: string,
): Promise<{ products: Product[]; fromCache: boolean; fetchedAt: number }> {
  const path = region ? `/products?region=${encodeURIComponent(region)}` : '/products'
  const { value, fromCache, fetchedAt } = await fetchWithCache(`products:${region ?? 'all'}`, () =>
    apiFetch<Product[]>(path),
  )
  return { products: value, fromCache, fetchedAt }
}

export async function getMyProducts(
  accessToken: string,
): Promise<{ products: Product[]; fromCache: boolean; fetchedAt: number }> {
  const { value, fromCache, fetchedAt } = await fetchWithCache('products:mine', () =>
    apiFetch<Product[]>('/products/mine', { accessToken }),
  )
  return { products: value, fromCache, fetchedAt }
}

export async function createProduct(accessToken: string, input: NewProduct): Promise<Product> {
  return apiFetch<Product>('/products', { method: 'POST', body: input, accessToken })
}

export async function setProductAvailability(
  accessToken: string,
  productId: string,
  available: boolean,
): Promise<Product> {
  return apiFetch<Product>(`/products/${productId}`, { method: 'PATCH', body: { available }, accessToken })
}
