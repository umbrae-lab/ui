/* Ambient type declarations for React Native peer dependencies during workspace typecheck/build.
 * Not emitted into dist/; consumers resolve against their own installed React Native packages.
 */
declare module 'react-native' {
  import type * as React from 'react'

  export type ColorValue = string

  export interface LayoutRectangle {
    x: number
    y: number
    width: number
    height: number
  }

  export interface LayoutChangeEvent {
    nativeEvent: {
      layout: LayoutRectangle
    }
  }

  export interface ScaledSize {
    width: number
    height: number
    scale: number
    fontScale: number
  }

  export interface NativeSyntheticEvent<T = Record<string, unknown>> {
    nativeEvent: T
    preventDefault(): void
    stopPropagation(): void
  }

  export interface NativeScrollEvent {
    contentInset?: { bottom: number; left: number; right: number; top: number }
    contentOffset: { x: number; y: number }
    contentSize: { height: number; width: number }
    layoutMeasurement: { height: number; width: number }
    zoomScale?: number
  }

  export interface GestureResponderEvent {
    nativeEvent: {
      locationX: number
      locationY: number
      pageX: number
      pageY: number
      timestamp: number
    }
    preventDefault(): void
    stopPropagation(): void
  }

  export interface AccessibilityState {
    disabled?: boolean
    selected?: boolean
    checked?: boolean | 'mixed'
    busy?: boolean
    expanded?: boolean
  }

  export interface AccessibilityValue {
    min?: number
    max?: number
    now?: number
    text?: string
  }

  export type AccessibilityRole =
    | 'none'
    | 'button'
    | 'link'
    | 'search'
    | 'image'
    | 'keyboardkey'
    | 'text'
    | 'adjustable'
    | 'imagebutton'
    | 'header'
    | 'summary'
    | 'alert'
    | 'checkbox'
    | 'combobox'
    | 'menu'
    | 'menubar'
    | 'menuitem'
    | 'progressbar'
    | 'radio'
    | 'radiogroup'
    | 'scrollbar'
    | 'spinbutton'
    | 'switch'
    | 'tab'
    | 'tablist'
    | 'timer'
    | 'list'
    | 'toolbar'

  export type TransformStyle =
    | { translateX: number }
    | { translateY: number }
    | { scale: number }
    | { scaleX: number }
    | { scaleY: number }
    | { rotate: string }

  export interface ViewStyle {
    alignContent?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'space-between' | 'space-around'
    alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
    alignSelf?: 'auto' | 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline'
    aspectRatio?: number | string
    backgroundColor?: ColorValue
    borderBottomColor?: ColorValue
    borderBottomLeftRadius?: number
    borderBottomRightRadius?: number
    borderBottomWidth?: number
    borderColor?: ColorValue
    borderLeftColor?: ColorValue
    borderLeftWidth?: number
    borderRadius?: number
    borderRightColor?: ColorValue
    borderRightWidth?: number
    borderStyle?: 'solid' | 'dotted' | 'dashed'
    borderTopColor?: ColorValue
    borderTopLeftRadius?: number
    borderTopRightRadius?: number
    borderTopWidth?: number
    borderWidth?: number
    bottom?: number | string
    columnGap?: number
    display?: 'none' | 'flex'
    elevation?: number
    flex?: number
    flexBasis?: number | string
    flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
    flexGrow?: number
    flexShrink?: number
    flexWrap?: 'wrap' | 'nowrap' | 'wrap-reverse'
    gap?: number
    height?: number | string
    justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly'
    left?: number | string
    margin?: number | string
    marginBottom?: number | string
    marginHorizontal?: number | string
    marginLeft?: number | string
    marginRight?: number | string
    marginTop?: number | string
    marginVertical?: number | string
    maxHeight?: number | string
    maxWidth?: number | string
    minHeight?: number | string
    minWidth?: number | string
    opacity?: number
    overflow?: 'visible' | 'hidden' | 'scroll'
    padding?: number | string
    paddingBottom?: number | string
    paddingHorizontal?: number | string
    paddingLeft?: number | string
    paddingRight?: number | string
    paddingTop?: number | string
    paddingVertical?: number | string
    pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto'
    position?: 'absolute' | 'relative' | 'static'
    right?: number | string
    rowGap?: number
    shadowColor?: ColorValue
    shadowOffset?: { width: number; height: number }
    shadowOpacity?: number
    shadowRadius?: number
    top?: number | string
    transform?: TransformStyle[]
    width?: number | string
    zIndex?: number
  }

  export interface TextStyle extends ViewStyle {
    color?: ColorValue
    fontFamily?: string
    fontSize?: number
    fontStyle?: 'normal' | 'italic'
    fontWeight?:
      | 'normal'
      | 'bold'
      | '100'
      | '200'
      | '300'
      | '400'
      | '500'
      | '600'
      | '700'
      | '800'
      | '900'
      | number
    letterSpacing?: number
    lineHeight?: number
    textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify'
    textDecorationLine?: 'none' | 'underline' | 'line-through' | 'underline line-through'
    textTransform?: 'none' | 'capitalize' | 'uppercase' | 'lowercase'
  }

  export interface ImageStyle extends ViewStyle {
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center'
    tintColor?: ColorValue
  }

  export type StyleProp<T> = T | null | undefined | false | ReadonlyArray<StyleProp<T>>

  export interface ViewHandle {
    measureInWindow(
      callback: (x: number, y: number, width: number, height: number) => void,
    ): void
    measure?(
      callback: (
        x: number,
        y: number,
        width: number,
        height: number,
        pageX: number,
        pageY: number,
      ) => void,
    ): void
  }

  export interface TextInputHandle extends ViewHandle {
    focus(): void
    blur(): void
    clear(): void
    isFocused(): boolean
  }

  export interface AccessibilityProps {
    accessible?: boolean
    accessibilityLabel?: string
    accessibilityHint?: string
    accessibilityRole?: AccessibilityRole
    accessibilityState?: AccessibilityState
    accessibilityValue?: AccessibilityValue
    accessibilityLiveRegion?: 'none' | 'polite' | 'assertive'
    accessibilityElementsHidden?: boolean
    importantForAccessibility?: 'auto' | 'yes' | 'no' | 'no-hide-descendants'
  }

  export interface ViewProps extends AccessibilityProps {
    ref?: React.Ref<ViewHandle>
    children?: React.ReactNode
    className?: string
    style?: StyleProp<ViewStyle>
    testID?: string
    nativeID?: string
    pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto'
    onLayout?: (event: LayoutChangeEvent) => void
    collapsable?: boolean
  }

  export interface TextProps extends AccessibilityProps {
    ref?: React.Ref<ViewHandle>
    children?: React.ReactNode
    className?: string
    style?: StyleProp<TextStyle>
    testID?: string
    numberOfLines?: number
    ellipsizeMode?: 'head' | 'middle' | 'tail' | 'clip'
    selectable?: boolean
    onPress?: (event: GestureResponderEvent) => void
  }

  export interface PressableStateCallbackType {
    pressed: boolean
    hovered?: boolean
    focused?: boolean
  }

  export interface PressableProps extends Omit<ViewProps, 'children' | 'style'> {
    children?: React.ReactNode | ((state: PressableStateCallbackType) => React.ReactNode)
    style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>)
    disabled?: boolean | null
    onPress?: ((event: GestureResponderEvent) => void) | null
    onPressIn?: ((event: GestureResponderEvent) => void) | null
    onPressOut?: ((event: GestureResponderEvent) => void) | null
    onLongPress?: ((event: GestureResponderEvent) => void) | null
    hitSlop?: number | { top?: number; bottom?: number; left?: number; right?: number }
    android_ripple?: { color?: ColorValue; borderless?: boolean; radius?: number } | null
  }

  export interface TextInputProps extends AccessibilityProps {
    ref?: React.Ref<TextInputHandle>
    className?: string
    style?: StyleProp<TextStyle>
    testID?: string
    value?: string
    defaultValue?: string
    placeholder?: string
    placeholderTextColor?: ColorValue
    editable?: boolean
    multiline?: boolean
    numberOfLines?: number
    maxLength?: number
    secureTextEntry?: boolean
    autoFocus?: boolean
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
    autoComplete?: string
    autoCorrect?: boolean
    keyboardType?:
      | 'default'
      | 'number-pad'
      | 'decimal-pad'
      | 'numeric'
      | 'email-address'
      | 'phone-pad'
      | 'url'
    returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send'
    selectionColor?: ColorValue
    textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center'
    onChangeText?: (text: string) => void
    onFocus?: (event: NativeSyntheticEvent<{ target: number }>) => void
    onBlur?: (event: NativeSyntheticEvent<{ target: number }>) => void
    onSubmitEditing?: (event: NativeSyntheticEvent<{ text: string }>) => void
    onKeyPress?: (event: NativeSyntheticEvent<{ key: string }>) => void
    caretHidden?: boolean
    inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url'
  }

  export interface ImageSourcePropType {
    uri?: string
    headers?: Record<string, string>
  }

  export interface ImageProps extends AccessibilityProps {
    className?: string
    style?: StyleProp<ImageStyle>
    source: ImageSourcePropType | number
    resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center'
    onLoad?: () => void
    onError?: () => void
    testID?: string
  }

  export interface ScrollViewProps extends ViewProps {
    horizontal?: boolean
    showsVerticalScrollIndicator?: boolean
    showsHorizontalScrollIndicator?: boolean
    contentContainerStyle?: StyleProp<ViewStyle>
    contentContainerClassName?: string
    keyboardShouldPersistTaps?: 'always' | 'never' | 'handled'
    bounces?: boolean
    scrollEventThrottle?: number
    onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
    onContentSizeChange?: (width: number, height: number) => void
    nestedScrollEnabled?: boolean
  }

  export interface ModalProps {
    visible?: boolean
    transparent?: boolean
    animationType?: 'none' | 'slide' | 'fade'
    statusBarTranslucent?: boolean
    navigationBarTranslucent?: boolean
    presentationStyle?: 'fullScreen' | 'pageSheet' | 'formSheet' | 'overFullScreen'
    onRequestClose?: () => void
    onShow?: () => void
    children?: React.ReactNode
  }

  export const View: React.ComponentType<ViewProps>
  export const Text: React.ComponentType<TextProps>
  export const Pressable: React.ComponentType<PressableProps>
  export const TextInput: React.ComponentType<TextInputProps>
  export const Image: React.ComponentType<ImageProps>
  export const ScrollView: React.ComponentType<ScrollViewProps>
  export const Modal: React.ComponentType<ModalProps>

  export const StyleSheet: {
    create<T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(styles: T): T
    flatten<T>(style?: StyleProp<T>): T
    hairlineWidth: number
    absoluteFillObject: {
      position: 'absolute'
      left: number
      right: number
      top: number
      bottom: number
    }
  }

  export const Platform: {
    OS: 'ios' | 'android' | 'web' | 'macos' | 'windows'
    Version: number | string
    select<T>(specifics: Partial<Record<'ios' | 'android' | 'web' | 'default', T>>): T | undefined
  }

  export const I18nManager: {
    isRTL: boolean
  }

  export const BackHandler: {
    addEventListener(eventName: 'hardwareBackPress', handler: () => boolean | null | undefined): {
      remove(): void
    }
  }

  export const Keyboard: {
    dismiss(): void
  }

  export const Linking: {
    openURL(url: string): Promise<void>
    canOpenURL(url: string): Promise<boolean>
  }

  export function useColorScheme(): 'light' | 'dark' | null | undefined
  export function useWindowDimensions(): ScaledSize
}

declare module 'react-native-reanimated' {
  import type * as React from 'react'
  import type { StyleProp, TextProps, ViewProps, ViewStyle } from 'react-native'

  export interface SharedValue<T = number> {
    value: T
  }

  export interface WithSpringConfig {
    damping?: number
    mass?: number
    stiffness?: number
    overshootClamping?: boolean
    restDisplacementThreshold?: number
    restSpeedThreshold?: number
    velocity?: number
  }

  export interface WithTimingConfig {
    duration?: number
    easing?: (value: number) => number
  }

  export function useSharedValue<T>(initialValue: T): SharedValue<T>
  export function useAnimatedStyle<T extends ViewStyle>(
    updater: () => T,
    dependencies?: readonly unknown[],
  ): StyleProp<T>
  export function withSpring<T>(
    toValue: T,
    config?: WithSpringConfig,
    callback?: (finished?: boolean) => void,
  ): T
  export function withTiming<T>(
    toValue: T,
    config?: WithTimingConfig,
    callback?: (finished?: boolean) => void,
  ): T
  export function withRepeat<T>(animation: T, numberOfReps?: number, reverse?: boolean): T
  export function withSequence<T>(...animations: T[]): T
  export function cancelAnimation<T>(sharedValue: SharedValue<T>): void
  export function interpolate(
    value: number,
    inputRange: readonly number[],
    outputRange: readonly number[],
    extrapolate?: 'clamp' | 'extend' | 'identity',
  ): number
  export function interpolateColor(
    value: number,
    inputRange: readonly number[],
    outputRange: readonly string[],
  ): string
  export function runOnJS<Args extends readonly unknown[], R>(
    fn: (...args: Args) => R,
  ): (...args: Args) => void
  export function useReducedMotion(): boolean

  export const Easing: {
    linear: (value: number) => number
    ease: (value: number) => number
    inOut: (easing: (value: number) => number) => (value: number) => number
    out: (easing: (value: number) => number) => (value: number) => number
    cubic: (value: number) => number
    quad: (value: number) => number
  }

  export interface AnimatedViewProps extends ViewProps {
    entering?: unknown
    exiting?: unknown
    layout?: unknown
  }

  const Animated: {
    View: React.ComponentType<AnimatedViewProps>
    Text: React.ComponentType<TextProps>
    createAnimatedComponent<P extends object>(
      component: React.ComponentType<P>,
    ): React.ComponentType<P>
  }

  export default Animated
}

declare module 'react-native-gesture-handler' {
  import type * as React from 'react'
  import type { ViewProps } from 'react-native'

  export interface PanGestureEvent {
    translationX: number
    translationY: number
    velocityX: number
    velocityY: number
    x: number
    y: number
    absoluteX: number
    absoluteY: number
  }

  export interface PanGestureBuilder {
    enabled(value: boolean): PanGestureBuilder
    minDistance(value: number): PanGestureBuilder
    activeOffsetX(value: number | [number, number]): PanGestureBuilder
    activeOffsetY(value: number | [number, number]): PanGestureBuilder
    onBegin(handler: (event: PanGestureEvent) => void): PanGestureBuilder
    onStart(handler: (event: PanGestureEvent) => void): PanGestureBuilder
    onUpdate(handler: (event: PanGestureEvent) => void): PanGestureBuilder
    onEnd(handler: (event: PanGestureEvent) => void): PanGestureBuilder
    onFinalize(handler: (event: PanGestureEvent) => void): PanGestureBuilder
    runOnJS(value: boolean): PanGestureBuilder
  }

  export const Gesture: {
    Pan(): PanGestureBuilder
  }

  export const GestureDetector: React.ComponentType<{
    gesture: PanGestureBuilder
    children?: React.ReactNode
  }>

  export const GestureHandlerRootView: React.ComponentType<ViewProps>
}

declare module 'react-native-safe-area-context' {
  import type * as React from 'react'
  import type { ViewProps } from 'react-native'

  export interface EdgeInsets {
    top: number
    right: number
    bottom: number
    left: number
  }

  export interface Metrics {
    frame: { x: number; y: number; width: number; height: number }
    insets: EdgeInsets
  }

  export const SafeAreaProvider: React.ComponentType<{
    initialMetrics?: Metrics | null
    children?: React.ReactNode
  }>

  export const SafeAreaView: React.ComponentType<
    ViewProps & {
      edges?: readonly ('top' | 'right' | 'bottom' | 'left')[]
    }
  >

  export function useSafeAreaInsets(): EdgeInsets
}

declare module 'react-native-svg' {
  import type * as React from 'react'
  import type { StyleProp, ViewStyle } from 'react-native'

  export interface SvgProps {
    width?: number | string
    height?: number | string
    viewBox?: string
    fill?: string
    stroke?: string
    strokeWidth?: number | string
    className?: string
    style?: StyleProp<ViewStyle>
    children?: React.ReactNode
  }

  export interface PathProps {
    d: string
    fill?: string
    stroke?: string
    strokeWidth?: number | string
    strokeLinecap?: 'butt' | 'round' | 'square'
    strokeLinejoin?: 'miter' | 'round' | 'bevel'
    opacity?: number
  }

  export interface CircleProps {
    cx: number | string
    cy: number | string
    r: number | string
    fill?: string
    stroke?: string
    strokeWidth?: number | string
    strokeDasharray?: string | number[]
    strokeDashoffset?: number
    strokeLinecap?: 'butt' | 'round' | 'square'
    opacity?: number
  }

  export interface LineProps {
    x1: number | string
    y1: number | string
    x2: number | string
    y2: number | string
    stroke?: string
    strokeWidth?: number | string
    strokeLinecap?: 'butt' | 'round' | 'square'
  }

  export const Svg: React.ComponentType<SvgProps>
  export const Path: React.ComponentType<PathProps>
  export const Circle: React.ComponentType<CircleProps>
  export const Line: React.ComponentType<LineProps>
  export default Svg
}
