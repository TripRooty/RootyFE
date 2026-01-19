// services/api/dto.ts
export type HttpStatusText =
  | "OK" 
  | "CREATED" 
  | "BAD_REQUEST" 
  | "UNAUTHORIZED" 
  | "FORBIDDEN" 
  | "NOT_FOUND"
  | "CONFLICT" 
  | "INTERNAL_SERVER_ERROR" 
  | string;

export type BaseResponse = {
  status: HttpStatusText;      // BaseResponse에서 내려오는 상태 텍스트
  timestamp: string;           // ISO 문자열 (서버에서 제공)
};

export type DataResponse<T> = BaseResponse & {
  data: T | null;              // ok()면 null
};

export type ErrorResponse = BaseResponse & {
  code: string;                // 예: USER-004, USER-007
  message: string;
  method: string;
  requestURI: string;
};

// 프런트에서 사용하는 표준 에러
export class BizError extends Error {
  code?: string;
  httpStatus?: number;
  causeRaw?: unknown;
  constructor(message: string, opts?: { code?: string; httpStatus?: number; causeRaw?: unknown }) {
    super(message);
    this.code = opts?.code;
    this.httpStatus = opts?.httpStatus;
    this.causeRaw = opts?.causeRaw;
  }
}
