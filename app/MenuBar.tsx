import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Home, Search, PlusCircle, Map, User } from "lucide-react-native";
import { colors } from "../lib/theme";

const ORDER = ["home", "search", "add", "mytravel", "profile"] as const;
const LABEL: Record<(typeof ORDER)[number], string> = {
  home: "홈",
  search: "탐색",
  add: "추가",
  mytravel: "내 여행",
  profile: "마이페이지",
};

export default function MenuBar({
  state,
  descriptors,
  navigation,
  insets,
}: BottomTabBarProps) {
  //   const insets = useSafeAreaInsets();

  const matchKey = (routeName: string): (typeof ORDER)[number] => {
    const n = routeName.toLowerCase();
    if (n.includes("home")) return "home";
    if (n.includes("search")) return "search";
    if (n.includes("add")) return "add";
    if (n.includes("mytravel")) return "mytravel";
    return "profile";
  };

  const sortedRoutes = ORDER.map(
    (k) => state.routes.find((r) => matchKey(r.name) === k) ?? null
  ).filter(Boolean) as typeof state.routes;

  const Icon = ({
    k,
    active,
  }: {
    k: (typeof ORDER)[number];
    active: boolean;
  }) => {
    const color = active ? colors.point : colors.rooty600;
    const common = { color, strokeWidth: active ? 2.5 : 2 } as const;
    switch (k) {
      case "home":
        return <Home {...common} size={22} />;
      case "search":
        return <Search {...common} size={22} />;
      case "add":
        return <PlusCircle {...common} size={26} />;
      case "mytravel":
        return <Map {...common} size={22} />;
      default:
        return <User {...common} size={22} />;
    }
  };

  return (
    <View
      style={{
        paddingBottom: Math.max(insets.bottom, 8),
        backgroundColor: "white",
        borderTopWidth: StyleSheet.hairlineWidth, // 얇은 선
        borderTopColor: colors.rooty300,
      }}
    >
      <View className="flex-row items-end justify-between ">
        {sortedRoutes.map((route) => {
          const routeIndex = state.routes.findIndex((r) => r.key === route.key);
          const focused = state.index === routeIndex;
          const k = matchKey(route.name);

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              onPress={() => {
                const ev = navigation.emit({
                  type: "tabPress",
                  target: route.key, // key가 안전
                  canPreventDefault: true,
                });
                if (!ev.defaultPrevented)
                  navigation.navigate(route.name as never);
              }}
              className="flex-1 items-center justify-center gap-1 py-2"
            >
              <Icon k={k} active={focused} />
              <Text
                className={`font-paper text-[11px] ${focused ? "text-point" : "text-rooty-600"}`}
              >
                {LABEL[k]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
