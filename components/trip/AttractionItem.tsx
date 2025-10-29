// components/trip/AttractionItem.tsx
import React from "react";
import { View, Text } from "react-native";
import { MapPin } from "lucide-react-native";
import Button from "@/components/ui/Button";
import { colors } from "@/lib/theme";


type Props = {
  name: string;
  city?: string;
  onAdd?: () => void;
};

export default function AttractionItem({ name, city, onAdd }: Props) {
  return (
    <View className="flex-row items-center justify-between rounded-xl bg-main-10/50 px-2 py-2">
      <View className="flex-row items-center">
        <MapPin size={18} color={colors.point} />
        <View className="ml-2">
          <Text className="text-[14px] font-paperSemiBold text-rooty-900">
            {name}
          </Text>
          {!!city && (
            <Text className="mt-[2px] text-[12px] font-paper text-rooty-500">
              {city}
            </Text>
          )}
        </View>
      </View>

      <Button
        title="추가"
        size="xs"
        color="point"
        onPress={onAdd}
      />
    </View>
  );
}
