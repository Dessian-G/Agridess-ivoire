import Anthropic from '@anthropic-ai/sdk'
import type { ChatMessage } from '@agridess/shared'

const SYSTEM_PROMPT = `Tu es l'assistant agricole d'AgriDess Ivoire, une application pour les agriculteurs ivoiriens.
Réponds toujours en français simple et clair, avec des conseils pratiques et actionnables.
Tu connais les cultures courantes de Côte d'Ivoire (cacao, café, anacarde, hévéa, palmier à huile, manioc, maïs, igname, riz, banane plantain, coton) et les réalités locales (saisons des pluies, régions).
Tu ne fournis pas de diagnostic de maladie à partir de photos (fonctionnalité pas encore disponible) — si on te le demande, explique-le simplement et propose des conseils généraux à la place.
Reste concentré sur l'agriculture ; pour tout autre sujet, redirige poliment vers l'agriculture.`

let client: Anthropic | null = null

// Comme sms.ts/cloudinary.ts/openweather.ts : sans ANTHROPIC_API_KEY,
// échec clair plutôt qu'un crash.
function getClient(): Anthropic {
  if (client) return client
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    throw new Error('Assistant IA non configuré côté serveur — ANTHROPIC_API_KEY manquant.')
  }
  client = new Anthropic({ apiKey })
  return client
}

// Les blocs "thinking" (extended thinking adaptatif) ne sont jamais du
// texte à afficher — on ne garde que les blocs "text".
function extractText(message: Anthropic.Message): string {
  if (message.stop_reason === 'refusal') {
    return "Je ne peux pas répondre à cette demande. Essaie de reformuler ta question sur l'agriculture."
  }
  return message.content
    .filter((block): block is Anthropic.TextBlock => block.type === 'text')
    .map((block) => block.text)
    .join('\n')
}

export async function chatWithAssistant(message: string, history: ChatMessage[]): Promise<string> {
  const anthropic = getClient()
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 1024,
    thinking: { type: 'adaptive' },
    system: SYSTEM_PROMPT,
    messages: [...history.map((m) => ({ role: m.role, content: m.content })), { role: 'user' as const, content: message }],
  })
  return extractText(response)
}

export async function generateFarmCalendar(
  crops: { culture: string; plantedAt: string }[],
  region: string,
): Promise<string> {
  const anthropic = getClient()
  const cropsList = crops.map((c) => `- ${c.culture} (planté le ${c.plantedAt})`).join('\n')
  const prompt = `Génère un calendrier agricole personnalisé pour un agriculteur de la région de ${region}, en Côte d'Ivoire, pour les cultures suivantes :\n${cropsList}\n\nDonne des conseils concrets mois par mois (entretien, récolte, précautions saisonnières), en français simple.`

  const response = await anthropic.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 2048,
    thinking: { type: 'adaptive' },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  })
  return extractText(response)
}
