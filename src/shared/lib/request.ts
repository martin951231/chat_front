// src/shared/lib/request.ts

import toast from "react-hot-toast";

// ========================
// 类型定义
// ========================

export type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestPrimitive = string | number | boolean | null | undefined;

export type RequestParams = Record<string, RequestPrimitive | RequestPrimitive[]>;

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

  /**
   * 失败重试次数
   *
   * 默认规则：
   * GET 请求默认重试 2 次
   * POST / PUT / PATCH / DELETE 默认不重试
   */
  retry?: number;

  /**
   * 每次重试的基础延迟，单位 ms
   * 第 1 次重试 delay
   * 第 2 次重试 delay * 2
   * 第 3 次重试 delay * 3
   */
  retryDelay?: number;

  /**
   * 哪些 HTTP 状态码允许重试
   * 默认：429, 500, 502, 503, 504
   */
  retryOn?: number[];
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
// 重试配置
// ========================

const DEFAULT_GET_RETRY = 2;
const DEFAULT_MUTATION_RETRY = 0;
const DEFAULT_RETRY_DELAY = 500;

const DEFAULT_RETRY_STATUS = [429, 500, 502, 503, 504];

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function normalizeError(error: unknown, timeoutSignal: AbortSignal): RequestError {
  if (error instanceof RequestError) {
    return error;
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    if (timeoutSignal.aborted) {
      return new RequestError("请求超时，请稍后重试", "timeout");
    }

    return new RequestError("请求已取消", "abort");
  }

  if (error instanceof TypeError) {
    return new RequestError("网络异常，请检查网络连接", "network");
  }

  if (error instanceof Error) {
    return new RequestError(error.message, "http");
  }

  return new RequestError("未知请求错误，请稍后重试", "http");
}

function getDefaultRetryCount(method: RequestMethod): number {
  if (method === "GET") {
    return DEFAULT_GET_RETRY;
  }

  return DEFAULT_MUTATION_RETRY;
}

function isRetryableError(error: RequestError, retryOn: number[]): boolean {
  // 用户主动取消，不重试
  if (error.type === "abort") {
    return false;
  }

  // 登录失效，不重试
  if (error.type === "unauthorized") {
    return false;
  }

  // 业务错误，不重试
  if (error.type === "business") {
    return false;
  }

  // 网络异常，可以重试
  if (error.type === "network") {
    return true;
  }

  // 超时，可以重试
  if (error.type === "timeout") {
    return true;
  }

  // HTTP 错误只重试指定状态码
  if (error.type === "http" && error.status) {
    return retryOn.includes(error.status);
  }

  return false;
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
) => RequestInterceptorContext<TBody> | Promise<RequestInterceptorContext<TBody>>;

type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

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
    retry = getDefaultRetryCount(method),
    retryDelay = DEFAULT_RETRY_DELAY,
    retryOn = DEFAULT_RETRY_STATUS,
  } = options;

  const finalUrl =
    process.env.NODE_ENV === "development"
      ? `${BASE_URL}${url}${buildQueryString(params)}`
      : `${url}${buildQueryString(params)}`;

  let lastError: RequestError | null = null;

  for (let attempt = 0; attempt <= retry; attempt += 1) {
    const timeoutController = new AbortController();

    const timer = setTimeout(() => {
      timeoutController.abort();
    }, timeout);

    const finalSignal = signal
      ? mergeSignals([signal, timeoutController.signal])
      : timeoutController.signal;

    const finalHeaders: Record<string, string> = {
      ...headers,
    };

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

      for (const interceptor of requestInterceptors as RequestInterceptor<TBody>[]) {
        requestConfig = await interceptor(requestConfig);
      }

      let response = await fetch(requestConfig.url, requestConfig.fetchOptions);

      for (const interceptor of responseInterceptors) {
        response = await interceptor(response);
      }

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");

        throw new RequestError(
          `请求失败: ${response.status} ${response.statusText}${
            errorText ? ` - ${errorText}` : ""
          }`,
          "http",
          { status: response.status },
        );
      }

      const result = await parseJsonResponse<ApiResponse<TResponse> | null>(response);

      if (!result) {
        return null as TResponse;
      }

      if (result.code !== SUCCESS_CODE) {
        // 有些后端会把未登录放到业务码里
        if (result.code === 401) {
          throw new RequestError(
            result.message || "登录状态已失效，请重新登录",
            "unauthorized",
            {
              code: result.code,
            },
          );
        }

        throw new RequestError(result.message || "请求失败", "business", {
          code: result.code,
        });
      }

      return result.data;
    } catch (error) {
      const finalError = normalizeError(error, timeoutController.signal);
      lastError = finalError;

      const hasMoreRetry = attempt < retry;
      const canRetry = isRetryableError(finalError, retryOn);

      // 外部主动取消的请求，不重试
      if (signal?.aborted) {
        break;
      }

      if (!hasMoreRetry || !canRetry) {
        break;
      }

      await sleep(retryDelay * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }

  const finalError =
    lastError ?? new RequestError("未知请求错误，请稍后重试", "http");

  if (finalError.type === "unauthorized") {
    handleUnauthorized(skipAuthRedirect);
  } else {
    showErrorToast(finalError, skipErrorToast);
  }

  throw finalError;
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