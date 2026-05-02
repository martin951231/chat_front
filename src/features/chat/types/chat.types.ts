// src/types/chat.ts

// ========================
// 基础枚举类型
// ========================

export type RoleType = "assistant" | "user";

export type MessageRole = "system" | "user" | "assistant" | "tool";

export type MessageStatus = "pending" | "streaming" | "success" | "error" | "aborted";

export type ModelProvider = "openai" | "deepseek" | "qwen";

export type ModelName =
  | "gpt-4o-mini"
  | "gpt-4.1"
  | "deepseek-chat"
  | "qwen-plus";

export type SessionStatus = "idle" | "loading" | "streaming" | "error";

export interface Character {
  id: string;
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
  rolePrompt?: string;
}

export interface CharacterApiItem {
  code: string;
  name: string;
  avatar?: string;
  description?: string;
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
    role_prompt?: string;
  };
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: RoleType;
  content: string;
  createdAt: string;
  status?: MessageStatus;
}

export interface ChatSession {
  id: string;
  characterId: string;
  title: string;
  messages: ChatMessage[];
}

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
// 单条消息类型
// ========================

// export interface ChatMessage {
//   id: string;
//   sessionId: string;
//   role: MessageRole;
//   content: string;
//   status: MessageStatus;
//   errorMessage?: string;
//   meta?: MessageMeta;
//   createdAt: string;
//   updatedAt?: string;
// }

// ========================
// 会话类型
// ========================

// export interface ChatSession {
//   id: string;
//   title: string;
//   roleId: string;
//   status: SessionStatus;
//   messages: ChatMessage[];
//   lastMessageAt?: string;
//   createdAt: string;
//   updatedAt: string;
// }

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
  sessionId: string;
  characterCode: string;
  userMessage: string;
}

// ========================
// 创建会话参数
// ========================

export interface CreateSessionParams {
  title?: string;
  roleId: string;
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