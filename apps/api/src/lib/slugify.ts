// Clé de cache déterministe pour une ville (accents, casse, espaces ne
// doivent pas produire des entrées WeatherCache distinctes).
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
