// components/trip/SimilarRouteRow.tsx
import React from "react";
import { View, Text } from "react-native";
import Button from "@/components/ui/Button";
import { Eye, ArrowRight } from "lucide-react-native";
import { colors } from "@/lib/theme";

type Props = {
  title: string;
  author?: string;
  matchedCount?: number;
  totalCount?: number;
  onPreview?: () => void;
  onImport?: () => void;
};

export default function SimilarRouteRow({
  title,
  author,
  matchedCount,
  totalCount,
  onPreview,
  onImport,
}: Props) {
  return (
    <View className="mb-3 rounded-xl bg-main-10/50 px-3 py-3">
      <Text className="text-[15px] font-paperSemiBold text-rooty-900">
        {title}
      </Text>
      {!!author && (
        <Text className="mt-1 text-[12px] font-paper text-rooty-600">
          by {author}
        </Text>
      )}

      <View className="mt-1 flex-row items-center justify-between">
        {matchedCount !== undefined && totalCount !== undefined ? (
          <Text className="text-[12px] font-paperMedium text-point">
            {matchedCount}개 명소 일치 (총 {totalCount}개)
          </Text>
        ) : (
          <View />
        )}

        <View className="flex-row gap-2">
          <Button
            title="미리보기"
            variant="outline"
            color="neutral"
            size="xs"
            leftIcon={<Eye size={16} color={colors.rooty900} />}
            onPress={onPreview}
          />
          <Button
            title="불러오기"
            color="point"
            size="xs"
            rightIcon={<ArrowRight size={16} color="#fff" />}
            onPress={onImport}
          />
        </View>
      </View>
    </View>
  );
}
