import { type ReactNode, useCallback, useMemo } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { runOnJS } from "react-native-reanimated";
import { router, usePathname } from "expo-router";

type TabSwipeHostProps = {
  children: ReactNode;
  tabOrder: string[];
};

function tabFromPathname(pathname: string, tabOrder: string[]): string {
  const cleaned = pathname.replace(/\/$/, "") || "/";
  const leaf = cleaned.split("/").filter(Boolean).pop() ?? "index";
  if (leaf === "tabs" || cleaned === "/" || cleaned === "/(tabs)") {
    return "index";
  }
  return tabOrder.includes(leaf) ? leaf : "index";
}

function hrefForTab(name: string) {
  return name === "index" ? "/(tabs)" : `/(tabs)/${name}`;
}

/**
 * Discrete horizontal flings between bottom tabs.
 * Unlike PagerView, this never leaves the UI stuck between two pages.
 */
export function TabSwipeHost({ children, tabOrder }: TabSwipeHostProps) {
  const pathname = usePathname();
  const current = tabFromPathname(pathname, tabOrder);

  const goRelative = useCallback(
    (delta: number) => {
      const index = tabOrder.indexOf(current);
      if (index < 0) return;
      const next = tabOrder[index + delta];
      if (!next) return;
      router.navigate(hrefForTab(next));
    },
    [current, tabOrder],
  );

  const gesture = useMemo(
    () =>
      Gesture.Pan()
        // Prefer horizontal swipes; let vertical ScrollViews keep control otherwise.
        .activeOffsetX([-24, 24])
        .failOffsetY([-16, 16])
        .onEnd((event) => {
          const wentNext =
            event.translationX < -56 || event.velocityX < -650;
          const wentPrev =
            event.translationX > 56 || event.velocityX > 650;

          if (wentNext && !wentPrev) {
            runOnJS(goRelative)(1);
          } else if (wentPrev && !wentNext) {
            runOnJS(goRelative)(-1);
          }
        }),
    [goRelative],
  );

  return (
    <GestureDetector gesture={gesture}>
      <View style={{ flex: 1 }}>{children}</View>
    </GestureDetector>
  );
}
