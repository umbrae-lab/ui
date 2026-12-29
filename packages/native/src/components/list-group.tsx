import { Children, Fragment, isValidElement, type ReactNode } from 'react'
import {
  type PressableProps,
  type StyleProp,
  StyleSheet,
  Text,
  type TextProps,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { cn } from '../lib/cn'
import { ChevronRightIcon } from '../primitives/icons'
import { PressableFeedback } from '../primitives/pressable-feedback'
import { useUmiTheme } from '../provider/umi-native-provider'

export interface ListGroupProps extends ViewProps {
  /** 是否在相邻列表项之间自动绘制分隔线，默认开启。 */
  showDividers?: boolean
  /** 分隔线左侧缩进类名，默认与内容对齐。 */
  dividerClassName?: string
}

export function ListGroup({
  children,
  showDividers = true,
  dividerClassName,
  className,
  ...props
}: ListGroupProps) {
  const { colors } = useUmiTheme()
  const items = Children.toArray(children)

  return (
    <View
      accessibilityRole="list"
      className={cn('rounded-2xl border border-border bg-card overflow-hidden', className)}
      {...props}
    >
      {items.map((child, idx) => {
        const key = isValidElement(child) && child.key !== null ? String(child.key) : String(child)
        return (
          <Fragment key={key}>
            {showDividers && idx > 0 ? (
              <View
                className={cn('ml-4 bg-separator', dividerClassName)}
                style={[styles.divider, { backgroundColor: colors.separator }]}
              />
            ) : null}
            {child}
          </Fragment>
        )
      })}
    </View>
  )
}

export interface ListGroupItemProps
  extends Omit<ViewProps, 'style' | 'children'>,
    Pick<PressableProps, 'onPress' | 'onPressIn' | 'onPressOut' | 'onLongPress' | 'hitSlop'> {
  children?: ReactNode
  disabled?: boolean
  /** 在行尾展示右箭头指示器。 */
  showChevron?: boolean
  /** 关闭按压高光动画。 */
  disableAnimation?: boolean
  style?: StyleProp<ViewStyle>
}

export function ListGroupItem({
  children,
  onPress,
  onPressIn,
  onPressOut,
  onLongPress,
  hitSlop,
  disabled = false,
  showChevron = false,
  disableAnimation = false,
  className,
  style,
  accessibilityRole,
  accessibilityState,
  ...props
}: ListGroupItemProps) {
  const { colors, isDark } = useUmiTheme()
  const isInteractive = Boolean(onPress || onLongPress)

  const content = (
    <>
      {children}
      {showChevron ? (
        <View className="shrink-0 items-center justify-center pl-1">
          <ChevronRightIcon size={16} color={colors.mutedForeground} />
        </View>
      ) : null}
    </>
  )

  if (isInteractive) {
    return (
      <PressableFeedback
        feedback="highlight"
        highlightColor={colors.foreground}
        highlightOpacity={isDark ? 0.08 : 0.05}
        disableAnimation={disableAnimation}
        disabled={disabled}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onLongPress={onLongPress}
        hitSlop={hitSlop}
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityState={{ ...accessibilityState, disabled }}
        className={cn('min-h-[52px] flex-row items-center gap-3 px-4 py-3.5', className)}
        style={style}
        {...props}
      >
        {content}
      </PressableFeedback>
    )
  }

  return (
    <View
      accessibilityRole={accessibilityRole}
      accessibilityState={disabled ? { ...accessibilityState, disabled } : accessibilityState}
      className={cn(
        'min-h-[52px] flex-row items-center gap-3 px-4 py-3.5',
        disabled && 'opacity-50',
        className,
      )}
      style={style}
      {...props}
    >
      {content}
    </View>
  )
}

export function ListGroupItemPrefix({ className, ...props }: ViewProps) {
  return <View className={cn('shrink-0 items-center justify-center', className)} {...props} />
}

export function ListGroupItemContent({ className, ...props }: ViewProps) {
  return <View className={cn('min-w-0 flex-1 flex-col gap-0.5', className)} {...props} />
}

export function ListGroupItemTitle({ className, ...props }: TextProps) {
  return (
    <Text
      className={cn('text-[15px] font-medium leading-snug text-foreground', className)}
      {...props}
    />
  )
}

export function ListGroupItemDescription({ className, ...props }: TextProps) {
  return (
    <Text className={cn('text-xs leading-relaxed text-muted-foreground', className)} {...props} />
  )
}

export function ListGroupItemSuffix({ className, ...props }: ViewProps) {
  return <View className={cn('shrink-0 flex-row items-center gap-1.5', className)} {...props} />
}

const styles = StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
  },
})
