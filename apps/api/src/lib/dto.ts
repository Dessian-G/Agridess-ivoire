import type { HydratedDocument } from 'mongoose'
import type { UserDoc } from '../models/user'
import type { FarmDoc } from '../models/farm'
import type { CropDoc } from '../models/crop'
import type { ProductDoc } from '../models/product'
import type { OrderDoc } from '../models/order'
import type { ConversationDoc } from '../models/conversation'
import type { MessageDoc } from '../models/message'
import type { MarketPriceDoc } from '../models/market-price'
import type { WeatherCacheDoc } from '../models/weather-cache'

// Le client attend `id` (pas `_id`) — voir userSchema dans
// @agridess/shared. Les champs de profil pas encore renseignés (avant
// complétion) restent `undefined`, le mobile s'en sert pour savoir s'il
// doit afficher l'écran de complétion.
export function serializeUser(doc: HydratedDocument<UserDoc>) {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    phone: doc.phone,
    email: doc.email,
    role: doc.role,
    region: doc.region,
    city: doc.city,
    verified: doc.verified,
    pushToken: doc.pushToken,
    whatsappApiKey: doc.whatsappApiKey,
    createdAt: doc.createdAt.toISOString(),
  }
}

export function serializeFarm(doc: HydratedDocument<FarmDoc>) {
  return {
    id: doc._id.toString(),
    userId: doc.userId,
    name: doc.name,
    surfaceHa: doc.surfaceHa,
    lng: doc.location.coordinates[0],
    lat: doc.location.coordinates[1],
    region: doc.region,
  }
}

export function serializeCrop(doc: HydratedDocument<CropDoc>) {
  return {
    id: doc._id.toString(),
    farmId: doc.farmId,
    userId: doc.userId,
    culture: doc.culture,
    plantedAt: doc.plantedAt,
    status: doc.status,
    photos: doc.photos,
  }
}

export function serializeProduct(doc: HydratedDocument<ProductDoc>) {
  return {
    id: doc._id.toString(),
    farmerId: doc.farmerId,
    cropId: doc.cropId,
    title: doc.title,
    quantity: doc.quantity,
    unit: doc.unit,
    priceFcfa: doc.priceFcfa,
    currency: doc.currency,
    region: doc.region,
    available: doc.available,
    photos: doc.photos,
    createdAt: doc.createdAt.toISOString(),
  }
}

export function serializeOrder(doc: HydratedDocument<OrderDoc>) {
  return {
    id: doc._id.toString(),
    buyerId: doc.buyerId,
    farmerId: doc.farmerId,
    productId: doc.productId,
    quantity: doc.quantity,
    amountFcfa: doc.amountFcfa,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
  }
}

export function serializeConversation(doc: HydratedDocument<ConversationDoc>) {
  return {
    id: doc._id.toString(),
    buyerId: doc.buyerId,
    farmerId: doc.farmerId,
    productId: doc.productId,
  }
}

export function serializeMessage(doc: HydratedDocument<MessageDoc>) {
  return {
    id: doc._id.toString(),
    conversationId: doc.conversationId,
    senderId: doc.senderId,
    text: doc.text,
    sentAt: doc.sentAt.toISOString(),
  }
}

export function serializeMarketPrice(doc: HydratedDocument<MarketPriceDoc>) {
  return {
    id: doc._id.toString(),
    agentId: doc.agentId,
    region: doc.region,
    market: doc.market,
    product: doc.product,
    priceFcfa: doc.priceFcfa,
    unit: doc.unit,
    photoUrl: doc.photoUrl,
    lat: doc.lat,
    lng: doc.lng,
    status: doc.status,
    recordedAt: doc.recordedAt,
    clientId: doc.clientId,
  }
}

export function serializeWeather(doc: HydratedDocument<WeatherCacheDoc>) {
  return {
    city: doc.city,
    region: doc.region,
    temperature: doc.temperature,
    rainMm: doc.rainMm,
    forecast: doc.forecast,
    fetchedAt: doc.fetchedAt.toISOString(),
  }
}
