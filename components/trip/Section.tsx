// components/trip/Section.tsx
import React from "react";
import { View, Text } from "react-native";

type Props = {
  title: string;
  description?: string;
  className?: string;
};

export default function Section({ title, description, className = "" }: Props) {
  return (
    <View className={className}>
      <Text className="text-[18px] font-paperSemiBold text-rooty-900">{title}</Text>
      {!!description && (
        <Text className="mt-1 text-[13px] font-paper text-rooty-600">
          {description}
        </Text>
      )}
    </View>
  );
}
