// components/ui/Card.tsx
import React, { ReactNode } from "react";
import {
  View,
  Pressable,
  PressableProps,
  Platform,
  ViewStyle,
} from "react-native";
import { colors } from "../../lib/theme"; // 경로 확인

type CardProps = {
  children: ReactNode;
  /** 카드 본체 스타일(className) */
  className?: string;
  /** 바깥 래퍼(Pressable)에 줄 클래스: 폭/정렬 등 */
  containerClassName?: string;
} & Pick<PressableProps, "onPress" | "onLongPress" | "disabled" | "hitSlop">;

export default function Card({
  children,
  className = "",
  containerClassName = "",
  onPress,
  onLongPress,
  disabled,
  hitSlop,
}: CardProps) {
  const interactive = !!onPress || !!onLongPress;

  // 정적 카드
  if (!interactive) {
    return (
      <View
        className={[
          "mt-4 rounded-xl border p-4",
          "border-rooty-300 bg-white shadow-sm",
          className,
        ].join(" ")}
      >
        {children}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      hitSlop={hitSlop}
      android_ripple={{ color: "rgba(0,0,0,0.08)", borderless: false }}
      className={containerClassName}
      accessibilityRole="button"
    >
      {({ hovered, pressed }) => {
        // 상태별 톤: 기본 흰색, hover 시 약간 진하게, press 시 좀 더 진하게
        const bg = pressed
          ? "rgba(0,0,0,0.06)" // 약간 더 진함
          : hovered
            ? "rgba(0,0,0,0.03)" // 아주 살짝
            : "#FFFFFF";

        const borderColor = pressed
          ? colors.rooty300
          : hovered
            ? colors.rooty300
            : colors.rooty300;

        const baseShadow: ViewStyle =
          Platform.OS === "android"
            ? { elevation: pressed || hovered ? 3 : 1 }
            : {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: pressed || hovered ? 0.14 : 0.08,
                shadowRadius: pressed || hovered ? 6 : 2,
              };

        return (
          <View
            className={["mt-4 w-full rounded-xl border p-4", className].join(
              " "
            )}
            style={[
              {
                backgroundColor: bg,
                borderColor,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
              baseShadow,
            ]}
          >
            {children}
          </View>
        );
      }}
    </Pressable>
  );
}
