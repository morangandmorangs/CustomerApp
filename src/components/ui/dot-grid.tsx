import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { dotGlow, dotGradientStops } from '@/constants/tokens';

type DotGridProps = {
  spacing?: number;
  /** Radius of the dots along the top edge. */
  topRadius?: number;
  /** Radius of the dots along the bottom edge. */
  bottomRadius?: number;
};

/**
 * A halftone of green dots over a soft green glow, filling its parent, drawn behind the content.
 * The dots are staggered (diagonal), shrink from `topRadius` at the top to `bottomRadius` at the
 * bottom and fade with `dotGradientStops`; the glow fades too, so nothing ends in a hard edge.
 */
export function DotGrid({ spacing = 13, topRadius = 2.2, bottomRadius = 0.5 }: DotGridProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
  };

  const columns = Math.ceil(size.width / spacing) + 1;
  const rows = Math.ceil(size.height / spacing);
  const dots = [];
  for (let row = 0; row < rows; row++) {
    const cy = row * spacing + spacing / 2;
    const radius = topRadius + (bottomRadius - topRadius) * Math.min(cy / size.height, 1);
    // Every other row is shifted half a step, so the dots line up along diagonals.
    const shift = row % 2 === 0 ? 0 : spacing / 2;
    for (let column = 0; column < columns; column++) {
      dots.push(<Circle key={`${row}-${column}`} cx={column * spacing + shift} cy={cy} r={radius} />);
    }
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <Svg width={size.width} height={size.height} fill="url(#dotFade)">
        <Defs>
          {/* One gradient down the whole grid, so each dot takes the colour of its height. */}
          <LinearGradient id="dotFade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={size.height}>
            {dotGradientStops.map((stop, index) => (
              <Stop
                key={stop.color}
                offset={index / (dotGradientStops.length - 1)}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </LinearGradient>
          {/* The glow behind the dots: green at the top, gone by the bottom edge. */}
          <LinearGradient id="dotGlow" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={size.height}>
            <Stop offset="0" stopColor={dotGlow.color} stopOpacity={dotGlow.topOpacity} />
            <Stop offset="1" stopColor={dotGlow.color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width={size.width} height={size.height} fill="url(#dotGlow)" />
        {dots}
      </Svg>
    </View>
  );
}
