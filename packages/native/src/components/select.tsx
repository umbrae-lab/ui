import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  BackHandler,
  I18nManager,
  type LayoutChangeEvent,
  type LayoutRectangle,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  type TextProps,
  useWindowDimensions,
  View,
  type ViewHandle,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { cn } from '../lib/cn'
import { useControllableState } from '../lib/use-controllable-state'
import { FocusRing } from '../primitives/focus-ring'
import { CheckIcon, ChevronDownIcon } from '../primitives/icons'
import { Portal } from '../primitives/portal'
import {
  type Alignment,
  type LayoutPosition,
  type Placement,
  useRelativePosition,
} from '../primitives/positioning'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import { springConfigs } from '../theme/tokens'

export type SelectPresentation = 'popover' | 'bottom-sheet'

interface SelectContextValue {
  value: string
  open: boolean
  disabled: boolean
  invalid: boolean
  presentation: SelectPresentation
  triggerRef: React.RefObject<ViewHandle | null>
  triggerPosition: LayoutPosition | null
  openSelect: () => void
  closeSelect: () => void
  selectValue: (value: string, label?: string) => void
  registerLabel: (value: string, label: string) => void
  getLabel: (value: string) => string | undefined
}

const SelectContext = createContext<SelectContextValue | null>(null)

function useSelectContext(): SelectContextValue {
  const ctx = useContext(SelectContext)
  if (!ctx) {
    throw new Error('Select subcomponents must be rendered inside Select')
  }
  return ctx
}

function resolveNodeText(node: ReactNode): string | undefined {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node)
  }
  return undefined
}

function collectLabelsFromChildren(node: ReactNode, map: Map<string, string>) {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return
    if (child.type === SelectItem) {
      const itemProps = child.props as SelectItemProps
      const resolved = itemProps.label ?? resolveNodeText(itemProps.children) ?? itemProps.value
      map.set(itemProps.value, resolved)
      return
    }
    const maybeContainer = child.props as { children?: ReactNode }
    if (maybeContainer.children !== undefined) {
      collectLabelsFromChildren(maybeContainer.children, map)
    }
  })
}

export interface SelectProps {
  /** 受控选中值。 */
  value?: string
  /** 非受控初始选中值。 */
  defaultValue?: string
  /** 选中值变更回调。 */
  onValueChange?: (value: string) => void
  /** 受控展开态。 */
  open?: boolean
  /** 非受控初始展开态。 */
  defaultOpen?: boolean
  /** 展开态变更回调。 */
  onOpenChange?: (open: boolean) => void
  /** 浮层呈现形式：跟随触发器的浮层或底部抽屉。 */
  presentation?: SelectPresentation
  /** 禁用选择器。 */
  disabled?: boolean
  /** 校验错误态。 */
  invalid?: boolean
  children?: ReactNode
}

export function Select({
  value,
  defaultValue = '',
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  presentation = 'popover',
  disabled = false,
  invalid = false,
  children,
}: SelectProps) {
  const triggerRef = useRef<ViewHandle | null>(null)
  const [triggerPosition, setTriggerPosition] = useState<LayoutPosition | null>(null)
  const [registeredLabels, setRegisteredLabels] = useState<Record<string, string>>({})

  const [currentValue, setCurrentValue] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const staticLabels = useMemo(() => {
    const map = new Map<string, string>()
    collectLabelsFromChildren(children, map)
    return map
  }, [children])

  const registerLabel = useCallback((itemValue: string, itemLabel: string) => {
    setRegisteredLabels((prev) => {
      if (prev[itemValue] === itemLabel) return prev
      return { ...prev, [itemValue]: itemLabel }
    })
  }, [])

  const getLabel = useCallback(
    (itemValue: string): string | undefined =>
      registeredLabels[itemValue] ?? staticLabels.get(itemValue),
    [registeredLabels, staticLabels],
  )

  const closeSelect = useCallback(() => {
    setIsOpen(false)
  }, [setIsOpen])

  const openSelect = useCallback(() => {
    if (disabled) return
    if (presentation === 'popover' && triggerRef.current?.measureInWindow) {
      triggerRef.current.measureInWindow((x, y, width, height) => {
        setTriggerPosition({ pageX: x, pageY: y, width, height })
        setIsOpen(true)
      })
      return
    }
    setIsOpen(true)
  }, [disabled, presentation, setIsOpen])

  const selectValue = useCallback(
    (nextValue: string, nextLabel?: string) => {
      if (nextLabel !== undefined) {
        registerLabel(nextValue, nextLabel)
      }
      setCurrentValue(nextValue)
      setIsOpen(false)
    },
    [registerLabel, setCurrentValue, setIsOpen],
  )

  useEffect(() => {
    if (!isOpen) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setIsOpen(false)
      return true
    })
    return () => {
      sub.remove()
    }
  }, [isOpen, setIsOpen])

  const contextValue = useMemo<SelectContextValue>(
    () => ({
      value: currentValue,
      open: isOpen,
      disabled,
      invalid,
      presentation,
      triggerRef,
      triggerPosition,
      openSelect,
      closeSelect,
      selectValue,
      registerLabel,
      getLabel,
    }),
    [
      currentValue,
      isOpen,
      disabled,
      invalid,
      presentation,
      triggerPosition,
      openSelect,
      closeSelect,
      selectValue,
      registerLabel,
      getLabel,
    ],
  )

  return <SelectContext.Provider value={contextValue}>{children}</SelectContext.Provider>
}

const triggerSizeClasses = {
  sm: 'h-9 rounded-lg px-3 gap-2',
  default: 'h-11 rounded-xl px-3.5 gap-2.5',
  lg: 'h-12 rounded-xl px-4 gap-3',
} as const

export interface SelectTriggerProps {
  /** 外观变体。 */
  variant?: 'default' | 'secondary'
  /** 尺寸规格。 */
  size?: 'sm' | 'default' | 'lg'
  /** 覆盖父级禁用态。 */
  disabled?: boolean
  /** 覆盖父级错误态。 */
  invalid?: boolean
  children?: ReactNode
  className?: string
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  testID?: string
}

export function SelectTrigger({
  variant = 'default',
  size = 'default',
  disabled: triggerDisabled,
  invalid: triggerInvalid,
  children,
  className,
  style,
  accessibilityLabel,
  testID,
}: SelectTriggerProps) {
  const { open, disabled, invalid, triggerRef, openSelect, closeSelect } = useSelectContext()
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled()

  const isDisabled = triggerDisabled ?? disabled
  const isInvalid = triggerInvalid ?? invalid

  const chevronDeg = useSharedValue(open ? 180 : 0)

  useEffect(() => {
    if (animationsEnabled) {
      chevronDeg.value = withSpring(open ? 180 : 0, springConfigs.snappy)
    } else {
      chevronDeg.value = open ? 180 : 0
    }
  }, [open, animationsEnabled, chevronDeg])

  const animatedChevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronDeg.value}deg` }],
  }))

  const borderColor = isInvalid
    ? colors.destructive
    : open
      ? colors.ring
      : variant === 'secondary'
        ? 'transparent'
        : colors.input

  const handlePress = () => {
    if (isDisabled) return
    if (open) {
      closeSelect()
    } else {
      openSelect()
    }
  }

  return (
    <View ref={triggerRef} collapsable={false} className="relative">
      <PressableFeedback
        testID={testID}
        disabled={isDisabled}
        onPress={handlePress}
        feedback="scale-highlight"
        scaleTo={0.99}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded: open, disabled: isDisabled }}
        className={cn(
          'relative w-full flex-row items-center justify-between border',
          variant === 'secondary' ? 'bg-surface-secondary' : 'bg-surface',
          triggerSizeClasses[size],
          isDisabled && 'opacity-50',
          className,
        )}
        style={[
          {
            borderColor,
            borderWidth: 1,
          },
          style,
        ]}
      >
        <View className="flex-1 flex-row items-center">{children}</View>
        <Animated.View style={animatedChevronStyle}>
          <ChevronDownIcon size={16} color={open ? colors.primary : colors.mutedForeground} />
        </Animated.View>
      </PressableFeedback>
      <FocusRing
        active={open || isInvalid}
        color={borderColor}
        radiusClassName={size === 'sm' ? 'rounded-lg' : 'rounded-xl'}
      />
    </View>
  )
}

export interface SelectValueProps extends Omit<TextProps, 'children'> {
  /** 未选择任何值时显示的占位文本。 */
  placeholder?: string
}

export function SelectValue({
  placeholder = 'Select an option',
  className,
  style,
  numberOfLines = 1,
  ...props
}: SelectValueProps) {
  const { value, getLabel } = useSelectContext()
  const { colors } = useUmiTheme()

  const hasValue = value.length > 0
  const displayText = hasValue ? (getLabel(value) ?? value) : placeholder

  return (
    <Text
      numberOfLines={numberOfLines}
      className={cn(
        'flex-1 text-sm',
        hasValue ? 'text-foreground' : 'text-muted-foreground',
        className,
      )}
      style={[{ color: hasValue ? colors.foreground : colors.mutedForeground }, style]}
      {...props}
    >
      {displayText}
    </Text>
  )
}

export interface SelectContentProps {
  /** 仅 popover 模式：首选弹出方向，默认 'bottom'。 */
  placement?: Placement
  /** 仅 popover 模式：相对触发器的对齐方式，默认 'start'。 */
  align?: Alignment
  /** 仅 popover 模式：与触发器的间距，默认 6。 */
  offset?: number
  /** 列表最大滚动高度。 */
  maxHeight?: number
  /** 仅 bottom-sheet 模式：抽屉顶部标题。 */
  sheetTitle?: string
  children?: ReactNode
  className?: string
  style?: StyleProp<ViewStyle>
}

export function SelectContent({
  placement = 'bottom',
  align = 'start',
  offset = 6,
  maxHeight,
  sheetTitle,
  children,
  className,
  style,
}: SelectContentProps) {
  const selectContext = useSelectContext()
  const { open, presentation, triggerPosition, closeSelect } = selectContext
  const { colors } = useUmiTheme()
  const animationsEnabled = useAnimationEnabled()
  const insets = useSafeAreaInsets()
  const dimensions = useWindowDimensions()

  const [contentLayout, setContentLayout] = useState<LayoutRectangle | null>(null)

  const opacity = useSharedValue(0)
  const scale = useSharedValue(0.96)
  const sheetTranslateY = useSharedValue(48)

  useEffect(() => {
    if (!open) {
      setContentLayout(null)
      opacity.value = 0
      scale.value = 0.96
      sheetTranslateY.value = 48
      return
    }
    if (animationsEnabled) {
      opacity.value = withTiming(1, { duration: 150 })
      scale.value = withSpring(1, springConfigs.snappy)
      sheetTranslateY.value = withSpring(0, springConfigs.sheet)
    } else {
      opacity.value = 1
      scale.value = 1
      sheetTranslateY.value = 0
    }
  }, [open, animationsEnabled, opacity, scale, sheetTranslateY])

  const { style: positionedStyle } = useRelativePosition({
    triggerPosition,
    contentLayout,
    placement,
    align,
    offset,
    avoidCollisions: true,
    insets: {
      top: insets.top + 8,
      bottom: insets.bottom + 8,
      left: insets.left + 8,
      right: insets.right + 8,
    },
    isRTL: I18nManager.isRTL,
    disabled: !open || presentation !== 'popover',
  })

  const animatedPopoverStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }))

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }))

  if (!open) return null

  const handlePopoverLayout = (event: LayoutChangeEvent) => {
    const layout = event.nativeEvent.layout
    setContentLayout((prev) => {
      if (prev && prev.width === layout.width && prev.height === layout.height) {
        return prev
      }
      return layout
    })
  }

  if (presentation === 'bottom-sheet') {
    const sheetMaxHeight = maxHeight ?? Math.min(420, Math.round(dimensions.height * 0.55))

    return (
      <Portal>
        <SelectContext.Provider value={selectContext}>
          <View style={StyleSheet.absoluteFillObject} className="justify-end">
            <Animated.View
              style={[
                StyleSheet.absoluteFillObject,
                { backgroundColor: colors.backdrop },
                animatedBackdropStyle,
              ]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close options"
                style={StyleSheet.absoluteFillObject}
                onPress={closeSelect}
              />
            </Animated.View>

            <Animated.View
              accessibilityRole="menu"
              className={cn(
                'relative z-10 w-full rounded-t-3xl border-t border-border bg-popover px-3 pt-2.5',
                className,
              )}
              style={[
                styles.sheetShadow,
                {
                  backgroundColor: colors.popover,
                  borderTopColor: colors.border,
                  paddingBottom: Math.max(insets.bottom, 16),
                },
                animatedSheetStyle,
                style,
              ]}
            >
              <View
                className="mb-3 h-1 w-10 self-center rounded-full bg-border"
                style={{ backgroundColor: colors.border }}
              />
              {sheetTitle ? (
                <Text
                  className="mb-2 px-2 text-base font-semibold text-popover-foreground"
                  style={{ color: colors.popoverForeground }}
                >
                  {sheetTitle}
                </Text>
              ) : null}
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                style={{ maxHeight: sheetMaxHeight }}
              >
                {children}
              </ScrollView>
            </Animated.View>
          </View>
        </SelectContext.Provider>
      </Portal>
    )
  }

  const popoverMaxHeight = maxHeight ?? 280
  const popoverMinWidth = Math.max(triggerPosition?.width ?? 180, 160)
  const popoverMaxWidth = Math.max(dimensions.width - insets.left - insets.right - 16, 160)

  return (
    <Portal>
      <SelectContext.Provider value={selectContext}>
        <View style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close options"
            style={StyleSheet.absoluteFillObject}
            onPress={closeSelect}
          />

          <Animated.View
            accessibilityRole="menu"
            onLayout={handlePopoverLayout}
            className={cn('rounded-2xl border border-border bg-popover p-1.5', className)}
            style={[
              styles.popoverShadow,
              positionedStyle,
              {
                backgroundColor: colors.popover,
                borderColor: colors.border,
                minWidth: Math.min(popoverMinWidth, popoverMaxWidth),
                maxWidth: popoverMaxWidth,
                zIndex: 10,
              },
              contentLayout ? animatedPopoverStyle : undefined,
              style,
            ]}
          >
            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              style={{ maxHeight: popoverMaxHeight }}
            >
              {children}
            </ScrollView>
          </Animated.View>
        </View>
      </SelectContext.Provider>
    </Portal>
  )
}

export interface SelectItemProps {
  /** 选项唯一值。 */
  value: string
  /** 显示文本（同步到 SelectValue）。 */
  label?: string
  /** 可选选项描述。 */
  description?: string
  /** 禁用该选项。 */
  disabled?: boolean
  /** 自定义内容；省略时渲染 label。 */
  children?: ReactNode
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
}

export function SelectItem({
  value,
  label,
  description,
  disabled = false,
  children,
  className,
  style,
  testID,
}: SelectItemProps) {
  const { value: selectedValue, selectValue, registerLabel } = useSelectContext()
  const { colors } = useUmiTheme()

  const isSelected = selectedValue === value
  const resolvedLabel = label ?? resolveNodeText(children) ?? value

  useEffect(() => {
    registerLabel(value, resolvedLabel)
  }, [value, resolvedLabel, registerLabel])

  const handlePress = () => {
    if (disabled) return
    selectValue(value, resolvedLabel)
  }

  return (
    <Pressable
      testID={testID}
      disabled={disabled}
      onPress={handlePress}
      accessibilityRole="menuitem"
      accessibilityLabel={resolvedLabel}
      accessibilityState={{ selected: isSelected, disabled }}
      className={cn(
        'flex-row items-center justify-between gap-2.5 rounded-xl px-3 py-2.5',
        isSelected && 'bg-primary-soft',
        disabled && 'opacity-45',
        className,
      )}
      style={[isSelected ? { backgroundColor: colors.primarySoft } : undefined, style]}
    >
      <View className="flex-1 gap-0.5">
        {children !== undefined && typeof children !== 'string' && typeof children !== 'number' ? (
          children
        ) : (
          <Text
            className={cn(
              'text-sm leading-5',
              isSelected
                ? 'font-semibold text-primary-soft-foreground'
                : 'font-normal text-popover-foreground',
            )}
            style={{
              color: isSelected ? colors.primarySoftForeground : colors.popoverForeground,
            }}
          >
            {label ?? children ?? value}
          </Text>
        )}
        {description ? (
          <Text
            className="text-xs leading-4 text-muted-foreground"
            style={{ color: colors.mutedForeground }}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {isSelected ? (
        <View className="shrink-0">
          <CheckIcon size={16} color={colors.primary} strokeWidth={2.4} />
        </View>
      ) : null}
    </Pressable>
  )
}

export interface SelectGroupProps extends ViewProps {}

export function SelectGroup({ className, ...props }: SelectGroupProps) {
  return <View className={cn('py-0.5', className)} {...props} />
}

export interface SelectLabelProps extends TextProps {}

export function SelectLabel({ className, style, ...props }: SelectLabelProps) {
  const { colors } = useUmiTheme()

  return (
    <Text
      className={cn('px-3 py-1.5 text-xs font-semibold text-muted-foreground', className)}
      style={[{ color: colors.mutedForeground }, style]}
      {...props}
    />
  )
}

export interface SelectSeparatorProps extends ViewProps {}

export function SelectSeparator({ className, style, ...props }: SelectSeparatorProps) {
  const { colors } = useUmiTheme()

  return (
    <View
      className={cn('my-1 h-px bg-separator', className)}
      style={[{ backgroundColor: colors.separator }, style]}
      {...props}
    />
  )
}

const styles = StyleSheet.create({
  popoverShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  sheetShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 12,
  },
})
