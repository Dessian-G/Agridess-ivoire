// REST brut plutôt que expo-server-sdk : un seul appel HTTP simple, pas
// besoin d'une dépendance dédiée pour ça (§3 : "Expo Notifications (FCM)").
export async function sendPushNotification(pushToken: string, title: string, body: string): Promise<void> {
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      host: 'exp.host',
      accept: 'application/json',
      'content-type': 'application/json',
    },
    body: JSON.stringify({ to: pushToken, title, body }),
  })

  if (!res.ok) {
    throw new Error(`Push Expo a répondu ${res.status}`)
  }
}
