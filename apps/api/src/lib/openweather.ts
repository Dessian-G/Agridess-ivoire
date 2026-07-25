type OpenWeatherResponse = {
  main: { temp: number }
  rain?: { '1h'?: number }
  weather: { description: string }[]
}

export type WeatherReading = { temperature: number; rainMm: number; forecast: string }

// Comme sms.ts/cloudinary.ts : sans OPENWEATHER_KEY, échec clair plutôt
// qu'un crash — le contrôleur (routes/weather.ts) décide quoi faire.
export async function fetchCurrentWeather(city: string): Promise<WeatherReading> {
  const apiKey = process.env.OPENWEATHER_KEY
  if (!apiKey) {
    throw new Error('Météo non configurée côté serveur — OPENWEATHER_KEY manquant.')
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&lang=fr&appid=${apiKey}`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`OpenWeather a répondu ${res.status}`)
  }
  const data = (await res.json()) as OpenWeatherResponse

  return {
    temperature: data.main.temp,
    rainMm: data.rain?.['1h'] ?? 0,
    forecast: data.weather[0]?.description ?? '',
  }
}
