import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors } from '~/theme';
import ProductDetailsMain from '../ProductDetailsScreen';

class ProductDetailsErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  state = { hasError: false, error: '' };

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error: error?.message || String(error) || 'Unknown render error' };
  }

  componentDidCatch(error: any, info: React.ErrorInfo) {
    console.error('[ProductDetails] Crash:', error?.message, error?.stack, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', padding: 32 }}>
          <Text style={{ fontSize: 48 }}>⚠️</Text>
          <Text style={{ marginTop: 16, fontSize: 18, fontWeight: '600', color: colors.textPrimary }}>
            Something went wrong
          </Text>
          <Text style={{ marginTop: 8, fontSize: 11, color: '#c00', textAlign: 'center', maxWidth: 400, fontFamily: 'monospace' }}>
            {this.state.error}
          </Text>
          <TouchableOpacity
            onPress={() => this.setState({ hasError: false, error: '' })}
            style={{ marginTop: 24, backgroundColor: colors.primary, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 8 }}
          >
            <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function ProductDetailsScreen(props: any) {
  return (
    <ProductDetailsErrorBoundary>
      <ProductDetailsMain {...props} />
    </ProductDetailsErrorBoundary>
  );
}
