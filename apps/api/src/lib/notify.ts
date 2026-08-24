import { User } from '../models/user'
import { sendPushNotification } from './push'
import { sendWhatsAppMessage } from './callmebot'

// Best-effort sur les deux canaux (push + WhatsApp) : une notification qui
// échoue ne doit jamais faire échouer l'opération métier qui l'a
// déclenchée (commande, message, validation — §5.A).
export async function notifyUser(userId: string, title: string, body: string): Promise<void> {
  const user = await User.findById(userId)
  if (!user) return

  const tasks: Promise<void>[] = []
  if (user.pushToken) {
    tasks.push(sendPushNotification(user.pushToken, title, body).catch(() => undefined))
  }
  if (user.whatsappApiKey && user.phone) {
    tasks.push(sendWhatsAppMessage(user.phone, user.whatsappApiKey, `${title}\n${body}`).catch(() => undefined))
  }
  await Promise.all(tasks)
}
