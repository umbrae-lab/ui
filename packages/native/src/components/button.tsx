import { cva, type VariantProps } from 'class-variance-authority'
import { createContext, type ReactNode, useContext, useEffect, useMemo } from 'react'
import { Text as RNText, type TextProps as RNTextProps } from 'react-native'
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { cn } from '../lib/cn'
import { PressableFeedback, type PressableFeedbackProps } from '../primitives/pressable-feedback'
import { useAnimationEnabled, useUmiTheme } from '../provider/umi-native-provider'
import type { UmiThemeColors } from '../theme/tokens'

export const buttonVariants = cva('flex-row items-center justify-center rounded-2xl border', {
  variants: {
    variant: {
      default: 'border-transparent bg-primary',
      soft: 'border-primary-border bg-primary-soft',
      secondary: 'border-transparent bg-secondary',
      outline: 'border-border bg-background',
      ghost: 'border-transparent bg-transparent',
      destructive: 'border-transparent bg-destructive',
      'destructive-soft': 'border-destructive-border bg-destructive-soft',
      link: 'border-transparent bg-transparent',
    },
    size: {
      sm: 'h-9 px-3.5 gap-1.5',
      default: 'h-11 px-5 gap-2',
      lg: 'h-13 px-6 gap-2.5',
      icon: 'w-11 h-11 p-0',
      'icon-sm': 'w-9 h-9 p-0',
      'icon-lg': 'w-13 h-13 p-0',
    },
  },
  compoundVariants: [
    {
      variant: 'link',
      className: 'px-1',
    },
  ],
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

const buttonLabelVariants = cva('font-semibold', {
  variants: {
    variant: {
      default: 'text-primary-foreground',
      soft: 'text-primary-soft-foreground',
      secondary: 'text-secondary-foreground',
      outline: 'text-foreground',
      ghost: 'text-foreground',
      destructive: 'text-destructive-foreground',
      'destructive-soft': 'text-destructive-soft-foreground',
      link: 'text-primary underline',
    },
    size: {
      sm: 'text-xs',
      default: 'text-sm',
      lg: 'text-base',
      icon: 'text-sm',
      'icon-sm': 'text-xs',
      'icon-lg': 'text-base',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
})

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>

interface ButtonContextValue {
  variant: ButtonVariant
  size: ButtonSize
  isDisabled: boolean
}

const ButtonContext = createContext<ButtonContextValue>({
  variant: 'default',
  size: 'default',
  isDisabled: false,
})

const spinnerSizeMap: Record<ButtonSize, number> = {
  sm: 14,
  default: 16,
  lg: 18,
  icon: 18,
  'icon-sm': 16,
  'icon-lg': 20,
}

function getButtonForegroundColor(variant: ButtonVariant, colors: UmiThemeColors): string {
  switch (variant) {
    case 'default':
      return colors.primaryForeground
    case 'soft':
      return colors.primarySoftForeground
    case 'secondary':
      return colors.secondaryForeground
    case 'outline':
    case 'ghost':
      return colors.foreground
    case 'destructive':
      return colors.destructiveForeground
    case 'destructive-soft':
      return colors.destructiveSoftForeground
    case 'link':
      return colors.primary
  }
}

function ButtonSpinner({ size, color }: { size: number; color: string }) {
  const animationsEnabled = useAnimationEnabled()
  const rotation = useSharedValue(0)

  useEffect(() => {
    if (!animationsEnabled) {
      rotation.value = 0
      return
    }
    rotation.value = withRepeat(
      withTiming(360, { duration: 850, easing: Easing.linear }),
      -1,
      false,
    )
    return () => {
      cancelAnimation(rotation)
    }
  }, [animationsEnabled, rotation])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }))

  return (
    <Animated.View style={animatedStyle} accessibilityElementsHidden>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={2.4} opacity={0.25} />
        <Circle
          cx={12}
          cy={12}
          r={9}
          stroke={color}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeDasharray="18 40"
        />
      </Svg>
    </Animated.View>
  )
}

function isPrimitiveTextChildren(children: ReactNode): boolean {
  if (typeof children === 'string' || typeof children === 'number') {
    return true
  }
  if (Array.isArray(children) && children.length > 0) {
    return children.every(
      (item) =>
        typeof item === 'string' ||
        typeof item === 'number' ||
        item === null ||
        item === undefined ||
        typeof item === 'boolean',
    )
  }
  return false
}

export interface ButtonProps
  extends Omit<PressableFeedbackProps, 'children'>,
    VariantProps<typeof buttonVariants> {
  children?: ReactNode
  /** 加载状态：展示旋转指示器并禁用点击。 */
  loading?: boolean
  /** 禁用态别名，与 disabled 等效。 */
  isDisabled?: boolean
  /** 占满父容器宽度。 */
  fullWidth?: boolean
}

export function Button({
  variant = 'default',
  size = 'default',
  loading = false,
  isDisabled,
  disabled,
  fullWidth = false,
  className,
  children,
  feedback,
  highlightColor,
  highlightOpacity,
  accessibilityRole = 'button',
  accessibilityState,
  ...props
}: ButtonProps) {
  const { colors } = useUmiTheme()
  const resolvedVariant: ButtonVariant = variant ?? 'default'
  const resolvedSize: ButtonSize = size ?? 'default'
  const resolvedDisabled = Boolean(disabled || isDisabled || loading)
  const isIconSize =
    resolvedSize === 'icon' || resolvedSize === 'icon-sm' || resolvedSize === 'icon-lg'
  const isSolidVariant = resolvedVariant === 'default' || resolvedVariant === 'destructive'

  const contextValue = useMemo<ButtonContextValue>(
    () => ({
      variant: resolvedVariant,
      size: resolvedSize,
      isDisabled: resolvedDisabled,
    }),
    [resolvedVariant, resolvedSize, resolvedDisabled],
  )

  const resolvedFeedback = feedback ?? (resolvedVariant === 'link' ? 'scale' : 'scale-highlight')
  const resolvedHighlightColor = highlightColor ?? (isSolidVariant ? '#ffffff' : colors.foreground)
  const resolvedHighlightOpacity = highlightOpacity ?? (isSolidVariant ? 0.16 : 0.08)
  const spinnerColor = getButtonForegroundColor(resolvedVariant, colors)

  const content = isPrimitiveTextChildren(children) ? (
    <ButtonLabel>{children}</ButtonLabel>
  ) : (
    children
  )

  return (
    <ButtonContext.Provider value={contextValue}>
      <PressableFeedback
        disabled={resolvedDisabled}
        feedback={resolvedFeedback}
        highlightColor={resolvedHighlightColor}
        highlightOpacity={resolvedHighlightOpacity}
        accessibilityRole={accessibilityRole}
        accessibilityState={{
          disabled: resolvedDisabled,
          busy: loading || undefined,
          ...accessibilityState,
        }}
        className={cn(
          buttonVariants({ variant: resolvedVariant, size: resolvedSize }),
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? (
          <ButtonSpinner size={spinnerSizeMap[resolvedSize]} color={spinnerColor} />
        ) : null}
        {loading && isIconSize ? null : content}
      </PressableFeedback>
    </ButtonContext.Provider>
  )
}

export interface ButtonLabelProps extends RNTextProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function ButtonLabel({
  variant: variantProp,
  size: sizeProp,
  className,
  numberOfLines = 1,
  ...props
}: ButtonLabelProps) {
  const context = useContext(ButtonContext)
  const variant = variantProp ?? context.variant
  const size = sizeProp ?? context.size

  return (
    <RNText
      numberOfLines={numberOfLines}
      className={cn(buttonLabelVariants({ variant, size }), className)}
      {...props}
    />
  )
}
