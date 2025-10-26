import React, { forwardRef } from "react";
import { Pressable, Text, View, PressableProps } from "react-native";
import { Link, type Href } from "expo-router";

type ButtonColor = "point" | "neutral" | "danger" | "success";
type ButtonVariant = "solid" | "outline" | "ghost";
type ButtonSize = "xs" | "sm" | "md" | "lg";

type ButtonProps = Omit<PressableProps, "children"> & {
  title: string;
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  href?: Href;
  replace?: boolean;
  push?: boolean;
};

const sizeMap = {
  xs: { h: "h-8",  text: "text-[12px]", gap: "gap-1",   px: "px-3", radius: "rounded-xl"},
  sm: { h: "h-10", text: "text-[14px]", gap: "gap-1.5", px: "px-3", radius: "rounded-xl" },
  md: { h: "h-12", text: "text-[16px]", gap: "gap-2",   px: "px-4", radius: "rounded-2xl" },
  lg: { h: "h-14", text: "text-[18px]", gap: "gap-2.5", px: "px-5", radius: "rounded-2xl" },
} as const;

const styleMap: Record<ButtonVariant, Record<ButtonColor, { container: string; text: string }>> = {
  solid: {
    point: {
      container: "bg-point active:bg-main-100 disabled:bg-main-50",
      text: "text-white"
    },
    neutral: {
      container: "bg-rooty-200 active:bg-rooty-300",
      text: "text-foreground disabled:opacity-80" // 텍스트만 80
    },
    danger: {
      container: "bg-red-500 active:bg-red-600 disabled:opacity-80",
      text: "text-white"
    },
    success: {
      container: "bg-emerald-500 active:bg-emerald-600 disabled:opacity-80",
      text: "text-white"
    },
  },
  outline: {
    point: {
      container: "bg-white border border-point active:bg-point/10",
      text: "text-point"
    },
    neutral: {
      container: "bg-white active:bg-rooty-100",
      text: "text-foreground disabled:opacity-80"
    },
    danger: {
      container: "bg-white active:bg-red-50 disabled:opacity-80",
      text: "text-red-600"
    },
    success: { 
      container: "bg-white active:bg-emerald-50 disabled:opacity-80",
      text: "text-emerald-600"
    },
  },
  ghost: {
    point: {
      container: "bg-transparent active:bg-point/10",
      text: "text-point"
    },
    neutral: {
      container: "bg-transparent active:bg-rooty-100",
      text: "text-foreground disabled:opacity-80"
    },
    danger: {
      container: "bg-transparent active:bg-red-50 disabled:opacity-80",
      text: "text-red-600"
    },
    success: {
      container: "bg-transparent active:bg-emerald-50 disabled:opacity-80",
      text: "text-emerald-600"
    },
  },
};

const Button = forwardRef<any, ButtonProps>(function Button(
  {
    title,
    color = "point",
    variant = "solid",
    size = "md",
    fullWidth = false,
    disabled = false,
    className = "",
    textClassName = "",
    leftIcon,
    rightIcon,
    href,
    replace,
    push = true,
    ...pressableProps
  },
  ref
) {
  const S = sizeMap[size];
  const styles = styleMap[variant][color];

  const pressableCls = [
    "flex-row items-center justify-center",
    S.h, S.px, S.radius,
    fullWidth ? "w-full" : "",
    "shadow",               // ✅ 모든 버튼 그림자
    styles.container,       // 변형/색 조합
    className,
  ].join(" ");

  const textCls = [
    S.text,
    "font-paperSemiBold",
    styles.text,
    textClassName,
  ].join(" ");

  const Inner = (
    <>
      {leftIcon ? <View className="-ml-1 mr-2">{leftIcon}</View> : null}
      <Text className={textCls}>{title}</Text>
      {rightIcon ? <View className="ml-2 -mr-1">{rightIcon}</View> : null}
    </>
  );

  const PressableEl = (
    <Pressable
      ref={ref}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={pressableCls}
      {...pressableProps}
    >
      {Inner}
    </Pressable>
  );

  if (href && !disabled) {
    return (
      <Link href={href} replace={replace} push={push} asChild>
        {PressableEl}
      </Link>
    );
  }
  return PressableEl;
});

export default Button;
