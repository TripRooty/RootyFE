// components/ui/SearchBar.tsx

import React from "react";
import { View, TextInput, Pressable, Platform } from "react-native";
import { Search as SearchIcon, X } from "lucide-react-native";
import { colors } from "../../lib/theme";

type Props = {
  value?: string;
  defaultValue?: string;
  onChangeText?: (t: string) => void;
  onSubmit?: (t: string) => void;
  placeholder?: string;
  className?: string; // 외부에서 여백만 덮어쓸 때 사용 (예: mt-3)
  rounded?: "xl" | "2xl";
  borderColor?: string; // 기본 '#C2C2C2'
  autoFocus?: boolean;
  showClear?: boolean;
  borderWidth?: number;
};

export default function SearchBar({
  value,
  defaultValue,
  onChangeText,
  onSubmit,
  placeholder = "목적지 또는 여행 루트를 검색하세요",
  className,
  rounded = "xl",
  borderColor = "#C2C2C2",
  autoFocus,
  showClear = true,
  borderWidth = 1.2,
}: Props) {
  // ✅ 동적 클래스 문자열 대신 매핑(Static extraction)
  const roundedClass = rounded === "2xl" ? "rounded-2xl" : "rounded-xl";

  return (
    <View
      className={`h-11 flex-row items-center gap-2 border bg-white px-3 ${roundedClass} ${className ?? ""}`}
      style={{ borderColor, borderWidth }}
    >
      <SearchIcon
        size={18}
        color={colors.rooty500 ?? "#999999"}
        style={{ marginLeft: 5 }}
      />

      {/* TextInput도 className을 사용해서 높이/정렬을 강제 */}
      <TextInput
        className="text-rooty-900 flex-1 font-paper text-[14px]"
        style={{
          paddingVertical: 8, // iOS/Android 높이 동일
          paddingHorizontal: 5,
          includeFontPadding: false as any, // Android 폰트 내부 패딩 제거
          textAlignVertical: Platform.OS === "android" ? "center" : "auto",
        }}
        value={value}
        defaultValue={defaultValue}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.rooty500 ?? "#999999"}
        autoFocus={autoFocus}
        returnKeyType="search"
        onSubmitEditing={(e) => onSubmit?.(e.nativeEvent.text)}
      />

      {showClear && !!value && (
        <Pressable
          onPress={() => onChangeText?.("")}
          hitSlop={8}
          className="h-6 w-6 items-center justify-center rounded-full bg-[#F2F4FF]"
        >
          <X size={14} color={colors.point} />
        </Pressable>
      )}
    </View>
  );
}
