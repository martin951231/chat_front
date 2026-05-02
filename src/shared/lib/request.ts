// src/shared/lib/request.ts

import toast from "react-hot-toast";

// ========================
// 类型定义
// ========================

export type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestPrimitive = string | number | boolean | null | undefined;

export type RequestParams = Record<
  string,
  RequestPrimitive | RequestPrimitive[]
>;

export interface RequestOptions<TBody = unknown> {
  method?: RequestMethod;
  headers?: Record<string, string>;
  params?: RequestParams;
  body?: TBody;
  signal?: AbortSignal;
  credentials?: RequestCredentials;
  timeout?: number;
  skipErrorToast?: boolean; // 是否跳过统一错误提示
  skipAuthRedirect?: boolean; // 是否跳过 401 自动跳转
}

// 按你后端返回结构定义
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export type RequestErrorType =
  | "abort"
  | "timeout"
  | "network"
  | "http"
  | "business"
  | "unauthorized";

export class RequestError extends Error {
  type: RequestErrorType;
  status?: number;
  code?: number;

  constructor(
    message: string,
    type: RequestErrorType,
    options?: { status?: number; code?: number },
  ) {
    super(message);
    this.name = "RequestError";
    this.type = type;
    this.status = options?.status;
    this.code = options?.code;
  }
}

// ========================
// 环境变量
// ========================

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const DEFAULT_TIMEOUT = 600000;
const TOKEN_KEY = "token";

// 这里按你的后端规则来
// 如果后端 code=200 代表成功，就保留 200
// 如果以后后端改成 code=0 成功，这里改成 0 即可
const SUCCESS_CODE = 200;

// ========================
// 工具函数
// ========================

function buildQueryString(params?: RequestParams): string {
  if (!params) return "";

  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null) {
          searchParams.append(key, String(item));
        }
      });
      return;
    }

    searchParams.append(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

function mergeSignals(signals: AbortSignal[]): AbortSignal {
  const controller = new AbortController();

  signals.forEach((signal) => {
    if (signal.aborted) {
      controller.abort();
      return;
    }

    signal.addEventListener("abort", () => controller.abort(), { once: true });
  });

  return controller.signal;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") ?? "";

  if (response.status === 204) {
    return null as T;
  }

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  const text = await response.text().catch(() => "");

  if (!text) {
    return null as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new RequestError(`响应不是合法 JSON: ${text}`, "http", {
      status: response.status,
    });
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

function clearToken() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  window.location.href = "/login";
}

function showErrorToast(error: RequestError, skipErrorToast?: boolean) {
  if (skipErrorToast) return;

  // 用户主动取消，不提示
  if (error.type === "abort") return;

  toast.error(error.message || "请求失败，请稍后重试");
}

function handleUnauthorized(skipAuthRedirect?: boolean) {
  clearToken();
  toast.error("登录状态已失效，请重新登录");

  if (!skipAuthRedirect) {
    redirectToLogin();
  }
}

// ========================
// 拦截器类型
// ========================

interface RequestInterceptorContext<TBody = unknown> {
  url: string;
  options: RequestOptions<TBody>;
  fetchOptions: RequestInit;
}

type RequestInterceptor<TBody = unknown> = (
  config: RequestInterceptorContext<TBody>,
) =>
  | RequestInterceptorContext<TBody>
  | Promise<RequestInterceptorContext<TBody>>;

type ResponseInterceptor = (
  response: Response,
) => Response | Promise<Response>;

const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

// ========================
// 注册拦截器
// ========================

export function registerRequestInterceptor(interceptor: RequestInterceptor) {
  requestInterceptors.push(interceptor);
}

export function registerResponseInterceptor(interceptor: ResponseInterceptor) {
  responseInterceptors.push(interceptor);
}

// ========================
// 默认拦截器
// ========================

// 请求拦截：自动加 token
registerRequestInterceptor((config) => {
  const token = getToken();

  if (!token) return config;

  const headers = new Headers(config.fetchOptions.headers ?? {});
  headers.set("Authorization", `Bearer ${token}`);

  config.fetchOptions.headers = Object.fromEntries(headers.entries());

  return config;
});

// 响应拦截：统一处理 HTTP 401
registerResponseInterceptor(async (response) => {
  if (response.status === 401) {
    throw new RequestError("登录状态已失效，请重新登录", "unauthorized", {
      status: 401,
    });
  }

  return response;
});

// ========================
// 核心 request
// ========================

export async function request<TResponse, TBody = unknown>(
  url: string,
  options: RequestOptions<TBody> = {},
): Promise<TResponse> {
  const {
    method = "GET",
    headers = {},
    params,
    body,
    signal,
    credentials = "include",
    timeout = DEFAULT_TIMEOUT,
    skipErrorToast = false,
    skipAuthRedirect = false,
  } = options;

  const finalUrl =
    process.env.NODE_ENV === "development"
      ? `${BASE_URL}${url}${buildQueryString(params)}`
      : `${url}${buildQueryString(params)}`;

  const finalHeaders: Record<string, string> = {
    ...headers,
  };

  const timeoutController = new AbortController();
  const timer = setTimeout(() => {
    timeoutController.abort();
  }, timeout);

  const finalSignal = signal
    ? mergeSignals([signal, timeoutController.signal])
    : timeoutController.signal;

  const fetchOptions: RequestInit = {
    method,
    headers: finalHeaders,
    signal: finalSignal,
    credentials,
  };

  // GET 不默认加 Content-Type，避免把简单请求打成预检请求
  if (method !== "GET" && body !== undefined) {
    finalHeaders["Content-Type"] =
      finalHeaders["Content-Type"] ?? "application/json";

    fetchOptions.body =
      finalHeaders["Content-Type"] === "application/json"
        ? JSON.stringify(body)
        : (body as BodyInit);
  }

  try {
    let requestConfig: RequestInterceptorContext<TBody> = {
      url: finalUrl,
      options,
      fetchOptions,
    };

    for (const interceptor of requestInterceptors) {
      requestConfig = await interceptor(requestConfig);
    }

    let response = await fetch(requestConfig.url, requestConfig.fetchOptions);

    for (const interceptor of responseInterceptors) {
      response = await interceptor(response);
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new RequestError(
        `请求失败: ${response.status} ${response.statusText}${errorText ? ` - ${errorText}` : ""}`,
        "http",
        { status: response.status },
      );
    }

    const result = await parseJsonResponse<ApiResponse<TResponse> | null>(
      response,
    );

    if (!result) {
      return null as TResponse;
    }

    if (result.code !== SUCCESS_CODE) {
      // 有些后端会把未登录放到业务码里
      if (result.code === 401) {
        throw new RequestError(
          result.message || "登录状态已失效，请重新登录",
          "unauthorized",
          { code: result.code },
        );
      }

      throw new RequestError(result.message || "请求失败", "business", {
        code: result.code,
      });
    }
    toast.success("请求成功");
    return result.data;
  } catch (error) {
    let finalError: RequestError;

    if (error instanceof RequestError) {
      finalError = error;
    } else if (error instanceof DOMException && error.name === "AbortError") {
      if (timeoutController.signal.aborted) {
        finalError = new RequestError("请求超时，请稍后重试", "timeout");
      } else {
        finalError = new RequestError("请求已取消", "abort");
      }
    } else if (error instanceof TypeError) {
      finalError = new RequestError("网络异常，请检查网络连接", "network");
    } else if (error instanceof Error) {
      finalError = new RequestError(error.message, "http");
    } else {
      finalError = new RequestError("未知请求错误，请稍后重试", "http");
    }

    if (finalError.type === "unauthorized") {
      handleUnauthorized(skipAuthRedirect);
    } else {
      showErrorToast(finalError, skipErrorToast);
    }

    throw finalError;
  } finally {
    clearTimeout(timer);
  }
}

// ========================
// http 方法层
// ========================

export const http = {
  get<TResponse>(
    url: string,
    options: Omit<RequestOptions<never>, "method" | "body"> = {},
  ): Promise<TResponse> {
    return request<TResponse>(url, {
      ...options,
      method: "GET",
    });
  },

  post<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options: Omit<RequestOptions<TBody>, "method" | "body"> = {},
  ): Promise<TResponse> {
    return request<TResponse, TBody>(url, {
      ...options,
      method: "POST",
      body,
    });
  },

  put<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options: Omit<RequestOptions<TBody>, "method" | "body"> = {},
  ): Promise<TResponse> {
    return request<TResponse, TBody>(url, {
      ...options,
      method: "PUT",
      body,
    });
  },

  patch<TResponse, TBody = unknown>(
    url: string,
    body?: TBody,
    options: Omit<RequestOptions<TBody>, "method" | "body"> = {},
  ): Promise<TResponse> {
    return request<TResponse, TBody>(url, {
      ...options,
      method: "PATCH",
      body,
    });
  },

  delete<TResponse>(
    url: string,
    options: Omit<RequestOptions<never>, "method" | "body"> = {},
  ): Promise<TResponse> {
    return request<TResponse>(url, {
      ...options,
      method: "DELETE",
    });
  },
};
