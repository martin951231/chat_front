import { http } from "@/shared/lib/request";

import type {
  Character,
  CharacterApiItem,
  CharacterListResponse,
  ChatMessage,
  ChatMessageApiItem,
  ChatSession,
  ChatSessionApiItem,
  RegenerateMessageParams,
  SendMessageParams,
} from "../types/chat.types";

// ========================
// 接口地址
// ========================

const CHARACTER_LIST_URL = "/characters";

const CHAT_SEND_URL = "/chat/messages";
const CHAT_REGENERATE_URL = "/chat/messages/regenerate";
const CHAT_CANCEL_URL = "/chat/messages";

const SESSION_LIST_URL = "/sessions";
const SESSION_DETAIL_URL = "/sessions";

// ========================
// 请求 / 响应类型
// ========================

interface ChatSendRequestBody {
  session_id: number;
  character_code: string;
  message: string;
  client_request_id?: string;
}

interface ChatRegenerateRequestBody {
  session_id: number;
  message_id: number;
  client_request_id?: string;
}

interface ChatSendResponse {
  reply: string;
  provider: string;
  model: string;
  finish_reason?: string | null;
  reasoning_content?: string | null;
  raw_response?: Record<string, unknown> | null;
  session: ChatSessionApiItem;
  user_message: ChatMessageApiItem;
  assistant_message: ChatMessageApiItem;
  character_code: string;
}

type ChatRegenerateResponse = ChatSendResponse;

interface ChatCancelResponse {
  client_request_id: string;
  cancelled: boolean;
}

interface CreateSessionRequestBody {
  character_code: string;
  title?: string;
}

interface RenameSessionRequestBody {
  title: string;
}

// ========================
// 数据转换
// ========================

function mapCharacterApiItem(item: CharacterApiItem): Character {
  return {
    code: item.code,
    name: item.name,
    avatar: item.avatar,
    description: item.description,
    background: item.personality?.background ?? item.background,
    speakingStyle: item.personality?.speaking_style ?? item.speaking_style,
    traits: item.personality?.traits ?? item.traits ?? [],
    model: item.llm?.model,
    temperature: item.llm?.temperature,
    topP: item.llm?.top_p,
    maxTokens: item.llm?.max_tokens,
    systemPrompt: item.prompt?.system_prompt,
    worldViewPrompt: item.prompt?.world_view_prompt ?? item.world_view_prompt,
    rolePrompt: item.prompt?.role_prompt,
  };
}

function mapSessionApiItem(item: ChatSessionApiItem): ChatSession {
  return {
    id: item.id,
    title: item.title,
    characterCode: item.character_code,
    isActive: item.is_active,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
}

function mapMessageApiItem(item: ChatMessageApiItem): ChatMessage {
  return {
    id: item.id,
    sessionId: item.session_id,
    role: item.role === "assistant" ? "assistant" : "user",
    content: item.content,
    status: "success",
    createdAt: item.created_at,
  };
}

// ========================
// 角色接口
// ========================

export async function fetchCharacters(): Promise<Character[]> {
  const data = await http.get<CharacterListResponse>(CHARACTER_LIST_URL, {
    skipErrorToast: true,
  });

  return data.map(mapCharacterApiItem);
}

// ========================
// 会话接口
// ========================

export async function fetchSessions(characterCode: string): Promise<ChatSession[]> {
  const data = await http.get<ChatSessionApiItem[]>(
    `${SESSION_LIST_URL}/by-character/${encodeURIComponent(characterCode)}`,
    {
      skipErrorToast: true,
    },
  );

  return data.map(mapSessionApiItem);
}

export async function createSession(params: {
  characterCode: string;
  title?: string;
}): Promise<ChatSession> {
  const data = await http.post<ChatSessionApiItem, CreateSessionRequestBody>(
    SESSION_LIST_URL,
    {
      character_code: params.characterCode,
      title: params.title,
    },
    {
      retry: 0,
    },
  );

  return mapSessionApiItem(data);
}

export async function renameSession(params: {
  sessionId: number;
  title: string;
}): Promise<ChatSession> {
  const data = await http.patch<ChatSessionApiItem, RenameSessionRequestBody>(
    `${SESSION_DETAIL_URL}/${params.sessionId}`,
    {
      title: params.title,
    },
    {
      retry: 0,
    },
  );

  return mapSessionApiItem(data);
}

export async function deleteSession(sessionId: number): Promise<void> {
  await http.delete<void>(`${SESSION_DETAIL_URL}/${sessionId}`, {
    retry: 0,
  });
}

export async function fetchChatMessages(sessionId: number): Promise<ChatMessage[]> {
  const data = await http.get<ChatMessageApiItem[]>(
    `${SESSION_DETAIL_URL}/${sessionId}/messages`,
    {
      skipErrorToast: true,
    },
  );

  return data.map(mapMessageApiItem);
}

// ========================
// 聊天接口
// ========================

export async function sendChatMessage(
  params: SendMessageParams,
): Promise<ChatMessage> {
  const data = await http.post<ChatSendResponse, ChatSendRequestBody>(
    CHAT_SEND_URL,
    {
      session_id: params.sessionId,
      character_code: params.characterCode,
      message: params.userMessage,
      client_request_id: params.clientRequestId,
    },
    {
      retry: 0,
      signal: params.signal,
      skipErrorToast: true,
    },
  );

  return mapMessageApiItem(data.assistant_message);
}

export async function regenerateChatMessage(
  params: RegenerateMessageParams,
): Promise<ChatMessage> {
  const data = await http.post<ChatRegenerateResponse, ChatRegenerateRequestBody>(
    CHAT_REGENERATE_URL,
    {
      session_id: params.sessionId,
      message_id: Number(params.messageId),
      client_request_id: params.clientRequestId,
    },
    {
      retry: 0,
      signal: params.signal,
      skipErrorToast: true,
    },
  );

  return mapMessageApiItem(data.assistant_message);
}

export async function cancelChatGeneration(
  clientRequestId: string,
): Promise<ChatCancelResponse> {
  return http.post<ChatCancelResponse, undefined>(
    `${CHAT_CANCEL_URL}/${encodeURIComponent(clientRequestId)}/cancel`,
    undefined,
    {
      retry: 0,
      skipErrorToast: true,
    },
  );
}
