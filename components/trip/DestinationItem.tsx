// components/trip/DestinationItem.tsx

import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import type { Destination } from "@/types/trip";
import { X } from "lucide-react-native";
import { colors } from "../../lib/theme";

export default function DestinationItem({
  item,
  onRemove,
  selected = false,
}: {
  item: Destination;
  onRemove: (id: string) => void;
  selected?: boolean;
}) {
  const bg = selected ? "bg-red-100/50" : "bg-main-10/50"; 
  const dot = selected ? "bg-red-200" : "bg-point"; 
  return (
    <View className={`flex-row items-center rounded-xl ${bg} p-3`}>
      <View
        className={`mr-3 h-7 w-7 items-center justify-center rounded-full ${dot}`}
      >
        <Text className="font-paperSemiBold text-white">{item.order}</Text>
      </View>
      <View className="flex-1 border-rooty-300">
        <Text className="font-paperMedium text-rooty-900">{item.name}</Text>
        {!!item.address && (
          <Text className="mt-0.5 text-xs font-paper text-rooty-600">
            {item.address}
          </Text>
        )}
      </View>
      <TouchableOpacity onPress={() => onRemove(item.id)}>
        <X size={14} color={colors.red200} />
      </TouchableOpacity>
    </View>
  );
}
