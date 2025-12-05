import React, { useRef, useImperativeHandle, forwardRef, useCallback } from "react";
import { 
  View, 
  ScrollView, 
  Dimensions, 
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export interface PagerWrapperRef {
  setPage: (page: number) => void;
}

interface PagerWrapperProps {
  children: React.ReactNode[];
  style?: any;
  initialPage?: number;
  onPageSelected?: (event: { nativeEvent: { position: number } }) => void;
}

export const PagerWrapper = forwardRef<PagerWrapperRef, PagerWrapperProps>(
  ({ children, style, initialPage = 0, onPageSelected }, ref) => {
    const scrollRef = useRef<ScrollView>(null);
    const currentPageRef = useRef(initialPage);

    useImperativeHandle(ref, () => ({
      setPage: (page: number) => {
        scrollRef.current?.scrollTo({ x: page * SCREEN_WIDTH, animated: true });
        currentPageRef.current = page;
      },
    }));

    const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const page = Math.round(offsetX / SCREEN_WIDTH);
      
      if (page !== currentPageRef.current) {
        currentPageRef.current = page;
        onPageSelected?.({ nativeEvent: { position: page } });
      }
    }, [onPageSelected]);

    return (
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        contentOffset={{ x: initialPage * SCREEN_WIDTH, y: 0 }}
        style={[styles.pager, style]}
        scrollEventThrottle={16}
      >
        {React.Children.map(children, (child, index) => (
          <View key={index} style={[styles.page, { width: SCREEN_WIDTH }]}>
            {child}
          </View>
        ))}
      </ScrollView>
    );
  }
);

PagerWrapper.displayName = "PagerWrapper";

const styles = StyleSheet.create({
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
});

export default PagerWrapper;
