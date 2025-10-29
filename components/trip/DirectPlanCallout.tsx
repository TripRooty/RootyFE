// components/trip/DirectPlanCallout.tsx
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Clock } from "lucide-react-native";

type Props = {
  className?: string;
  onPress?: () => void;
};

export default function DirectPlanCallout({ className = "", onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className={[
        "rounded-xl border  border-dashed border-point bg-white px-4 py-6",
        className,
      ].join(" ")}
    >
      <View className="items-center justify-center">
        <Clock size={22} color="#5B6B7A" />
        <Text className="mt-2 text-[15px] font-paperSemiBold text-rooty-800">
          일정 작성하기
        </Text>
        <Text className="mt-1 text-center text-[12px] font-paper text-rooty-600">
          장소, 이동시간, 체류시간 등을 상세히 입력
        </Text>
      </View>
    </Pressable>
  );
}
