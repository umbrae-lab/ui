import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type PressableProps,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

export type TabsVariant = 'primary' | 'secondary'

export interface TabsProps extends ViewProps {
  /** 当前受控选中页签值。 */
  value?: string
  /** 非受控默认选中页签值。 */
  defaultValue?: string
  /** 页签切换回调。 */
  onValueChange?: (value: string) => void
  /** 视觉变体：primary 为柔和滑块胶囊，secondary 为 2px 冰月青蓝底线。 */
  variant?: TabsVariant
  /** 关闭指示器滑动动画。 */
  disableAnimation?: boolean
}

interface TabsContextValue {
  value: string
  onSelect: (nextValue: string) => void
  variant: TabsVariant
  disableAnimation: boolean
}

const TabsContext = createContext<TabsContextValue | null>(null)

interface TabLayout {
  x: number
  width: number
}

interface TabsListContextValue {
  registerLayout: (tabValue: string, layout: TabLayout) => void
  scrollable: boolean
}

const TabsListContext = createContext<TabsListContextValue | null>(null)

export function Tabs({
  value,
  defaultValue = '',
  onValueChange,
  variant = 'primary',
  disableAnimation = false,
  className,
  children,
  ...props
}: TabsProps) {
  const [activeValue, setActiveValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const contextValue = useMemo<TabsContextValue>(
    () => ({
      value: activeValue,
      onSelect: setActiveValue,
      variant,
      disableAnimation,
    }),
    [activeValue, setActiveValue, variant, disableAnimation],
  )

  return (
    <TabsContext.Provider value={contextValue}>
      <View className={cn('flex flex-col gap-3', className)} {...props}>
        {children}
      </View>
    </TabsContext.Provider>
  )
}

export interface TabsListProps extends ViewProps {
  /** 超出宽度时是否允许横向滚动。 */
  scrollable?: boolean
  /** 自定义滑动指示器样式类。 */
  indicatorClassName?: string
  /** 自定义滑动指示器内联样式。 */
  indicatorStyle?: StyleProp<ViewStyle>
}

export function TabsList({
  scrollable = false,
  indicatorClassName,
  indicatorStyle,
  className,
  style,
  children,
  ...props
}: TabsListProps) {
  const tabs = useContext(TabsContext)
  if (!tabs) {
    throw new Error('TabsList must be used within Tabs')
  }

  const { colors, isDark } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled(tabs.disableAnimation)
  const [layouts, setLayouts] = useState<Record<string, TabLayout>>({})
  const hasPositionedRef = useRef(false)

  const indicatorX = useSharedValue(0)
  const indicatorWidth = useSharedValue(0)
  const indicatorOpacity = useSharedValue(0)

  const registerLayout = useCallback((tabValue: string, layout: TabLayout) => {
    setLayouts((prev) => {
      const existing = prev[tabValue]
      if (existing && existing.x === layout.x && existing.width === layout.width) {
        return prev
      }
      return { ...prev, [tabValue]: layout }
    })
  }, [])

  const activeLayout = layouts[tabs.value]

  useEffect(() => {
    if (!activeLayout) return
    if (!hasPositionedRef.current || !animationsEnabled) {
      indicatorX.value = activeLayout.x
      indicatorWidth.value = activeLayout.width
      indicatorOpacity.value = 1
      hasPositionedRef.current = true
      return
    }
    indicatorX.value = withSpring(activeLayout.x, springConfigs.snappy)
    indicatorWidth.value = withSpring(activeLayout.width, springConfigs.snappy)
    indicatorOpacity.value = withTiming(1, { duration: 120 })
  }, [activeLayout, animationsEnabled, indicatorOpacity, indicatorWidth, indicatorX])

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    opacity: indicatorOpacity.value,
    width: indicatorWidth.value,
    transform: [{ translateX: indicatorX.value }],
  }))

  const listContext = useMemo<TabsListContextValue>(
    () => ({
      registerLayout,
      scrollable,
    }),
    [registerLayout, scrollable],
  )

  const isPrimary = tabs.variant === 'primary'

  const track = (
    <View
      accessibilityRole="tablist"
      className={cn(
        'relative flex-row items-center',
        isPrimary ? 'rounded-full bg-surface-secondary p-1' : 'border-b border-border',
        !scrollable && 'w-full',
        className,
      )}
      style={style}
      {...props}
    >
      <Animated.View
        pointerEvents="none"
        className={cn(
          'absolute left-0',
          isPrimary ? 'top-1 bottom-1 rounded-full bg-card' : 'bottom-0 rounded-full bg-primary',
          indicatorClassName,
        )}
        style={[
          isPrimary
            ? [
                { backgroundColor: isDark ? colors.surfaceTertiary : colors.card },
                !isDark && styles.pillShadowLight,
              ]
            : [styles.underlineIndicator, { backgroundColor: colors.primary }],
          animatedIndicatorStyle,
          indicatorStyle,
        ]}
      />
      {children}
    </View>
  )

  return (
    <TabsListContext.Provider value={listContext}>
      {scrollable ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
          {track}
        </ScrollView>
      ) : (
        track
      )}
    </TabsListContext.Provider>
  )
}

export interface TabsTriggerProps extends Omit<PressableProps, 'children'> {
  /** 对应页签唯一值。 */
  value: string
  children?: ReactNode
  /** 文本子节点附加样式类。 */
  textClassName?: string
}

export function TabsTrigger({
  value,
  disabled = false,
  children,
  className,
  textClassName,
  style,
  onLayout,
  onPress,
  ...props
}: TabsTriggerProps) {
  const tabs = useContext(TabsContext)
  const list = useContext(TabsListContext)
  if (!tabs || !list) {
    throw new Error('TabsTrigger must be used within TabsList')
  }

  const isActive = tabs.value === value
  const isPrimary = tabs.variant === 'primary'

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout
      list.registerLayout(value, { x, width })
      onLayout?.(event)
    },
    [list, onLayout, value],
  )

  const isPrimitiveChild = typeof children === 'string' || typeof children === 'number'

  return (
    <Pressable
      disabled={disabled}
      onLayout={handleLayout}
      onPress={(event) => {
        if (!disabled) {
          tabs.onSelect(value)
        }
        onPress?.(event)
      }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive, disabled: Boolean(disabled) }}
      className={cn(
        'z-10 flex-row items-center justify-center gap-1.5',
        !list.scrollable && 'flex-1',
        isPrimary ? 'min-h-[34px] rounded-full px-3.5 py-1.5' : 'min-h-[40px] px-4 py-2.5',
        disabled && 'opacity-45',
        className,
      )}
      style={typeof style === 'function' ? style : style}
      {...props}
    >
      {isPrimitiveChild ? (
        <Text
          numberOfLines={1}
          className={cn(
            'text-sm',
            isPrimary
              ? isActive
                ? 'font-semibold text-foreground'
                : 'font-medium text-muted-foreground'
              : isActive
                ? 'font-semibold text-primary'
                : 'font-medium text-muted-foreground',
            textClassName,
          )}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  )
}

export interface TabsContentProps extends ViewProps {
  /** 对应页签唯一值。 */
  value: string
  /** 即使未选中也保持挂载。 */
  forceMount?: boolean
}

export function TabsContent({
  value,
  forceMount = false,
  className,
  style,
  children,
  ...props
}: TabsContentProps) {
  const tabs = useContext(TabsContext)
  if (!tabs) {
    throw new Error('TabsContent must be used within Tabs')
  }

  const isActive = tabs.value === value
  if (!isActive && !forceMount) {
    return null
  }

  return (
    <View
      className={cn('min-w-0', className)}
      style={[!isActive && styles.hidden, style]}
      accessibilityElementsHidden={!isActive}
      importantForAccessibility={isActive ? 'yes' : 'no-hide-descendants'}
      {...props}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  pillShadowLight: {
    shadowColor: '#0f222e',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  underlineIndicator: {
    height: 2,
  },
  hidden: {
    display: 'none',
  },
})
