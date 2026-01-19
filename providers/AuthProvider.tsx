// providers/auth.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { setAuthHeader, setUnauthorizedHandler } from "@/services/api/client";
import * as AuthApi from "@/services/api/auth";
import { clearAllAuth } from "@/services/api/auth";
import { storage } from "@/services/storage";

const K = { accessToken: "accessToken", refreshToken: "refreshToken", email: "email", deviceId: "deviceId" } as const;

type AuthStatus = "loading" | "signedOut" | "signedIn";
type AuthContextType = {
  status: AuthStatus;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");

  // 부트스트랩: 저장된 토큰으로 자동 로그인
  useEffect(() => {
    (async () => {
      const token = await storage.getItem(K.accessToken);
      if (!token) {
        setAuthHeader(undefined);
        setStatus("signedOut");
        return;
      }

      // 서버 검증: refresh 실패 시 로그인 해제
      try {
        const refreshed = await AuthApi.refresh();
        const nextToken = refreshed?.accessToken ?? (await storage.getItem(K.accessToken));
        setAuthHeader(nextToken || undefined);
        setStatus("signedIn");
      } catch {
        await clearAllAuth();
        setAuthHeader(undefined);
        setStatus("signedOut");
      }
    })();
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    status,
    signIn: async (email, password) => {
      const res = await AuthApi.signin(email, password); // 내부에서 SecureStore 저장
      // accessToken 즉시 헤더 주입
      const token = res?.accessToken ?? (await storage.getItem(K.accessToken));
      setAuthHeader(token || undefined);
      setStatus("signedIn");
    },
    signOut: async () => {
      try { await AuthApi.signout(); } catch { /* 네트워크 실패해도 클라이언트 로그아웃 진행 */ }
      setAuthHeader(undefined);
      setStatus("signedOut");
    },
  }), [status]);

  // 401 응답 시 강제 로그아웃
  useEffect(() => {
    setUnauthorizedHandler(() => {
      (async () => {
        await clearAllAuth();
        setAuthHeader(undefined);
        setStatus("signedOut");
      })();
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
