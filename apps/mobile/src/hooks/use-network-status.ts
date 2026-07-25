import { useEffect, useState } from 'react'
import { isOnline, subscribeToNetwork } from '../lib/network'

export function useNetworkStatus(): boolean {
  const [online, setOnline] = useState(true)

  useEffect(() => {
    isOnline().then(setOnline)
    return subscribeToNetwork(setOnline)
  }, [])

  return online
}
