import { Platform, type ViewStyle } from 'react-native';

/** A CSS gradient as a View background: native takes it as `experimental_backgroundImage`, react-native-web as the CSS property. */
export function gradient(value: string): ViewStyle {
  return Platform.OS === 'web' ? ({ backgroundImage: value } as ViewStyle) : { experimental_backgroundImage: value };
}
