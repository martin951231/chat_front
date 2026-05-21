// src/features/chat/types/chat.types.ts

// ========================
// 基础枚举类型
// ========================

export type RoleType = "assistant" | "user";

export type MessageRole = "system" | "user" | "assistant" | "tool";

export type MessageStatus =
  | "pending"
  | "streaming"
  | "success"
  | "error"
  | "aborted";

export type ModelProvider = "openai" | "deepseek" | "qwen";

export type ModelName =
  | "gpt-4o-mini"
  | "gpt-4.1"
  | "deepseek-chat"
  | "qwen-plus";

export type SessionStatus = "idle" | "loading" | "streaming" | "error";

// ========================
// 角色类型
// ========================

export interface Character {
  code: string;
  name: string;
  avatar?: string;
  description?: string;
  background?: string;
  speakingStyle?: string;
  traits: string[];
  model?: string;
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  systemPrompt?: string;
  worldViewPrompt?: string;
  rolePrompt?: string;
}

export interface CharacterApiItem {
  code: string;
  name: string;
  avatar?: string;
  description?: string;
  background?: string;
  speaking_style?: string;
  traits?: string[];
  world_view_prompt?: string;
  personality?: {
    traits?: string[];
    background?: string;
    speaking_style?: string;
  };
  llm?: {
    model?: string;
    temperature?: number;
    top_p?: number;
    max_tokens?: number;
  };
  prompt?: {
    system_prompt?: string;
    world_view_prompt?: string;
    role_prompt?: string;
  };
}

export type CharacterListResponse = CharacterApiItem[];

// ========================
// 消息类型
// ========================

export interface ChatMessage {
  id: number | string;
  sessionId: number;
  role: RoleType;
  content: string;
  createdAt: string;
  status?: MessageStatus;
}

export interface ChatMessageApiItem {
  id: number;
  session_id: number;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  provider_name?: string | null;
  model_name?: string | null;
  created_at: string;
  updated_at: string;
}

// ========================
// 会话类型
// ========================

export interface ChatSession {
  id: number;
  title: string;
  characterCode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChatSessionApiItem {
  id: number;
  character_code: string;
  title: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ========================
// 错误类型
// ========================

export type AiErrorType =
  | "NETWORK_ERROR"
  | "TIMEOUT_ERROR"
  | "RATE_LIMIT_ERROR"
  | "SERVER_ERROR"
  | "EMPTY_RESPONSE_ERROR"
  | "UNKNOWN_ERROR";

export interface AppError {
  type: AiErrorType;
  message: string;
  rawMessage?: string;
  statusCode?: number;
}

// ========================
// 消息元信息
// ========================

export interface MessageMeta {
  modelProvider?: ModelProvider;
  modelName?: ModelName;
  temperature?: number;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  durationMs?: number;
}

// ========================
// 模型响应类型
// ========================

export interface ModelUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface ModelResponse {
  message: ChatMessage;
  usage?: ModelUsage;
  requestId?: string;
  durationMs?: number;
}

// ========================
// 发消息请求参数
// ========================

export interface SendMessageParams {
  sessionId: number;
  characterCode: string;
  userMessage: string;
  signal: AbortSignal;
  clientRequestId: string;
}

// ========================
// 重新生成请求参数
// ========================

export interface RegenerateMessageParams {
  sessionId: number;
  messageId: number;
  clientRequestId: string;
  signal: AbortSignal;
}

// ========================
// 创建会话参数
// ========================

export interface CreateSessionParams {
  title?: string;
  characterCode: string;
}

// ========================
// 重命名会话参数
// ========================

export interface RenameSessionParams {
  sessionId: number;
  title: string;
}

// ========================
// 通用分页结果（先预留）
// ========================

export interface PaginatedResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
