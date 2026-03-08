// Web-compatible mock for react-native-pager-view
import React from 'react';
import { View, ScrollView } from 'react-native';

const PagerView = React.forwardRef(({ children, style, onPageSelected, initialPage = 0, orientation = 'horizontal', ...props }, ref) => {
  const [currentPage, setCurrentPage] = React.useState(initialPage);
  const scrollViewRef = React.useRef(null);
  const isVertical = orientation === 'vertical';

  React.useEffect(() => {
    if (scrollViewRef.current && initialPage > 0) {
      const dimension = isVertical 
        ? (typeof window !== 'undefined' ? window.innerHeight : 667)
        : (typeof window !== 'undefined' ? window.innerWidth : 375);
      scrollViewRef.current.scrollTo({ 
        [isVertical ? 'y' : 'x']: initialPage * dimension, 
        animated: false 
      });
    }
  }, [initialPage, isVertical]);

  React.useImperativeHandle(ref, () => ({
    setPage: (page) => {
      if (scrollViewRef.current) {
        const dimension = isVertical 
          ? (typeof window !== 'undefined' ? window.innerHeight : 667)
          : (typeof window !== 'undefined' ? window.innerWidth : 375);
        scrollViewRef.current.scrollTo({ 
          [isVertical ? 'y' : 'x']: page * dimension, 
          animated: true 
        });
        setCurrentPage(page);
        if (onPageSelected) {
          onPageSelected({ nativeEvent: { position: page } });
        }
      }
    },
  }));

  const handleScroll = (event) => {
    const offset = isVertical 
      ? event.nativeEvent.contentOffset.y
      : event.nativeEvent.contentOffset.x;
    const dimension = isVertical 
      ? (typeof window !== 'undefined' ? window.innerHeight : 667)
      : (typeof window !== 'undefined' ? window.innerWidth : 375);
    const page = Math.round(offset / dimension);
    if (page !== currentPage && page >= 0) {
      setCurrentPage(page);
      if (onPageSelected) {
        onPageSelected({ nativeEvent: { position: page } });
      }
    }
  };

  const childrenArray = React.Children.toArray(children);
  const dimension = isVertical 
    ? (typeof window !== 'undefined' ? window.innerHeight : 667)
    : (typeof window !== 'undefined' ? window.innerWidth : 375);

  return (
    <ScrollView
      ref={scrollViewRef}
      horizontal={!isVertical}
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}
      style={[{ flex: 1 }, style]}
      contentContainerStyle={isVertical ? { flexDirection: 'column' } : { flexDirection: 'row' }}
      {...props}
    >
      {childrenArray.map((child, index) => (
        <View 
          key={index} 
          style={isVertical 
            ? { height: dimension, width: '100%', flex: 1 }
            : { width: dimension, flex: 1 }
          }
        >
          {child}
        </View>
      ))}
    </ScrollView>
  );
});

PagerView.displayName = 'PagerView';

export default PagerView;

