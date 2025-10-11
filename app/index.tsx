// import React from "react";
// import { View, Text, Pressable } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
// import FontProvider from "../providers/FontProvider";
// import "../global.css";

// export default function StartScreen() {
//   const insets = useSafeAreaInsets();

//   return (
//     <FontProvider>
//       <SafeAreaView style={{ flex: 1 }}>
//         {/* 상단 그라디언트 */}
//         <LinearGradient
//           colors={["#EAF2FF", "#FFFFFF"]}
//           start={{ x: 0.5, y: 0 }}
//           end={{ x: 0.5, y: 1 }}
//           style={{ position: "absolute", top: 0, left: 0, right: 0, height: 220 }}
//         />

//         {/* 전체 영역 분리: 위쪽은 로고 중앙, 아래는 버튼 */}
//         <View className="flex-1 justify-between">
//           {/* 로고 섹션 (세로 중앙 정렬) */}
//           <View className="flex-1 justify-center items-center px-8">
//             <Text className="text-[18px] leading-[26px] text-foreground font-paper text-center">
//               편리한 여행 계획은
//             </Text>
//             <Text className="text-[42px] leading-[48px] text-point mt-1 font-paperBlack text-center">
//               TripRooty
//             </Text>
//           </View>

//           {/* 하단 버튼들 */}
//           <View
//             className="w-full px-8 gap-4"
//             style={{ paddingBottom: insets.bottom + 16 }}
//           >
//             <Pressable
//               className="h-12 rounded-2xl items-center justify-center bg-point shadow"
//               onPress={() => {}}
//             >
//               <Text className="text-white text-[16px] font-paperSemiBold">시작하기</Text>
//             </Pressable>

//             <Pressable
//               className="h-12 rounded-2xl items-center justify-center border border-point"
//               onPress={() => {}}
//             >
//               <Text className="text-[16px] text-point font-paperSemiBold">로그인 하기</Text>
//             </Pressable>
//           </View>
//         </View>
//       </SafeAreaView>
//     </FontProvider>
//   );
// }

// app/index.tsx
// import React from "react";
// import { View, Text, Pressable } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
// import FontProvider from "../providers/FontProvider"; // app 폴더 기준 경로
// import "../global.css";
import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import FontProvider from "../providers/FontProvider";
import "../global.css";
export default function StartScreen() {
  const insets = useSafeAreaInsets();

  return (
    <FontProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {/* 상단 그라디언트 */}
        <LinearGradient
          colors={["#EAF2FF", "#FFFFFF"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 220 }}
        />

        {/* 전체 영역 분리: 위쪽은 로고 중앙, 아래는 버튼 */}
        <View className="flex-1 justify-between">
          {/* 로고 섹션 (세로 중앙 정렬) */}
          <View className="flex-1 justify-center items-center px-8">
            <Text className="text-[18px] leading-[26px] text-foreground font-paper text-center">
              편리한 여행 계획은
            </Text>
            <Text className="text-[42px] leading-[48px] text-point mt-1 font-paperBlack text-center">
              TripRooty
            </Text>
          </View>

          {/* 하단 버튼들 */}
          <View className="w-full px-8 gap-4" style={{ paddingBottom: insets.bottom + 16 }}>
            <Pressable
              className="h-12 rounded-2xl items-center justify-center bg-point shadow"
              onPress={() => router.push("/(tab)/home")} // ← 홈으로 이동
            >
              <Text className="text-white text-[16px] font-paperSemiBold">시작하기</Text>
            </Pressable>

            <Pressable
              className="h-12 rounded-2xl items-center justify-center border border-point"
              onPress={() => {}}
            >
              <Text className="text-[16px] text-point font-paperSemiBold">로그인 하기</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </FontProvider>
  );
}
