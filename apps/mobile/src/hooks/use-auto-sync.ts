import { useEffect } from 'react'
import { isOnline, subscribeToNetwork } from '../lib/network'
import { drainQueue } from '../lib/write-queue'
import { drainUploadQueue } from '../lib/upload-queue'
import { drainPriceQueue } from '../lib/price-queue'
import { useAuthStore } from '../stores/auth'

function trySync() {
  const { accessToken } = useAuthStore.getState()
  if (!accessToken) return
  void drainQueue(accessToken)
  void drainUploadQueue(accessToken)
  void drainPriceQueue(accessToken)
}

// Vide les files d'écriture, d'upload et de relevés de prix au démarrage
// (si déjà en ligne) et à chaque retour de connexion — voir
// lib/write-queue.ts, lib/upload-queue.ts, lib/price-queue.ts. Un seul
// appel, à monter une fois à la racine de l'app (_layout.tsx).
export function useAutoSyncQueue() {
  useEffect(() => {
    void (async () => {
      if (await isOnline()) trySync()
    })()

    return subscribeToNetwork((online) => {
      if (online) trySync()
    })
  }, [])
}
