import React, { useRef, useImperativeHandle, forwardRef } from "react";
import { StyleSheet } from "react-native";
import PagerView from "react-native-pager-view";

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
    const pagerRef = useRef<PagerView>(null);

    useImperativeHandle(ref, () => ({
      setPage: (page: number) => {
        pagerRef.current?.setPage(page);
      },
    }));

    return (
      <PagerView
        ref={pagerRef}
        style={[styles.pager, style]}
        initialPage={initialPage}
        onPageSelected={onPageSelected}
      >
        {children}
      </PagerView>
    );
  }
);

PagerWrapper.displayName = "PagerWrapper";

const styles = StyleSheet.create({
  pager: {
    flex: 1,
  },
});

export default PagerWrapper;
