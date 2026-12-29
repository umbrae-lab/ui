import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { StyleSheet, View } from 'react-native'

const DEFAULT_HOST = 'umi-native-root'

interface PortalEntry {
  key: string
  node: ReactNode
}

type Listener = () => void

class PortalStore {
  private hosts = new Map<string, PortalEntry[]>()
  private listeners = new Map<string, Set<Listener>>()

  subscribe(hostName: string, listener: Listener): () => void {
    let set = this.listeners.get(hostName)
    if (!set) {
      set = new Set()
      this.listeners.set(hostName, set)
    }
    set.add(listener)
    return () => {
      set.delete(listener)
      if (set.size === 0) {
        this.listeners.delete(hostName)
      }
    }
  }

  private emit(hostName: string) {
    const set = this.listeners.get(hostName)
    if (!set) return
    for (const listener of set) {
      listener()
    }
  }

  getEntries(hostName: string): readonly PortalEntry[] {
    return this.hosts.get(hostName) ?? EMPTY_ENTRIES
  }

  mount(hostName: string, key: string, node: ReactNode) {
    const list = this.hosts.get(hostName) ?? []
    const index = list.findIndex((item) => item.key === key)
    if (index === -1) {
      this.hosts.set(hostName, [...list, { key, node }])
      this.emit(hostName)
      return
    }
    if (Object.is(list[index].node, node)) return
    const next = [...list]
    next[index] = { key, node }
    this.hosts.set(hostName, next)
    this.emit(hostName)
  }

  unmount(hostName: string, key: string) {
    const list = this.hosts.get(hostName)
    if (!list) return
    const next = list.filter((item) => item.key !== key)
    if (next.length === list.length) return
    if (next.length === 0) {
      this.hosts.delete(hostName)
    } else {
      this.hosts.set(hostName, next)
    }
    this.emit(hostName)
  }
}

const EMPTY_ENTRIES: readonly PortalEntry[] = []

const PortalContext = createContext<PortalStore | null>(null)

export function PortalProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<PortalStore | null>(null)
  if (!storeRef.current) {
    storeRef.current = new PortalStore()
  }
  return <PortalContext.Provider value={storeRef.current}>{children}</PortalContext.Provider>
}

export function PortalHost({ name = DEFAULT_HOST }: { name?: string }) {
  const store = useContext(PortalContext)
  const entries = useSyncExternalStore(
    (onStoreChange) => (store ? store.subscribe(name, onStoreChange) : () => {}),
    () => (store ? store.getEntries(name) : EMPTY_ENTRIES),
    () => EMPTY_ENTRIES,
  )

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
  const store = useContext(PortalContext)
  const generatedId = useId()
  const key = name ?? generatedId

  useEffect(() => {
    if (!store) return
    store.mount(hostName, key, children)
  }, [store, hostName, key, children])

  useEffect(() => {
    if (!store) return
    return () => {
      store.unmount(hostName, key)
    }
  }, [store, hostName, key])

  if (!store) {
    return <>{children}</>
  }
  return null
}
