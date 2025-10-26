// components/ui/Input.tsx
import React, { forwardRef, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { Pressable, Text, TextInput, TextInputProps, View, Platform } from "react-native";

type Mode = "text" | "password";

type Props = Omit<TextInputProps, "editable" | "selectTextOnFocus"> & {
  mode?: Mode;
  icon?: LucideIcon;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  rightElement?: React.ReactNode;
  showToggleEye?: boolean;

  error?: boolean | string;
  helperText?: string;
  helperClassName?: string;

  autoGrow?: boolean;   // default: true
  minHeight?: number;   // default: 72
  maxHeight?: number;   // default: 200
};

const INPUT_FONT_SIZE = 16;
const INPUT_LINE_HEIGHT = 20;

const Input = forwardRef<TextInput, Props>(function Input(
  {
    mode = "text",
    icon,
    disabled = false,
    className = "",
    inputClassName = "",
    rightElement,
    error,
    helperText,
    helperClassName = "",
    autoGrow = true,
    minHeight = 72,
    maxHeight = 200,
    multiline,
    secureTextEntry,
    showToggleEye = true,
    onFocus,
    onBlur,
    onContentSizeChange,
    onChangeText, // 외부 제어도 지원
    value,        // 외부 제어도 지원
    defaultValue,
    ...rest
  },
  ref
) {
  const [focused, setFocused] = useState(false);
  const [secure, setSecure] = useState(mode === "password");
  const [inputHeight, setInputHeight] = useState(0);

  // 유령 텍스트 측정을 위한 내부 값 (외부 value가 있으면 그걸 우선)
  const [innerText, setInnerText] = useState<string>(defaultValue?.toString() ?? "");
  const currentText = (value ?? innerText) as string;

  const Icon = icon;
  const isPassword = mode === "password";
  const editable = !disabled;
  const isError = !!error;
  const errorText = typeof error === "string" ? error : undefined;
  const showHelper = !isError && !!helperText;

  // 컨테이너 padding: py-2 = 16 (multiline일 때만)
  const CONTAINER_PADDING_V = multiline ? 16 : 0;

  // TextInput의 실제 min/max (컨테이너 패딩 제외)
  const textInputMinHeight = multiline ? Math.max(0, minHeight - CONTAINER_PADDING_V) : undefined;
  const textInputMaxHeight = multiline ? Math.max(0, maxHeight - CONTAINER_PADDING_V) : undefined;

  const { style: userStyle, ...inputProps } = rest;

  const resolvedSecure = isPassword
    ? (typeof secureTextEntry === "boolean" ? secureTextEntry : secure)
    : false;

  // === 높이 계산 (유령 텍스트 + contentSize 혼합) ===
  const calculatedHeight = useMemo(() => {
    if (!multiline || !autoGrow) return undefined;

    const min = textInputMinHeight || 0;
    const max = textInputMaxHeight || Number.MAX_SAFE_INTEGER;
    const h = Math.max(min, Math.round(inputHeight || min));
    return Math.min(h, max);
  }, [multiline, autoGrow, inputHeight, textInputMinHeight, textInputMaxHeight]);

  // 최대 높이에 도달하면 내부 스크롤 허용
  const scrollEnabled = useMemo(() => {
    if (!multiline) return false;
    if (!autoGrow) return true;
    if (!textInputMaxHeight) {
      const visible = calculatedHeight ?? textInputMinHeight ?? 0;
      return (inputHeight || 0) > (visible || 0);
    }
    return (inputHeight || 0) >= textInputMaxHeight;
  }, [multiline, autoGrow, inputHeight, textInputMaxHeight, calculatedHeight, textInputMinHeight]);

  // 컨테이너 border 색
  const containerColor =
    disabled
      ? "bg-rooty-100 opacity-70 border-rooty-300"
      : isError
        ? "border-red-500"
        : focused
          ? "border-2 border-point"
          : "border-rooty-300";

  // 유령 텍스트: 동일 폰트/폭으로 실제 렌더 높이를 측정
  // - multiline+autoGrow일 때만 렌더
  // - placeholder만 있을 때도 한 줄은 보장되도록 공백 추가
  const ghostText = (currentText?.length ?? 0) > 0 ? currentText : (rest.placeholder ? rest.placeholder + " " : " ");

  return (
    <View className="w-full">
      {/* 컨테이너 */}
      <View
        className={[
          "rounded-xl border px-3 bg-white flex-row relative",
          multiline ? "py-2 items-start" : "h-12 items-center",
          containerColor,
          className,
        ].join(" ")}
        accessibilityState={{ disabled }}
      >
        {/* 좌측 아이콘 */}
        {Icon ? (
          <View className={multiline ? "mt-[2px]" : ""}>
            <Icon size={20} color={disabled ? "#B0B5BD" : "#9aa0a6"} />
          </View>
        ) : null}

        {/* 입력 래퍼 */}
        <View className={["flex-1", Icon ? "ml-2" : ""].join(" ")}>

          {/* 유령 텍스트(보이지 않음): 높이 측정용 */}
          {multiline && autoGrow && (
            <Text
              // 입력과 동일한 폰트/사이즈/lineHeight(웹/네이티브 일치) + 폭 100%
              className={[
                "font-paper",
                "text-transparent",
                inputClassName,
              ].join(" ")}
              style={{
                position: "absolute",
                opacity: 0,
                pointerEvents: "none",
                left: 0,
                right: 0,
                width: "100%",
                fontSize: INPUT_FONT_SIZE,
                lineHeight: INPUT_LINE_HEIGHT,
              }}
              onLayout={(e) => {
                const h = Math.ceil(e.nativeEvent.layout.height);
                const min = textInputMinHeight || 0;
                // iOS는 줄바꿈 직후 바로 반영되도록 즉시 채택
                setInputHeight(prev =>
                  Platform.OS === "ios" ? Math.max(min, h+INPUT_LINE_HEIGHT) : Math.max(prev, Math.max(min, h+INPUT_LINE_HEIGHT))
                );
              }}
            >
              {ghostText}
            </Text>
          )}

          <TextInput
            ref={ref}
            {...inputProps}
            value={value}
            editable={editable}
            multiline={multiline}
            scrollEnabled={scrollEnabled}
            style={[
              multiline
                ? {
                    minHeight: textInputMinHeight,
                    maxHeight: textInputMaxHeight,
                    ...(autoGrow && calculatedHeight ? { height: calculatedHeight } : null),
                  }
                : undefined,
              // 폰트/라인하이트를 유령 텍스트와 일치
              { fontSize: INPUT_FONT_SIZE, lineHeight: INPUT_LINE_HEIGHT },
              userStyle,
            ]}
            textAlignVertical={multiline ? "top" : "center"}
            autoCapitalize={rest.autoCapitalize ?? "none"}
            autoCorrect={rest.autoCorrect ?? false}
            placeholderTextColor={rest.placeholderTextColor ?? "#9aa0a6"}
            secureTextEntry={resolvedSecure}
            className={["font-paper text-foreground", inputClassName].join(" ")}
            onFocus={(e) => {
              if (!editable) return;
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              if (!editable) return;
              setFocused(false);
              onBlur?.(e);
            }}
            onContentSizeChange={(e) => {
              onContentSizeChange?.(e);
              if (multiline && autoGrow) {
                const h = Math.max(0, Math.round(e.nativeEvent.contentSize.height || 0));
                // 네이티브 contentSize가 더 크면 보정
                setInputHeight(prev => Math.max(prev, h));
              }
            }}
            onChangeText={(txt) => {
              onChangeText?.(txt);
              if (value === undefined) setInnerText(txt); // 내부 제어
            }}
          />
        </View>

        {/* 우측 커스텀 요소 우선 */}
        {rightElement}

        {/* 패스워드 토글 */}
        {isPassword && !rightElement && showToggleEye ? (
          <Pressable
            hitSlop={8}
            onPress={() => editable && setSecure((v) => !v)}
            disabled={!editable}
            accessibilityRole="button"
            accessibilityLabel={resolvedSecure ? "비밀번호 표시" : "비밀번호 숨기기"}
            style={!editable ? { opacity: 0.5 } : undefined}
          >
            {resolvedSecure ? (
              <EyeOff size={20} color={disabled ? "#B0B5BD" : "#9aa0a6"} />
            ) : (
              <Eye size={20} color={disabled ? "#B0B5BD" : "#9aa0a6"} />
            )}
          </Pressable>
        ) : null}
      </View>

      {/* 헬퍼/에러 */}
      {(isError || showHelper) && (
        <Text
          className={[
            "mt-1 text-[12px] leading-[16px]",
            isError ? "text-red-600" : "text-rooty-500",
            helperClassName ?? "",
          ].join(" ")}
        >
          {isError ? (errorText ?? "입력을 확인해 주세요.") : helperText}
        </Text>
      )}
    </View>
  );
});

export default Input;
