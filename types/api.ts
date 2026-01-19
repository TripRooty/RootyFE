export type ApiSuccess<T> = {
  status: string;
  timestamp: string;
  data: T;
}

export type ApiError = {
  status: string;
  timestamp: string;
  code: string;
  message: string;
}