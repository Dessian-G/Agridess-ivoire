import type { NewOrder, Order, OrderStatus } from '@agridess/shared'
import { apiFetch } from '../lib/api'

export async function getMyOrders(accessToken: string): Promise<Order[]> {
  return apiFetch<Order[]>('/orders', { accessToken })
}

export async function createOrder(accessToken: string, input: NewOrder): Promise<Order> {
  return apiFetch<Order>('/orders', { method: 'POST', body: input, accessToken })
}

export async function updateOrderStatus(accessToken: string, orderId: string, status: OrderStatus): Promise<Order> {
  return apiFetch<Order>(`/orders/${orderId}/status`, { method: 'PATCH', body: { status }, accessToken })
}
