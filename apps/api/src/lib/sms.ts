// Encapsule l'envoi de SMS pour rester remplaçable (Africa's Talking ou
// Termii, §3 — le choix final se fait à l'implémentation réelle). Tant que
// SMS_API_KEY n'est pas configuré, le code est simplement loggé côté
// serveur — indispensable pour développer/tester sans compte SMS payant.
export async function sendOtpSms(phone: string, code: string): Promise<void> {
  if (!process.env.SMS_API_KEY) {
    console.log(`[dev] Code OTP pour ${phone} : ${code}`)
    return
  }

  throw new Error('Envoi SMS réel non configuré — fournisseur (Africa\'s Talking / Termii) à brancher ici.')
}
