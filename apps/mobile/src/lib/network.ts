import NetInfo from '@react-native-community/netinfo'

function isConnected(state: { isConnected: boolean | null; isInternetReachable: boolean | null }): boolean {
  return Boolean(state.isConnected && state.isInternetReachable !== false)
}

export async function isOnline(): Promise<boolean> {
  return isConnected(await NetInfo.fetch())
}

export function subscribeToNetwork(onChange: (online: boolean) => void): () => void {
  return NetInfo.addEventListener((state) => onChange(isConnected(state)))
}
