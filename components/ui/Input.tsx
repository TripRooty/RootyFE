// components/ui/Input.tsx

import React from "react";
import { TextInput, TextInputProps } from "react-native";

type InputProps = TextInputProps & { className?: string };

export default function Input({ className = "", ...props }: InputProps) {
  const [focused, setFocused] = React.useState(false);

  return (
    <TextInput
      {...props}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
      // ✅ 배열+join 대신 템플릿 문자열 사용
      className={`rounded-xl bg-white px-3 py-2 text-[14px] font-paperLight ${
        focused ? "border-2 border-point" : "border border-rooty-300"
      } ${props.multiline ? "min-h-[72px]" : ""} ${className}`}
      placeholderTextColor="#9aa0a6"
    />
  );
}
