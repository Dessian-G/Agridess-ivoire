// Montants en FCFA entiers, formatés "1 500 000 FCFA" (§9).
export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString('fr-FR')} FCFA`
}
