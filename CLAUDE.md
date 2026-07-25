# CLAUDE.md — AgriDess Ivoire 🌾📱

> Fichier de contexte pour Claude Code. À placer à la racine du projet `agridess-ivoire/`.
> Version **application native** du concept AgriConnect, avec backend **Node.js + MongoDB**.

## 1. Vision du projet

**AgriDess Ivoire** est une application mobile native qui connecte les agriculteurs ivoiriens aux acheteurs et coopératives, avec un assistant agricole IA, la météo locale, les prix des marchés relevés par des agents terrain, et un mode hors ligne complet.

Positionnement : *« Le Shopify + Uber + assistant IA de l'agriculture ivoirienne »*, adapté aux réalités locales (connexion instable, smartphones Android d'entrée de gamme, paiement mobile money).

**Marché : toute la Côte d'Ivoire** — Abidjan et l'intérieur du pays (Bouaké, Daloa, Korhogo, San-Pédro, Yamoussoukro…).

**Produit indépendant** : AgriDess Ivoire est un produit distinct de la PWA AgriConnect Afrique — marque, code et API séparés. Ne rien partager entre les deux projets.

## 2. Utilisateurs et rôles

| Rôle | Description | Accès |
|------|-------------|-------|
| `farmer` | Agriculteur : gère ses parcelles, publie ses récoltes | App mobile |
| `buyer` | Acheteur : recherche produits, passe commandes | App mobile |
| `coop` | Coopérative : regroupe des agriculteurs, achats groupés | App mobile (Phase 2) |
| `agent` | Agent terrain : relève les prix des marchés dans sa zone | App mobile (module Prix) |
| `admin` | Administrateur : validation vendeurs, agents, prix, contenus | Dashboard web admin |

## 3. Stack technique (SANS AWS, SANS Firebase)

### Application mobile (native)
- **React Native + Expo (TypeScript)** — **Android d'abord (MVP), iOS en Phase 2**
  - Android : Play Store (AAB) **et** APK direct partageable par lien WhatsApp
  - iOS (Phase 2) : TestFlight puis App Store (compte Apple Developer requis, 99 $/an — pas d'installation directe hors store sur iOS)
- **Expo Router** pour la navigation
- **NativeWind** (Tailwind pour React Native) pour l'interface
- **expo-sqlite** : base locale pour le mode hors ligne
- **expo-secure-store** : stockage sécurisé du token JWT
- **expo-location** : géolocalisation (parcelles, relevés de prix)
- **expo-image-picker + compression** : photos des cultures et produits
- **react-native-maps** : cartes (SDK mobile gratuit) ou MapLibre + OpenStreetMap
- **Expo Notifications (FCM)** : notifications push

### Backend API : Node.js + MongoDB
- **Node.js + Express (TypeScript)** — API REST `/api/v1`
- **MongoDB Atlas** (cluster gratuit M0 pour démarrer) + **Mongoose**
- **JWT** (access + refresh tokens) pour l'authentification
- **OTP SMS** : Africa's Talking ou Termii (couverture et tarifs adaptés à la Côte d'Ivoire)
- **Zod** : validation des entrées
- **Multer → Cloudinary** : upload et hébergement des photos/PDF
- **node-cron** : rafraîchissement météo, agrégation des prix, purge
- Hébergement : **Render** ou **Railway** (backend), **MongoDB Atlas** (données)

### Services externes
- **Météo** : OpenWeather API (appelée côté serveur, cache MongoDB 6h)
- **IA** : API Claude (Anthropic) appelée **uniquement côté serveur**
  - Assistant agricole conversationnel (texte)
  - Diagnostic maladie par photo (vision) — Phase 2
- **Paiement mobile (Phase 2)** : agrégateur **CinetPay** ou **PayDunya** (Orange Money, MTN MoMo, Wave, Moov)
- **WhatsApp** : CallMeBot (MVP) puis API WhatsApp Business
- **Vidéos de formation** : Cloudinary (streaming adaptatif)

### Dashboard admin (web)
- **React + Vite + TypeScript + Tailwind**, consommant la même API
- Hébergé sur Vercel

**Interdit : aucun service AWS, aucun service Firebase (sauf FCM via Expo pour le push, standard Android).**

## 4. Architecture générale

```
        App mobile (React Native/Expo)        Dashboard admin (React web)
                    |                                   |
             SQLite locale                              |
        (cache + file d'attente                         |
           de synchronisation)                          |
                    |                                   |
                    ----------- API REST ----------------
                                  |
                        Node.js + Express (JWT)
                                  |
          -----------------------------------------------
          |                |                            |
     MongoDB Atlas     Cloudinary               Services externes
     (données)         (photos/PDF/vidéos)      Claude API / OpenWeather
                                                CinetPay / SMS OTP / CallMeBot
```

## 5. Modules de l'application

### A. Tableau de bord agriculteur
- Météo du jour (cache 6h hors ligne)
- Prix des marchés de sa région (dernière synchro visible)
- Conseil agricole du jour (IA, pré-généré côté serveur et mis en cache)
- État des cultures (résumé des parcelles)
- Notifications (commandes, messages, validation)

### B. Gestion des exploitations
- CRUD parcelles : nom, surface (ha), localisation GPS, région
- Cultures par parcelle : type, date de plantation, statut (semis / croissance / récolte)
- Photos (compression locale, file d'attente d'upload hors ligne)

### C. Assistant agricole IA
- Chat conversationnel (API serveur → Claude, français simple)
- Calendrier agricole personnalisé selon cultures, région et saison
- Diagnostic maladie par photo — Phase 2
- ⚠️ Connexion requise — message clair hors ligne

### D. Marché agricole
- Publier une récolte : produit, quantité, prix, photos, disponibilité
- Recherche par produit / région
- Négociation par messagerie interne
- Commandes : `pending → accepted → paid → delivered`
- MVP : mise en relation, paiement hors app ; paiement in-app en Phase 2

### E. Saisie des prix — agents terrain
- Formulaire rapide : marché, produit, prix, unité, photo facultative
- **100% hors ligne** : enregistrement SQLite + synchronisation automatique au retour du réseau — indispensable dans l'intérieur du pays
- Géolocalisation automatique du relevé
- Validation admin avant publication (`draft → published`)
- Historique des relevés (base de rémunération éventuelle des agents)

### F. Formation agricole
- Articles et guides (téléchargés et lisibles hors ligne)
- PDF téléchargeables (stockage local)
- Vidéos Cloudinary (connexion requise, poids indiqué)

### G. Dashboard admin (web)
- Validation des vendeurs et agents terrain (KYC léger)
- Validation/correction des relevés de prix
- Gestion des contenus formation
- Statistiques par région : agriculteurs actifs, ventes, relevés

## 6. Modèles de données (Mongoose)

```ts
// User
{ _id, fullName, phone (unique, +225 validé), passwordHash?, 
  role: 'farmer'|'buyer'|'coop'|'agent'|'admin',
  region, city, verified: boolean, pushToken?, createdAt }

// Farm
{ _id, userId, name, surfaceHa, location: { type:'Point', coordinates:[lng,lat] }, region }

// Crop
{ _id, farmId, userId, culture, plantedAt, 
  status: 'semis'|'croissance'|'recolte'|'termine' }

// Product
{ _id, farmerId, cropId?, title, quantity, unit: 'kg'|'tonne'|'sac',
  priceFcfa: number, currency: 'XOF', region,
  available: boolean, photos: string[], createdAt }

// Order
{ _id, buyerId, farmerId, productId, quantity, amountFcfa,
  status: 'pending'|'accepted'|'paid'|'delivered'|'cancelled', createdAt }

// MarketPrice
{ _id, agentId, region, market, product, priceFcfa, unit,
  photoUrl?, location?, status: 'draft'|'published', recordedAt,
  clientId: string }   // identifiant généré côté mobile → synchro idempotente

// Conversation / Message
{ _id, participants: [userId], productId? } / { _id, convId, senderId, text, sentAt }

// WeatherCache
{ _id, city, region, temperature, rainMm, forecast, fetchedAt }

// Content (formations)
{ _id, title, body (markdown), pdfUrl?, videoUrl?, updatedAt }
```

**Index à créer** : `User.phone` (unique), `Product (region, available, createdAt)`, `MarketPrice (region, product, recordedAt)`, `MarketPrice.clientId` (unique), index géospatial `2dsphere` sur `Farm.location`.

## 7. API REST — routes principales

```
POST /api/v1/auth/otp/request     { phone }          → envoi SMS OTP
POST /api/v1/auth/otp/verify      { phone, code }    → JWT access + refresh
POST /api/v1/auth/refresh

GET|POST|PATCH|DELETE /api/v1/farms, /crops
GET|POST|PATCH /api/v1/products        (filtres: region, product, available)
GET|POST|PATCH /api/v1/orders
GET  /api/v1/prices                    (published, par région)
POST /api/v1/prices/sync               (lot de relevés hors ligne, idempotent via clientId)
GET  /api/v1/weather?city=
POST /api/v1/assistant/chat            (proxy Claude, historique inclus)
GET  /api/v1/content
POST /api/v1/uploads                   (→ Cloudinary, retourne l'URL)

Admin (rôle admin) : /api/v1/admin/users, /admin/prices, /admin/content, /admin/stats
```

Middleware : `auth(jwt)` → `requireRole('agent'|'admin'...)` → validation Zod → contrôleur.

## 8. Stratégie hors ligne (cœur du projet)

MongoDB n'a pas de synchronisation offline native : elle est **implémentée côté app**.

| Donnée | Stratégie | Stockage local |
|--------|-----------|----------------|
| Prix des marchés, produits, fermes | Cache lecture : dernière réponse API stockée | SQLite |
| Météo | Cache 6h, network-first | SQLite |
| Formations (articles/PDF) | Téléchargement explicite | SQLite + fichiers |
| Relevés de prix agents | **File d'attente d'écriture** : insert SQLite (`pending`) → `POST /prices/sync` au retour réseau → marqué `synced` | SQLite |
| Photos | Compression + file d'upload | Fichiers locaux → Cloudinary |
| Assistant IA | ❌ En ligne uniquement | — |

Règles :
- Chaque écriture hors ligne porte un `clientId` (UUID généré sur le mobile) → le serveur ignore les doublons (synchro **idempotente**, sûre même si la requête est rejouée)
- Détection réseau via `@react-native-community/netinfo` ; synchro déclenchée au retour de connexion et à l'ouverture de l'app
- Toujours afficher un **indicateur de connexion** et la **date de dernière synchro**

## 9. Conventions de code

- Monorepo : `apps/mobile` (Expo), `apps/api` (Express), `apps/admin` (React web), `packages/shared` (types TypeScript partagés)
- TypeScript strict partout, pas de `any`
- Nommage : `PascalCase` composants, `camelCase` fonctions, `kebab-case` fichiers
- Textes UI en **français** (i18n locale plus tard : dioula, baoulé…)
- Montants en **FCFA entiers**, formatés `1 500 000 FCFA`
- Dates `dd/MM/yyyy`, timezone `Africa/Abidjan`
- Régions ivoiriennes centralisées dans `packages/shared/regions.ts` — jamais codées en dur
- Config marque dans `packages/shared/brand.ts` (modèle white-label du portfolio)
- `.env` jamais commité : `MONGODB_URI`, `JWT_SECRET`, `ANTHROPIC_API_KEY`, `OPENWEATHER_KEY`, `CLOUDINARY_*`, `SMS_API_KEY` — **toutes côté serveur uniquement**

## 10. MVP (Phase 1) — périmètre strict

✅ Inscription/connexion par téléphone + OTP SMS (JWT)
✅ Profil exploitation (fermes + cultures)
✅ Publication de produits agricoles (photos incluses)
✅ Module agents terrain : saisie des prix hors ligne + synchro idempotente + validation admin
✅ Consultation des prix par région (hors ligne)
✅ Météo locale (OpenWeather côté serveur, cache)
✅ Conseils agricoles IA (chat Claude via API serveur)
✅ Notifications push (Expo/FCM) + WhatsApp basique (CallMeBot)
✅ Dashboard admin web minimal
✅ Builds Android via EAS : APK direct (lien WhatsApp) + AAB Play Store

❌ Hors MVP : iOS (Phase 2), paiement in-app, diagnostic photo, module coopératives, vidéos, crédit/assurance/blockchain

### Phase 2
- Paiement mobile (CinetPay/PayDunya)
- Marketplace complète (commandes + messagerie temps réel — Socket.io)
- Diagnostic maladie par photo (Claude vision)
- **Version iOS** (TestFlight → App Store)
- Rôle coopérative (achats groupés)

### Phase 3
- Crédit agricole, assurance récolte
- Extension zone UEMOA
- Traçabilité (historique MongoDB horodaté ; blockchain à réévaluer)

## 11. Commandes du projet

```bash
# Mobile
cd apps/mobile && npx expo start          # développement (Expo Go / dev build)
eas build --platform android --profile preview    # APK direct (partage WhatsApp)
eas build --platform android --profile production # AAB Play Store
eas build --platform ios --profile production     # build iOS (Phase 2)
eas submit --platform android                     # envoi Play Store
eas submit --platform ios                         # envoi TestFlight / App Store (Phase 2)

# API
cd apps/api && npm run dev                # nodemon + ts-node
npm run build && npm start                # production
npm run seed                              # régions, produits types, admin initial

# Admin web
cd apps/admin && npm run dev
```

## 12. Priorités quand tu travailles sur ce projet

1. **Hors ligne d'abord** : la file d'attente SQLite + synchro idempotente est la fonctionnalité la plus critique — la construire et la tester en premier
2. **Couverture nationale** : penser aux régions rurales autant qu'à Abidjan
3. **Léger** : app < 40 Mo, images compressées avant upload, requêtes paginées
4. **Simple** : UI en français clair, gros boutons, peu de texte
5. **Sécurisé** : JWT vérifié sur chaque route, rôles contrôlés côté serveur, clés API jamais dans l'app mobile, validation Zod systématique
6. **Zéro AWS, zéro Firebase** : MongoDB Atlas / Render / Cloudinary / Vercel uniquement
