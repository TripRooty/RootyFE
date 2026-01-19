// providers/query.tsx
import { QueryClient, QueryClientProvider, focusManager, onlineManager } from "@tanstack/react-query";
import NetInfo from "@react-native-community/netinfo";
import { AppState, Platform } from "react-native";
import { useEffect } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 30,
    },
  },
});

export default function TRQueryProvider({ children }: { children: React.ReactNode }) {
  // 앱 포커스 & 온라인 상태 연동 (RN 권장 패턴)
  useEffect(() => {
    const sub = AppState.addEventListener("change", (status) => {
      focusManager.setFocused(status === "active");
    });
    onlineManager.setEventListener((setOnline) =>
      NetInfo.addEventListener((state: any) => setOnline(!!state.isConnected))
    );
    return () => sub.remove();
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
