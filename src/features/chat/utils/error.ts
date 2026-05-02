import type { AppError, AiErrorType } from "../types/chat.types";

export function createAppError(params: {
  type: AiErrorType;
  message: string;
  rawMessage?: string;
  statusCode?: number;
}): AppError {
  return {
    type: params.type,
    message: params.message,
    rawMessage: params.rawMessage,
    statusCode: params.statusCode,
  };
}

export function normalizeAiError(error: unknown): AppError {
  if (error instanceof Error) {
    const rawMessage = error.message;

    if (
      rawMessage.toLowerCase().includes("network") ||
      rawMessage.toLowerCase().includes("failed to fetch")
    ) {
      return createAppError({
        type: "NETWORK_ERROR",
        message: "网络连接异常，请检查网络后重试",
        rawMessage,
      });
    }

    if (rawMessage.toLowerCase().includes("timeout")) {
      return createAppError({
        type: "TIMEOUT_ERROR",
        message: "请求超时，请稍后重试",
        rawMessage,
      });
    }

    return createAppError({
      type: "UNKNOWN_ERROR",
      message: "发生未知错误，请稍后重试",
      rawMessage,
    });
  }

  return createAppError({
    type: "UNKNOWN_ERROR",
    message: "发生未知错误，请稍后重试",
  });
}