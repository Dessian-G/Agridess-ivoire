// L'apikey CallMeBot ne peut être obtenue qu'en écrivant soi-même au bot
// WhatsApp (§3) — impossible à automatiser côté serveur, c'est pourquoi
// c'est l'utilisateur qui la fournit lui-même (voir schemas/user.ts).
export async function sendWhatsAppMessage(phone: string, apiKey: string, text: string): Promise<void> {
  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apiKey)}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`CallMeBot a répondu ${res.status}`)
  }
}
