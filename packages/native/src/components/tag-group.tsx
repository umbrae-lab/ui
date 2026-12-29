import { createContext, type ReactNode, useCallback, useContext, useMemo } from 'react'
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  Text,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { CloseIcon } from '../primitives/icons'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useUmiTheme } from '../provider/umi-native-provider'

export type TagGroupSelectionMode = 'none' | 'single' | 'multiple'
export type TagVariant = 'default' | 'surface'
export type TagSize = 'sm' | 'default' | 'lg'

export interface TagGroupProps extends ViewProps {
  /** 选择模式：none 不可选、single 单选、multiple 多选。 */
  selectionMode?: TagGroupSelectionMode
  /** 受控选中项 key 集合。 */
  selectedKeys?: string[]
  /** 非受控默认选中项 key 集合。 */
  defaultSelectedKeys?: string[]
  /** 选中项变化回调。 */
  onSelectionChange?: (keys: string[]) => void
  /** 标签删除回调；传入后所有子 Tag 默认显示关闭按钮。 */
  onRemove?: (key: string) => void
  /** 视觉变体：default 选中态为冰月青蓝实底，surface 为柔光底色。 */
  variant?: TagVariant
  /** 尺寸规格。 */
  size?: TagSize
  /** 整体禁用。 */
  disabled?: boolean
  /** 关闭按压动画。 */
  disableAnimation?: boolean
}

interface TagGroupContextValue {
  selectionMode: TagGroupSelectionMode
  selectedKeys: string[]
  toggleKey: (key: string) => void
  onRemove?: (key: string) => void
  variant: TagVariant
  size: TagSize
  disabled: boolean
  disableAnimation: boolean
}

const TagGroupContext = createContext<TagGroupContextValue | null>(null)

export function TagGroup({
  selectionMode = 'none',
  selectedKeys: selectedKeysProp,
  defaultSelectedKeys = [],
  onSelectionChange,
  onRemove,
  variant = 'default',
  size = 'default',
  disabled = false,
  disableAnimation = false,
  className,
  children,
  ...props
}: TagGroupProps) {
  const [selectedKeys, setSelectedKeys] = useControllableState<string[]>({
    value: selectedKeysProp,
    defaultValue: defaultSelectedKeys,
    onChange: onSelectionChange,
  })

  const toggleKey = useCallback(
    (key: string) => {
      if (selectionMode === 'none' || !key) return
      setSelectedKeys((prev) => {
        const exists = prev.includes(key)
        if (selectionMode === 'single') {
          return exists ? [] : [key]
        }
        return exists ? prev.filter((item) => item !== key) : [...prev, key]
      })
    },
    [selectionMode, setSelectedKeys],
  )

  const contextValue = useMemo<TagGroupContextValue>(
    () => ({
      selectionMode,
      selectedKeys,
      toggleKey,
      onRemove,
      variant,
      size,
      disabled,
      disableAnimation,
    }),
    [selectionMode, selectedKeys, toggleKey, onRemove, variant, size, disabled, disableAnimation],
  )

  return (
    <TagGroupContext.Provider value={contextValue}>
      <View className={cn('flex flex-col gap-2', className)} {...props}>
        {children}
      </View>
    </TagGroupContext.Provider>
  )
}

export function TagGroupList({ className, ...props }: ViewProps) {
  return (
    <View
      accessibilityRole="list"
      className={cn('flex flex-row flex-wrap items-center gap-2', className)}
      {...props}
    />
  )
}

export interface TagProps
  extends Omit<ViewProps, 'style' | 'children'>,
    Pick<PressableProps, 'onPress' | 'onLongPress'> {
  /** 标签唯一标识（与 selectedKeys / onRemove 对应）。 */
  id?: string
  /** id 的语义别名，方便与 Radio/Tabs 习惯一致。 */
  value?: string
  /** 单独指定选中态；默认从 TagGroup 继承。 */
  selected?: boolean
  /** 禁用当前标签。 */
  disabled?: boolean
  /** 是否展示关闭移除按钮。 */
  removable?: boolean
  /** 单个标签移除回调。 */
  onRemove?: () => void
  /** 覆盖父级 TagGroup 的外观变体。 */
  variant?: TagVariant
  /** 覆盖父级 TagGroup 的尺寸。 */
  size?: TagSize
  /** 前置图标或装饰节点。 */
  leading?: ReactNode
  /** 文本子节点附加样式类。 */
  textClassName?: string
  /** 关闭按压动画。 */
  disableAnimation?: boolean
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}

const SIZE_CONTAINER: Record<TagSize, string> = {
  sm: 'h-7 px-2.5 gap-1',
  default: 'h-8 px-3 gap-1.5',
  lg: 'h-9 px-3.5 gap-1.5',
}

const SIZE_TEXT: Record<TagSize, string> = {
  sm: 'text-xs',
  default: 'text-sm',
  lg: 'text-[15px]',
}

const SIZE_ICON: Record<TagSize, number> = {
  sm: 12,
  default: 14,
  lg: 15,
}

export function Tag({
  id,
  value,
  selected: selectedProp,
  disabled: disabledProp,
  removable: removableProp,
  onRemove: onRemoveProp,
  onPress,
  onLongPress,
  variant: variantProp,
  size: sizeProp,
  leading,
  textClassName,
  disableAnimation: disableAnimationProp,
  className,
  style,
  children,
  ...props
}: TagProps) {
  const group = useContext(TagGroupContext)
  const { colors, isDark } = useUmiTheme()

  const tagKey = id ?? value ?? (typeof children === 'string' ? children : '')
  const variant = variantProp ?? group?.variant ?? 'default'
  const size = sizeProp ?? group?.size ?? 'default'
  const disabled = Boolean(disabledProp || group?.disabled)
  const disableAnimation = Boolean(disableAnimationProp || group?.disableAnimation)
  const selectionMode = group?.selectionMode ?? 'none'

  const isSelected =
    selectedProp !== undefined
      ? selectedProp
      : Boolean(group && tagKey && group.selectedKeys.includes(tagKey))

  const isRemovable =
    removableProp !== undefined ? removableProp : Boolean(onRemoveProp || group?.onRemove)

  const isInteractive = selectionMode !== 'none' || Boolean(onPress || onLongPress)

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (disabled) return
      if (group && selectionMode !== 'none' && tagKey) {
        group.toggleKey(tagKey)
      }
      onPress?.(event)
    },
    [disabled, group, onPress, selectionMode, tagKey],
  )

  const handleRemove = useCallback(
    (event: GestureResponderEvent) => {
      event.stopPropagation()
      if (disabled) return
      onRemoveProp?.()
      if (tagKey) {
        group?.onRemove?.(tagKey)
      }
    },
    [disabled, group, onRemoveProp, tagKey],
  )

  const containerSurfaceClass = isSelected
    ? variant === 'surface'
      ? 'bg-primary-soft border border-primary-border'
      : 'bg-primary border border-primary'
    : variant === 'surface'
      ? 'bg-surface border border-border'
      : 'bg-secondary border border-border'

  const labelColorClass = isSelected
    ? variant === 'surface'
      ? 'text-primary-soft-foreground'
      : 'text-primary-foreground'
    : variant === 'surface'
      ? 'text-foreground'
      : 'text-secondary-foreground'

  const closeIconColor = isSelected
    ? variant === 'surface'
      ? colors.primarySoftForeground
      : colors.primaryForeground
    : colors.mutedForeground

  const isPrimitiveChild = typeof children === 'string' || typeof children === 'number'

  const innerContent = (
    <>
      {leading ? <View className="shrink-0 items-center justify-center">{leading}</View> : null}
      {isPrimitiveChild ? (
        <Text
          numberOfLines={1}
          className={cn('font-medium', SIZE_TEXT[size], labelColorClass, textClassName)}
        >
          {children}
        </Text>
      ) : (
        children
      )}
      {isRemovable ? (
        <Pressable
          disabled={disabled}
          onPress={handleRemove}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={tagKey ? `Remove ${tagKey}` : 'Remove tag'}
          className="ml-0.5 -mr-1 items-center justify-center rounded-full p-0.5"
        >
          <CloseIcon size={SIZE_ICON[size]} color={closeIconColor} strokeWidth={2.2} />
        </Pressable>
      ) : null}
    </>
  )

  const baseClassName = cn(
    'flex-row items-center rounded-full',
    SIZE_CONTAINER[size],
    containerSurfaceClass,
    className,
  )

  if (isInteractive) {
    return (
      <PressableFeedback
        feedback="scale-highlight"
        scaleTo={0.96}
        highlightColor={isSelected ? colors.primaryForeground : colors.foreground}
        highlightOpacity={isSelected ? 0.14 : isDark ? 0.08 : 0.05}
        disableAnimation={disableAnimation}
        disabled={disabled}
        onPress={handlePress}
        onLongPress={onLongPress}
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected, disabled }}
        className={baseClassName}
        style={style}
        {...props}
      >
        {innerContent}
      </PressableFeedback>
    )
  }

  return (
    <View
      accessibilityState={disabled ? { disabled } : undefined}
      className={cn(baseClassName, disabled && 'opacity-50')}
      style={style}
      {...props}
    >
      {innerContent}
    </View>
  )
}
