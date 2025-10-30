// app/add/refine.tsx
import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/app/Header";
import Card from "@/components/ui/Card";
import Section from "@/components/trip/Section";
import AttractionItem from "@/components/trip/AttractionItem";
import SimilarRouteRow from "@/components/trip/SimilarRouteRow";
import DirectPlanCallout from "@/components/trip/DirectPlanCallout";

// (임시) 목업 데이터
const NEARBY_SPOTS = [
  { id: "s1", name: "오사카 이치란 도톤보리점", city: "오사카" },
  { id: "s2", name: "도톤보리", city: "오사카" },
  { id: "s3", name: "우메다 스카이 빌딩", city: "오사카" },
];

const SIMILAR_ROUTES = [
  {
    id: "r1",
    title: "오사카 3일 완벽 코스",
    author: "고양이 귀여워",
    matchedCount: 5,
    totalCount: 10,
  },
  {
    id: "r2",
    title: "오사카 3일 완벽 코스",
    author: "고양이 귀여워",
    matchedCount: 5,
    totalCount: 10,
  },
];

export default function RefinePage() {
  // 실제 로직: onAddSpot, onPreviewRoute, onImportRoute, onWritePlan 으로 연결
  const onAddSpot = (id: string) => {
    // TODO: 선택된 명소를 draft에 추가
  };
  const onPreviewRoute = (id: string) => {
    // TODO: 모달/페이지로 미리보기
  };
  const onImportRoute = (id: string) => {
    // TODO: 해당 루트 불러오기
  };
  const onWritePlan = () => {
    // TODO: 직접 일정 작성 화면으로 이동
  };

  // TODO: 배경 색상 back-10
  return (
    <>
      <Header
        variant="title"
        title="여행 루트 만들기"
        titleTone="brand"
        right
        showBack
      />

      <ScrollView
        className="flex-1 bg-back-10"
        contentContainerClassName="pb-8 px-4"
      >
        {/* 1) 주변 관광 명소 추천 */}
        <Card className="mt-5">
          <Section
            title="주변 관광 명소 추천"
            description="선택하지 않은 인기 명소를 추가해보세요"
          />
          <View className="mt-3 gap-3">
            {NEARBY_SPOTS.map((s) => (
              <AttractionItem
                key={s.id}
                name={s.name}
                city={s.city}
                onAdd={() => onAddSpot(s.id)}
              />
            ))}
          </View>
        </Card>

        {/* 2) 비슷한 여행 루트 */}
        <Card className="mt-5">
          <Section
            title="비슷한 여행 루트"
            description="다른 사용자의 여행 루트를 참고해보세요"
          />
          <View className="mt-3">
            {SIMILAR_ROUTES.map((r) => (
              <SimilarRouteRow
                key={r.id}
                title={r.title}
                author={r.author}
                matchedCount={r.matchedCount}
                totalCount={r.totalCount}
                onPreview={() => onPreviewRoute(r.id)}
                onImport={() => onImportRoute(r.id)}
              />
            ))}
          </View>
        </Card>

        {/* 3) 직접 경로 작성 */}
        <Card className="mt-5">
          <Section
            title="직접 경로 작성"
            description="일차별로 상세한 여행 일정을 작성할 수 있습니다."
          />

          <DirectPlanCallout className="mt-3" onPress={onWritePlan} />
        </Card>
      </ScrollView>
    </>
  );
}
