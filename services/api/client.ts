// services/api/client.ts
import axios, { AxiosError, AxiosRequestConfig } from "axios";
import Constants from "expo-constants";
import { BizError, DataResponse, ErrorResponse } from "./dto";
import { storage } from "@/services/storage";

const baseURL = (Constants.expoConfig?.extra as any)?.apiBaseUrl ?? "https://api.dev.triprooty.com";

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

export function setAuthHeader(token?: string) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  unauthorizedHandler = fn;
}

// 토큰 주입
api.interceptors.request.use(async (config) => {
  const token = await storage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 성공 시 DataResponse<T> → T 로 언래핑
api.interceptors.response.use(
  (res) => {
    const ct = String(res.headers?.["content-type"] || "");

    if (ct.includes("application/json")) {
      const body = res.data as unknown;

      // 서버 공통 래퍼 형태면 그대로 DataResponse로 취급해서 반환
      if (
        body &&
        typeof body === "object" &&
        "timestamp" in (body as any) &&
        "status" in (body as any)
      ) {
        return {
          ...res,
          data: body as DataResponse<any>,
        };
      }
    }

    // 그 외에는 원본 그대로
    return res;
  },
  (err: AxiosError) => {
    if (err.response?.status === 401) {
      unauthorizedHandler?.();
    }
    // 서버 표준 에러 포맷 → BizError
    const status = err.response?.status;
    const payload = err.response?.data as Partial<ErrorResponse> | undefined;
    if (payload && typeof payload === "object" && "code" in payload && "message" in payload) {
      const be = new BizError(payload.message || "요청 처리에 실패했습니다.", {
        code: String(payload.code || ""),
        httpStatus: status,
        causeRaw: payload,
      });
      return Promise.reject(be);
    }
    // 네트워크/예상치 못한 에러
    return Promise.reject(
      new BizError("네트워크 오류가 발생했어요. 잠시 후 다시 시도해 주세요.", {
        httpStatus: status,
        causeRaw: err,
      })
    );
  }
);

/**
 * 공통 요청 헬퍼
 * - 제네릭 T: 컨트롤러에서 실제 내려보낸 data의 타입
 * - Axios 설정 그대로 전달 가능
 */
export async function request<T = unknown>(config: AxiosRequestConfig): Promise<T> {
  const res = await api.request<T>(config);
  return res.data;
}
