import React from 'react';
import { Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors } from '~/theme';

interface Just4ULogoProps {
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Just4ULogo: React.FC<Just4ULogoProps> = ({
  size = 'medium',
  style,
  textStyle
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return { fontSize: 16, letterSpacing: -0.3 };
      case 'medium':
        return { fontSize: 24, letterSpacing: -0.4 };
      case 'large':
        return { fontSize: 32, letterSpacing: -0.5 };
      case 'xlarge':
        return { fontSize: 40, letterSpacing: -0.6 };
      default:
        return { fontSize: 24, letterSpacing: -0.4 };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <Text style={[styles.logo, sizeStyles, textStyle, style]}>
      <Text style={[styles.textOnly, sizeStyles]}>Just</Text>
      <Text style={[styles.number2, sizeStyles]}>4</Text>
      <Text style={[styles.textU, sizeStyles]}>U</Text>
    </Text>
  );
};

const styles = StyleSheet.create({
  logo: {
    fontFamily: 'Riccione-Serial-Bold',
    fontWeight: 'normal',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  textOnly: {
    color: colors.textPrimary,
    fontFamily: 'Riccione-Serial-Bold',
    fontWeight: 'normal',
  },
  number2: {
    color: colors.primary,
    fontFamily: 'Riccione-Serial-Bold',
    fontWeight: 'normal',
    textShadowColor: 'rgba(245, 63, 122, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  textU: {
    color: colors.textPrimary,
    fontFamily: 'Riccione-Serial-Bold',
    fontWeight: 'normal',
  },
});

// Keep backward-compatible export name
export { Just4ULogo as default };
export { Just4ULogo };
