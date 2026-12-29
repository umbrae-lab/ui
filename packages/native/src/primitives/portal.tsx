import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { StyleSheet, View } from 'react-native'

const DEFAULT_HOST = 'umi-native-root'

interface PortalEntry {
  key: string
  node: ReactNode
}

interface PortalContextValue {
  mount: (hostName: string, key: string, node: ReactNode) => void
  unmount: (hostName: string, key: string) => void
  getEntries: (hostName: string) => PortalEntry[]
}

const PortalContext = createContext<PortalContextValue | null>(null)

export function PortalProvider({ children }: { children: ReactNode }) {
  const [hosts, setHosts] = useState<Record<string, PortalEntry[]>>({})

  const mount = useCallback((hostName: string, key: string, node: ReactNode) => {
    setHosts((prev) => {
      const list = prev[hostName] ?? []
      const index = list.findIndex((item) => item.key === key)
      if (index === -1) {
        return { ...prev, [hostName]: [...list, { key, node }] }
      }
      const next = [...list]
      next[index] = { key, node }
      return { ...prev, [hostName]: next }
    })
  }, [])

  const unmount = useCallback((hostName: string, key: string) => {
    setHosts((prev) => {
      const list = prev[hostName]
      if (!list) return prev
      const next = list.filter((item) => item.key !== key)
      if (next.length === list.length) return prev
      return { ...prev, [hostName]: next }
    })
  }, [])

  const getEntries = useCallback((hostName: string) => hosts[hostName] ?? [], [hosts])

  const value = useMemo(() => ({ mount, unmount, getEntries }), [mount, unmount, getEntries])

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}

export function PortalHost({ name = DEFAULT_HOST }: { name?: string }) {
  const context = useContext(PortalContext)
  if (!context) return null
  const entries = context.getEntries(name)
  if (entries.length === 0) return null

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFillObject}>
      {entries.map((entry) => (
        <Fragment key={entry.key}>{entry.node}</Fragment>
      ))}
    </View>
  )
}

export interface PortalProps {
  name?: string
  hostName?: string
  children: ReactNode
}

export function Portal({ name, hostName = DEFAULT_HOST, children }: PortalProps) {
  const context = useContext(PortalContext)
  const generatedId = useId()
  const key = name ?? generatedId

  useEffect(() => {
    if (!context) return
    context.mount(hostName, key, children)
  }, [context, hostName, key, children])

  useEffect(() => {
    if (!context) return
    return () => {
      context.unmount(hostName, key)
    }
  }, [context, hostName, key])

  if (!context) {
    return <>{children}</>
  }
  return null
}
