// components/ui/Card.tsx

import React, { ReactNode } from "react";
import { View } from "react-native";

export default function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <View
      className={[
        "mt-4 rounded-xl border bg-white p-4",
        "border-rooty-300 shadow-sm", // TripCard 톤
        className,
      ].join(" ")}
      // Android 살짝 띄우고 싶으면:
      // style={{ elevation: 1 }}
    >
      {children}
    </View>
  );
}
