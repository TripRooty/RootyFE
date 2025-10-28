// components/ui/GoogleButton.tsx
import React, { forwardRef } from "react";
import { Image, Pressable, PressableProps, Text, View, } from "react-native";

type GoogleMode = "signin" | "signup" | "continue";

type GoogleButtonProps = Omit<PressableProps, "children"> & {
  mode?: GoogleMode;
  title?: string;
  className?: string;
  textClassName?: string;
};

const defaultLabel: Record<GoogleMode, string> = {
  signin: "Sign in with Google",
  signup: "Sign up with Google",
  continue: "Continue with Google",
};

const ICON_SIZE = 18;

const GoogleButton = forwardRef<any, GoogleButtonProps>(
  ({ mode = "signin", title, className = "", textClassName = "", ...props }, ref) => {
    const label = title ?? defaultLabel[mode];

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        className={[
          "h-12 rounded-2xl bg-white border border-[#747775] items-center justify-center px-4 shadow active:bg-[#0000000F]",
          className,
        ].join(" ")}
        {...props}
      >
        <View className="flex-row items-center">
          {/* 고정 크기 래퍼: 웹에서 전역 img 스타일 영향을 차단 */}
          <View
            className="mr-3 overflow-hidden"
            style={{ width: ICON_SIZE, height: ICON_SIZE }}
          >
            <Image
              source={require("@/assets/images/g.webp")}
              accessibilityIgnoresInvertColors
              resizeMode="contain"
              // 폭/높이 고정 + 웹 전역 CSS 무력화
              style={
                { width: ICON_SIZE, height: ICON_SIZE }
              }
            />
          </View>

          <Text
            className={[
              "text-[14px] leading-[20px] text-[#1F1F1F] font-roboto font-semibold",
              textClassName,
            ].join(" ")}
          >
            {label}
          </Text>
        </View>
      </Pressable>
    );
  }
);

export default GoogleButton;
