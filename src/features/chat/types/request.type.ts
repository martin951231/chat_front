"use client"

export type RequestMethod = "GET" | "POST";

export type RequestPrimitive = string | number | boolean | null | undefined;

export type RequestParams = Record<
  string,
  RequestPrimitive | RequestPrimitive[]
>;

export interface RequestOptions<TBody = unknown> {
    method?: RequestMethod;
    params?: RequestParams;
    body?: TBody;
    headers?: Record<string, string>;
    timeout?: number; // ms
    signal?: AbortSignal;
  }

  export interface ApiResponse<T = unknown> {
    code: number;
    message: string;
    data: T;
  }