import React from 'react';
import { View, useWindowDimensions, StyleSheet, ViewStyle } from 'react-native';
import { MAX_CONTENT_WIDTH, isWeb } from '~/theme';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  maxWidth?: number;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  style,
  maxWidth = MAX_CONTENT_WIDTH,
}) => {
  const { width } = useWindowDimensions();

  if (!isWeb || width <= maxWidth) {
    return <View style={style}>{children}</View>;
  }

  return (
    <View style={[styles.outer, style]}>
      <View style={[styles.inner, { maxWidth }]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    width: '100%',
  },
  inner: {
    width: '100%',
  },
});
