// // app/(tab)/home/index.tsx
// import React from 'react';
// import { ScrollView } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import Header from '../../Header';

// export default function HomePage() {
//   const insets = useSafeAreaInsets();
//   return (
//     <>
//       <Header variant="home" gradient />
//       <ScrollView
//         className="px-5"
//         contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}>
//         {/* 홈 섹션들 배치 */}
//       </ScrollView>
//     </>
//   );
// }
// app/(tab)/home/index.tsx
import React from "react";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../../Header";

export default function HomePage() {
  const insets = useSafeAreaInsets();
  return (
    <>
      <Header variant="home" gradient />
      <ScrollView
        className="px-5"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 64 }}
      >
        {/* 홈 섹션들 배치 */}
      </ScrollView>
    </>
  );
}
