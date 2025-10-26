// components/ui/Label.tsx

import React, { ReactNode } from "react";
import { Text } from "react-native";

export default function Label({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Text
      className={[
        "mb-2 text-sm font-paperMedium text-rooty-800",
        className,
      ].join(" ")}
    >
      {children}
    </Text>
  );
}
