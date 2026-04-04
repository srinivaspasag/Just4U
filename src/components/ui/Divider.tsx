import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing } from '../../theme';

interface DividerProps {
  direction?: 'horizontal' | 'vertical';
  color?: string;
  thickness?: number;
  spacing?: number;
  style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
  direction = 'horizontal',
  color = colors.borderLight,
  thickness = StyleSheet.hairlineWidth,
  spacing: gap = 0,
  style,
}) => {
  const isHorizontal = direction === 'horizontal';

  return (
    <View
      style={[
        isHorizontal
          ? { height: thickness, backgroundColor: color, marginVertical: gap }
          : { width: thickness, backgroundColor: color, marginHorizontal: gap },
        style,
      ]}
    />
  );
};
