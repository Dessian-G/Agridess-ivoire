import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native'
import type { Order, OrderStatus } from '@agridess/shared'
import { useAuthStore } from '../../stores/auth'
import { getMyOrders, updateOrderStatus } from '../../repositories/orders'
import { formatFcfa } from '../../lib/format'

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  accepted: 'Acceptée',
  paid: 'Payée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
}

// Vue combinée achats + ventes — le rôle de l'utilisateur dans chaque
// commande détermine les actions disponibles (l'acheteur annule, le vendeur
// fait avancer pending -> accepted -> paid -> delivered, voir routes/orders.ts).
export function MyOrders() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const userId = useAuthStore((s) => s.user?.id)
  const [orders, setOrders] = useState<Order[] | null>(null)

  const load = useCallback(async () => {
    if (!accessToken) return
    setOrders(await getMyOrders(accessToken))
  }, [accessToken])

  useFocusEffect(
    useCallback(() => {
      void load()
    }, [load]),
  )

  async function advance(order: Order, status: OrderStatus) {
    if (!accessToken) return
    const updated = await updateOrderStatus(accessToken, order.id, status)
    setOrders((prev) => (prev ?? []).map((o) => (o.id === order.id ? updated : o)))
  }

  function actionsFor(order: Order): { label: string; status: OrderStatus }[] {
    const isBuyer = order.buyerId === userId
    const isFarmer = order.farmerId === userId
    const actions: { label: string; status: OrderStatus }[] = []
    if (isBuyer && order.status === 'pending') actions.push({ label: 'Annuler', status: 'cancelled' })
    if (isFarmer && order.status === 'pending') actions.push({ label: 'Accepter', status: 'accepted' })
    if (isFarmer && order.status === 'accepted') actions.push({ label: 'Marquer payée', status: 'paid' })
    if (isFarmer && order.status === 'paid') actions.push({ label: 'Marquer livrée', status: 'delivered' })
    return actions
  }

  return (
    <View className="flex-1 px-4 py-4">
      {orders === null ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text className="text-sm text-slate-500">Aucune commande pour le moment.</Text>}
          renderItem={({ item }) => (
            <View className="mb-3 rounded-2xl bg-white p-4 shadow-sm">
              <View className="mb-1 flex-row items-center justify-between">
                <Text className="text-base font-semibold text-slate-900">
                  {item.buyerId === userId ? 'Achat' : 'Vente'}
                </Text>
                <Text className="text-xs text-slate-400">{STATUS_LABELS[item.status]}</Text>
              </View>
              <Text className="mb-2 text-sm text-slate-500">
                {item.quantity} — {formatFcfa(item.amountFcfa)}
              </Text>
              <View className="flex-row gap-2">
                {actionsFor(item).map((action) => (
                  <Pressable
                    key={action.status}
                    onPress={() => void advance(item, action.status)}
                    className="rounded-full bg-primary px-3 py-1.5"
                  >
                    <Text className="text-xs font-medium text-white">{action.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        />
      )}
    </View>
  )
}
