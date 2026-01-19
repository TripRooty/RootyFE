// services/api/auth.ts
import { api } from "./client";
import { storage } from "@/services/storage";
import { BaseResponse, DataResponse } from "./dto";

const Key = {
  accessToken: "accessToken",
  refreshToken: "refreshToken",
  deviceId: "deviceId",
  emailVerifiedToken: "emailVerifiedToken",
  email: "email", // 일부 엔드포인트가 이메일을 요구할 수 있어서 보관
} as const;

// ===== 공통 helpers =====
export async function getAccessToken()        { return storage.getItem(Key.accessToken); }
export async function getRefreshToken()       { return storage.getItem(Key.refreshToken); }
export async function getDeviceId()           { return storage.getItem(Key.deviceId); }
export async function getEmail()              { return storage.getItem(Key.email); }
export async function getEmailVerifiedToken() { return storage.getItem(Key.emailVerifiedToken); }

async function setIf(v: string | undefined | null, key: string) {
  if (typeof v === "string" && v.length > 0) await storage.setItem(key, v);
}
async function del(key: string) { await storage.deleteItem(key); }

export async function clearAllAuth() {
  await Promise.all([
    del(Key.accessToken),
    del(Key.refreshToken),
    // del(Key.deviceId),
    del(Key.emailVerifiedToken),
    del(Key.email),
  ]);
}

// ===== 타입 (필요 시 확장) =====
type SigninRes = { accessToken: string; refreshToken: string; deviceId: string; user?: unknown; email?: string };
type RefreshRes = { accessToken: string; refreshToken?: string; deviceId?: string };
type EmailVerifyRes = { emailVerifiedToken?: string;};

// ===== API =====

// 로그인: 토큰/디바이스/이메일 저장
export async function signin(email: string, password: string) {
  const res = await api.post<DataResponse<SigninRes>>("/api/v1/auth/signin", { email, password }).then(r => r.data);
  await setIf(res.data?.accessToken, Key.accessToken);
  await setIf(res.data?.refreshToken, Key.refreshToken);
  await setIf(res.data?.deviceId, Key.deviceId);
  await setIf(res.data?.email ?? email, Key.email);
  return res.data;
}

// 회원가입: 이메일 인증 토큰이 오면 저장
export async function signup(name: string, email: string, password: string) {
  const res = await api.post("/api/v1/auth/signup", { name, email, password }).then(r => r.data);
  await setIf(res?.data.email ?? email, Key.email);
}

// 로그아웃: 저장값을 내부에서 꺼내 사용 → 서버 호출 후 모두 삭제
export async function signout() {
  const [ email, deviceId ] = await Promise.all([getEmail(), getDeviceId()]);
  // 서버가 email/deviceId를 요구하는 시그니처라 가정
  await api.post("/api/v1/auth/signout", { email, deviceId });
  await clearAllAuth();
}

// 비밀번호 재설정(요청 바디만 전송)
export async function resetPassword(email: string, password: string) {
  const [ emailVerifiedToken ] = await Promise.all([getEmailVerifiedToken()]);
  await api.patch("/api/v1/auth/reset-password", { emailVerifiedToken, email, password });
}

// 토큰 재발급: refreshToken/deviceId/email을 내부에서 로드해 사용
export async function refresh() {
  const [email, refreshToken, deviceId] = await Promise.all([getEmail(), getRefreshToken(), getDeviceId()]);
  const res = await api
    .post<DataResponse<RefreshRes>>("/api/v1/auth/refresh", { email, refreshToken, deviceId })
    .then(r => r.data);

  // accessToken은 항상 교체, 나머지는 내려오면 갱신
  await setIf(res?.data?.accessToken, Key.accessToken);
  await setIf(res?.data?.refreshToken, Key.refreshToken);
  await setIf(res?.data?.deviceId, Key.deviceId);

  return res.data;
}

// 이메일 인증: 성공하면 emailVerifiedToken 제거, 토큰 동시 발급 시 저장
export async function emailVerify(email: string, code: string) {
  const res = await api.post<DataResponse<EmailVerifyRes>>("/api/v1/auth/email/verify", { email, code }).then(r => r.data);
  const emailVerifiedToken = res?.data?.emailVerifiedToken;

  const verified = res.status === "OK";

  if (verified) {
    await setIf(emailVerifiedToken, Key.emailVerifiedToken);
  }

  return verified
}

// 인증 메일 발송: 토큰 내려오면 저장
export async function emailSend(email: string) {
  const res = await api.post<BaseResponse>("/api/v1/auth/email/send", { email }).then(r => r.data);

  const success = res.status === "OK";

  return success
}
